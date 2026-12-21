# Weather for iPhone and iPad

The `Weather` scheme targets iOS and iPadOS 17 or later. SwiftUI hosts a persistent `WKWebView` that loads the visitor interface and its 3D renderer from the app bundle at `weather-local://app/`. The website remains a separate release. The app does not need a hosted copy of its interface to launch, but fresh forecasts, observations and alerts require a connection.

**Release status:** The native project and packaging tool are authored, not validated. Preparation against the corrected production export, Xcode compilation, signing, simulator and device runs, privacy review and TestFlight distribution are pending. This is not a signed build or an App Store submission.

## Prepare the visitor files

Use a Mac with Xcode, an iOS simulator runtime, Node.js and the repository's locked development dependencies, including a local installation of TypeScript. Run these commands from the **repository root**, not from `ios/`.

1. Obtain a reviewed **production visitor export** containing `index.html` and its runtime files. Confirm its source revision includes the Boise place-selection fix and the integrated search changes. Record that revision alongside the release notes. A directory name, a working preview URL or a matching checksum alone does not establish which source was exported.
2. Use only the directory intended for visitors. Do not use the older pre-fix export, a source checkout, a development server, the review site, a film build, a recording or a directory of private assets. If the export's origin is uncertain, do not package it.
3. Set the path to the reviewed directory and prepare it locally:

   ```sh
   VISITOR="/absolute/path/to/production/visitor"
   node ios/Tools/prepare-web.mjs prepare "$VISITOR"
   ```

   The full syntax is `node ios/Tools/prepare-web.mjs prepare <visitor-directory> [data/file ...]`. If the visitor app fetches a local data file by name at runtime rather than importing it, supply that exact reviewed path relative to the export root as an additional argument. Include all such paths on the same invocation. Do not pass globs, directories or remote URLs.
4. Review the generated catalog and receipt against the intended release. Keep the receipt with the private build records and re-run preparation whenever the export, required data files or packaging tool change. Do not manually copy files into the generated directories.

Preparation follows the HTML, JavaScript module and CSS references rather than copying the entire export. It strips web-only manifest and resource hints, adds a content security policy for bundled code and approved data services, and rejects unsupported references, symlinks, excluded content and packages over the 128 MiB safety limit. It does not run a web build or fetch missing assets. A successful preparation is not a substitute for checking that the app can load its data on a device.

| Generated path | Purpose |
| --- | --- |
| `ios/Bundle/Prepared/Web/index.html` | Local entry point, alongside the reachable runtime files. |
| `ios/Bundle/Prepared/Web/WeatherCatalog.json` | Version 1 file list with byte counts and MIME types for the native asset handler. |
| `ios/Bundle/Prepared/Receipt.json` | SHA-256 verification record, outside the installed web root. |

Keep `ios/Bundle/Prepared/` out of version control. Never include private music, film footage, reviews, reference images, caches, developer tools or credentials in the visitor export or app.

## Configure Xcode on the Mac

1. Run `command -v node` in Terminal. Open `ios/Weather.xcodeproj`, select the shared `Weather` scheme and choose an iPhone simulator. The default `NODE_BINARY` is `node`. If Xcode cannot find it, use the absolute path to the Node executable, not a shell alias or a version-manager function.
2. Put machine-specific overrides in the ignored `Signing.local.xcconfig` next to the configuration that includes it. For simulator work only the Node override may be needed. For a physical device or archive, use the Apple developer team and registered bundle identifier authorized by the account owner. Replace the example values before use:

   ```xcconfig
   NODE_BINARY = /absolute/path/to/node
   DEVELOPMENT_TEAM = YOUR_TEAM_ID
   PRODUCT_BUNDLE_IDENTIFIER = your.registered.bundle.identifier
   ```

