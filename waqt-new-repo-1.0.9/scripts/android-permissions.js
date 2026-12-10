// بيضيف أذونات الموقع والمايك والكاميرا في AndroidManifest
const fs = require("fs");
const f = "android/app/src/main/AndroidManifest.xml";
let x = fs.readFileSync(f, "utf8");
const perms = ["ACCESS_COARSE_LOCATION","ACCESS_FINE_LOCATION","RECORD_AUDIO","MODIFY_AUDIO_SETTINGS","CAMERA","POST_NOTIFICATIONS"];
const add = perms.filter(p => !x.includes(`android.permission.${p}`)).map(p => `    <uses-permission android:name="android.permission.${p}" />`).join("\n");
x = x.replace("</manifest>", add + "\n</manifest>");
fs.writeFileSync(f, x);
console.log("permissions ✔");
