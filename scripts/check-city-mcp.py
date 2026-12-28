"""Protocol check using the same MCP SDK as the server."""
import asyncio
import os
import sys
from pathlib import Path
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client


async def check():
    server = StdioServerParameters(command=sys.executable,
        args=[str(Path(__file__).with_name("city_mcp.py"))], env=dict(os.environ))
    async with stdio_client(server) as (r, w), ClientSession(r, w) as client:
        await client.initialize()
        assert len((await client.list_tools()).tools) == 3
        stats = (await client.call_tool("summary", {})).structuredContent
        for name in ("districts", "complexes", "modules", "maps"):
            args = {"collection": name, "limit": 1}
            result = await client.call_tool("search", args)
            page = result.structuredContent
            assert page["revision"] == stats["source"]["revision"]
            row, = page["results"]
            if name != "districts":
                args["key"] = row.get("id", row.get("path"))
                detail = await client.call_tool("inspect_record", args)
                assert detail.structuredContent["revision"] == page["revision"]
        assert (await client.call_tool("search", {"collection":"maps","limit":51})).isError
        print(stats["summary"])


asyncio.run(check())
