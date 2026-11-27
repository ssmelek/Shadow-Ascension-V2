"""
SHADOW ASCENSION — Android APK Builder
Wraps the built web app (dist/) into a signed offline APK.

Environment overrides:
  SA_APPLET_DIR    applet root containing dist/ and public/  (default: /app/applet)
  SA_VERSION_CODE  Android versionCode                       (default: 2)
  SA_VERSION_NAME  Android versionName                       (default: 1.0.0)
  SA_PLATFORM_JAR  absolute path to android.jar              (default: auto-detect
                   under /usr/lib/android-sdk/platforms/)

Requires on PATH: aapt, javac, dx (or dalvik-exchange), zipalign, apksigner,
                  keytool, zip
"""
import base64
import glob
import os
import shutil
import subprocess
import sys

BUILD_DIR = "/tmp/android-build"

# --- Robust toolchain discovery -------------------------------------------------
def find_platform_jar() -> str:
    """Resolve android.jar: explicit env override > highest installed platform."""
    env_jar = os.environ.get("SA_PLATFORM_JAR")
    if env_jar and os.path.isfile(env_jar):
        return env_jar
    candidates = sorted(
        glob.glob("/usr/lib/android-sdk/platforms/android-*/android.jar"),
        key=lambda p: int(p.split("android-")[1].split("/")[0]),
    )
    if candidates:
        return candidates[-1]
    # AI Studio / Cloud Build legacy layout
    legacy = "/usr/lib/android-sdk/platforms/android-23/android.jar"
    if os.path.exists(legacy):
        return legacy
    sys.exit(
        "FATAL: no android.jar found. Set SA_PLATFORM_JAR to an absolute path, "
        "or install the Android SDK platforms package under /usr/lib/android-sdk/."
    )

def find_tool(name: str, fallback: str | None = None) -> str:
    """Resolve a build tool: /usr/bin/<name> > PATH <name> > PATH <fallback>.

    Debian ships the dx tool as 'dalvik-exchange'; Google's official
    build-tools ship it as 'dx'. Accepting both lets the script run against
    either toolchain without code changes.
    """
    for candidate in (name, fallback):
        if candidate is None:
            continue
        legacy = f"/usr/bin/{candidate}"
        if os.path.exists(legacy):
            return legacy
        path = shutil.which(candidate)
        if path:
            return path
    names = name if fallback is None else f"'{name}' or '{fallback}'"
    sys.exit(f"FATAL: required build tool {names} not found on PATH.")

PLATFORM_JAR = find_platform_jar()
AAPT = find_tool("aapt")
DEX = find_tool("dalvik-exchange", "dx")
ZIPALIGN = find_tool("zipalign")
APKSIGNER = find_tool("apksigner")
KEYTOOL = shutil.which("keytool") or "keytool"

APPLET_DIR = os.environ.get("SA_APPLET_DIR", "/app/applet")
VERSION_CODE = os.environ.get("SA_VERSION_CODE", "2")
VERSION_NAME = os.environ.get("SA_VERSION_NAME", "1.0.0")

OUT_APK_PUBLIC = f"{APPLET_DIR}/public/shadow-ascension.apk"
OUT_APK_ROOT = f"{APPLET_DIR}/shadow-ascension.apk"

# Fallback launcher icon (generated 192x192 crest) used when the source image
# is absent, so the build never dies on a missing asset.
_ICON_B64 = "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAARCAAIAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDhKKKKoR//2Q=="

def ensure_fallback_icon(target_dir: str) -> None:
    """Write the launcher icon; prefer the repo crest if it exists."""
    crest = f"{APPLET_DIR}/src/assets/images/quest_complete_crest_1795696554620.jpg"
    os.makedirs(target_dir, exist_ok=True)
    if os.path.exists(crest):
        shutil.copy(crest, os.path.join(target_dir, "icon.jpg"))
    else:
        print(f"NOTE: {crest} not found — using generated fallback icon.")
        with open(os.path.join(target_dir, "icon.jpg"), "wb") as f:
            f.write(base64.b64decode(_ICON_B64))