3. In the Weather target's Signing & Capabilities settings, confirm automatic signing and verify the effective team and identifier for both Debug and Release. The project default `com.brandonchurch.Weather` is provisional, not evidence of registration. The initial marketing version is `1.0`, build `1`. Use a new build number for each subsequent upload. Keep sign-in, certificates, private keys and provisioning material out of this repository.
4. Use Product → Run. Xcode's sandboxed build phase invokes `"$NODE_BINARY" "$SRCROOT/Tools/prepare-web.mjs" install`. It verifies the prepared receipt, catalog and file contents, then installs only the web payload into the declared `.app/Web` output, writing the catalog last. Do not run `install` as a standalone preparation command, add a second folder-copy phase or turn off script sandboxing.

If preparation reports a missing file, check the export's references and the list of runtime data paths. If the install phase reports an integrity mismatch, prepare the trusted export again rather than editing hashes. If the UI opens but the weather does not update, distinguish a missing bundled file from a failed HTTPS request, content policy restriction or cross-origin rejection. Check the failing resource on the target device without logging coordinates or relaxing the policy globally.

## Native behavior to verify

- **Location:** The visitor's “Use my location” action should initiate a foreground request through the local main frame. The native request has a 20-second timeout and rounds latitude and longitude to two decimal places before returning them to the page. Check that an ordinary launch, a deep link and a foreground refresh do not request permission on their own. Manual search must work without permission.
- **Navigation:** `brandon-weather://open/<route>` is for supported app routes, not arbitrary web addresses. Confirm supported routes open in the bundled app, invalid routes are ignored and approved HTTPS credits open outside the weather surface. The bridge must not be available to remote content or subframes.
- **Lifecycle:** Verify the loading and retry states, foreground refresh, window resizing and recovery after WebGL context loss or web-content process termination. A normal return from the background should not stack web views or lose the selected place.

## Privacy review before distribution

Treat `PrivacyInfo.xcprivacy` and the location explanation in `Info.plist` as draft declarations. The intended use is coarse location for app functionality, not linked to identity and not used for tracking. Rounding coordinates does not establish what every service receives, retains or associates with a request.

- Trace actual requests with a simulated location and with permission denied. Record the recipients, fields, precision, purpose and retention for weather services and project-hosted feeds. Check saved places, local storage, caches, logs and any diagnostics separately.
- Compare the native code, bundled web code, dependencies and archive privacy report against the declarations. Audit required-reason API use and document only reasons supported by the implementation. Resolve discrepancies before release.
- Reconcile the permission text, privacy policy and App Store Connect answers with observed behavior. Confirm the public support and privacy pages work while signed out. Keep personal locations and private build records out of screenshots, feedback and review notes.

## Release checklist

These checks are pending. Keep results for the same export revision, receipt and native build number; record the device, OS version and any remaining failure for each run.

- [ ] **Simulator:** Launch on iPhone and iPad from a fresh install. Verify the local page, fonts, icons, 3D scene, search and map load. Select Boise by touch and keyboard, switch to Nampa, then return to Boise. Missing weather must show a usable fallback, not a blank page or a false zero.
- [ ] **Physical devices:** Use an iPhone and an iPad. Check portrait, landscape, safe areas, iPad window resizing, keyboard dismissal, larger text, VoiceOver and Reduce Motion. Exercise the hour ring, week view, map layers, saved places, warnings and source credits.
- [ ] **Permissions and connectivity:** Check allow, approximate location, denial, disabled services, timeout and repeated taps. Launch offline, interrupt a refresh, reconnect and verify recovery. Confirm stale or unavailable readings cannot be mistaken for a current forecast.
- [ ] **Lifecycle and rendering:** Background and resume during loading and after a place change. Check a cold deep link, a warm deep link, a long map session and recovery after a lost drawing surface. Record any blank frames, persistent stalls or repeated prompts.
- [ ] **Archive:** Confirm the final team, bundle ID, version, build number, icon, launch appearance, privacy report and included resources. Validate the Release archive. Check that it contains the expected `Web` payload and no receipt, raw audio, film or review material.
- [ ] **TestFlight:** After account setup and authorization to upload, distribute the validated build to the intended internal testers. Check installation, upgrade, location denial, live data and recovery on that exact build. Resolve blocking feedback before requesting App Store submission.

Preparing the iOS bundle neither publishes the website nor submits an app. Treat public hosting, beta distribution and App Store submission as separate release decisions.
