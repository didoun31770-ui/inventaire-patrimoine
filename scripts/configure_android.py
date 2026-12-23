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
