const WINDOW_MS = 72 * 60 * 60 * 1000;

const ISSUE = `
  query AssignmentHistory($owner: String!, $repo: String!, $number: Int!, $after: String) {
    repository(owner: $owner, name: $repo) {
      issue(number: $number) {
        closed
        locked
        assignees(first: 10) { totalCount nodes { id login } }
        timelineItems(first: 100, after: $after, itemTypes: [
          ISSUE_COMMENT, ASSIGNED_EVENT, UNASSIGNED_EVENT, REOPENED_EVENT
        ]) {
          pageInfo { hasNextPage endCursor }
          nodes {
            __typename
            ... on IssueComment {
              id body lastEditedAt isMinimized
              author { __typename login ... on User { id } }
            }
            ... on AssignedEvent {
              createdAt
              actor { __typename login }
              assignee { ... on User { id } }
            }
            ... on UnassignedEvent { assignee { ... on User { id } } }
          }
        }
      }
    }
  }`;

const LINKS = `
  query LinkedPullRequests($owner: String!, $repo: String!, $number: Int!, $after: String) {
    repository(owner: $owner, name: $repo) {
      issue(number: $number) {
        closed
        locked
        assignees(first: 1) { totalCount nodes { id } }
        closedByPullRequestsReferences(first: 100, after: $after, includeClosedPrs: false) {
          pageInfo { hasNextPage endCursor }
          nodes { author { ... on User { id } } }
        }
      }
    }
  }`;

function isActions(actor) {
  return actor?.__typename === 'Bot' &&
    ['github-actions', 'github-actions[bot]'].includes(actor.login);
}

function isCommand(body) {
  return body.trim() === '/assign';
}

// Replay in GitHub's order, independent of when the workflow jobs start.
// Every assignment consumes that user's place, even if a maintainer assigned them.
async function readQueue(github, variables) {
  const waiting = new Map();
  const active = new Map();
  let after = null;
  while (true) {
    const { repository } = await github.graphql(ISSUE, { ...variables, after });
    const issue = repository.issue;
    if (!issue || issue.closed || issue.locked) return;

    for (const item of issue.timelineItems.nodes) {
      if (item.__typename === 'ReopenedEvent') {
        waiting.clear();
        active.clear();
      } else if (item.__typename === 'AssignedEvent') {
        const id = item.assignee?.id;
        const requested = waiting.delete(id);
        active.set(id, { ...item, requested });
      } else if (item.__typename === 'UnassignedEvent') {
        active.delete(item.assignee?.id);
        waiting.delete(item.assignee?.id);
      } else if (item.__typename === 'IssueComment') {
        const { author, body } = item;
        if (isActions(author)) {
          // Keep the timer even if someone deletes the original /assign comment.
          const notice = body.match(/^<!-- assign-start (\S+) -->/);
          const assignment = notice && active.get(notice[1]);
          if (assignment) assignment.requested = true;

          // GitHub can silently skip an ineligible assignee. Consume that request only.
          const skipped = body.match(/^<!-- assign-skip (\S+) -->/);
          if (skipped) {
            for (const [id, request] of waiting) {
              if (request.id === skipped[1]) waiting.delete(id);
            }
          }
        } else if (author?.__typename === 'User' && !item.lastEditedAt &&
                   !item.isMinimized && isCommand(body) &&
                   !active.has(author.id) && !waiting.has(author.id)) {
          waiting.set(author.id, item);
        }
      }
    }

    const { pageInfo } = issue.timelineItems;
    if (!pageInfo.hasNextPage) return { assignees: issue.assignees, waiting, active };
    after = pageInfo.endCursor;
  }
}

async function canExpire(github, variables, user) {
  let after = null;
  while (true) {
    const { repository } = await github.graphql(LINKS, { ...variables, after });
    const issue = repository.issue;
    if (!issue || issue.closed || issue.locked || issue.assignees.totalCount !== 1 ||
        issue.assignees.nodes[0].id !== user.id) return false;

    const links = issue.closedByPullRequestsReferences;
    if (links.nodes.some(pr => pr.author?.id === user.id)) return false;
    if (!links.pageInfo.hasNextPage) return true;
    after = links.pageInfo.endCursor;
  }
}

async function processIssue({ github, context, now }, number) {
  const variables = { ...context.repo, number };
  const state = await readQueue(github, variables);
  if (!state) return;

  const { waiting, active, assignees } = state;
  const target = { ...context.repo, issue_number: number };
  const issues = github.rest.issues;
  const comment = body => issues.createComment({ ...target, body });
  let occupied = assignees.totalCount > 0;

  if (assignees.totalCount === 1) {
    const user = assignees.nodes[0];
    const assignment = active.get(user.id);
    if (assignment?.requested && isActions(assignment.actor) &&
        now() >= Date.parse(assignment.createdAt) + WINDOW_MS &&
        await canExpire(github, variables, user)) {
      const { data } = await issues.removeAssignees({ ...target, assignees: [user.login] });
      if (data.assignees.some(person => person.node_id === user.id)) {
        throw new Error('GitHub did not remove the expired assignment');
      }
      await comment(`@${user.login}, your 72 hours are up. I released this issue because you have no open pull request linked to it.`);
      occupied = data.assignees.length > 0 || data.state !== 'open' || data.locked;
    }
  }

  if (!occupied && waiting.size) {
    for (const [id, request] of waiting) {
      const { login } = request.author;
      const { data } = await issues.addAssignees({ ...target, assignees: [login] });
      waiting.delete(id);
      if (!data.assignees.some(person => person.node_id === id)) {
        await comment(`<!-- assign-skip ${request.id} -->\n@${login}, GitHub couldn't assign you. Please contact a maintainer.`);
        if (data.assignees.length) return;
        continue;
      }
      const deadline = new Date(now() + WINDOW_MS).toUTCString();
      await comment(
        `<!-- assign-start ${id} -->\n@${login}, you're assigned! Please open a PR within 72 hours (by ${deadline}). ` +
        `Include \`Closes #${number}\` in the PR description. A linked draft counts. ` +
        "If you have no open linked PR after the deadline, I'll release the issue for the next contributor."
      );
      break;
    }
  }

  const incoming = context.payload.comment;
  if (incoming && waiting.get(incoming.user.node_id)?.id === incoming.node_id) {
    const position = [...waiting.keys()].indexOf(incoming.user.node_id) + 1;
    await comment(`@${incoming.user.login}, you're number ${position} in the queue. Your 72 hours start when you're assigned.`);
  }
}

module.exports = async function run({ github, context, core, now = Date.now }) {
  const { issue, comment } = context.payload;
  if (issue) {
    if (issue.pull_request || issue.state !== 'open' || issue.locked) return;
    if (comment && (comment.user.type !== 'User' || !isCommand(comment.body))) return;
    return processIssue({ github, context, now }, issue.number);
  }

  const open = await github.paginate(github.rest.issues.listForRepo, {
    ...context.repo, state: 'open', per_page: 100,
  });
  for (const item of open) {
    if (item.pull_request || item.locked || !item.comments) continue;
    try {
      await processIssue({ github, context, now }, item.number);
    } catch (error) {
      core.setFailed(`Issue #${item.number}: ${error.message}`);
    }
  }
};
