import Foundation
import UIKit

/// Progress. The game keeps its own save in the web view. This keeps a second copy in a file, and one copy for each device in iCloud.
/// Every device writes only its own copy and reads all of them; the game merges them, so nothing one device won is lost to another.
final class Saves {
    static let limit = 900_000   // iCloud's key-value store holds 1 MB in all
    var changed: ([String]) -> Void = { _ in }
    private let cloud = NSUbiquitousKeyValueStore.default
    private let file: URL
    private let key: String

    init(folder: URL = .applicationSupportDirectory) {
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        file = folder.appendingPathComponent("progress.json")
        let defaults = UserDefaults.standard
        let id = defaults.string(forKey: "device") ?? UUID().uuidString
        defaults.set(id, forKey: "device")
        key = "save-" + id
        NotificationCenter.default.addObserver(forName: NSUbiquitousKeyValueStore.didChangeExternallyNotification, object: cloud, queue: .main) { [weak self] _ in
            guard let self else { return }
            self.changed(self.others())
        }
        cloud.synchronize()
    }

    var hasCloud: Bool { FileManager.default.ubiquityIdentityToken != nil }

    func others() -> [String] {
        cloud.dictionaryRepresentation.filter { $0.key.hasPrefix("save-") }.compactMap { $0.value as? String }
    }

    func all() -> [String] {
        ((try? String(contentsOf: file, encoding: .utf8)).map { [$0] } ?? []) + others()
    }

    func keep(_ text: String) {
        guard let data = text.data(using: .utf8), (try? JSONSerialization.jsonObject(with: data)) is [String: Any] else { return }
        try? data.write(to: file, options: .atomic)
        let rest = others().reduce(0) { $0 + $1.utf8.count } - (cloud.string(forKey: key)?.utf8.count ?? 0)
        if data.count + rest < Self.limit { cloud.set(text, forKey: key) }
    }
}
