// The worlds, seasonal events, festivals, weekends and season puzzles: what exists and when it is on. Read from Resources/catalog.json, which
// native/golden/export_catalog.js writes out of the web game (the specification). The rules about what is open for a player are in Progress.swift.
import Foundation

/// A lesson tip: a named basic tip ("glow", "ice") or the number of a lesson step.
public enum Tip: Codable, Equatable {
    case basic(String), step(Int)
    public init(from d: Decoder) throws { let c = try d.singleValueContainer(); if let i = try? c.decode(Int.self) { self = .step(i) } else { self = .basic(try c.decode(String.self)) } }
    public func encode(to e: Encoder) throws { var c = e.singleValueContainer(); switch self { case .basic(let s): try c.encode(s); case .step(let n): try c.encode(n) } }
    /// "s" + name or "n" + number, the form the golden files use
    public var tag: String { switch self { case .basic(let s): return "s" + s; case .step(let n): return "n\(n)" } }
}

public struct Puzzle: Equatable { public let name: String; public let src: String; public let par: Int }

public struct Catalog: Decodable {
    public struct RawPuzzle: Decodable { let name: String?; let src: String; let par: Int }
    public struct World: Decodable { public let id: String; public let name: String; public let color: String; public let need: Int; public let note: String?; public let tip: Tip?; public let fig: [String]; let puzzles: [RawPuzzle]
        public var pictures: [Puzzle] { puzzles.map { Puzzle(name: $0.name ?? "", src: $0.src, par: $0.par) } } }
    public struct Event: Decodable { public let id: String; public let name: String; public let from: [Int]; public let to: [Int]; public let color: String; public let ink: String?; public let fig: String?; public let blurb: String?; public let scene: String?; let puzzles: [RawPuzzle]
        public var pictures: [Puzzle] { puzzles.map { Puzzle(name: $0.name ?? "", src: $0.src, par: $0.par) } } }
    public struct Theme: Decodable { public let name: String; public let color: String; public let tip: Tip; public let scene: String }
    struct Bare: Decodable { let src: String; let par: Int }

    public let later: [Int]                 // a world's other three pictures open this many stars after the world
    public let worlds: [World], events: [Event], festivals: [Event], themes: [Theme]
    let seasonNames: [String: [String]], seasons: [String: [Bare]], weekends: [[Bare]], seasonKeys: [String]

    public static let main: Catalog = {
        guard let url = Bundle.module.url(forResource: "catalog", withExtension: "json"), let data = try? Data(contentsOf: url),
              let c = try? JSONDecoder().decode(Catalog.self, from: data) else { fatalError("UnfoldCore: catalog.json is missing or damaged") }
        return c
    }()

    public func world(_ id: String) -> World? { worlds.first { $0.id == id } }

    // MARK: sets of pictures: a season, a weekend or a festival
    public struct PuzzleSet {
        public enum Kind { case season, weekend, festival }
        public let id: String, name: String, kind: Kind, puzzles: [Puzzle]
        public let tip: Tip?, scene: String?
        public let baseID: String?          // a season's event
        public let year: Int?               // a season's year
        public let at: Int?                 // a season's place among all seasons (which patterned paper it earns)
        public let number: Int?             // a weekend's number, 0 for the first (5 December 2026)
        public let from: Day?, to: Day?     // a weekend: opens on `from`, closes on `to` (Monday, not included)
    }

    /// The first year of an event's seasons: Winter Lights began in 2026, the others in 2027.
    public func firstYear(_ e: Event) -> Int { e.id == "lights" ? 2026 : 2027 }

    public struct Span { public let from: Day, to: Day, live: Bool }   // `to` is the day after the last day
    /// The event's current or next window: months and days repeat every year, and a window may run over the new year.
    public func span(_ e: Event, now: Day) -> Span {
        for y in [now.year - 1, now.year, now.year + 1] {
            guard let a = Day(y, e.from[0], e.from[1]), let last = Day(y + (e.to[0] < e.from[0] ? 1 : 0), e.to[0], e.to[1]) else { continue }
            let b = last.adding(1); if now < b { return Span(from: a, to: b, live: now >= a) }
        }
        fatalError("unreachable: an event window always ends within two years")
    }

    /// A season: the event's three pictures, then four new ones for each year. Years after 2028 repeat 2027 and 2028's puzzles alternately.
    /// The first year has the plain id ("lights"), later years add the year ("lights27").
    public func season(_ e: Event, year y: Int) -> PuzzleSet? {
        let id = e.id + (y > firstYear(e) ? String(format: "%02d", y % 100) : ""), k = y > 2028 ? 2027 + y % 2 : y
        guard let more = seasons["\(e.id)-\(k)"], let names = seasonNames[e.id], more.count <= names.count else { return nil }
        let base = e.pictures, p = base + more.enumerated().map { Puzzle(name: names[$0.offset], src: $0.element.src, par: $0.element.par) }
        return PuzzleSet(id: id, name: e.name, kind: .season, puzzles: p, tip: nil, scene: e.scene ?? e.id, baseID: e.id, year: y, at: seasonKeys.firstIndex(of: "\(e.id)-\(k)"), number: nil, from: nil, to: nil)
    }
    /// The season that is current for an event: this window's year (never before the first).
    public func seasonNow(_ e: Event, now: Day) -> PuzzleSet? { season(e, year: max(firstYear(e), span(e, now: now).from.year)) }

    /// Weekend n (from 0): three puzzles about one special paper, open on Saturday and Sunday. 0 began on Saturday 5 December 2026.
    public func weekend(_ n: Int) -> PuzzleSet? {
        guard n >= 0, !weekends.isEmpty, !themes.isEmpty else { return nil }
        let t = themes[n % themes.count], names = ["Warm-up", "Middle fold", "Tricky one"], a = Day(2026, 12, 5)!.adding(7 * n)
        return PuzzleSet(id: "we\(n)", name: t.name, kind: .weekend, puzzles: weekends[n % weekends.count].enumerated().map { Puzzle(name: names[$0.offset], src: $0.element.src, par: $0.element.par) },
                         tip: t.tip, scene: t.scene, baseID: nil, year: nil, at: nil, number: n, from: a, to: a.adding(2))
    }
    /// Is this weekend on? (Saturday and Sunday)
    public func isLive(_ w: PuzzleSet, now: Day) -> Bool { guard let a = w.from, let b = w.to else { return false }; return now >= a && now < b }

    /// A set of pictures from the group part of its id ("lights", "lights27", "we3", "lantern").
    public func set(_ g: String) -> PuzzleSet? {
        if let f = festivals.first(where: { $0.id == g }) {
            return PuzzleSet(id: f.id, name: f.name, kind: .festival, puzzles: f.pictures, tip: nil, scene: f.scene, baseID: nil, year: nil, at: nil, number: nil, from: nil, to: nil)
        }
        let letters = g.prefix { $0.isASCII && $0.isLowercase && $0.isLetter }, digits = g.dropFirst(letters.count)
        guard !letters.isEmpty, digits.allSatisfy({ $0.isASCII && $0.isNumber }), digits.count < 10 else { return nil }
        // the shortest run of letters up to optional digits: "lights27" is "lights" and 27
        if letters == "we", !digits.isEmpty { return weekend(Int(digits)!) }
        guard let e = events.first(where: { $0.id == letters }) else { return nil }
        return season(e, year: digits.isEmpty ? firstYear(e) : 2000 + Int(digits)!)
    }
}
