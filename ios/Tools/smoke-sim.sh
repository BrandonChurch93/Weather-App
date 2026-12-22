#!/bin/bash
# For fresh, disposable CI runners only. No location grants, screenshots or device logs.
set -euo pipefail
app=${1:?Expected simulator app}
bundle=$(plutil -extract CFBundleIdentifier raw "$app/Info.plist")
result=0
for family in iPhone iPad; do
  device=$(xcrun simctl list devices available -j | node -e '
    const {devices} = JSON.parse(require("node:fs").readFileSync(0, "utf8"))
    const versions = Object.keys(devices).filter(k => /\.iOS-/.test(k))
      .sort((a,b) => b.localeCompare(a, "en", {numeric:true}))
    for (const version of versions) {
      const match = devices[version].find(d => d.name.startsWith(process.argv[1]))
      if (match) {
        console.error(version, match.name)
        console.log(match.udid)
        process.exit(0)
      }
    }
    throw Error("Missing simulator for " + process.argv[1])
  ' "$family")
  trap 'xcrun simctl shutdown "$device" || true' EXIT
  xcrun simctl bootstatus "$device" -b
  xcrun simctl install "$device" "$app"
  container=$(xcrun simctl get_app_container "$device" "$bundle" data)
  marker="$container/tmp/weather-ready"
  forecast="$container/tmp/weather-forecast"
  test ! -e "$marker"
  test ! -e "$forecast"
  # SpringBoard can deny the first launch during cold simulator migration.
  # Retry only OS launch failures, never a failed application readiness test.
  launched=0
  for attempt in 1 2 3; do
    if xcrun simctl launch "$device" "$bundle" --weather-smoke; then
      launched=1
      break
    fi
    if ((attempt < 3)); then
      xcrun simctl bootstatus "$device" -b
      sleep 5
    fi
  done
  if (( ! launched )); then
    echo "::error::$family simulator refused to launch Weather"
    result=1
    xcrun simctl shutdown "$device"
    trap - EXIT
    continue
  fi
  for ((i=0; i<125; i++)); do
    if [[ -s "$forecast" ]]; then break; fi
    if ((i % 10 == 0)) && [[ -s "$container/tmp/weather-state" ]]; then
      echo "$family: $(<"$container/tmp/weather-state")"
    fi
    sleep 1
  done
  if ! grep -qx ready "$marker" 2>/dev/null; then
    echo "::error::$family never reported the mounted Weather surface"
    result=1
  elif ! grep -qx forecast "$forecast" 2>/dev/null; then
    echo "::error::$family reported ready but did not reach the Boise forecast canvas and controls"
    result=1
  else
    echo "$family: native bridge ready; selected Boise, ID and verified visible forecast canvas and controls"
  fi
  xcrun simctl shutdown "$device"
  trap - EXIT
done
exit "$result"