print("1. Preparing directories...")
os.makedirs(f"{BUILD_DIR}/src/com/shadowascension/hunter", exist_ok=True)
os.makedirs(f"{BUILD_DIR}/res/values", exist_ok=True)
os.makedirs(f"{BUILD_DIR}/res/drawable-hdpi", exist_ok=True)
os.makedirs(f"{BUILD_DIR}/bin", exist_ok=True)
os.makedirs(f"{BUILD_DIR}/obj", exist_ok=True)
os.makedirs(f"{BUILD_DIR}/assets/www", exist_ok=True)

print("2. Writing AndroidManifest.xml...")
manifest = """<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.shadowascension.hunter"
    android:versionCode="{version_code}"
    android:versionName="{version_name}">

    <uses-sdk android:minSdkVersion="21" android:targetSdkVersion="33" />

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.VIBRATE" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />

    <application
        android:label="@string/app_name"
        android:icon="@drawable/icon"
        android:hardwareAccelerated="true"
        android:allowBackup="true"
        android:supportsRtl="true"
        android:theme="@android:style/Theme.NoTitleBar.Fullscreen">
        <activity
            android:name=".MainActivity"
            android:label="@string/app_name"
            android:configChanges="orientation|keyboardHidden|screenSize|screenLayout"
            android:screenOrientation="portrait"
            android:windowSoftInputMode="adjustResize"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- 4x2 Daily Quest home-screen widget -->
        <receiver
            android:name=".QuestWidgetProvider"
            android:exported="false">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/widget_daily_quest_info" />
        </receiver>
    </application>
</manifest>
""".format(version_code=VERSION_CODE, version_name=VERSION_NAME)
with open(f"{BUILD_DIR}/AndroidManifest.xml", "w") as f:
    f.write(manifest)

print("3. Writing strings.xml...")
strings = """<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Shadow Ascension</string>
</resources>
"""
with open(f"{BUILD_DIR}/res/values/strings.xml", "w") as f:
    f.write(strings)

print("3.5. Writing widget resources (4x2 Daily Quest card)...")
os.makedirs(f"{BUILD_DIR}/res/xml", exist_ok=True)
os.makedirs(f"{BUILD_DIR}/res/layout", exist_ok=True)
os.makedirs(f"{BUILD_DIR}/res/drawable", exist_ok=True)

widget_info = """<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="250dp"
    android:minHeight="110dp"
    android:targetCellWidth="4"
    android:targetCellHeight="2"
    android:updatePeriodMillis="1800000"
    android:initialLayout="@layout/widget_daily_quest"
    android:resizeMode="horizontal|vertical"
    android:widgetCategory="home_screen">
</appwidget-provider>
"""
with open(f"{BUILD_DIR}/res/xml/widget_daily_quest_info.xml", "w") as f:
    f.write(widget_info)

widget_bg = """<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#F20D1420" />
    <corners android:radius="18dp" />
    <stroke android:width="1dp" android:color="#29384A" />
</shape>
"""
with open(f"{BUILD_DIR}/res/drawable/widget_bg.xml", "w") as f:
    f.write(widget_bg)

widget_button = """<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#1688E8" />
    <corners android:radius="12dp" />
</shape>
"""
with open(f"{BUILD_DIR}/res/drawable/widget_button.xml", "w") as f:
    f.write(widget_button)

widget_layout = """<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical"
    android:background="@drawable/widget_bg"
    android:padding="12dp">

    <TextView
        android:id="@+id/widget_label"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="SYSTEM QUEST"
        android:textColor="#37B7FF"
        android:textSize="10sp"
        android:letterSpacing="0.18"
        android:fontFamily="sans-serif-medium" />

    <TextView
        android:id="@+id/widget_title"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="4dp"
        android:text="Daily Quest"
        android:textColor="#F5F8FC"
        android:textSize="16sp"
        android:textStyle="bold"
        android:maxLines="1"
        android:ellipsize="end" />

    <TextView
        android:id="@+id/widget_meta"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="2dp"
        android:text="Open Shadow Ascension to sync"
        android:textColor="#B7C3D2"
        android:textSize="11sp"
        android:maxLines="1"
        android:ellipsize="end" />

    <TextView
        android:id="@+id/widget_cta"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="10dp"
        android:background="@drawable/widget_button"
        android:gravity="center"
        android:paddingTop="9dp"
        android:paddingBottom="9dp"
        android:text="START QUEST"
        android:textColor="#F5F8FC"
        android:textSize="12sp"
        android:textStyle="bold"
        android:letterSpacing="0.14" />
</LinearLayout>
"""
with open(f"{BUILD_DIR}/res/layout/widget_daily_quest.xml", "w") as f:
    f.write(widget_layout)

