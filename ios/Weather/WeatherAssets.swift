import Foundation
import WebKit

/// Serves the sealed visitor build, not the rest of the app bundle. There
/// is no listening socket, file: access or fallback to a production URL.
@MainActor
final class WeatherAssets: NSObject, WKURLSchemeHandler {
    private struct Entry: Decodable, Sendable {
        let bytes: Int
        let mime: String
    }

    private struct Catalog: Decodable {
        let version: Int
        let files: [String: Entry]
    }

    private static let directory = Bundle.main.resourceURL?
        .appendingPathComponent("Web", isDirectory: true).resolvingSymlinksInPath()
    private static let files: [String: Entry] = {
        guard let directory,
              let json = try? Data(contentsOf: directory.appendingPathComponent("WeatherCatalog.json")),
              let catalog = try? JSONDecoder().decode(Catalog.self, from: json),
              catalog.version == 1, let home = catalog.files["index.html"],
              home.mime == "text/html", home.bytes > 0 else { return [:] }
        return catalog.files
    }()

    static var isInstalled: Bool {
        guard let directory, files["index.html"] != nil else { return false }
        return FileManager.default.isReadableFile(atPath: directory.appendingPathComponent("index.html").path)
    }

    private var jobs = [ObjectIdentifier: Task<Void, Never>]()

    // File I/O and large typed arrays must not block taps or window layout.
    nonisolated private static func read(_ root: URL, name: String, size: Int) async throws -> Data {
        try Task.checkCancellation()
        let file = root.appendingPathComponent(name, isDirectory: false)
            .standardizedFileURL.resolvingSymlinksInPath()
        guard file.path.hasPrefix(root.path + "/"),
              try file.resourceValues(forKeys: [.isRegularFileKey]).isRegularFile == true
        else { throw URLError(.noPermissionsToReadFile) }
        let data = try Data(contentsOf: file, options: .mappedIfSafe)
        try Task.checkCancellation()
        guard data.count == size else { throw URLError(.cannotDecodeContentData) }
        return data
    }

    func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        let request = urlSchemeTask.request
        guard request.httpMethod == "GET", let url = request.url,
              let root = Self.directory, let path = WeatherAddress.localPath(url),
              request.mainDocumentURL.map({ WeatherAddress.localPath($0) != nil }) ?? true
        else {
            urlSchemeTask.didFailWithError(URLError(.unsupportedURL))
            return
        }
        let name = WeatherAddress.isPage(url) ? "index.html" : path
        guard let entry = Self.files[name], name != "WeatherCatalog.json",
              entry.mime != "text/html" || name == "index.html" else {
            urlSchemeTask.didFailWithError(URLError(.fileDoesNotExist))
            return
        }

        let id = ObjectIdentifier(urlSchemeTask)
        jobs[id] = Task { @MainActor [weak self] in
            defer { self?.jobs.removeValue(forKey: id) }
            do {
                let data = try await Self.read(root, name: name, size: entry.bytes)
                guard !Task.isCancelled, self != nil else { return }
                var headers = [
                    "Content-Type": entry.mime,
                    "Content-Length": String(data.count),
                    "Cache-Control": "no-store",
                    "Referrer-Policy": "no-referrer",
                    "X-Content-Type-Options": "nosniff"
                ]
                // WKWebView may use an opaque origin for a module or font
                // fetched through a non-HTTP scheme. Only public resources
                // in the signed catalog are available; no user data lives here.
                if name != "index.html" { headers["Access-Control-Allow-Origin"] = "*" }
                guard let response = HTTPURLResponse(
                    url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers
                ) else { throw URLError(.badServerResponse) }
                urlSchemeTask.didReceive(response)
                guard !Task.isCancelled else { return }
                if !data.isEmpty { urlSchemeTask.didReceive(data) }
                guard !Task.isCancelled else { return }
                urlSchemeTask.didFinish()
            } catch {
                guard !Task.isCancelled, self != nil else { return }
                urlSchemeTask.didFailWithError(URLError(.resourceUnavailable))
            }
        }
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {
        // WebKit forbids callbacks on stopped tasks. Both delivery and
        // cancellation run on the main actor, including during navigation.
        jobs.removeValue(forKey: ObjectIdentifier(urlSchemeTask))?.cancel()
    }
}
