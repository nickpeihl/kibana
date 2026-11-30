# Export a self-contained dashboard

Status: draft, local only. No issue has been published yet; per the user's rules, they approve each issue before anything goes to GitHub. Domain docs live next to this file: GLOSSARY.md, docs/adr/0001 and docs/adr/0002.

## Problem Statement

When I export a dashboard as JSON today, the body still points to other saved objects by ID. These include library visualizations, Discover sessions, links, Vega and markdown items, and data views. If I create that dashboard in another deployment or space, every one of those objects must already exist there under the same ID. Otherwise its panels break or show nothing. To move one dashboard, I first have to find, export and recreate everything it depends on, in the right order. There is also no way to get one JSON document that fully describes what the dashboard shows. I would want that to share it, to review it, or to give it to an agent.

## Solution

The dashboard's Export → JSON flyout gets an **Inline referenced objects** switch. When I turn it on, the flyout shows and downloads a **self-contained dashboard**: one Dashboards API request body in which every library panel is by-value and every data view is written inline in the way the API accepts it. I can download it, or open it in Console as `POST /api/dashboards`. It creates the dashboard in another deployment or space without creating anything else first.

Tags stay as IDs, and so do the destinations of dashboard links. The flyout says so. Some things can't be inlined: a control or filter that points to a data view (the API accepts only an ID there), a library item or data view that is missing or that I can't read, and a data view's scripted fields. Each of these is listed as an **export problem** in the flyout's warnings, and the export still completes.

API users get the same result from the public, technical-preview `POST /api/dashboards/_export` route with `inline_references: true`.

## User Stories

