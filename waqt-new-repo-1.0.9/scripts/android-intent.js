// بيضيف intent-filter بتاع الرجوع من دخول جوجل (com.waqtelmozakra.app://auth) جوه MainActivity
const fs = require("fs");
const f = "android/app/src/main/AndroidManifest.xml";
let x = fs.readFileSync(f, "utf8");
const has = s => s.includes('android:scheme="com.waqtelmozakra.app"');
if (!has(x)) {
  const filter = `            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="com.waqtelmozakra.app" android:host="auth" />
            </intent-filter>
`;
  x = x.replace("</activity>", filter + "        </activity>");
  fs.writeFileSync(f, x);
}
if (!has(fs.readFileSync(f, "utf8"))) { console.error("intent-filter مش اتضاف"); process.exit(1); }
console.log("intent-filter ✔");
