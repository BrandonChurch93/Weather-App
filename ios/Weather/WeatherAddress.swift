import Foundation
import AppIntents
import UIKit

/// A separate action in Shortcuts, not a replacement for the offline help dialog.
struct OpenWeatherAppSettingsIntent: AppIntent {
    static var title: LocalizedStringResource { "Open Weather App Settings" }
    static var description: IntentDescription {
        IntentDescription("Read Forecast Help and Location Privacy or review Weather’s permissions in Settings. This action does not change any settings.")
    }
    static var openAppWhenRun: Bool { true }
    static var authenticationPolicy: IntentAuthenticationPolicy { .requiresLocalDeviceAuthentication }

    @MainActor
    func perform() async throws -> some IntentResult {
        // Only ask iOS for this app's page. Never accept a destination from a
        // shortcut argument, a forecast route, or a message from the web view.
        guard let destination = URL(string: UIApplication.openSettingsURLString),
              await UIApplication.shared.open(destination, options: [:]) else {
            throw SettingsUnavailable()
        }
        return .result()
    }

    private struct SettingsUnavailable: LocalizedError, CustomLocalizedStringResourceConvertible {
        var localizedStringResource: LocalizedStringResource {
            "Open Settings and search for Weather. Choose Weather to find Help and Privacy."
        }
        var errorDescription: String? { String(localized: localizedStringResource) }
    }
}

// This entry point deliberately has no URL, place or coordinates as input.
// The existing scene owns startup and restoration; don't load a second copy
// of the forecast or turn a saved place into a request for a GPS fix.
struct OpenWeatherForecastIntent: AppIntent {
    static var title: LocalizedStringResource = "Open Forecast"
    static var description = IntentDescription(
        "Opens Weather or resumes the view you left open. To use your location, choose it in Search."
    )
    static var openAppWhenRun: Bool { true }
    static var authenticationPolicy: IntentAuthenticationPolicy { .requiresAuthentication }

    func perform() async throws -> some IntentResult {
        // Foreground activation is the entire action. No forecast or place
        // name is returned to Siri, the lock screen or subsequent actions.
        .result()
    }
}

struct WeatherForecastShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(
            intent: OpenWeatherForecastIntent(),
            phrases: [
                "Open the forecast in \(.applicationName)",
                "Show my forecast in \(.applicationName)",
                "Check the forecast with \(.applicationName)"
            ],
            shortTitle: "Open Forecast",
            systemImageName: "cloud.sun"
        )
        AppShortcut(
            intent: WeatherHelpIntent(),
            phrases: [
                "Get help with \(.applicationName)",
                "Troubleshoot \(.applicationName)"
            ],
            shortTitle: "Weather Help",
            systemImageName: "questionmark.circle"
        )
    }
}

// Keep these answers available even when the forecast view cannot start.
// No web view, provider request, device lookup, or stored place is needed.
enum WeatherHelpTopic: String, AppEnum {
    case forecast, map, location, reporting

    static var typeDisplayRepresentation: TypeDisplayRepresentation = "Weather help topic"
    static var caseDisplayRepresentations: [WeatherHelpTopic: DisplayRepresentation] = [
        .forecast: "Forecast not updating",
        .map: "Blank map",
        .location: "Location and privacy",
        .reporting: "Reporting a problem"
    ]

    var advice: IntentDialog {
        switch self {
        case .forecast:
            return "Check your connection, then search for your city and state again. If the forecast still looks old, use another current forecast. For an active warning, follow local emergency instructions."
        case .map:
            return "Switch to Now to read the forecast for your place. Check your connection before reopening Map. A blank map does not mean the area is clear of storms."
        case .location:
            return "You can use Search without sharing your device location. Enter a city and state, such as Boise, ID. To change an earlier permission, check location access for this app in Settings."
        case .reporting:
            return "Note the screen, what you tapped, what you expected, and what happened instead. Leave out your address and coordinates. Crop saved places and other personal details out of screenshots."
        }
    }
}

