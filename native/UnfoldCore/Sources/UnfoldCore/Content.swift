// The game's content as data: the 300 levels in 30 lesson steps, the lessons and tips, the colours, and what the daily puzzle
// needs. Read from Resources/content.json, which native/golden/export_content.js writes out of the web game (the specification).
// Worlds, events, seasons and weekends are screens-step content and are not here yet.
import Foundation

public struct Content: Decodable {
    public struct Color: Decodable { public let name: String; public let hex: String }
    public struct Level: Decodable { public let src: String; public let par: Int }
    public struct Step: Decodable { public let name: String; public let say: String?; public let demo: String; public let levels: [Level] }
    public struct Tip: Decodable { public let name: String; public let say: String; public let demo: String }
    public struct Rule: Decodable { public let name: String; public let extra: String; public let min: Int; public let most: Int? }
    public struct Attempt: Decodable { public let tries: Int; public let par: Int }

    public let colors: [String: Color]
    public let colorOrder: [String]  // the colours in the order of the web game's table (the paper stock is picked by this position)
    public let steps: [Step]
    public let basics: [String]
    public let twists: [String: Tip]
    public let dailyPalettes: [String]
    public let week: [Rule]          // Sunday first
    public let firstDay: String
    public let days: [Attempt]       // one per day from firstDay: which try of the seeded generator worked, and its par

    /// one main-path level, numbered from 0 (`go-0` is "Level 1")
    public struct MainLevel { public let index: Int; public let step: Int; public let src: String; public let par: Int
        public var id: String { "go-\(index)" }; public var name: String { "Level \(index + 1)" } }

    public static let main: Content = {
        guard let url = Bundle.module.url(forResource: "content", withExtension: "json"), let data = try? Data(contentsOf: url),
              let c = try? JSONDecoder().decode(Content.self, from: data) else { fatalError("UnfoldCore: content.json is missing or damaged") }
        return c
    }()

    /// all levels in order, ten for each lesson step
    public var levels: [MainLevel] {
        steps.enumerated().flatMap { k, s in s.levels.enumerated().map { i, l in MainLevel(index: k * 10 + i, step: k, src: l.src, par: l.par) } }
    }
    public func level(_ index: Int) -> MainLevel? { let all = levels; return all.indices.contains(index) ? all[index] : nil }

    /// the tip that comes early, one at a time, at levels 3, 5, 7 and 9 (`basicAt` in game/lessons.js; n is the 0-based level)
    public func basic(at n: Int) -> String { basics[min(basics.count - 1, max(0, (n >> 1) - 1))] }

    /// the daily puzzle's rule for a weekday, 0 = Sunday
    public func dailyRule(weekday: Int) -> Engine.DayRule { let r = week[weekday]; return Engine.DayRule(extra: r.extra, min: r.min, most: r.most ?? 9) }

    /// days since 1 January 1970 for a "2026-12-01" style date (the daily puzzle's seed)
    public static func dayNumber(_ key: String) -> Int? {
        let p = key.split(separator: "-").compactMap { Int($0) }; guard p.count == 3 else { return nil }
        var cal = Calendar(identifier: .gregorian); cal.timeZone = TimeZone(identifier: "UTC")!
        guard let d = cal.date(from: DateComponents(year: p[0], month: p[1], day: p[2])) else { return nil }
        return Int((d.timeIntervalSince1970 / 86400).rounded())
    }

    /// The daily puzzle for a date key. Days with a stored attempt come back at once (nothing is solved again); others are generated and solved.
    public func daily(_ key: String) -> (src: String, par: Int, board: Engine.Board, tries: Int)? {
        guard let n = Content.dayNumber(key), let first = Content.dayNumber(firstDay) else { return nil }
        var cal = Calendar(identifier: .gregorian); cal.timeZone = TimeZone(identifier: "UTC")!
        let weekday = cal.component(.weekday, from: Date(timeIntervalSince1970: Double(n) * 86400)) - 1
        let known = days.indices.contains(n - first) ? days[n - first] : nil
        return Engine.daily(seed: n, palettes: dailyPalettes, rule: dailyRule(weekday: weekday), known: known.map { ($0.tries, $0.par) })
    }
}
