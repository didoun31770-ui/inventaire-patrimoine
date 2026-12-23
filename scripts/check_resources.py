import pathlib,re,sys
root=pathlib.Path(__file__).resolve().parents[1]/"maggy"
bad=[]
for p in root.rglob("*"):
    if not p.is_file() or p.suffix.lower() not in {".html",".css",".js",".mjs",".json",".svg",".webmanifest",".ts"}: continue
    s=p.read_text(encoding="utf-8")
    if re.search(r'data:image/[^\s"\x27<>;,]+(?:;[^\s"\x27<>,]*)?,',s,re.I) or re.search(r'[A-Za-z0-9+/]{512,}={0,2}',s):
        bad.append(str(p.relative_to(root)))
if bad:
    print("Embedded resource candidates:",*bad,sep="\n")
    sys.exit(1)
print("Resource check passed")
