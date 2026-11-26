#!/usr/bin/env python3
"""
SHADOW ASCENSION V2 — Hardened Offline APK Builder

Builds a fully-offline, signed, release-grade Android APK that wraps the Vite
web build (dist/) inside a WebView shell. The bundled assets never call a
remote origin, so installed Hunters receive the complete G-01..G-12 hardened
experience with zero network dependency.

Reproduction recipe (no Android Studio required):

1. Build the web bundle:
      DISABLE_HMR=true npm install --legacy-peer-deps
      DISABLE_HMR=true npm run build

2. Install a minimal command-line Android toolchain (no SDK manager needed):
      - build-tools r30 (aapt, dx, zipalign, apksigner) extracted from
        https://dl.google.com/android/repository/build-tools_r30-linux.zip
      - android.jar from
        https://dl.google.com/android/repository/platform-33_r02.zip
      - JDK 11+ (javac; JDK 17/21 both work, see note below)

3. Point the builder at the toolchain and run it:
      export SA_PLATFORM_JAR=/path/to/android.jar
      export PATH=/path/to/build-tools:$PATH
      python3 scripts/build_apk.py

Environment overrides (all optional):
      SA_PLATFORM_JAR  absolute path to the android.jar platform stub
      SA_APPLET_DIR    project root (defaults to the script's parent dir)

Tool resolution notes:
      - The platform jar is looked up via SA_PLATFORM_JAR first, then the
        standard Debian layout /usr/lib/android-sdk/platforms/*/, so the same
        script works on Google-zip toolchains and apt-installed SDKs.
      - dexer is resolved as dalvik-exchange (Debian dx alternative name)
        with a dx fallback, covering both packaging conventions.
      - With JDK 21 the -source/-target 1.8 flags emit "obsolete" warnings;
        this is expected and harmless. dex (build-tools r30) accepts the
        resulting Java 8 classfiles.

Output: public/shadow-ascension.apk (and a copy at the repo root) signed with
release key meta/shadow-release.keystore (created on first run, 10,000-day
validity). APK Signature Schemes v1, v2 and v3 are all applied and verified.
"""

import os
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

# ---------------------------------------------------------------------------
# Tool / platform discovery
# ---------------------------------------------------------------------------

def find_platform_jar() -> str:
    """Resolve the android.jar platform stub.

    Priority:
      1. SA_PLATFORM_JAR environment variable (explicit override)
      2. Standard Debian SDK layout: /usr/lib/android-sdk/platforms/*/android.jar
    """
    env_jar = os.environ.get("SA_PLATFORM_JAR")
    if env_jar and os.path.isfile(env_jar):
        return env_jar

    candidates = sorted(
        Path("/usr/lib/android-sdk/platforms").glob("*/android.jar"),
        key=lambda p: p.parent.name,
        reverse=True,
    )
    if candidates:
        return str(candidates[0])

    raise SystemExit(
        "No android.jar platform found. Set SA_PLATFORM_JAR to the absolute "
        "path of your platform android.jar (e.g. from platform-33_r02.zip)."
    )


def find_tool(name: str, fallback: str | None = None) -> str:
    """Resolve a build tool binary.

    Checks /usr/bin/<name> first (Debian SDK layout), then falls back to
    shutil.which() so tools supplied via PATH (Google build-tools zips) are
    found. Optional secondary name (e.g. dx for dalvik-exchange) is tried as
    a last resort.
    """
    for candidate in (name, fallback):
        if candidate is None:
            continue
        direct = Path("/usr/bin") / candidate
        if direct.is_file() and os.access(direct, os.X_OK):
            return str(direct)
        resolved = shutil.which(candidate)
        if resolved:
            return resolved
    raise SystemExit(
        f"Required tool '{name}' not found on PATH. "
        "Install Android build-tools or add its directory to $PATH."
    )


