"""Prepare Android identity from the selected profile, before cap add.
Does not copy or migrate user data. Run in a disposable build checkout.
"""
import json,re,sys
from pathlib import Path
p=Path("core/js/profile.js")
selected=sys.argv[1] if len(sys.argv)>1 else "maggy"
assert re.fullmatch(r"[a-z0-9_-]+",selected)
source=Path("profiles",selected,"profile.json")
if not source.is_file():
    source=Path("profiles",selected+".json")
profile=json.loads(source.read_text())
assert profile["id"]==selected
p.write_text("window.InventoryProfile = "+json.dumps(profile,ensure_ascii=False,indent=2)+";\n")
# Assemble profile-specific artwork into the disposable web root.
import shutil
for folder in ('logos','plans','pwa'):
    target=Path('core/images')/folder
    if target.exists():
        shutil.rmtree(target)
    target.mkdir(parents=True)
if profile["id"] == "maggy":
    import shutil
    source = Path("profiles/maggy/assets")
    for folder in ("logos", "plans", "pwa"):
        assert (source / folder).is_dir(), folder
        shutil.copytree(source / folder, Path("core/images") / folder,
                        dirs_exist_ok=True)
# Render neutral artwork only in the disposable selected-profile build.
if profile["id"] != "maggy":
    import subprocess
    artwork = Path("assets/vierge/identity.svg")
    targets = {Path("core/images/logos/logo.png"): 512,
               Path("core/images/logos/favicon.png"): 48,
               Path("core/images/pwa/icon.png"): 512,
               Path("core/images/pwa/icon-maskable-512.png"): 512}
    targets.update({Path(f"core/images/pwa/icon-{n}.png"): n
                    for n in (48,72,96,128,144,152,180,192,384,512,1024)})
    for target, size in targets.items():
        subprocess.run(["rsvg-convert", "-w", str(size), "-h", str(size),
                        "-o", str(target), str(artwork)], check=True)
        assert target.read_bytes().startswith(b"\x89PNG\r\n\x1a\n"), target
# Assemble the offline shell for the selected profile, not the castle.
worker=Path("core/sw.js")
worker_text=worker.read_text()
worker_text,n=re.subn(r"const PROFILE_ID='[a-z0-9_-]+';",f"const PROFILE_ID='{selected}';",worker_text,count=1)
assert n==1
shell_match=re.search(r"const SHELL=(\[.*?\]);",worker_text)
assert shell_match
shell=json.loads(shell_match.group(1))
shell=[asset for asset in shell if not asset.startswith("./images/plans/")]
shell.extend("./"+asset for asset in profile["planFiles"].values())
for asset in shell:
    assert (Path("core")/asset.split("?",1)[0]).exists(),asset
worker_text=worker_text[:shell_match.start(1)]+json.dumps(shell)+worker_text[shell_match.end(1):]
worker.write_text(worker_text)
app_id=profile["androidId"]
assert re.fullmatch(r"[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*){2,}",app_id)
assert profile["appName"].strip()
assert profile["archivePrefix"]==re.sub(r"[^A-Za-z0-9_-]+","-",profile["appName"])
for asset in [*profile["assets"].values(),*profile["planFiles"].values()]:
    path=Path(asset.split("?",1)[0])
    assert not path.is_absolute() and ".." not in path.parts
    assert (Path("core")/path).is_file(),asset
config=Path("capacitor.config.json")
c=json.loads(config.read_text())
c.update(appId=app_id,appName=profile["appName"])
config.write_text(json.dumps(c,ensure_ascii=False,indent=2)+"\n")
manifest=Path("core/manifest.webmanifest")
m=json.loads(manifest.read_text())
m.update(name=profile["appName"],short_name=profile["appName"])
manifest.write_text(json.dumps(m,ensure_ascii=False,indent=2)+"\n")
for java in Path("native/android").glob("*.java"):
    source=java.read_text()
    source,n=re.subn(r"(?m)^package [\w.]+;",f"package {app_id};",source,count=1)
    assert n==1,java
    java.write_text(source)
print("Android identity prepared:",app_id)
