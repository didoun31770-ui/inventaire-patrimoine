"""Validate profile identities without assembling or reading user data."""
import json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
profiles={}
for path in sorted((root/"profiles").glob("*/profile.json"))+sorted((root/"profiles").glob("*.json")):
    p=json.loads(path.read_text())
    assert p["id"] not in profiles, path
    assert p["id"]==(path.parent.name if path.name=="profile.json" else path.stem), path
    profiles[p["id"]]=p
assert {"maggy","vierge","bruno","jalberterie"}<=profiles.keys()
for key in ("androidId","databaseName","storageFolder","archivePrefix"):
    values=[p[key].strip().casefold() for p in profiles.values()]
    assert all(values) and len(values)==len(set(values)), key
assert profiles["maggy"]["androidId"]=="fr.savignac.inventaire.maggy"
assert profiles["maggy"]["databaseName"]=="inventaire-maggy"
assert profiles["maggy"]["storageFolder"]=="Inventaire Maggy"
for name,p in profiles.items():
    assert "none" in p["ownerLabels173"]
    assert set(p["defaultOwnerChoices"])<=p["ownerLabels173"].keys()
    assert p["legacyCastleMigrations"]==(name in ("maggy","maggy-test"))
    for value in [*p["assets"].values(),*p["planFiles"].values()]:
        path=Path(value.split("?",1)[0])
        assert not path.is_absolute() and ".." not in path.parts and ":" not in value, value
    if name not in ("maggy","maggy-test"):
        assert not p["renaissancePolys"] and not p["archPolys"], name
print("Profile identities verified:", ", ".join(sorted(profiles)))
