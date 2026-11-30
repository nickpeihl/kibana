# Self-contained dashboard

Exporting one dashboard as a single Dashboards API request body that needs no other saved object in the destination, except tags.

Terms are added as they are settled in grilling. Related glossaries, linked rather than copied:

- [Export with referenced objects](../export-related-objects/GLOSSARY.md): shares **Referenced object** and **Export problem**; its **Export file** carries referenced objects alongside the dashboard instead of inside it.
- The self-contained export returns the same **Export file** shape (ADR 0002), holding only dashboards.
- [Dashboards as Terraform](../dashboards-terraform/GLOSSARY.md): shares **Literal reference**.

## Language

**Self-contained dashboard**:
A dashboard API request body in which every referenced object, except tags, is inlined. It can be created in another deployment or space without first creating anything else there.
_Avoid_: de-referenced dashboard, flattened dashboard, by-value export

**Inline**:
To replace a pointer to a referenced object with that object's content, written the way the API accepts it in that place: a library panel becomes a by-value panel, and a data view ID becomes an inline data view.
_Avoid_: de-reference, flatten, unlink (unlink is the user's action on one panel in the dashboard UI)

**Library item**:
A saved visualization, Discover session, links list, Vega spec or markdown that a dashboard panel shows by reference. Inlining one turns its panel into a by-value panel, and the panel's own title, description and time range win over the library item's.
_Avoid_: saved object (too broad), by-ref panel (that is the panel, not the item)

**Referenced object**:
A saved object that the dashboard points to by ID, such as a library item, a data view, or a tag.
_Avoid_: dependency, related object

**Literal reference**:
A referenced object left as the ID the API holds. It works only where an object with that ID already exists. Tags and the destinations of dashboard links are always literal references and are not export problems; any other literal reference is one.

**Export problem**:
A referenced object, other than a tag or a dashboard link destination, that the export left as a literal reference, recorded with its type, ID and the reason: missing, unreadable, or not inlinable where the API only accepts an ID (controls and filters). The export still completes.
_Avoid_: error, warning, skipped object
