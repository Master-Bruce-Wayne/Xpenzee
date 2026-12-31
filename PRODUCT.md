# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People tracking personal spending in INR. The primary task is reviewing monthly spending and budgets at a glance.

## Product Purpose

Xpenzee lets people log dated expenses and compare spending with monthly category limits. Users can review history, change categories and budgets, and see where the month’s money went.

## Capabilities and Constraints

The React app uses the Express API and its HTTP-only session cookie. Expense dates use UTC calendar days. Category budgets recur monthly. Deleting a category keeps its expenses. The server can optionally supply Gemini expense parsing and monthly insights. Manual entry and review work without AI.

## Evidence on Hand

README.md describes the workflows. The API contracts live in server/src/controllers and server/src/models. Any sample data used for previews must be clearly identified and kept separate from account data.
