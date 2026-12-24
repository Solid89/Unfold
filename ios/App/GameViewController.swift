import UIKit
import WebKit

/// The game fills the screen. It is the same game as on the web, in the folder ../game; this adds what only an app can do.
final class GameViewController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate {
    static weak var current: GameViewController?
    static var wanted: String?

    let saves = Saves()
    let days = Days()
    private let touch = Touch()
    private var light = false
    private(set) var web: WKWebView!
    private(set) var ready = false

    override var preferredStatusBarStyle: UIStatusBarStyle { light ? .lightContent : .darkContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        Self.current = self
        view.backgroundColor = UIColor(named: "Cloth")
        let setup = WKWebViewConfiguration()
        setup.setURLSchemeHandler(GameFiles(), forURLScheme: GameFiles.scheme)
        setup.mediaTypesRequiringUserActionForPlayback = []
        setup.allowsInlineMediaPlayback = true
        setup.userContentController.add(Weak(self), name: "unfold")
        web = WKWebView(frame: view.bounds, configuration: setup)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.isOpaque = false
        web.backgroundColor = .clear
        web.allowsLinkPreview = false
        web.navigationDelegate = self
        web.uiDelegate = self
        #if DEBUG
        web.isInspectable = true
        #endif
        view.addSubview(web)
        saves.changed = { [weak self] texts in self?.call("Native.receive", texts) }
        days.denied = { [weak self] in self?.run("Native.denied()") }
        load()
    }

    func load() {
        ready = false
        let remind = days.remind
        let info: [String: Any] = ["saves": saves.all(), "cloud": saves.hasCloud, "remind": ["on": remind.on, "time": remind.time]]
        let scripts = web.configuration.userContentController
        scripts.removeAllUserScripts()
        scripts.addUserScript(WKUserScript(source: "window.__unfold = \(Self.json(info));", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        web.load(URLRequest(url: GameFiles.start))
    }

    static func json(_ value: Any) -> String {
        (try? JSONSerialization.data(withJSONObject: value, options: [.fragmentsAllowed])).flatMap { String(data: $0, encoding: .utf8) } ?? "null"
    }

    private func run(_ code: String) { web.evaluateJavaScript(code + "; 0") }
    private func call(_ name: String, _ value: Any) { if ready { run("\(name)(\(Self.json(value)))") } }

    func openWanted() {
        guard ready, let place = Self.wanted else { return }
        Self.wanted = nil
        call("Native.open", place)
    }

    // MARK: what the game says

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let m = message.body as? [String: Any], let kind = m["kind"] as? String else { return }
        switch kind {
        case "feel": touch.feel(m["what"] as? String ?? "", m["much"] as? Double ?? 1)
        case "save": if let text = m["text"] as? String { saves.keep(text) }
        case "bar": light = m["light"] as? Bool ?? false; setNeedsStatusBarAppearanceUpdate()
        case "remind": days.set(Remind(on: m["on"] as? Bool ?? false, time: m["time"] as? String ?? "18:00"))
        case "days":
            guard let raw = m["list"], let data = try? JSONSerialization.data(withJSONObject: raw), let list = try? JSONDecoder().decode([Day].self, from: data) else { return }
            days.learn(list, streak: m["streak"] as? Int ?? 0)
        case "share": if let text = m["text"] as? String { share(text, named: m["name"] as? String ?? "unfold.txt") }
        default: break
        }
    }

    private func share(_ text: String, named name: String) {
        let file = FileManager.default.temporaryDirectory.appendingPathComponent((name as NSString).lastPathComponent)
        guard (try? text.write(to: file, atomically: true, encoding: .utf8)) != nil else { return }
        let sheet = UIActivityViewController(activityItems: [file], applicationActivities: nil)
        sheet.popoverPresentationController?.sourceView = view
        sheet.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
        present(sheet, animated: true)
    }

    // MARK: the web view

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { ready = true; openWanted() }
    // iOS can stop the page to save memory. Everything is saved, so it just starts again.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { load() }
    // The game never leaves its own files.
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(action.request.url?.scheme == GameFiles.scheme ? .allow : .cancel)
    }
}

/// The web view holds on to its message handler. This keeps it from holding on to the whole screen.
private final class Weak: NSObject, WKScriptMessageHandler {
    weak var target: WKScriptMessageHandler?
    init(_ target: WKScriptMessageHandler) { self.target = target }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) { target?.userContentController(controller, didReceive: message) }
}
