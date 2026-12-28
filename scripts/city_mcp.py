# /// script
# requires-python = ">=3.10"
# dependencies = ["mcp==1.29.0"]
# ///
"""Read-only Physlib City MCP server. Run with uv run scripts/city_mcp.py."""
import json
import os
import re
from pathlib import Path
from typing import Literal
from urllib.request import urlopen

from mcp.server.fastmcp import FastMCP

DEFAULT = "https://sudo-rr.github.io/Physlib-knowledge-graph/api/v1/snapshot.json"
server = FastMCP("Physlib City", instructions=(
    "Source snapshot only. Edges are module imports, roles are inferred and "
    "TODOs are explicit text markers. Citations do not establish proof status."
))


def load_snapshot():
    location = os.environ.get("CITY_SNAPSHOT", DEFAULT)
    with (urlopen(location, timeout=30) if location.startswith("https://")
          else Path(location).open("rb")) as stream:
        data = json.loads(stream.read(32_000_001))
    if data["version"] != 1 or not re.fullmatch("[a-f0-9]{40}", data["source"]["revision"]):
        raise ValueError("Unsupported City snapshot")
    for key in ("districts", "modules", "complexes", "maps"):
        if len(data[key]) != data["summary"]["apiMaps" if key == "maps" else key]:
            raise ValueError("Incomplete snapshot")
    return data


@server.tool()
def summary() -> dict[str, object]:
    """Get revision, toolchain, aggregate counts and source method."""
    return {"source": data["source"], "summary": data["summary"]}


@server.tool()
def search(collection: Literal["districts", "complexes", "modules", "maps"],
           query: str = "", offset: int = 0, limit: int = 20) -> dict[str, object]:
    """Find records by name, path, subject or library. Empty query lists all."""
    if offset < 0 or not 1 <= limit <= 50 or len(query) > 256:
        raise ValueError("Use a nonnegative offset, 1–50 results and up to 256 query characters")
    keys = ("id", "path", "title", "area", "library", "complex")
    hits = []
    for row in data[collection]:
        if query.casefold() in " ".join(str(row.get(k) or "") for k in keys).casefold():
            hits.append(row if collection == "districts" else
                        {k: row[k] for k in (*keys, "sourceLines", "todoCount") if k in row})
    return {"revision": data["source"]["revision"], "total": len(hits),
            "results": hits[offset:offset + limit]}


@server.tool()
def inspect_record(collection: Literal["complexes", "modules", "maps"], key: str,
                   offset: int = 0, limit: int = 25) -> dict[str, object]:
    """Exact ID or map path. Returns metrics and paged lists of imports, roles or TODOs."""
    if offset < 0 or not 1 <= limit <= 50:
        raise ValueError("Use a nonnegative offset and 1–50 results")
    for row in data[collection]:
        if row.get("id", row.get("path")) == key:
            return {"revision": data["source"]["revision"],
                    "record": {k: v[offset:offset+limit] if isinstance(v, list) else v
                               for k, v in row.items()},
                    "totals": {k: len(v) for k, v in row.items() if isinstance(v, list)}}
    raise ValueError("No exact match. Use search first.")


if __name__ == "__main__":
    data = load_snapshot()
    server.run(transport="stdio")