quest_widget_java = """package com.shadowascension.hunter;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.widget.RemoteViews;

import org.json.JSONObject;

public class QuestWidgetProvider extends AppWidgetProvider {

    private static final String PREFS = "shadow_system_widget";

    public static void updateAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        ComponentName comp = new ComponentName(context, QuestWidgetProvider.class);
        int[] ids = manager.getAppWidgetIds(comp);
        if (ids == null || ids.length == 0) return;
        RemoteViews views = buildViews(context);
        for (int id : ids) {
            manager.updateAppWidget(id, views);
        }
    }

    static RemoteViews buildViews(Context context) {
        RemoteViews rv = new RemoteViews(context.getPackageName(), R.layout.widget_daily_quest);

        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String raw = prefs.getString("widget_json", null);

        // Tapping anywhere on the card opens the app on the Home tab.
        Intent launch = new Intent(context, MainActivity.class);
        launch.putExtra("sa_navigate", "home");
        launch.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(
            context, 1001, launch,
            PendingIntent.FLAG_UPDATE_CURRENT | 0x04000000 /* FLAG_IMMUTABLE, API 23+ */);
        rv.setOnClickPendingIntent(R.id.widget_root, pi);

        int cTitle = Color.parseColor("#F5F8FC");
        int cMeta = Color.parseColor("#B7C3D2");
        int cAccent = Color.parseColor("#37B7FF");
        int cGreen = Color.parseColor("#36D399");
        int cGold = Color.parseColor("#F6B84A");
        int cBlueBtn = Color.parseColor("#1688E8");
        int cGreenBtn = Color.parseColor("#36D399");

        if (raw == null || raw.isEmpty()) {
            rv.setTextViewText(R.id.widget_label, "SYSTEM QUEST");
            rv.setTextColor(R.id.widget_label, cAccent);
            rv.setTextViewText(R.id.widget_title, "Awaiting System Sync");
            rv.setTextColor(R.id.widget_title, cTitle);
            rv.setTextViewText(R.id.widget_meta, "Open Shadow Ascension to sync your daily quest");
            rv.setTextColor(R.id.widget_meta, cMeta);
            rv.setTextViewText(R.id.widget_cta, "OPEN APP");
            rv.setTextColor(R.id.widget_cta, cTitle);
            rv.setInt(R.id.widget_cta, "setBackgroundColor", Color.TRANSPARENT);
            return rv;
        }

        try {
            JSONObject o = new JSONObject(raw);
            boolean done = o.optBoolean("done", false);
            boolean rest = o.optBoolean("rest", false);
            String title = o.optString("title", "Daily Quest");
            int minutes = o.optInt("minutes", 30);
            int xp = o.optInt("xp", 100);
            int exercises = o.optInt("exercises", 0);
            String rank = o.optString("rank", "E");
            int level = o.optInt("level", 1);

            if (done) {
                rv.setTextViewText(R.id.widget_label, "QUEST COMPLETE \u00b7 RANK " + rank);
                rv.setTextColor(R.id.widget_label, cGreen);
                rv.setTextViewText(R.id.widget_title, title);
                rv.setTextColor(R.id.widget_title, cTitle);
                rv.setTextViewText(R.id.widget_meta, "\u2713 Reward claimed \u00b7 Level " + level);
                rv.setTextColor(R.id.widget_meta, cGreen);
                rv.setTextViewText(R.id.widget_cta, "VIEW PROGRESS");
                rv.setTextColor(R.id.widget_cta, Color.parseColor("#070B12"));
                rv.setInt(R.id.widget_cta, "setBackgroundColor", cGreenBtn);
            } else if (rest) {
                rv.setTextViewText(R.id.widget_label, "RECOVERY DAY \u00b7 RANK " + rank);
                rv.setTextColor(R.id.widget_label, Color.parseColor("#B69CFF"));
                rv.setTextViewText(R.id.widget_title, "Active Recovery & Mobility");
                rv.setTextColor(R.id.widget_title, cTitle);
                rv.setTextViewText(R.id.widget_meta, minutes + " MIN \u00b7 restore for tomorrow");
                rv.setTextColor(R.id.widget_meta, cMeta);
                rv.setTextViewText(R.id.widget_cta, "OPEN APP");
                rv.setTextColor(R.id.widget_cta, cTitle);
                rv.setInt(R.id.widget_cta, "setBackgroundColor", Color.parseColor("#1C2B3D"));
            } else {
                rv.setTextViewText(R.id.widget_label, "SYSTEM QUEST \u00b7 RANK " + rank);
                rv.setTextColor(R.id.widget_label, cAccent);
                rv.setTextViewText(R.id.widget_title, title);
                rv.setTextColor(R.id.widget_title, cTitle);
                rv.setTextViewText(R.id.widget_meta,
                    minutes + " MIN \u00b7 +" + xp + " XP"
                    + (exercises > 0 ? " \u00b7 " + exercises + " EXERCISES" : ""));
                rv.setTextColor(R.id.widget_meta, cMeta);
                rv.setTextViewText(R.id.widget_cta, "START QUEST");
                rv.setTextColor(R.id.widget_cta, cTitle);
                rv.setInt(R.id.widget_cta, "setBackgroundColor", cBlueBtn);
            }
        } catch (Exception e) {
            rv.setTextViewText(R.id.widget_title, "Shadow Ascension");
            rv.setTextViewText(R.id.widget_meta, "Open the app to sync");
        }
        return rv;
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        RemoteViews views = buildViews(context);
        for (int id : ids) {
            manager.updateAppWidget(id, views);
        }
    }
}
"""
with open(f"{BUILD_DIR}/src/com/shadowascension/hunter/QuestWidgetProvider.java", "w") as f:
    f.write(quest_widget_java)