ROOT = Path(__file__).resolve().parent.parent
if os.environ.get("SA_APPLET_DIR"):
    ROOT = Path(os.environ["SA_APPLET_DIR"]).resolve()

BUILD = Path("/tmp/android-build")
DIST = ROOT / "dist"

PACKAGE = "com.shadowascension.hunter"
APP_LABEL = "Shadow Ascension"
VERSION_CODE = os.environ.get("SA_VERSION_CODE", "2")
VERSION_NAME = os.environ.get("SA_VERSION_NAME", "1.0.1")

PLATFORM_JAR = find_platform_jar()
AAPT = find_tool("aapt")
ZIPALIGN = find_tool("zipalign")
APKSIGNER = find_tool("apksigner")
DEX = find_tool("dalvik-exchange", "dx")  # Debian name first, Google dx fallback
JAVAC = find_tool("javac")

ANDROID_MANIFEST = f"""<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="{PACKAGE}"
    android:versionCode="{VERSION_CODE}"
    android:versionName="{VERSION_NAME}">

    <uses-sdk android:minSdkVersion="24" android:targetSdkVersion="33" />

    <!-- Fully offline build: no INTERNET permission is requested, honoring
         the offline-first mandate from FIXES.md (G-07 privacy hardening). -->

    <application
        android:label="{APP_LABEL}"
        android:icon="@drawable/icon"
        android:allowBackup="false"
        android:usesCleartextTraffic="false"
        android:theme="@android:style/Theme.DeviceDefault.NoActionBar">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|screenSize|keyboardHidden"
            android:screenOrientation="portrait">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
"""

STRINGS_XML = f"""<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">{APP_LABEL}</string>
</resources>
"""

MAIN_ACTIVITY_JAVA = f"""package {PACKAGE};

import android.annotation.SuppressLint;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/**
 * Offline WebView shell for Shadow Ascension V2.
 *
 * The entire hardened app (dist/) is bundled under assets/www/ and served via
 * file:// URLs; there is no remote origin, no cleartext traffic, and the app
 * never requests the INTERNET permission. The service worker registration is
 * stripped by the builder so runtime caching is deterministic inside the
 * WebView.
 */
public class MainActivity extends Activity {{

    private WebView webView;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {{
        super.onCreate(savedInstanceState);

        webView = new WebView(this);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);

        webView.setWebViewClient(new WebViewClient());
        webView.loadUrl("file:///android_asset/www/index.html");
    }}

    @Override
    public void onBackPressed() {{
        if (webView != null && webView.canGoBack()) {{
            webView.goBack();
        }} else {{
            super.onBackPressed();
        }}
    }}
}}
"""


def run(cmd, **kw):
    """Run a subprocess with readable failure output."""
    print("   $", " ".join(str(c) for c in cmd))
    result = subprocess.run([str(c) for c in cmd], **kw)
    if result.returncode != 0:
        sys.exit(f"Command failed ({result.returncode}): {' '.join(str(c) for c in cmd)}")
    return result


