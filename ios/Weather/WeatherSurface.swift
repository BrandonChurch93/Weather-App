import SwiftUI
import WebKit

/// Hosts only the signed, bundled app. It has no dependency on a preview host.
@MainActor
struct WeatherSurface: UIViewRepresentable {
    let session: WeatherSession
    @Environment(\.scenePhase) private var phase

    static let bridge: String? = {
        guard let url = Bundle.main.url(forResource: "WeatherBridge", withExtension: "js") else {
            return nil
        }
        return try? String(contentsOf: url, encoding: .utf8)
    }()

    func makeCoordinator() -> WeatherSession { session }

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .default()
        configuration.preferences.javaScriptCanOpenWindowsAutomatically = false
        configuration.defaultWebpagePreferences.allowsContentJavaScript = true
        configuration.setURLSchemeHandler(WeatherAssets(), forURLScheme: WeatherAddress.scheme)
        let content = configuration.userContentController
        #if DEBUG && targetEnvironment(simulator)
        if ProcessInfo.processInfo.arguments.contains("--weather-smoke") {
            // Counters only: never collect page text, URL, errors or location.
            content.addUserScript(WKUserScript(source: """
              window.__weatherCounts = [0,0,0,0,0];
              addEventListener('error', e => ++window.__weatherCounts[e.target === window ? 0 : 1], true);
              addEventListener('unhandledrejection', () => ++window.__weatherCounts[2]);
              addEventListener('securitypolicyviolation', () => ++window.__weatherCounts[3]);
              addEventListener('webglcontextcreationerror', () => ++window.__weatherCounts[4], true);
              """, injectionTime: .atDocumentStart, forMainFrameOnly: true, in: .page))
        }
        #endif
        content.addScriptMessageHandler(context.coordinator, contentWorld: .page,
                                        name: WeatherSession.channel)
        if let bridge = Self.bridge {
            content.addUserScript(WKUserScript(source: bridge, injectionTime: .atDocumentStart,
                                               forMainFrameOnly: true, in: .page))
        }
        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.isOpaque = false
        webView.backgroundColor = .clear
        webView.underPageBackgroundColor = .clear
        webView.scrollView.backgroundColor = .clear
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.bounces = false
        webView.scrollView.keyboardDismissMode = .interactive
        webView.allowsBackForwardNavigationGestures = true
        webView.allowsLinkPreview = false
        #if DEBUG
        webView.isInspectable = true
        #endif
        context.coordinator.attach(webView, phase: phase)
        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {
        // SwiftUI layout changes must not reload the page or reset the selected city.
        webView.isUserInteractionEnabled = session.issue == nil
        webView.accessibilityElementsHidden = session.issue != nil
    }

    static func dismantleUIView(_ webView: WKWebView, coordinator: WeatherSession) {
        coordinator.detach(webView)
    }
}