1. As a dashboard author, I want to export a dashboard as one JSON body with every library panel converted to by-value, so that it doesn't depend on library items existing in the destination.
2. As a dashboard author, I want every data view the dashboard uses to be written inline in that body, so that it doesn't depend on data views existing in the destination.
3. As a dashboard author, I want a switch in the existing Export → JSON flyout to turn inlining on, so that I don't have to learn a new place to export.
4. As a dashboard author, I want the switch off by default, so that today's Export JSON output stays unchanged unless I ask for inlining.
5. As a dashboard author, I want the inlined body to have the same shape as today's Export JSON output, so that download and "Open in Console" work the same way.
6. As a dashboard author, I want "Open in Console" to POST the self-contained dashboard to the Dashboards API, so that I can create it in one step.
7. As a dashboard author, I want to download the self-contained dashboard as a JSON file, so that I can keep it, share it, or put it in version control.
8. As a dashboard author, I want a library panel's own title, description, hidden-title setting and time range to win over the library item's, so that the inlined panel looks exactly as it did on my dashboard.
9. As a dashboard author with a Discover session panel, I want the panel's selected tab and overrides respected when it's inlined, so that the panel shows the same data as before.
10. As a dashboard author, I want a by-ref Lens panel to become a by-value Lens panel, so that the visualization travels with the dashboard.
11. As a dashboard author, I want by-ref links, Vega and markdown panels to become by-value, so that every panel type that has a library is covered.
12. As a dashboard author, I want data views used inside library items to be inlined too, so that a library panel doesn't bring back a data view ID after it becomes by-value.
13. As a dashboard author, I want a data view's name, index pattern, time field, hidden-index setting, field filters and field settings (labels, descriptions, formats and runtime fields) kept when it's inlined, so that panels behave the same.
14. As a dashboard author, I want each place that uses a data view to get its own inline copy, so that the body stays valid against the API even when several panels share a data view.
15. As a dashboard author, I want tags kept as IDs, so that the dashboard still carries its tags where they exist.
16. As a dashboard author, I want to be told that tags and dashboard link destinations stay as IDs, so that I know what the destination still needs.
17. As a dashboard author, I want controls and filters that point to a data view listed as export problems, so that I know those parts still need the data view in the destination.
18. As a dashboard author, I want a missing library item or data view listed as an export problem, so that I can see what wasn't inlined and why.
19. As a dashboard author, I want a library item or data view that I can't read listed as an export problem instead of failing the whole export, so that I still get everything I can see.
20. As a dashboard author, I want a data view's scripted fields listed as an export problem, so that I know they were not carried over.
21. As a dashboard author, I want each export problem to show the object's type, its ID or name, and the reason, so that I can act on it.
22. As a dashboard author, I want the export problems collapsed under "Show details" in the existing warnings callout, so that the flyout stays readable.
23. As a dashboard author, I want panels that today's Export JSON drops (no schema) to be dropped with the same warning, so that the two outputs agree.
24. As a dashboard author with unsaved changes, I want the switch disabled with a tooltip asking me to save first, so that I never get a version of the dashboard I didn't expect.
25. As a dashboard author, I want turning the switch off to bring back today's output, so that I can compare or go back.
26. As an API user, I want `POST /api/dashboards/_export` with `inline_references: true` to return self-contained dashboards, so that I can automate moving dashboards without the UI.
27. As an API user, I want to export several dashboards in one request, so that I don't need one call per dashboard.
28. As an API user, I want export problems in the response, each with the IDs of the dashboards that led to it, so that I know which dashboard each problem belongs to.
29. As an API user, I want `inline_references` to default to `false`, so that the route's default matches the export that includes referenced objects alongside the dashboard.
30. As an API user, I want each exported dashboard body to pass the `POST /api/dashboards` schema, so that I can create it directly.
31. As an API user, I want a dashboard that doesn't exist, or that I can't read, to fail the request, so that I never get a partial list of the dashboards I asked for.
32. As an API user, I want the route to read referenced objects with my own privileges, so that the export never shows me something I couldn't otherwise read.
33. As an administrator, I want the feature behind a flag that's off by default and labelled technical preview, so that turning it on is a deliberate choice.
34. As an administrator, I want the route to return 404 and the switch to stay hidden while the flag is off, so that nothing is exposed before it's ready.
35. As a plugin owner with a library-capable panel type, I want to declare how my library item becomes a by-value panel in my own registry entry, so that dashboard never hard-codes my type.
36. As a plugin owner, I want my panel type's library panels reported as export problems until I register that conversion, so that nothing is silently wrong.
37. As a keyboard or screen-reader user, I want the switch and its disabled reason to be labelled and operable, so that I can use them.
38. As a person handing a dashboard to an agent or a reviewer, I want one document that fully describes what the dashboard shows, so that nobody has to resolve IDs to understand it.

## Implementation Decisions

- **Terms.** This spec uses the project glossary: *self-contained dashboard*, *inline*, *library item*, *referenced object*, *literal reference*, *export problem* and *export file*. It doesn't use "de-referenced" or "flattened".
- **Branch.** Delivered on the worktree branch `poc/self-contained-dashboard` (off origin/main), with one commit per ticket. Nothing is pushed or opened as a PR without approval.
- **Copied, not stacked (ADR 0001).** The following are copied from `poc/dashboards-export-referenced-objects`:
  - The Saved Objects Management API body registry, which holds one `{getSchema, toApi, toStored}` entry per saved object type.
  - The registry's setup and start contract (`registerApiBodyEntry`, `getApiBodyEntry`).
  - The Lens, Discover session, links, Vega and markdown entries.
  - The data view entry that Saved Objects Management registers itself, because it already depends on data views.
  - The registry contract Jest helper.

  The dashboard and tag entries are not copied, and neither are the referenced-objects exporter/importer and the `_import` route. When both branches land, they share one registry.
