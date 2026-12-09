"""Prepare Android identity from the selected profile, before cap add.
Does not copy or migrate user data. Run in a disposable build checkout.
"""
import json,re,sys
from pathlib import Path
p=Path("core/js/profile.js")
selected=sys.argv[1] if len(sys.argv)>1 else "vierge"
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
if selected in ("maggy","maggy-test"):
    import shutil
    source = Path("profiles/maggy/assets")
    for folder in ("logos", "plans", "pwa"):
        assert (source / folder).is_dir(), folder
        shutil.copytree(source / folder, Path("core/images") / folder,
                        dirs_exist_ok=True)
# Other profiles may supply their own plans; copy only explicitly declared files.
if selected not in ("maggy","maggy-test"):
    for asset in set(profile["planFiles"].values()):
        relative=Path(asset.split("?",1)[0])
        assert relative.parts[:2]==("images","plans") and ".." not in relative.parts, asset
        original=Path("profiles",selected,"assets","plans",*relative.parts[2:])
        assert original.is_file(), original
        destination=Path("core")/relative
        destination.parent.mkdir(parents=True,exist_ok=True)
        shutil.copyfile(original,destination)
        assert destination.read_bytes()==original.read_bytes(), destination
# Render neutral artwork only in the disposable selected-profile build.
if selected not in ("maggy","maggy-test"):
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
shell.extend("./"+asset for asset in sorted(set(profile["planFiles"].values())))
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
# Fail the build if an unrelated floor plan remains in the assembled web root.
expected_plans={Path(asset.split("?",1)[0]) for asset in profile["planFiles"].values()}
actual_plans={path.relative_to("core") for path in Path("core/images/plans").rglob("*") if path.is_file()}
assert actual_plans==expected_plans, (selected, actual_plans, expected_plans)
if selected in ("maggy","maggy-test"):
    for folder in ("logos","plans","pwa"):
        for original in (Path("profiles/maggy/assets")/folder).rglob("*"):
            if original.is_file():
                assembled=Path("core/images")/original.relative_to("profiles/maggy/assets")
                assert assembled.read_bytes()==original.read_bytes(), assembled
else:
    for folder in ("logos","pwa"):
        for assembled in (Path("core/images")/folder).rglob("*.png"):
            original=Path("profiles/maggy/assets")/assembled.relative_to("core/images")
            if original.is_file():
                assert assembled.read_bytes()!=original.read_bytes(), assembled
print("Profile asset isolation verified:",selected)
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
