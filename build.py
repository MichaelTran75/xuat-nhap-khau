#!/usr/bin/env python3
import hashlib, json, re, subprocess, sys
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent
SRC = HERE / "src"
PIE = ["scene", "helpers", "slices", "detail", "screens", "computers", "gadgets", "chips", "textiles",
       "fish", "durian", "rice", "produce", "fuel", "layout", "wind", "view"]


def load():
    d = json.loads((SRC / "data.json").read_text("utf-8"))
    for side in ("export", "import"):
        total, markets, groups = d[side + "Total"], d[side + "Markets"], d[side + "Groups"]
        for x in [*markets, *groups.values()]:
            x["share"] = round(x["value"] / total * 100, 1)
        for m in markets:
            m.setdefault("short", m["name"])
        rest = round(total - sum(m["value"] for m in markets), 2)
        d[side + "Other"] = {"value": rest, "share": round(rest / total * 100, 1)}
        gap = total - sum(g["value"] for g in groups.values())
        if abs(gap) > .2:
            sys.exit(f"{side}Groups cộng lại lệch {gap:.2f} tỷ so với {side}Total")
        shares = sum(g["share"] for g in groups.values())
        if abs(shares - 100) > .15:
            sys.exit(f"{side}Groups: tỷ trọng cộng lại {shares:.1f}%")
    g = d["growth"]
    if len({len(g["labels"]), len(g["export"]), len(g["import"])}) != 1:
        sys.exit("growth: labels, export, import phải dài bằng nhau")
    return d


def fill(html, d):
    def value(m):
        v = d
        for k in m[1].split("."):
            v = v[int(k)] if isinstance(v, list) else v[k]
        return f"{v:.{m[2]}f}" if m[2] else escape(str(v), quote=False)
    return re.sub(r"\{\{([\w.]+)(?:\|(\d))?\}\}", value, html)


def classes():
    used = " ".join(re.findall(r"""class(?:Name)?\s*=\s*["'`]([^"'`]*)""", (SRC / "page.html").read_text("utf-8") + (SRC / "charts.js").read_text("utf-8")))
    return hashlib.sha1((" ".join(sorted(set(used.split()))) + (HERE / "tailwind.config.js").read_text("utf-8")).encode()).hexdigest()[:12]


def read_mark(mark):
    return (SRC / "tailwind.css").read_text("utf-8").startswith(f"/* {mark} */")


def tailwind():
    r = subprocess.run(["npx", "--yes", "tailwindcss@3.4.17", "-c", str(HERE / "tailwind.config.js"), "-i", "-", "--minify"],
                       input="@tailwind base;@tailwind components;@tailwind utilities;", capture_output=True, text=True)
    if r.returncode or "box-sizing" not in r.stdout:
        sys.exit("Tailwind lỗi:\n" + r.stderr)
    (SRC / "tailwind.css").write_text(f"/* {classes()} */\n{r.stdout.strip()}\n", "utf-8")


def build():
    if not read_mark(classes()):
        sys.exit("Class hoặc màu Tailwind đã đổi: chạy  python3 build.py --tailwind")
    d, read = load(), lambda p: (SRC / p).read_text("utf-8").rstrip("\n")
    page = fill(read("page.html"), d)
    parts = {
        "style.css": read("style.css"),
        "tailwind.css": read("tailwind.css").split("\n", 1)[1],
        "data.json": "const TRADE = " + json.dumps(d, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + ";",
        "charts.js": read("charts.js"),
        "pie": "\n\n".join(read(f"pie/{n}.js") for n in PIE if (SRC / f"pie/{n}.js").exists()),
    }
    for name, text in parts.items():
        mark = f"/*@{name}@*/"
        if page.count(mark) != 1:
            sys.exit(f"page.html phải có đúng một {mark}")
        page = page.replace(mark, text)
    if "{{" in re.sub(r"<script.*?</script>|<style.*?</style>", "", page, flags=re.S):
        sys.exit("còn {{...}} chưa điền")
    return page + "\n"


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--tailwind"]
    if "--tailwind" in sys.argv:
        tailwind()
    beside = HERE / "index.html"
    out = Path(args[0]) if args else beside if beside.exists() else HERE.parent / "Xuất nhập khẩu.html"
    html = build()
    out.write_text(html, "utf-8")
    print(f"{out.name}: {len(html.encode()) // 1024} KB")