- **New optional entry capability: inline a library item into a panel.** An entry for a library-capable panel type may declare how a library item's API body plus a by-ref panel's API config become a by-value panel config, with warnings. The panel's own title, description, hidden-title setting and time range win. Each type copies its UI Unlink behavior, including Discover's selected tab and overrides. This is owned by the entry and never by dashboard. A type without this capability keeps its library panels as references, and they are reported as export problems.
- **New optional entry capability: inline a data view.** The data view entry declares how a data view's API body becomes the shared inline data view spec (`type: 'data_view_spec'`). It keeps name, index pattern, time field, hidden-index setting, field filters and field settings, including runtime fields. Scripted fields are reported. Popularity and the data view ID are dropped silently. Managed data views are inlined like any other.
- **Inlining runs on the server in two passes (ADR 0001).** The route reads the stored dashboard and the referenced objects with the user's saved objects client.
  1. Every library panel whose saved object type has an entry with the panel capability becomes by-value. The library item's type comes from the stored panel reference, not from a list of panel types.
  2. Every shared `{type: 'data_view_reference', ref_id}` node anywhere in the result (dashboard level and inside panels) becomes an inline data view spec. It is found by walking that shared shape, not through per-panel field lists.

  The dashboard's existing outbound transform then applies, so panels with no schema are dropped with today's warning.
- **Finding export problems generically.** The result is run back through the dashboard's store transform. Every saved object reference left over is an export problem, apart from tags and dashboard link destinations, which are allowed literal references. That covers control and filter `data_view_id` values, library items that couldn't be inlined, and data views that couldn't be read. Dashboard keeps no list of which fields can or can't hold an inline data view.
- **Missing or unreadable referenced objects don't fail the export.** The reference stays and an export problem is added. A missing or unreadable *dashboard* still fails the whole request, the same as the other PoC's route.
- **Route (ADR 0002).** `POST /api/dashboards/_export` is public, versioned with the Dashboards API version, labelled technical preview, and documented with the flag-gated route convention.
  - **Request body:**

    ```json
    { "ids": ["<dashboard id>", "..."], "inline_references": false }
    ```

    `ids` is bounded from 1 to core's max import/export size.
  - **Response:** the shared export file, `{objects: [{type, id, data}], problems: [...]}`.
  - **Behavior:** with `inline_references: true`, `objects` holds only the requested dashboards, each a self-contained dashboard. With `false` (the default), this branch returns the dashboards with literal references. After the merge, `false` returns them with their referenced objects, as the other PoC does.
  - **Why POST rather than a parameter on `GET /api/dashboards/{id}`:** the inlined body is a derived document, not a representation of the stored dashboard. Fetching it, editing it and PUTting it back would silently convert library panels in the stored dashboard. Inlining also fans out into many reads and conversions, which shouldn't sit behind a GET beside the dashboard app's load path.
- **Problem schema change.** The shared `problems[].reason` enum gains `unreadable` and `not_inlinable`, and keeps `not_found`, `transform_failed` and `dropped_content`. Scripted fields are `dropped_content`. Each problem keeps `type`, `id`, `message` and `roots` (the requested dashboard IDs that led to it). The other PoC's rule that a 403 on a referenced object fails the whole export does not apply when `inline_references` is true. This divergence must be reconciled at merge.
- **Feature flag.** `dashboard.selfContainedExportEnabled` is a core boolean flag, off by default. While it is off, the route returns 404 and the flyout hides the switch. It is reconciled with `dashboard.exportReferencedObjectsEnabled` at merge.
- **Flyout.** The existing dashboard Export → JSON flyout gets an "Inline referenced objects" switch, off by default.
  - **When it's on:** the flyout calls `_export` with the dashboard's ID and `inline_references: true`. It shows and downloads only `objects[0].data`, so "Open in Console" stays a valid `POST /api/dashboards`. Export problems go into the existing warnings callout, collapsed under "Show details", one line each with type, ID or name, and reason. A one-line note says tags and dashboard link destinations stay as IDs.
  - **When there are unsaved changes:** the switch is disabled, with a tooltip asking the user to save first.
  - **When it's off:** today's behavior, through `_sanitize`, is unchanged.
- **Unchanged.** The per-panel Export JSON action and its "Show full configuration" switch are not touched. Neither is `_sanitize`.
- **Authorization.** The route reads with the user's saved objects client and delegates authorization to it. Dashboard read covers data views and tags. Lens, Discover and the other library item types are governed by their own privileges, and an unreadable one becomes an `unreadable` problem.