print("4. Writing MainActivity.java...")
java_code = """package com.shadowascension.hunter;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.graphics.Color;

public class MainActivity extends Activity {
    private WebView webView;

    /** JS bridge: the web app pushes widget snapshots; native renders them. */
    public class SystemBridge {
        @JavascriptInterface
        public void pushWidgetData(String json) {
            if (json == null || json.isEmpty()) return;
            getSharedPreferences("shadow_system_widget", MODE_PRIVATE)
                .edit()
                .putString("widget_json", json)
                .apply();
            QuestWidgetProvider.updateAll(MainActivity.this);
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().setFlags(
            WindowManager.LayoutParams.FLAG_FULLSCREEN,
            WindowManager.LayoutParams.FLAG_FULLSCREEN
        );

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#070B12"));
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setAllowFileAccessFromFileURLs(true);
        settings.setAllowUniversalAccessFromFileURLs(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUserAgentString(settings.getUserAgentString() + " ShadowAscensionHunter/" + "{version_name}");

        webView.setWebViewClient(new WebViewClient());
        webView.setWebChromeClient(new WebChromeClient());
        webView.addJavascriptInterface(new SystemBridge(), "ShadowSystemBridge");

        // Deep-link support: widget taps land here with sa_navigate=home.
        String url = "file:///android_asset/www/index.html";
        Intent launchIntent = getIntent();
        String navigate = launchIntent != null ? launchIntent.getStringExtra("sa_navigate") : null;
        if (navigate != null && !navigate.isEmpty()) {
            url += "#" + navigate;
        }
        webView.loadUrl(url);
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
""".replace("{version_name}", VERSION_NAME)
with open(f"{BUILD_DIR}/src/com/shadowascension/hunter/MainActivity.java", "w") as f:
    f.write(java_code)

print("5. Copying dist files to assets/www/...")
if os.path.exists(f"{BUILD_DIR}/assets/www"):
    shutil.rmtree(f"{BUILD_DIR}/assets/www")
shutil.copytree(
    f"{APPLET_DIR}/dist",
    f"{BUILD_DIR}/assets/www",
    ignore=shutil.ignore_patterns("*.apk", "*.idsig"),
)

# Strip the service-worker registration for the file:// APK shell — workers
# cannot run on file:// URLs; the Offline Archive already covers persistence.
with open(f"{BUILD_DIR}/assets/www/index.html", "r") as f:
    html = f.read()

