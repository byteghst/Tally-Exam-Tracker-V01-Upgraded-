#!/usr/bin/env bash
# Native Android patches applied after `cap add android` and asset generation,
# and before `./gradlew assembleDebug` (android/ is regenerated every build,
# so anything native has to be applied here).
#
#  1. Stable signing: forces Gradle to sign the APK with the private release
#     keystore, which the workflow decodes from the TALLY_KEYSTORE_B64 secret
#     to ~/.android/debug.keystore. Its password and alias come from the
#     TALLY_KEYSTORE_PASSWORD / TALLY_KEY_ALIAS secrets. Without a stable key,
#     builds were signed with a fresh random key every run, which makes Android
#     reject updates ("conflicts with an existing package").
#  2. Sharp launch screen on Android 12+.
#  3. Reliable reminders: the permissions Android needs to show notifications
#     and fire them on time, plus a proper Tally status-bar icon.
#  4. System bars that blend into the app: the status bar (top) and the
#     navigation bar (bottom) take the paper colour, with dark icons, and the
#     app switches them to charcoal with light icons in dark mode.
set -euo pipefail

# ---------------------------------------------------------------------------
# 1. Stable signing
# ---------------------------------------------------------------------------
: "${TALLY_KEYSTORE_PASSWORD:?TALLY_KEYSTORE_PASSWORD secret is missing}"
: "${TALLY_KEY_ALIAS:?TALLY_KEY_ALIAS secret is missing}"

cp ~/.android/debug.keystore android/app/debug-stable.keystore

# Unquoted heredoc on purpose: the shell fills in the two values below. The
# android/ folder is generated fresh on the runner each build and never
# committed, so the password is not written anywhere in the repository.
cat >> android/app/build.gradle <<EOF

android {
    signingConfigs {
        debug {
            storeFile file('debug-stable.keystore')
            storePassword '${TALLY_KEYSTORE_PASSWORD}'
            keyAlias '${TALLY_KEY_ALIAS}'
            keyPassword '${TALLY_KEYSTORE_PASSWORD}'
            storeType 'pkcs12'
        }
    }
}
EOF

echo "Stable signing config appended to android/app/build.gradle"

# ---------------------------------------------------------------------------
# 2. Android 12+ launch screen
#
# Android 12 and newer ignore the splash image and instead show the app's
# small adaptive-icon layer enlarged about 2x, which is why the logo looked
# small and blurry when opening the app. This points the system launch
# screen at the full logo instead, with the light artwork in light mode and the
# dark artwork in dark mode (see scripts/build-icons.mjs, which already sizes
# it to sit inside the circle Android 12 crops the launch icon to).
# ---------------------------------------------------------------------------
RES=android/app/src/main/res

if [ -f resources/android/splash_logo.xml ] && [ -f resources/android/splash_logo_dark.xml ]; then
  mkdir -p "$RES/drawable" "$RES/drawable-night" "$RES/values" "$RES/values-night" "$RES/values-v31"

  cp resources/android/splash_logo.xml "$RES/drawable/splash_logo.xml"
  cp resources/android/splash_logo_dark.xml "$RES/drawable-night/splash_logo.xml"

  splash_color() {
    printf '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="tally_splash_bg">%s</color>\n</resources>\n' "$1"
  }
  splash_color '#F5F5F3' > "$RES/values/tally_splash.xml"
  splash_color '#000000' > "$RES/values-night/tally_splash.xml"

  cat > "$RES/values-v31/styles.xml" <<'XML'
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme.NoActionBarLaunch" parent="AppTheme.NoActionBar">
        <item name="android:background">@drawable/splash</item>
        <item name="android:windowSplashScreenBackground">@color/tally_splash_bg</item>
        <item name="android:windowSplashScreenAnimatedIcon">@drawable/splash_logo</item>
    </style>
</resources>
XML

  echo "Android 12+ launch screen configured"
else
  echo "splash logos not found - skipping Android 12+ launch screen patch"
fi

# ---------------------------------------------------------------------------
# Full-size launcher icon
#
# @capacitor/assets insets both adaptive layers by another 16.7% (the artwork
# already has its own margin), so the logo looked tiny, and it upscales small
# PNGs. Replace them with a solid black layer and a vector mark.
# ---------------------------------------------------------------------------
mkdir -p "$RES/drawable" "$RES/mipmap-anydpi-v26"
cp resources/android/ic_tally_foreground.xml "$RES/drawable/ic_tally_foreground.xml"
printf '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="tally_icon_bg">#000000</color>\n</resources>\n' > "$RES/values/tally_icon.xml"
for name in ic_launcher ic_launcher_round; do
  cat > "$RES/mipmap-anydpi-v26/$name.xml" <<'XML'
<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/tally_icon_bg" />
    <foreground android:drawable="@drawable/ic_tally_foreground" />
</adaptive-icon>
XML
done

