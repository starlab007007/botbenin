#!/usr/bin/env bash
# Lancé dans l'émulateur par la CI : enregistre la vidéo pendant le parcours.
set -u
APK="$1"
OUT="${OUT_DIR:-emulator-out}"
mkdir -p "$OUT"
bash scripts/android-emulator-runtime.sh || exit 1
# Keep the normal Android launcher: disabling it causes a persistent FallbackHome loop
# after process-stop recovery and makes the fixture differ from a real device.
adb shell getprop ro.build.version.release > "$OUT/android-version.txt"
adb shell getprop ro.product.cpu.abilist >> "$OUT/android-version.txt"
# Capture vidéo facultative pour éviter de concurrencer uiautomator sur le runner.
if [ "${CAPTURE_SCREEN_VIDEO:-1}" = 1 ]; then
  ( for i in 1 2 3 4; do adb shell screenrecord --bit-rate 2000000 --time-limit 175 "/sdcard/run_$i.mp4" || break; done ) &
  REC=$!
fi
# Preserve pre-disconnection evidence; the final adb dump is unavailable after a VM exit.
(ulimit -f 32768; exec adb logcat -v threadtime) > "$OUT/logcat-live.txt" 2>&1 &
LOGCAT_PID=$!
python3 scripts/android-emulator-smoke.py "$APK"
STATUS=$?
kill "$LOGCAT_PID" 2>/dev/null || true
wait "$LOGCAT_PID" 2>/dev/null || true
if [ -n "${REC:-}" ]; then
  adb shell pkill -INT screenrecord || true
  sleep 4
  kill "$REC" 2>/dev/null || true
  for i in 1 2 3 4; do adb pull "/sdcard/run_$i.mp4" "$OUT/video_$i.mp4" 2>/dev/null || true; done
fi
exit $STATUS
