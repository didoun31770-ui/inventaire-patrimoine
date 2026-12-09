from pathlib import Path
import shutil
root = Path("android/app/src/main/res")
source = Path("maggy/images/pwa")
for density, size in {"mdpi":48,"hdpi":72,"xhdpi":96,"xxhdpi":144,"xxxhdpi":192}.items():
    dest = root / ("mipmap-" + density)
    dest.mkdir(parents=True, exist_ok=True)
    for name in ("ic_launcher.png", "ic_launcher_round.png"):
        shutil.copyfile(source / f"icon-{size}.png", dest / name)
# Use the approved complete artwork rather than Capacitor's default adaptive layers.
for path in root.glob("mipmap-anydpi*/ic_launcher*.xml"):
    path.unlink()

# Android 12+ splash: retain the approved launcher artwork and give it
# a dedicated, inset drawable on a uniform cream background.
import xml.etree.ElementTree as ET
ns = "http://schemas.android.com/apk/res/android"
ET.register_namespace("android", ns)
drawable = root / "drawable"
drawable.mkdir(exist_ok=True)
(drawable / "inventory_splash_icon.xml").write_text(
    '<inset xmlns:android="http://schemas.android.com/apk/res/android" '
    'android:drawable="@mipmap/ic_launcher" android:inset="24dp"/>\n'
)
styles = root / "values/styles.xml"
tree = ET.parse(styles)
launch = next((e for e in tree.getroot().findall("style") if e.get("name") == "AppTheme.NoActionBarLaunch"), None)
assert launch is not None, "Launch theme missing"
# API 31 attributes belong in a version-qualified theme override.
v31 = root / "values-v31"
v31.mkdir(exist_ok=True)
target = v31 / "inventory_splash.xml"
resources = ET.Element("resources")
import copy
theme = copy.deepcopy(launch)
resources.append(theme)
for name, value in {
    "android:windowSplashScreenBackground": "#F4F0E8",
    "android:windowSplashScreenAnimatedIcon": "@drawable/inventory_splash_icon",
    "android:windowSplashScreenIconBackgroundColor": "#F4F0E8",
    "windowSplashScreenBackground": "#F4F0E8",
    "windowSplashScreenAnimatedIcon": "@drawable/inventory_splash_icon",
}.items():
    for item in list(theme):
        if item.get("name") == name:
            theme.remove(item)
    ET.SubElement(theme, "item", {"name": name}).text = value
ET.ElementTree(resources).write(target, encoding="utf-8", xml_declaration=True)
