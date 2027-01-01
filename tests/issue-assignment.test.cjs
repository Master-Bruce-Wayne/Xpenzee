const test = require('node:test');
const assert = require('node:assert/strict');
const run = require('../.github/scripts/issue-assignment.cjs');

const start = Date.parse('2027-01-01T12:00:00Z');
const windowMs = 72 * 60 * 60 * 1000;
const bot = { __typename: 'Bot', login: 'github-actions' };
const user = login => ({ __typename: 'User', id: 'uid-' + login, login });
const assigned = (login, actor = bot) => ({
  __typename: 'AssignedEvent', actor, assignee: user(login), createdAt: new Date(start).toISOString(),
});
const unassigned = login => ({ __typename: 'UnassignedEvent', assignee: user(login) });

function fixture() {
  const timeline = [];
  const messages = [];
  const changes = [];
  const failures = [];
  const state = {
    time: start, timeline, messages, changes, failures, assignees: [], links: [],
    open: [{ number: 42, comments: 2 }], ineligible: [],
  };
  function request(login, body = '/assign', author = user(login)) {
    const id = 'comment-' + timeline.length;
    timeline.push({ __typename: 'IssueComment', id, body, author });
    return { body, node_id: id, user: { login, type: author.__typename, node_id: author.id } };
  }
  const response = () => ({ data: {
    state: 'open', assignees: state.assignees.map(person => ({ node_id: person.id })),
  } });
  const issues = {
    async addAssignees({ assignees: [login] }) {
      changes.push('+' + login);
      if (!state.ineligible.includes(login)) {
        state.assignees.push(user(login));
        timeline.push({ ...assigned(login), createdAt: new Date(state.time).toISOString() });
      }
      return response();
    },
    async removeAssignees({ assignees: [login] }) {
      changes.push('-' + login);
      state.assignees = state.assignees.filter(person => person.login !== login);
      timeline.push(unassigned(login));
      return response();
    },
    async createComment({ body }) {
      messages.push(body);
      request(bot.login, body, bot);
    },
  };
  const github = {
    rest: { issues },
    paginate: async () => state.open,
    async graphql(query, { after, number }) {
      const history = query.includes('AssignmentHistory');
      if (number === 99 || (!history && state.failLinks)) throw Error('API unavailable');
      const records = history ? timeline : state.links;
      // Small pages force cursor handling for both timeline events and PRs.
      const offset = Number(after);
      const connection = {
        nodes: records.slice(offset, offset + 2),
        pageInfo: { hasNextPage: records.length > offset + 2, endCursor: String(offset + 2) },
      };
      return { repository: { issue: {
        locked: state.locked, closed: state.closed,
        assignees: { totalCount: state.assignees.length, nodes: state.assignees },
        [history ? 'timelineItems' : 'closedByPullRequestsReferences']: connection,
      } } };
    },
  };
  function execute(payload = {}) {
    return run({
      github, context: { repo: { owner: 'org', repo: 'project' }, payload },
      core: { setFailed: message => failures.push(message) }, now: () => state.time,
    });
  }
  state.request = request;
  state.sweep = () => execute();
  state.event = (comment, overrides) => execute({
    issue: { state: 'open', number: 42, ...overrides }, comment,
  });
  return state;
}

