from pathlib import Path
p=Path("android/app/src/main/AndroidManifest.xml")
s=p.read_text()
if 'android.permission.CAMERA' not in s:
    s=s.replace('<application', '<uses-permission android:name="android.permission.CAMERA" />\n    <application',1)
if 'android.permission.RECORD_AUDIO' not in s:
    s=s.replace('<application', '<uses-permission android:name="android.permission.RECORD_AUDIO" />\n    <application',1)
if 'android.permission.REQUEST_INSTALL_PACKAGES' not in s:
    s=s.replace('<application', '<uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />\n    <application',1)
p.write_text(s)
p=Path("android/app/src/main/res/values/styles.xml")
s=p.read_text()
s=s.replace('</style>', '<item name="android:windowOptOutEdgeToEdgeEnforcement">true</item></style>')
p.write_text(s)

p=Path("android/app/src/main/res/xml/file_paths.xml")
import xml.etree.ElementTree as ET
tree=ET.parse(p)
root=tree.getroot()
if not any(e.tag=="cache-path" and e.get("path")=="maggy-updates/" for e in root):
    ET.SubElement(root,"cache-path",{"name":"maggy_updates","path":"maggy-updates/"})
tree.write(p,encoding="utf-8",xml_declaration=True)

# Harmonise the native launch background with the PWA manifest.
import json
background = json.loads(Path("maggy/manifest.webmanifest").read_text())["background_color"]
res = Path("android/app/src/main/res")
for styles in res.glob("values*/styles.xml"):
    tree = ET.parse(styles)
    for style in tree.getroot().findall("style"):
        if "NoActionBarLaunch" not in style.get("name", ""):
            continue
        for name in ("windowSplashScreenBackground", "android:windowBackground"):
            item = next((e for e in style.findall("item") if e.get("name") == name), None)
            if item is None:
                item = ET.SubElement(style, "item", {"name": name})
            item.text = background
    tree.write(styles, encoding="utf-8", xml_declaration=True)