# ---------------------------------------------------------------------------
# 3. Reliable reminders
#
#  - POST_NOTIFICATIONS: without it Android 13+ never shows the "allow
#    notifications?" prompt, so every reminder is silently blocked.
#  - USE_EXACT_ALARM (Android 13+) / SCHEDULE_EXACT_ALARM (Android 12): without
#    one of them Android may deliver reminders minutes late. On Android 13+
#    USE_EXACT_ALARM is granted automatically at install.
#  - ic_stat_tally: the white Tally glyph shown in the status bar and on the
#    notification (Android requires a single-colour icon there; without one it
#    falls back to a generic "i" bubble).
# ---------------------------------------------------------------------------
MANIFEST=android/app/src/main/AndroidManifest.xml

add_permission() {
  local name="$1"
  local attrs="${2:-}"
  if ! grep -q "android:name=\"$name\"" "$MANIFEST"; then
    sed -i "s|<application|<uses-permission android:name=\"$name\"$attrs />\n    <application|" "$MANIFEST"
    echo "Added permission $name"
  fi
}

add_permission "android.permission.POST_NOTIFICATIONS"
add_permission "android.permission.USE_EXACT_ALARM"
add_permission "android.permission.SCHEDULE_EXACT_ALARM" " android:maxSdkVersion=\"32\""

mkdir -p "$RES/drawable"
cat > "$RES/drawable/ic_stat_tally.xml" <<'XML'
<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFFFF"
        android:pathData="M5.26,4.1 L7.68,4.1 L7.68,10.57 L5.26,11.61 Z M5.26,16.49 L7.68,15.45 L7.68,19.93 L5.26,19.93 Z M8.97,4.1 L11.33,4.1 L11.33,9.0 L8.97,10.01 Z M8.97,14.9 L11.33,13.88 L11.33,19.93 L8.97,19.93 Z M12.62,4.1 L15.0,4.1 L15.0,7.41 L12.62,8.44 Z M12.62,13.33 L15.0,12.3 L15.0,19.93 L12.62,19.93 Z M16.27,4.1 L18.65,4.1 L18.65,5.84 L16.27,6.87 Z M16.27,11.75 L18.65,10.73 L18.65,19.93 L16.27,19.93 Z M2.0,14.11 L2.0,16.8 L22.0,8.19 L22.0,5.5 Z" />
</vector>
XML

echo "Reminder permissions and notification icon configured"

# ---------------------------------------------------------------------------
# 4. System bars that blend into the app
#
# The grey status bar and black navigation bar made the app look like it was
# sitting inside a frame. Here the bars start out in the light-theme paper
# colour with dark icons (so there is no grey flash while the app loads), and
# a tiny native plugin (SystemBars) lets the app recolour both bars at runtime,
# which is how dark mode gets charcoal bars with light icons.
# ---------------------------------------------------------------------------
MAIN_ACTIVITY="$(find android/app/src/main/java -name MainActivity.java | head -n 1)"
if [ -n "$MAIN_ACTIVITY" ]; then
  JAVA_DIR="$(dirname "$MAIN_ACTIVITY")"
  JAVA_PKG="$(grep -m1 '^package ' "$MAIN_ACTIVITY" | sed -E 's/^package ([^;]+);.*/\1/')"

  cat > "$JAVA_DIR/SystemBarsPlugin.java" <<JAVA
package ${JAVA_PKG};

import android.graphics.Color;
import android.view.Window;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Colours the status bar and the navigation bar, and picks dark or light icons for them. */
@CapacitorPlugin(name = "SystemBars")
public class SystemBarsPlugin extends Plugin {

    @PluginMethod
    public void apply(final PluginCall call) {
        final String color = call.getString("color", "#F6F1E8");
        final boolean darkIcons = Boolean.TRUE.equals(call.getBoolean("darkIcons", true));

        getActivity().runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    Window window = getActivity().getWindow();
                    int parsed = Color.parseColor(color);
                    window.setStatusBarColor(parsed);
                    window.setNavigationBarColor(parsed);
                    WindowInsetsControllerCompat controller =
                        WindowCompat.getInsetsController(window, window.getDecorView());
                    controller.setAppearanceLightStatusBars(darkIcons);
                    controller.setAppearanceLightNavigationBars(darkIcons);
                    call.resolve();
                } catch (Exception e) {
                    call.reject("Could not set the system bar colours: " + e.getMessage());
                }
            }
        });
    }
}
JAVA

  cat > "$MAIN_ACTIVITY" <<JAVA
package ${JAVA_PKG};

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SystemBarsPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
JAVA

  # Starting colours, used until the app has loaded and takes over.
  STYLES="$RES/values/styles.xml"
  if [ -f "$STYLES" ] && grep -q '<style name="AppTheme.NoActionBar"' "$STYLES"; then
    sed -i '/<style name="AppTheme.NoActionBar"/a\
        <item name="android:statusBarColor">#F6F1E8</item>\
        <item name="android:navigationBarColor">#F6F1E8</item>\
        <item name="android:windowLightStatusBar">true</item>\
        <item name="android:windowLightNavigationBar">true</item>' "$STYLES"
    echo "Starting system bar colours set in styles.xml"
  else
    echo "styles.xml or AppTheme.NoActionBar not found - skipping starting system bar colours"
  fi

  echo "SystemBars plugin added (${JAVA_PKG})"
else
  echo "MainActivity.java not found - skipping system bars plugin"
fi
