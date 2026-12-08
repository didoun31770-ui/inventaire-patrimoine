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
