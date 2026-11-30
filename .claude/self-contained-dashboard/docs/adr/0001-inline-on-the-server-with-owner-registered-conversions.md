# Inline on the server, with owner-registered conversions

The browser can already turn a library panel into a by-value panel (`getSerializedStateByValue()`, used by Unlink and the per-panel "Show full configuration" switch), but only for panels that are instantiated, and panels in collapsed sections or never scrolled into view may not be. We inline on the server instead: the dashboard export route reads each library item and data view with the user's saved objects client and converts them through owner-registered entries, so the dashboard plugin keeps no list of by-reference panel types.

The entries are the `{getSchema, toApi, toStored}` API body registry in Saved Objects Management, copied (not stacked) from `poc/dashboards-export-referenced-objects` onto a branch off `main`: the registry, the Lens, Discover session, links, Vega and markdown entries, and the data view entry that Saved Objects Management registers itself because it already depends on data views. Each panel type's Unlink merge rules (panel title, description, time range and Discover overrides win over the library item) live with its entry. When both branches land, they share one registry.

## Considered options

- **Client-side, using live embeddables**: no new per-type code, but the result depends on which panels the browser happened to load, and API users can't reach it.
- **Server-side, dashboard converts every type itself**: one place to change, but dashboard would hard-code other plugins' library formats.
- **New hooks on the embeddable server registry**: duplicates the PoC's `toApi` conversions.
- **Stacking on the PoC branch**: couples this work to an unmerged branch.
- **A new dependency-free registry plugin, with the data views plugin owning its entry**: cleaner ownership, but diverges from the PoC; left for a change that moves both.

## Consequences

- A panel type without an entry keeps its library panels as references, reported as export problems.
- The data view conversion is owned by Saved Objects Management, not the data views team, until the registry moves.
- The same route can serve API users, and later the Terraform and declarative-object work.
