#!/usr/bin/env python3
"""Inline core logic and demo data into a single-file chatroom.html."""
import json
import pathlib

HERE = pathlib.Path(__file__).resolve().parent


def main():
    template = (HERE / "chatroom-template.html").read_text(encoding="utf-8")
    core = (HERE / "chatroom-core.js").read_text(encoding="utf-8")
    demo = (HERE / "demo-data.json").read_text(encoding="utf-8")
    json.loads(demo)  # validate
    out = template.replace("/*__CORE__*/", core).replace(
        "/*__DEMO__*/null", demo.strip())
    target = HERE / "chatroom.html"
    target.write_text(out, encoding="utf-8")
    print(f"wrote {target} ({len(out.encode('utf-8'))} bytes)")


if __name__ == "__main__":
    main()
