import os
import shutil
import subprocess

BUILD_DIR = "/tmp/android-build"
PLATFORM_JAR = "/usr/lib/android-sdk/platforms/android-23/android.jar"
OUT_APK_PUBLIC = "/app/applet/public/shadow-ascension.apk"
OUT_APK_ROOT = "/app/applet/shadow-ascension.apk"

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
    android:versionCode="1"
    android:versionName="1.0.0">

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
    </application>
</manifest>
"""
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

print("4. Writing MainActivity.java...")
java_code = """package com.shadowascension.hunter;

import android.app.Activity;
import android.os.Bundle;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.graphics.Color;

public class MainActivity extends Activity {
    private WebView webView;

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
        settings.setUserAgentString(settings.getUserAgentString() + " ShadowAscensionHunter/1.0");

        webView.setWebViewClient(new WebViewClient());
        webView.setWebChromeClient(new WebChromeClient());

        webView.loadUrl("file:///android_asset/www/index.html");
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
"""
with open(f"{BUILD_DIR}/src/com/shadowascension/hunter/MainActivity.java", "w") as f:
    f.write(java_code)

print("5. Copying dist files to assets/www/...")
if os.path.exists(f"{BUILD_DIR}/assets/www"):
    shutil.rmtree(f"{BUILD_DIR}/assets/www")
shutil.copytree(
    "/app/applet/dist",
    f"{BUILD_DIR}/assets/www",
    ignore=shutil.ignore_patterns("*.apk", "*.idsig"),
)
shutil.copy("/app/applet/src/assets/images/quest_complete_crest_1795696554620.jpg", f"{BUILD_DIR}/res/drawable-hdpi/icon.jpg")

# Adjust index.html to use relative paths for local file:/// loading
with open(f"{BUILD_DIR}/assets/www/index.html", "r") as f:
    html = f.read()

html = html.replace('src="/assets/', 'src="./assets/')
html = html.replace('href="/assets/', 'href="./assets/')
html = html.replace('href="/manifest.webmanifest"', 'href="./manifest.webmanifest"')
html = html.replace('href="/icon.svg"', 'href="./icon.svg"')

with open(f"{BUILD_DIR}/assets/www/index.html", "w") as f:
    f.write(html)

print("6. Compiling Android resources with aapt...")
subprocess.run([
    "aapt", "package", "-f", "-m",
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
    f"{BUILD_DIR}/src/com/shadowascension/hunter/MainActivity.java"
], check=True)

print("8. Converting to Dalvik bytecode (classes.dex)...")
subprocess.run([
    "/usr/bin/dalvik-exchange", "--dex",
    f"--output={BUILD_DIR}/bin/classes.dex",
    f"{BUILD_DIR}/obj"
], check=True)

print("9. Packaging APK package with aapt...")
subprocess.run([
    "aapt", "package", "-f",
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
    "zipalign", "-f", "-v", "-p", "4",
    f"{BUILD_DIR}/bin/shadow-ascension.unsigned.apk",
    f"{BUILD_DIR}/bin/shadow-ascension.aligned.apk"
], check=True)

print("12. Creating release keystore if not exists...")
keystore_path = f"{BUILD_DIR}/release.keystore"
if not os.path.exists(keystore_path):
    subprocess.run([
        "keytool", "-genkeypair", "-v",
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
subprocess.run([
    "apksigner", "sign",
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
    "apksigner", "verify", "--verbose", OUT_APK_PUBLIC
], check=True)

apk_size = os.path.getsize(OUT_APK_PUBLIC) / (1024 * 1024)
print(f"SUCCESS! APK generated at {OUT_APK_PUBLIC} and {OUT_APK_ROOT} (Size: {apk_size:.2f} MB)")