test('assigns the first commenter, confirms the deadline and queues only one request per person', async () => {
  const f = fixture();
  const first = f.request('a');
  const second = f.request('b');
  await f.event(second); // workflow jobs can start out of order
  await f.event(first);
  await f.event(f.request('b'));
  await f.event(f.request('a'));
  assert.deepEqual(f.changes, ['+a']);
  assert.equal(f.messages.length, 2);
  assert.match(f.messages[0], /@a.*72 hours.*04 Jan 2027 12:00:00 GMT.*Closes #42/);
  assert.match(f.messages[1], /@b.*number 1/);
});

test('expires at 72 hours, promotes in FIFO order and grants each person a fresh window', async () => {
  const f = fixture();
  await f.event(f.request('a'));
  f.request('a');
  f.request('b');
  f.request('c');
  f.request('b');
  f.time += windowMs - 1;
  await f.sweep();
  assert.deepEqual(f.changes, ['+a']);
  f.time++;
  f.links = [{ author: user('c') }];
  await f.sweep();
  await f.sweep();
  assert.deepEqual(f.changes, ['+a', '-a', '+b']);
  f.time += windowMs;
  await f.sweep();
  assert.deepEqual(f.changes, ['+a', '-a', '+b', '-b', '+c']);
  assert.deepEqual(f.failures, []);
});

test('an open linked draft by the assignee protects them until it closes or is unlinked', async () => {
  const f = fixture();
  await f.event(f.request('a'));
  f.time += windowMs;
  f.links = [{ author: null }, { author: user('b') }, { author: user('a'), isDraft: true }];
  await f.sweep();
  assert.deepEqual(f.changes, ['+a']);
  f.links = [];
  await f.sweep();
  await f.sweep();
  assert.deepEqual(f.changes, ['+a', '-a']);
  await f.event(f.request('a'));
  assert.deepEqual(f.changes, ['+a', '-a', '+a']);
});

test('manual reassignment overrides the timer and manual removal releases the queue', async () => {
  const f = fixture();
  await f.event(f.request('a'));
  f.request('b');
  f.timeline.push(unassigned('a'), assigned('a', user('maintainer')));
  f.time += windowMs;
  await f.sweep();
  assert.deepEqual(f.changes, ['+a']);
  f.timeline.push(unassigned('a'));
  f.assignees = [];
  await f.event();
  assert.deepEqual(f.changes, ['+a', '+b']);
});

test('deleting the request after assignment does not cancel the timer', async () => {
  const f = fixture();
  await f.event(f.request('a'));
  f.timeline.shift();
  f.time += windowMs;
  await f.sweep();
  assert.deepEqual(f.changes, ['+a', '-a']);
});

test('ignores unrelated Actions assignments and forged notices', async () => {
  const f = fixture();
  f.assignees = [user('a')];
  f.timeline.push(assigned('a'));
  f.request('b', '<!-- assign-start uid-a -->');
  f.request('b');
  f.time += windowMs;
  await f.sweep();
  assert.deepEqual(f.changes, []);
  assert.deepEqual(f.failures, []);
});

test('ignores noncommands, edits, bots, old requests on reopened issues, and PRs', async () => {
  const f = fixture();
  f.request('old');
  f.timeline.push({ __typename: 'ReopenedEvent' });
  await f.event(f.request('a', '/assign @other'));
  await f.event(f.request('b', '/assign', bot));
  f.request('c');
  f.timeline.at(-1).lastEditedAt = new Date(start).toISOString();
  await f.sweep();
  const valid = f.request('d');
  await f.event(valid, { pull_request: {} });
  await f.event(valid, { state: 'closed' });
  f.locked = true;
  await f.sweep();
  assert.deepEqual(f.changes, []);
  assert.deepEqual(f.failures, []);
});

test('ineligible users do not block later requests or get retried on every sweep', async () => {
  const f = fixture();
  f.ineligible = ['a'];
  f.request('a');
  f.request('b');
  await f.sweep();
  f.time += windowMs;
  await f.sweep();
  assert.deepEqual(f.changes, ['+a', '+b', '-b']);
  assert.deepEqual(f.failures, []);
});

test('a failed link lookup preserves the assignment and a failed issue does not stop the sweep', async () => {
  const f = fixture();
  f.open.unshift({ number: 99, comments: 1 });
  f.request('a');
  await f.sweep();
  f.time += windowMs;
  f.failLinks = true;
  await f.sweep();
  assert.deepEqual(f.changes, ['+a']);
  assert.deepEqual(f.failures, [
    'Issue #99: API unavailable', 'Issue #99: API unavailable', 'Issue #42: API unavailable',
  ]);
});
