# Self-contained export is an option on the shared export route

The self-contained export is `inline_references: true` on the public, tech-preview `POST /api/dashboards/_export` route, with the same path, request (`{ids, inline_references?}`) and response (the export file, `{objects, problems}`) as `poc/dashboards-export-referenced-objects`, so the two branches merge into one route. With the option on, each requested dashboard is a self-contained dashboard in `objects` and nothing else is exported beside it; export problems go in `problems`. It defaults to `false`: on this branch that returns the dashboards with literal references; after the merge it returns them with their referenced objects. The route reads saved dashboards, so the Export JSON flyout disables its "Inline referenced objects" switch while the dashboard has unsaved changes, and shows and downloads only `objects[0].data`, keeping "Open in Console" a valid `POST /api/dashboards`. The route and the switch sit behind `dashboard.selfContainedExportEnabled` (the route 404s when it is off).

## Considered options

- **A query parameter on `GET /api/dashboards/{id}`** (`?inline_references=true`): no wrapper, and the response already has `warnings`. Rejected because the inlined body is a different document, not a representation of the stored dashboard: PUTting it back would silently turn every library panel into a by-value panel. Also, inlining fans out into many saved-object reads, conversions and validations, which shouldn't sit behind a cheap-looking GET next to the dashboard app's load path. A POST marks it as an operation, and it changes no GA contract.
- **An option on the internal `_sanitize` route**: the flyout already calls it and it takes unsaved state, but API users can't reach it and it diverges from the other export.
- **A separate public route returning one bare dashboard body**: simplest payload, but a second export route with its own shape.
- **Accepting in-memory dashboard state in the request**: would keep unsaved edits, but the export route reads saved objects by ID.

## Consequences

- A single-dashboard export is wrapped in the export file; the flyout unwraps it.
- Unsaved edits can't be inlined; the user saves first.
- The two branches' feature flags must be reconciled when they merge.