## Testing Decisions

- **What a good test is.** It exercises external behavior through one of three seams and states the observable outcome: the response body, the problems, and what the flyout shows. It doesn't test the reference walk, the pass ordering or the leftover-reference computation directly.
- **Seam 1: the `_export` route (main seam).** Scout API specs in the dashboard plugin run against a real Kibana and Elasticsearch. They cover:
  - By-ref Lens, Discover session, links, Vega and markdown panels returned by-value, with panel title, description and time range winning.
  - Data views inlined at dashboard level and inside panels, including data views inside library items.
  - Tags and dashboard link destinations kept as IDs and not reported.
  - Problems for control and filter `data_view_id`, a missing library item, a missing data view, an unreadable library item (a user without that type's privilege), and scripted fields.
  - Several dashboards in one request, with problem `roots`.
  - `inline_references: false`.
  - A missing dashboard failing the request.
  - The flag off returning 404.
  - Each exported body accepted by `POST /api/dashboards` in another space, then read back.

  **How it runs ("option A" from the other PoC):** a hand-written Scout servers config points at Elasticsearch on the user's host (`host.docker.internal:9200`) and a Kibana run from the worktree in the sandbox, and the Playwright config is run directly. Scout's `run-tests` and `start-server` are never used in the sandbox. If host Elasticsearch is unreachable, the implementer stops and asks. **Fallback:** a route-level Jest test over a mocked saved objects client.

  **Prior art:** the other PoC's export/import referenced objects Scout spec, and the existing dashboard Scout API specs.
- **Seam 2: the registry entry contract.** This is the Jest helper copied from the PoC, extended rather than duplicated. For each library-capable entry, fixtures take a library item's API body plus a by-ref panel config through the panel capability. They check that the result passes the panel type's embeddable schema and that the panel's own values win. For the data view entry, fixtures take a data view through the inline capability and check that the result passes the inline data view spec schema, with scripted fields reported. **Prior art:** the copied entry tests, and the as-code data views transforms round-trip tests.
- **Seam 3: the Export JSON flyout props.** Jest tests cover:
  - The switch is hidden when the flag is off.
  - The switch is disabled, with its tooltip, when there are unsaved changes.
  - With the switch on and a given `_export` response, the code block and the download hold only `objects[0].data`, and "Open in Console" uses it.
  - Problems appear in the callout.
  - The tags and links note is shown.
  - Switching off brings back today's output.

  Before a UI ticket is done, it is also exercised in a running dev Kibana with headless Playwright. **Prior art:** the existing Export JSON flyout tests and the other PoC's export flyout tests.

## Out of Scope

- Inlining tags. They stay as literal references.
- Inlining dashboard link destinations. Links to other dashboards stay as IDs.
- Letting controls and filters accept an inline data view. This is an API change owned by other teams, filed as follow-up issues. Until then, those references are export problems.
- Exporting unsaved dashboard state. The user saves first.
- A query parameter on `GET /api/dashboards/{id}` (rejected in ADR 0002).
- Changing the per-panel Export JSON action or `_sanitize`.
- Panels with no API schema (legacy visualizations, maps, and Lens while `lens.apiFormat` is off). They stay dropped, as in today's Export JSON.
- Importing. `_import` and conflict handling belong to the other PoC.
- Bulk export from the dashboard listing.
- Moving the registry to a dependency-free plugin so that data views own their entry. That change applies to both branches.
- Sharing one named inline data view between panels. The API has no such construct, so each use gets its own copy.

## Further Notes

- **Merge with `poc/dashboards-export-referenced-objects`.** The route path and response shape are shared on purpose. At merge, three things need reconciling:
  - the two flags
  - the `false` default's behavior
  - the divergent 403 rule
- **Follow-up issues to draft (each needs approval before filing):**
  - Controls schema: accept an inline data view.
  - Filters schema: accept an inline data view.
- **Possible later consumers of the same inlining.** The Terraform export, which could skip data view and library resources, and declarative objects.
