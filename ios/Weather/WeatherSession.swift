import CoreLocation
import SwiftUI
import WebKit

/// One session per SwiftUI window. The web view owns its message handler, not vice versa.
@MainActor
final class WeatherSession: NSObject, ObservableObject, WKNavigationDelegate, WKScriptMessageHandlerWithReply {
    @Published private(set) var issue: String?

    static let channel = "weatherNative"
    private weak var view: WKWebView?
    private let location = LocationRequest()
    private let permission = CLLocationManager()
    private var phase: ScenePhase = .inactive
    private var destination: URL = WeatherAddress.home
    private var pendingLoad = true
    private var generation = 0
    private var navigation: WKNavigation?
    private var lastRecovery: Date?
    private var ready = false
    private var startup: Task<Void, Never>?
    private var locating = false

    func attach(_ webView: WKWebView, phase: ScenePhase) {
        view = webView
        self.phase = phase
        webView.navigationDelegate = self
        #if DEBUG && targetEnvironment(simulator)
        if ProcessInfo.processInfo.arguments.contains("--weather-smoke") {
            Task { @MainActor [weak self, weak webView] in
                let file = FileManager.default.temporaryDirectory.appendingPathComponent("weather-state")
                for _ in 0..<24 {
                    guard let self, let webView else { return }
                    let state = "active=\(self.phase == .active) pending=\(self.pendingLoad) installed=\(WeatherAssets.isInstalled) failed=\(self.issue != nil) loading=\(webView.isLoading)"
                    try? Data(state.utf8).write(to: file, options: .atomic)
                    let counts = try? await webView.evaluateJavaScript("""
                      [Number(document.hidden),Number(!!document.getElementById('pre')),
                       document.querySelectorAll('canvas').length,
                       document.querySelectorAll('button,[role=button],[role=tab],input[type=search]').length,
                       Number(!!window.drawn),...(window.__weatherCounts||[])]
                      """)
                    if let numbers = counts as? [Int], numbers.count <= 10 {
                        let report = state + " hidden/pre/canvas/controls/drawn/js/resource/rejection/csp/gl=\(numbers)"
                        try? Data(report.utf8).write(to: file, options: .atomic)
                    }
                    try? await Task.sleep(for: .seconds(4))
                }
            }
        }
        #endif
        pendingLoad = true
        // Don't publish state while SwiftUI is still making the representable.
        Task { @MainActor [weak self, weak webView] in
            guard let self, let webView, self.view === webView else { return }
            self.loadIfNeeded()
        }
    }

    func detach(_ webView: WKWebView) {
        webView.navigationDelegate = nil
        webView.configuration.userContentController.removeScriptMessageHandler(
            forName: Self.channel, contentWorld: .page
        )
        webView.stopLoading()
        guard webView === view else { return }
        invalidateDocument()
        view = nil
        pendingLoad = true
    }

    func retry() {
        issue = nil
        lastRecovery = nil
        pendingLoad = true
        loadIfNeeded()
    }

    func open(_ url: URL) {
        guard let address = WeatherAddress.fromLink(url) else { return }
        destination = address
        retry()
    }

    func phaseChanged(_ next: ScenePhase) {
        guard phase != next else { return }
        phase = next
        switch next {
        case .background:
            rememberAddress()
            location.cancel()
            startup?.cancel()
            startup = nil
        case .inactive:
            // The system's location prompt temporarily inactivates the scene.
            // Only a real trip to the background should cancel that request.
            break
        case .active:
            guard issue == nil else { return }
            if pendingLoad {
                loadIfNeeded()
            } else if ready {
                view?.evaluateJavaScript("window.dispatchEvent(new Event('weather:resume'));")
            } else {
                watchStartup()
            }
        @unknown default:
            break
        }
    }

    private func invalidateDocument() {
        generation &+= 1
        ready = false
        navigation = nil
        startup?.cancel()
        startup = nil
        location.cancel()
        locating = false
    }

    private func rememberAddress() {
        guard !pendingLoad, ready, let url = view?.url, WeatherAddress.isPage(url) else { return }
        destination = url
    }

    private func loadIfNeeded() {
        guard pendingLoad, phase == .active, let view else { return }
        invalidateDocument()
        pendingLoad = false
        view.stopLoading()
        guard WeatherAssets.isInstalled, WeatherSurface.bridge != nil else {
            fail("The weather interface is missing from this installation. Please reinstall the app.")
            return
        }
        navigation = view.load(URLRequest(url: destination))
        guard navigation != nil else {
            fail("The forecast could not open. Try again.")
            return
        }
        watchStartup()
    }

    private func watchStartup() {
        guard !ready, !pendingLoad, startup == nil else { return }
        let token = generation
        startup = Task { @MainActor [weak self] in
            do { try await Task.sleep(for: .seconds(45)) } catch { return }
            guard let self, self.generation == token, !self.ready else { return }
            self.startup = nil
            guard self.phase == .active else { return }
            self.fail("The weather interface took too long to open. Try again.")
        }
    }

    private func fail(_ message: String) {
        invalidateDocument()
        view?.stopLoading()
        issue = message
    }

