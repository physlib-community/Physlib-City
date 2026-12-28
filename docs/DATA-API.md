# Physlib City data

[Public summary](https://sudo-rr.github.io/Physlib-knowledge-graph/api/v1/summary.json) · [Full snapshot](https://sudo-rr.github.io/Physlib-knowledge-graph/api/v1/snapshot.json)

## HTTP

Read-only GET requests need no key. Append a filename below to
`https://sudo-rr.github.io/Physlib-knowledge-graph/api/v1/`.
Each response has version 1, source metadata and the named field. Pages publishes these static files alongside City on every successful refresh. For joins use one snapshot or compare source revisions and generation timestamps.

| File | Contents |
| --- | --- |
| summary.json | Counts, including visible and source-only coverage |
| districts.json | Library and subject totals for visible districts |
| complexes.json | Exact IDs, module membership, inferred roles, line counts, Mathlib imports and dependency directions |
| modules.json | Module paths, imports and optional source activity |
| maps.json | API map paths, cited complexes, unresolved paths and TODO line ranges |
| snapshot.json | All five fields in one response |

Dependencies point from importer to imported complex. Lexical inventory is partial. A missing activity record is unknown. Map citations and crane locations do not certify implementation or proof status. Read the [licence](../LICENSE.txt) and retain upstream attribution and revision when reusing data.

## MCP

Run the read-only stdio server locally from a checkout with uv. It loads one public snapshot on start. Restart to refresh. Pages hosts the data, while the client launches the Python process. No listening port or credentials are required.

```json
{
  "mcpServers": {
    "physlib-city": {
      "command": "uv",
      "args": ["run", "/absolute/path/to/Physlib-knowledge-graph/scripts/city_mcp.py"]
    }
  }
}
```

Replace the path with the checkout path. Set CITY_SNAPSHOT in the server environment to a local snapshot.json for offline use or to the new HTTPS snapshot URL after a transfer. Update DEFAULT in scripts/city_mcp.py and the links here when Pages moves.

Call summary, then search with collection "complexes" and query "HamiltonianMechanics". Pass the returned id to inspect_record as key. Search accepts districts, complexes, modules and maps. Inspect accepts the last three using exact IDs or map paths. Both take offset and limit (1–50, default 20 for search and 25 for inspect). Inspect pages each list independently and includes totals.

## Verification

After packaging, run the protocol test from the repository root.

```sh
CITY_SNAPSHOT=dist/site/api/v1/snapshot.json uv run --with mcp==1.29.0 python scripts/check-city-mcp.py
```

Omit CITY_SNAPSHOT to check the public endpoint.
