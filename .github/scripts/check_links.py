"""Fail if any local href/src in the HTML files points to a missing file."""
import pathlib, re, sys

root = pathlib.Path(__file__).resolve().parents[2]
bad = []
for page in root.rglob("*.html"):
    if any(p in page.parts for p in (".git", ".github", "node_modules")):
        continue
    for ref in re.findall(r'(?:href|src)="([^"#?]+)', page.read_text(encoding="utf-8")):
        if re.match(r"^(https?:|mailto:|tel:|data:|//)", ref):
            continue
        target = (root / ref.lstrip("/")) if ref.startswith("/") else (page.parent / ref)
        if target.is_dir():
            target = target / "index.html"
        if not target.exists():
            bad.append(f"{page.relative_to(root)}: {ref}")
if bad:
    print("Missing local files:\n" + "\n".join(bad))
    sys.exit(1)
print("All local links resolve.")
