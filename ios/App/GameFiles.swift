import UniformTypeIdentifiers
import WebKit

/// Hands the game's own files, packed inside the app, to the web view as unfold-game://app/…
final class GameFiles: NSObject, WKURLSchemeHandler {
    static let scheme = "unfold-game"
    static let start = URL(string: "\(scheme)://app/index.html")!
    static let root = Bundle.main.resourceURL!.appendingPathComponent("game", isDirectory: true).standardizedFileURL

    static func type(of file: URL) -> String {
        switch file.pathExtension {
        case "js": return "text/javascript"
        case "webmanifest": return "application/manifest+json"
        default: return UTType(filenameExtension: file.pathExtension)?.preferredMIMEType ?? "application/octet-stream"
        }
    }

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else { return task.didFailWithError(URLError(.badURL)) }
        let file = Self.root.appendingPathComponent(url.path).standardizedFileURL
        guard file.path.hasPrefix(Self.root.path + "/"), let data = try? Data(contentsOf: file) else { return task.didFailWithError(URLError(.fileDoesNotExist)) }
        let head = ["Content-Type": Self.type(of: file), "Content-Length": "\(data.count)", "Access-Control-Allow-Origin": "*", "Cache-Control": "no-cache"]
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: head)!)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}