# Adjust index.html to use relative paths for local file:/// loading
html = html.replace('src="/assets/', 'src="./assets/')
html = html.replace('href="/assets/', 'href="./assets/')
html = html.replace('href="/manifest.webmanifest"', 'href="./manifest.webmanifest"')
html = html.replace('href="/icon.svg"', 'href="./icon.svg"')
html = html.replace('href="/sw.js"', 'href="./sw.js"')

with open(f"{BUILD_DIR}/assets/www/index.html", "w") as f:
    f.write(html)

ensure_fallback_icon(f"{BUILD_DIR}/res/drawable-hdpi")

print("6. Compiling Android resources with aapt...")
subprocess.run([
    AAPT, "package", "-f", "-m",
    "-J", f"{BUILD_DIR}/src",
    "-M", f"{BUILD_DIR}/AndroidManifest.xml",
    "-S", f"{BUILD_DIR}/res",
    "-I", PLATFORM_JAR
], check=True)

print("7. Compiling Java code with javac...")
subprocess.run([
    "javac", "-source", "1.8", "-target", "1.8",
    "-bootclasspath", PLATFORM_JAR,
    "-cp", PLATFORM_JAR,
    "-d", f"{BUILD_DIR}/obj",
    f"{BUILD_DIR}/src/com/shadowascension/hunter/R.java",
    f"{BUILD_DIR}/src/com/shadowascension/hunter/MainActivity.java",
    f"{BUILD_DIR}/src/com/shadowascension/hunter/QuestWidgetProvider.java"
], check=True)

print("8. Converting to Dalvik bytecode (classes.dex)...")
subprocess.run([
    DEX, "--dex",
    f"--output={BUILD_DIR}/bin/classes.dex",
    f"{BUILD_DIR}/obj"
], check=True)

print("9. Packaging APK package with aapt...")
subprocess.run([
    AAPT, "package", "-f",
    "-M", f"{BUILD_DIR}/AndroidManifest.xml",
    "-S", f"{BUILD_DIR}/res",
    "-A", f"{BUILD_DIR}/assets",
    "-I", PLATFORM_JAR,
    "-F", f"{BUILD_DIR}/bin/shadow-ascension.unsigned.apk"
], check=True)

print("10. Adding classes.dex to APK...")
subprocess.run([
    "zip", "-uj", f"{BUILD_DIR}/bin/shadow-ascension.unsigned.apk",
    f"{BUILD_DIR}/bin/classes.dex"
], check=True)

print("11. Aligning APK with zipalign...")
subprocess.run([
    ZIPALIGN, "-f", "-v", "-p", "4",
    f"{BUILD_DIR}/bin/shadow-ascension.unsigned.apk",
    f"{BUILD_DIR}/bin/shadow-ascension.aligned.apk"
], check=True)

print("12. Creating release keystore if not exists...")
keystore_path = f"{BUILD_DIR}/release.keystore"
if not os.path.exists(keystore_path):
    subprocess.run([
        KEYTOOL, "-genkeypair", "-v",
        "-keystore", keystore_path,
        "-alias", "shadowascension",
        "-keyalg", "RSA",
        "-keysize", "2048",
        "-validity", "10000",
        "-storepass", "shadowascension",
        "-keypass", "shadowascension",
        "-dname", "CN=Shadow Ascension, OU=The Hunter System, O=Hunter, L=Seoul, ST=System, C=KR"
    ], check=True)

print("13. Signing APK with apksigner...")
os.makedirs(os.path.dirname(OUT_APK_PUBLIC), exist_ok=True)
subprocess.run([
    APKSIGNER, "sign",
    "--ks", keystore_path,
    "--ks-key-alias", "shadowascension",
    "--ks-pass", "pass:shadowascension",
    "--key-pass", "pass:shadowascension",
    "--out", OUT_APK_PUBLIC,
    f"{BUILD_DIR}/bin/shadow-ascension.aligned.apk"
], check=True)

# Also copy to root
shutil.copy(OUT_APK_PUBLIC, OUT_APK_ROOT)

print("14. Verifying signed APK...")
subprocess.run([
    APKSIGNER, "verify", "--verbose", OUT_APK_PUBLIC
], check=True)

apk_size = os.path.getsize(OUT_APK_PUBLIC) / (1024 * 1024)
print(f"SUCCESS! APK generated at {OUT_APK_PUBLIC} and {OUT_APK_ROOT} (Size: {apk_size:.2f} MB)")
