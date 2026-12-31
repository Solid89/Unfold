// iCloud sync, as pure rules (no iCloud calls in here). The way it already works in the app's `Saves.swift` is kept: iCloud's key-value store holds
// 1 MB in all, every device writes ONLY its own copy under its own key and reads everyone's, and the copies are merged, so nothing one device earned is
// lost to another. What is new: the app-only save (`Extras`) travels the same way, and its merge cannot count a hint twice (see `Extras.spent`).
import Foundation

public enum Cloud {
    /// iCloud's store holds 1 MB in all, 1024 keys; we stop at 900,000 bytes of text, as the app does today
    public static let budget = 900_000
    public static let savePrefix = "save-", extrasPrefix = "extras-"

    /// A device id the app made for itself (a UUID): letters, digits and hyphens, 8 to 64 of them. Anything else in the store is not ours.
    public static func isDevice(_ id: String) -> Bool { (8...64).contains(id.utf8.count) && id.utf8.allSatisfy { ($0 >= 48 && $0 <= 57) || ($0 >= 65 && $0 <= 90) || ($0 >= 97 && $0 <= 122) || $0 == 45 } }
    public static func saveKey(_ device: String) -> String { savePrefix + device }
    public static func extrasKey(_ device: String) -> String { extrasPrefix + device }
    static func device(in key: String, prefix: String) -> String? { key.hasPrefix(prefix) && isDevice(String(key.dropFirst(prefix.count))) ? String(key.dropFirst(prefix.count)) : nil }

    public struct Merged: Equatable {
        public let save: Save, extras: Extras
        /// the keys that were not ours or could not be read, left alone
        public let ignored: [String]
        /// whether anything in the merged result differs from what this device had
        public let changed: Bool
    }

    /// Join this device's save with every other device's copy found in the store. Copies that cannot be read are skipped and listed, never fatal.
    /// This device's own old copy in the store is skipped as well (it can only be older than what is in hand).
    public static func merge(save: Save, extras: Extras, cloud: [String: String], now: Double = Date().timeIntervalSince1970 * 1000,
                             catalog: SaveCatalog = .main(), rewards: Rewards = .main) -> Merged {
        var s = save, x = extras, ignored: [String] = []
        for key in cloud.keys.sorted() {
            if let d = device(in: key, prefix: savePrefix) {
                if d == extras.device { continue }
                if let other = try? Save.clean(cloud[key]!, now: now, catalog: catalog) { s = Save.merge(s, other.migrated(catalog: Catalog.main, rewards: rewards), unitsOf: { rewards.units(of: $0) ?? 0 }) } else { ignored.append(key) }
            } else if let d = device(in: key, prefix: extrasPrefix) {
                if d == extras.device { continue }
                if let other = try? Extras.decode(cloud[key]!) { x = Extras.merge(x, other) } else { ignored.append(key) }
            } else if key.hasPrefix(savePrefix) || key.hasPrefix(extrasPrefix) { ignored.append(key) }
        }
        return Merged(save: s, extras: x, ignored: ignored, changed: s != save || x != extras)
    }

    /// What to write to the store: this device's two copies, if they fit. The small app-only copy goes first (it holds purchases); the save goes in
    /// if what the other devices hold plus both copies stays under the budget. Nothing else in the store is touched or counted.
    public static func writes(save: String, extras: String, device: String, cloud: [String: String]) -> [String: String] {
        guard isDevice(device) else { return [:] }
        let own = [saveKey(device), extrasKey(device)]
        var used = cloud.filter { ($0.key.hasPrefix(savePrefix) || $0.key.hasPrefix(extrasPrefix)) && !own.contains($0.key) }.reduce(0) { $0 + $1.value.utf8.count }
        var out: [String: String] = [:]
        for (key, text) in [(extrasKey(device), extras), (saveKey(device), save)] where used + text.utf8.count < budget { out[key] = text; used += text.utf8.count }
        return out
    }
}