    private func recover() {
        rememberAddress()
        invalidateDocument()
        guard issue == nil else { return }
        let now = Date()
        if let lastRecovery, now.timeIntervalSince(lastRecovery) < 60 {
            fail("The weather display stopped responding. Try opening it again.")
            return
        }
        lastRecovery = now
        pendingLoad = true
        loadIfNeeded()
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        guard webView === view else { return }
        recover()
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!,
                 withError error: Error) {
        navigationFailed(webView, navigation, error)
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        navigationFailed(webView, navigation, error)
    }

    private func navigationFailed(_ webView: WKWebView, _ failed: WKNavigation?, _ error: Error) {
        guard webView === view, let failed, failed === navigation else { return }
        let failure = error as NSError
        if failure.domain == NSURLErrorDomain && failure.code == NSURLErrorCancelled { return }
        fail("The weather interface couldn’t load. Try again.")
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard webView === view, let url = action.request.url else {
            decisionHandler(.cancel)
            return
        }
        if action.targetFrame?.isMainFrame == true, WeatherAddress.isPage(url),
           action.request.httpMethod == "GET", !action.shouldPerformDownload {
            decisionHandler(.allow)
            return
        }
        decisionHandler(.cancel)
        // A user may follow a credit in the system browser. No third-party document
        // is ever granted the app's Core Location or storage bridge.
        guard action.sourceFrame.isMainFrame, action.navigationType == .linkActivated,
              WeatherAddress.isCredit(url), phase == .active else { return }
        UIApplication.shared.open(url)
    }

    func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) {
        guard webView === view, let navigation, navigation !== self.navigation else { return }
        rememberAddress()
        invalidateDocument()
        self.navigation = navigation
        watchStartup()
    }

    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.name == Self.channel, let view, message.webView === view,
              message.frameInfo.isMainFrame, let url = message.frameInfo.request.url,
              WeatherAddress.isPage(url), let top = view.url, WeatherAddress.isPage(top),
              let body = message.body as? [String: Any], let kind = body["kind"] as? String,
              issue == nil, !pendingLoad else {
            replyHandler(nil, "Not available in this document.")
            return
        }
        switch kind {
        case "ready":
            ready = true
            #if DEBUG && targetEnvironment(simulator)
            // CI waits for the main-frame bridge's mounted surface, not just process launch.
            if ProcessInfo.processInfo.arguments.contains("--weather-smoke") {
                let folder = FileManager.default.temporaryDirectory
                try? Data("ready".utf8).write(to: folder.appendingPathComponent("weather-ready"), options: .atomic)
                // Exercise the public city search, never the device location command.
                Task { @MainActor [weak view] in
                    guard let view else { return }
                    let passed = try? await view.callAsyncJavaScript("""
                      const field = document.querySelector('.location-picker input[role=combobox]');
                      if (!field) return false;
                      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(field,'Boise');
                      field.dispatchEvent(new Event('input',{bubbles:true}));
                      const wait = () => new Promise(resolve => setTimeout(resolve,250));
                      const visible = node => node.clientWidth && node.clientHeight &&
                        (!node.checkVisibility || node.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}));
                      for (let i=0; i<120; ++i) {
                        await wait();
                        const option = [...document.querySelectorAll('#location-results [role=option]')]
                          .find(node => /^Boise(?: City)?, ID/.test(node.textContent) && visible(node));
                        if (!option) continue;
                        option.click();
                        for (let j=0; j<120; ++j) {
                          await wait();
                          if (!document.querySelector('.location-picker') &&
                              [...document.querySelectorAll('canvas')].some(c => c.width>1 && c.height>1 && visible(c)) &&
                              [...document.querySelectorAll('button,[role=button],[role=tab]')].some(visible)) return true;
                        }
                        return false;
                      }
                      return false;
                      """, arguments: [:], in: nil, contentWorld: .page)
                    if passed as? Bool == true {
                        try? Data("forecast".utf8).write(to: folder.appendingPathComponent("weather-forecast"), options: .atomic)
                    }
                }
            }
            #endif
            startup?.cancel()
            startup = nil
            rememberAddress()
            replyHandler(true, nil)
        case "displayLost":
            replyHandler(true, nil)
            recover()
        case "permission":
            replyHandler(locationPermission, nil)
        case "locate":
            guard phase == .active, view.window?.windowScene?.activationState == .foregroundActive,
                  !locating else {
                replyHandler(["code": 2], nil)
                return
            }
            // A restore may use an existing grant, but must never trigger the first prompt.
            guard locationPermission == "granted" || body["interactive"] as? Bool == true else {
                replyHandler(["code": 1], nil)
                return
            }
            let token = generation
            locating = true
            location.begin { [weak self] result in
                guard let self, self.generation == token else {
                    replyHandler(["code": 2], nil)
                    return
                }
                self.locating = false
                replyHandler(self.phase == .background ? ["code": 2] : result, nil)
            }
        default:
            replyHandler(nil, "Unknown weather action.")
        }
    }

    private var locationPermission: String {
        switch permission.authorizationStatus {
        case .authorizedAlways, .authorizedWhenInUse: return "granted"
        case .denied, .restricted: return "denied"
        case .notDetermined: return "prompt"
        @unknown default: return "denied"
        }
    }
}