struct WeatherHelpIntent: AppIntent {
    static var title: LocalizedStringResource = "Get Weather Help"
    static var description = IntentDescription("Read troubleshooting tips without loading the forecast or using your location.")
    static var openAppWhenRun: Bool { false }
    static var authenticationPolicy: IntentAuthenticationPolicy { .requiresAuthentication }

    @Parameter(title: "Topic", requestValueDialog: "What do you need help with?")
    var topic: WeatherHelpTopic

    static var parameterSummary: some ParameterSummary {
        Summary("Get weather help: \(\.$topic)")
    }

    func perform() async throws -> some IntentResult & ProvidesDialog {
        .result(dialog: topic.advice)
    }
}

/// Only WebKit knows the bundle scheme. The separate, public URL type can
/// select a screen, never a file, a server, a query or a permission.
enum WeatherAddress {
    static let scheme = "weather-local"
    static let host = "app"
    static let origin = "\(scheme)://\(host)"
    static let home = URL(string: origin + "/")!
    static let linkScheme = "brandon-weather"

    private static let allowedLinks: Set<String> = [
        "", "now", "tonight", "week", "wind", "humidity", "pressure",
        "sun", "moon", "map", "places", "search", "sources"
    ]

    private static func components(_ url: URL, scheme: String, host: String) -> URLComponents? {
        guard url.baseURL == nil, url.absoluteString.utf8.count <= 2048,
              let parts = URLComponents(url: url, resolvingAgainstBaseURL: false),
              parts.scheme?.lowercased() == scheme, parts.percentEncodedHost?.lowercased() == host,
              parts.user == nil, parts.password == nil, parts.port == nil else { return nil }
        return parts
    }

    /// Decode individual segments just once. Never construct a file URL
    /// from a URL string or allow encoded separators to become path components.
    private static func path(_ parts: URLComponents) -> String? {
        let raw = parts.percentEncodedPath
        if raw.isEmpty || raw == "/" { return "" }
        guard raw.hasPrefix("/"), raw.utf8.count <= 1024, !raw.contains("//") else { return nil }
        let segments = raw.split(separator: "/")
        guard segments.count <= 12 else { return nil }
        var result: [String] = []
        for encoded in segments {
            guard let segment = String(encoded).removingPercentEncoding,
                  !segment.isEmpty, segment.utf8.count <= 255,
                  !segment.hasPrefix("."), !segment.hasSuffix("."),
                  segment.rangeOfCharacter(from: .controlCharacters) == nil,
                  segment.rangeOfCharacter(from: CharacterSet(charactersIn: "/\\%:?#")) == nil
            else { return nil }
            result.append(segment)
        }
        return result.joined(separator: "/")
    }

    static func fromLink(_ url: URL) -> URL? {
        guard let parts = components(url, scheme: linkScheme, host: "open"),
              parts.query == nil, parts.fragment == nil, let route = path(parts),
              allowedLinks.contains(route) else { return nil }
        return route.isEmpty ? home : home.appendingPathComponent(route, isDirectory: false)
    }

    static func localPath(_ url: URL) -> String? {
        guard let parts = components(url, scheme: scheme, host: host) else { return nil }
        return path(parts)
    }

    static func isPage(_ url: URL) -> Bool {
        guard let name = localPath(url) else { return false }
        if name.isEmpty || name == "index.html" { return true }
        // The site owns the place/forecast slugs and history. Keep routes
        // distinct from missing chunks, worker scripts and data requests.
        guard let first = name.split(separator: "/").first,
              !["assets", "icons", "fonts", "data", "api", "film", "review"].contains(String(first).lowercased())
        else { return false }
        return !name.contains(".")
    }

    static func isCredit(_ url: URL) -> Bool {
        guard url.scheme?.lowercased() == "https", let domain = url.host?.lowercased(),
              url.user == nil, url.password == nil, url.port == nil || url.port == 443 else { return false }
        let agencies = ["weather.gov", "noaa.gov", "usgs.gov", "census.gov", "nasa.gov", "airnow.gov"]
        if agencies.contains(where: { domain == $0 || domain.hasSuffix("." + $0) }) { return true }
        let repo = "/BrandonChurch93/Weather-App-Data"
        return domain == "github.com" && (url.path == repo || url.path.hasPrefix(repo + "/"))
    }
}