def main() -> None:
    print("1. Preparing directories...")
    if BUILD.exists():
        shutil.rmtree(BUILD)
    src = BUILD / "src" / PACKAGE.replace(".", "/")
    obj = BUILD / "obj"
    bin_dir = BUILD / "bin"
    assets_www = BUILD / "assets" / "www"
    for d in (src, obj, bin_dir, assets_www):
        d.mkdir(parents=True, exist_ok=True)

    print("2. Writing AndroidManifest.xml...")
    (BUILD / "AndroidManifest.xml").write_text(ANDROID_MANIFEST)

    print("3. Writing strings.xml...")
    res_values = BUILD / "res" / "values"
    res_values.mkdir(parents=True, exist_ok=True)
    (res_values / "strings.xml").write_text(STRINGS_XML)

    print("4. Writing MainActivity.java...")
    (src / "MainActivity.java").write_text(MAIN_ACTIVITY_JAVA)

    print("5. Copying dist files to assets/www/...")
    if not DIST.exists():
        sys.exit(
            "dist/ not found. Build the web app first: DISABLE_HMR=true npm run build"
        )
    shutil.copytree(DIST, assets_www, dirs_exist_ok=True)

    # Strip service worker registration from the bundled index.html so the
    # WebView shell controls caching deterministically.
    index_html = assets_www / "index.html"
    html = index_html.read_text()
    if "serviceWorker" in html:
        import re

        html = re.sub(
            r"<script>.*?serviceWorker.*?</script>", "", html, flags=re.DOTALL
        )
    index_html.write_text(html)

    print("6. Compiling Android resources with aapt...")
    run(
        [
            AAPT,
            "package",
            "-f",
            "-m",
            "-M",
            BUILD / "AndroidManifest.xml",
            "-S",
            BUILD / "res",
            "-I",
            PLATFORM_JAR,
            "-J",
            BUILD / "src",
        ]
    )

    print("7. Compiling Java code with javac...")
    run(
        [
            JAVAC,
            "-source", "1.8",
            "-target", "1.8",
            "-bootclasspath", PLATFORM_JAR,
            "-cp", PLATFORM_JAR,
            "-d", obj,
            src / "R.java",
            src / "MainActivity.java",
        ],
    )

    print("8. Converting to Dalvik bytecode (classes.dex)...")
    run([DEX, "--output", bin_dir / "classes.dex", obj])

    print("9. Packaging APK package with aapt...")
    unsigned = bin_dir / "shadow-ascension.unsigned.apk"
    run(
        [
            AAPT,
            "package",
            "-f",
            "-M",
            BUILD / "AndroidManifest.xml",
            "-S",
            BUILD / "res",
            "-A",
            BUILD / "assets",
            "-I",
            PLATFORM_JAR,
            "-F",
            unsigned,
        ]
    )

    print("10. Adding classes.dex to APK...")
    with zipfile.ZipFile(unsigned, "a", zipfile.ZIP_DEFLATED) as apk:
        apk.write(bin_dir / "classes.dex", "classes.dex")

    print("11. Aligning APK with zipalign...")
    aligned = bin_dir / "shadow-ascension.aligned.apk"
    run([ZIPALIGN, "-f", "4", unsigned, aligned])

    print("12. Creating release keystore if not exists...")
    keystore = ROOT / "meta" / "shadow-release.keystore"
    keystore.parent.mkdir(parents=True, exist_ok=True)
    if not keystore.exists():
        run(
            [
                "keytool",
                "-genkeypair",
                "-v",
                "-keystore", keystore,
                "-alias", "shadow-ascension",
                "-keyalg", "RSA",
                "-keysize", "2048",
                "-validity", "10000",
                "-storepass", "shadowascension",
                "-keypass", "shadowascension",
                "-dname", "CN=Shadow Ascension, OU=The Hunter System, O=Hunter, L=Seoul, ST=System, C=KR",
            ],
        )

    print("13. Signing APK with apksigner...")
    signed = bin_dir / "shadow-ascension.signed.apk"
    run(
        [
            APKSIGNER,
            "sign",
            "--ks", keystore,
            "--ks-key-alias", "shadow-ascension",
            "--ks-pass", "pass:shadowascension",
            "--key-pass", "pass:shadowascension",
            "--out", signed,
            aligned,
        ],
    )

    print("14. Verifying signed APK...")
    run([APKSIGNER, "verify", "--verbose", signed])

    final_public = ROOT / "public" / "shadow-ascension.apk"
    final_root = ROOT / "shadow-ascension.apk"
    shutil.copy2(signed, final_public)
    shutil.copy2(signed, final_root)

    size_mb = final_root.stat().st_size / (1024 * 1024)
    print(
        f"SUCCESS! APK generated at {final_public} and {final_root} "
        f"(Size: {size_mb:.2f} MB)"
    )


if __name__ == "__main__":
    main()
