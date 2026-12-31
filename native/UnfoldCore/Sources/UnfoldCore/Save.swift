// The saved game (`unfold-save-1`), the star rule and the progress rules around them, ported from game/app.js.
// The save is the same JSON the web game keeps, so a backup made in the browser can be restored in the app and the other way
// round. What is NOT ported yet because it needs data tables that come with the screens step: the migrations for saves older than
// version 7 (they need the worlds, events and seasons tables), prizes, treats and the paper/cloth unlocks. `Save.clean` therefore
// accepts well-formed keys for those through a `SaveCatalog` that the screens step will fill in.
import Foundation

public enum Stars {
    /// The star rule of the app (Kelly, Dec 30, 2026): a hint costs a hint credit and NOTHING else, so a hint no longer takes a star ("no double charge").
    public static func earned(moves: Int, par: Int, paintCount: Int) -> Int { worth(moves: moves, par: par, paintCount: paintCount, hinted: false) }
    /// 1 to 3 stars for a finished puzzle. Each move over par costs a star (two over on boards of five or more colours),
    /// using a hint costs one more, and a win is never worth less than one. (`worth` in game/app.js, kept as the web game has it so the golden file
    /// still checks; the app uses `earned`, where a hint costs a credit instead of a star.)
    public static func worth(moves: Int, par: Int, paintCount: Int, hinted: Bool) -> Int {
        let over = moves - par
        return max(1, 3 - (over > (paintCount <= 4 ? 1 : 2) ? 2 : over > 0 ? 1 : 0) - (hinted ? 1 : 0))
    }
}

public struct Save: Codable, Equatable {
    public static let key = "unfold-save-1"
    /// the newest version of the saved format; older ones need the web game's migrations (see the note above)
    public static let currentVersion = 7
    /// the order the modular origami are folded in; when all are done the same models come back in gold ("-2")
    public static let order = ["shapes", "garden", "kitchen", "palace", "glass", "woodland", "ocean", "carnival", "clock", "quilt", "desert", "music", "snow", "sky", "city", "story", "volcano"].map { "k-" + $0 }
    public static let firstDay = "2026-12-01"

    public struct Nap: Codable, Equatable { public var c: String; public var at: Double?; public var all: [String: Int]
        public init(c: String, at: Double? = nil, all: [String: Int] = [:]) { self.c = c; self.at = at; self.all = all } }
    public struct Mine: Codable, Equatable { public var gone: Int?; public var name: String?; public var src: String?; public var par: Int?; public var at: Double?; public var best: Int?
        public init(gone: Int? = nil, name: String? = nil, src: String? = nil, par: Int? = nil, at: Double? = nil, best: Int? = nil) { self.gone = gone; self.name = name; self.src = src; self.par = par; self.at = at; self.best = best } }
    public struct Draft: Codable, Equatable { public var src: String; public var name: String; public var id: String? }

    public var v: Int?
    public var stars: [String: Int] = [:]      // puzzle id -> best stars, 1 to 3 ("go-0" is level 1)
    public var best: [String: Int] = [:]       // puzzle id -> fewest moves used
    public var days: [String: Int] = [:]       // "2026-12-01" -> stars of that daily puzzle
    public var on: [String: Int] = [:]         // days played on their own day (for the streak)
    public var naps: [String: Nap] = [:]       // the colour a finished puzzle was left in, and its paper
    public var mine: [String: Mine] = [:]      // puzzles the player made
    public var open: [String: Int] = [:]       // worlds opened
    public var treats: [String: Int] = [:]     // papers and cloths received
    public var last = 0, folds = 0, back = -1, era = 0
    public var pace = 1.6, music = 0.5, fx = 0.8
    public var cloth = "canvas"
    public var at = 0.0                         // milliseconds since 1970 when it was last saved
    public var draft: Draft?
    public var whole: [String: Int]?
    public var first: [String]?

    /// a new game starts at the newest version, so the web game does not run its old-save migrations on it
    public init() { v = Save.currentVersion }

    private enum K: String, CodingKey { case v, stars, best, days, on, naps, mine, open, treats, last, folds, back, era, pace, music, fx, cloth, at, draft, whole, first }
    public init(from d: Decoder) throws {
        let c = try d.container(keyedBy: K.self)
        v = try c.decodeIfPresent(Int.self, forKey: .v)
        stars = try c.decodeIfPresent([String: Int].self, forKey: .stars) ?? [:]
        best = try c.decodeIfPresent([String: Int].self, forKey: .best) ?? [:]
        days = try c.decodeIfPresent([String: Int].self, forKey: .days) ?? [:]
        on = try c.decodeIfPresent([String: Int].self, forKey: .on) ?? [:]
        naps = try c.decodeIfPresent([String: Nap].self, forKey: .naps) ?? [:]
        mine = try c.decodeIfPresent([String: Mine].self, forKey: .mine) ?? [:]
        open = try c.decodeIfPresent([String: Int].self, forKey: .open) ?? [:]
        treats = try c.decodeIfPresent([String: Int].self, forKey: .treats) ?? [:]
        last = try c.decodeIfPresent(Int.self, forKey: .last) ?? 0
        folds = try c.decodeIfPresent(Int.self, forKey: .folds) ?? 0
        back = try c.decodeIfPresent(Int.self, forKey: .back) ?? -1
        era = try c.decodeIfPresent(Int.self, forKey: .era) ?? 0
        pace = try c.decodeIfPresent(Double.self, forKey: .pace) ?? 1.6
        music = try c.decodeIfPresent(Double.self, forKey: .music) ?? 0.5
        fx = try c.decodeIfPresent(Double.self, forKey: .fx) ?? 0.8
        cloth = try c.decodeIfPresent(String.self, forKey: .cloth) ?? "canvas"
        at = try c.decodeIfPresent(Double.self, forKey: .at) ?? 0
        draft = try c.decodeIfPresent(Draft.self, forKey: .draft)
        whole = try c.decodeIfPresent([String: Int].self, forKey: .whole)
        first = try c.decodeIfPresent([String].self, forKey: .first)
        if on.isEmpty { for k in days.keys { on[k] = 1 } }      // very old saves: every daily was played on its day
    }

    public static func decode(_ text: String) throws -> Save { try JSONDecoder().decode(Save.self, from: Data(text.utf8)) }
    public func encoded() throws -> String {
        let e = JSONEncoder(); e.outputFormatting = [.sortedKeys]
        return String(decoding: try e.encode(self), as: UTF8.self)
    }

    // MARK: what has been earned

    public var totalStars: Int { stars.values.reduce(0, +) + days.values.reduce(0, +) }
    /// puzzles won for the first time, of any kind: every one adds a unit to the origami in work
    public var wins: Int { stars.values.filter { $0 != 0 }.count + days.count }
    /// the number of the first level not yet won (0-based); the number of levels when all are won
    public func upTo(levels: Int) -> Int { (0..<levels).first { (stars["go-\($0)"] ?? 0) == 0 } ?? levels }

    public func lineup() -> [String] { let f = first ?? []; return f + Save.order.filter { !f.contains($0) } + Save.order.map { $0 + "-2" } }
    /// how many units of each origami are folded, one unit per win in the order of the lineup; a finished figure stays whole
    public func allot(unitsOf: (String) -> Int) -> [String: Int] {
        var left = wins, o: [String: Int] = [:]; let w = whole ?? [:]
        for id in lineup() { let of = unitsOf(id), done = (w[id] ?? 0) != 0; o[id] = done ? of : min(of, left); if !done { left -= o[id]! } }
        return o
    }

    // MARK: finishing a puzzle (the saved part of `credit`; prizes and treats come with the screens)

    public mutating func creditLevel(_ id: String, moves: Int, stars st: Int) {
        folds += 1; stars[id] = max(stars[id] ?? 0, st); best[id] = min(best[id] ?? 99, moves)
    }
    public mutating func creditDaily(_ key: String, today: String, stars st: Int) {
        folds += 1; if key == today { on[key] = 1 }; days[key] = max(days[key] ?? 0, st)
    }

    // MARK: days in a row, counting only puzzles played on their own day. One missed day in any seven is forgiven.

    public static func addDays(_ key: String, _ n: Int) -> String {
        var cal = Calendar(identifier: .gregorian); cal.timeZone = TimeZone(identifier: "UTC")!
        let p = key.split(separator: "-").compactMap { Int($0) }
        guard p.count == 3, let d = cal.date(from: DateComponents(year: p[0], month: p[1], day: p[2])), let r = cal.date(byAdding: .day, value: n, to: d) else { return key }
        let c = cal.dateComponents([.year, .month, .day], from: r)
        return String(format: "%04d-%02d-%02d", c.year!, c.month!, c.day!)
    }
    public func streak(today: String) -> Int {
        var n = 0, since = 6, i = on[today] != nil ? 0 : -1
        while true {
            if on[Save.addDays(today, i)] != nil { n += 1; since += 1 }
            else if since >= 6 && on[Save.addDays(today, i - 1)] != nil { since = 0 }
            else { return n }
            i -= 1
        }
    }

    /// The longest streak ever reached: the streak (with its forgiven day) as it stood on each day played on its own day, the highest of them.
    public var longestStreak: Int { on.keys.map { streak(today: $0) }.max() ?? 0 }

    // MARK: merging two copies of the save (two devices, or the browser and the app). Nothing earned on either side is lost.

    /// counts that only grow (stars, days, folds...) keep the larger value of the two sides; `fewest` keeps the smaller (best move counts)
    private static func counts(_ a: [String: Int], _ b: [String: Int], fewest: Bool = false) -> [String: Int] {
        var o = a
        for (k, v) in b { if let x = o[k] { o[k] = fewest ? Swift.min(x, v) : Swift.max(x, v) } else { o[k] = v } }
        return o
    }
    private static func top2<V>(_ a: [String: V], _ b: [String: V], _ pick: (V, V) -> V) -> [String: V] {
        var o = a; for (k, v) in b { o[k] = o[k].map { pick($0, v) } ?? v }; return o
    }
    /// unitsOf: the number of units of each origami. With it, a figure finished on either side stays finished; without it that guard is skipped.
    public static func merge(_ a: Save, _ b: Save, unitsOf: ((String) -> Int)? = nil) -> Save {
        // era counts how often everything was reset. A copy from before a reset gives nothing back but the puzzles the player made
        if a.era != b.era {
            let newer = a.era > b.era ? a : b, older = a.era > b.era ? b : a
            var m = newer; m.mine = top2(older.mine, newer.mine) { x, y in (y.at ?? 0) >= (x.at ?? 0) ? y : x }; return m
        }
        var m = (b.at > a.at) ? b : a
        m.stars = counts(a.stars, b.stars); m.days = counts(a.days, b.days); m.best = counts(a.best, b.best, fewest: true); m.on = counts(a.on, b.on)
        m.folds = max(a.folds, b.folds); m.whole = counts(a.whole ?? [:], b.whole ?? [:])
        m.naps = top2(a.naps, b.naps) { x, y in var r = (y.at ?? 0) > (x.at ?? 0) ? y : x; r.all = x.all.merging(y.all) { _, new in new }; return r }
        m.mine = top2(a.mine, b.mine) { x, y in (y.at ?? 0) > (x.at ?? 0) ? y : x }
        m.open = counts(a.open, b.open); m.treats = counts(a.treats, b.treats); m.last = max(a.last, b.last)
        m.first = (a.first ?? []).count >= (b.first ?? []).count ? (a.first ?? []) : b.first
        if let units = unitsOf {
            let got = m.allot(unitsOf: units)
            for s in [a, b] { let had = s.allot(unitsOf: units); for (id, n) in had where n == units(id) && (got[id] ?? 0) < n { m.whole![id] = 1 } }
        }
        return m
    }
}

// MARK: cleaning a backup from outside

/// What is a valid key in a backup. The default accepts any well-formed key for worlds, events, seasons, figures and treats (those
/// tables arrive with the screens step) and checks levels, colours, papers and cloths exactly.
public struct SaveCatalog {
    public var levelCount = 300
    public var puzzleExists: (_ group: String, _ index: Int) -> Bool
    public var isFigure: (String) -> Bool
    public var isWorld: (String) -> Bool
    public var isTreat: (String) -> Bool
    public var cloths: Set<String>
    public var colorLetters: Set<Character>
    public var paperCount: Int
    public init(puzzleExists: @escaping (String, Int) -> Bool, isFigure: @escaping (String) -> Bool, isWorld: @escaping (String) -> Bool, isTreat: @escaping (String) -> Bool, cloths: Set<String>, colorLetters: Set<Character>, paperCount: Int, levelCount: Int = 300) {
        self.puzzleExists = puzzleExists; self.isFigure = isFigure; self.isWorld = isWorld; self.isTreat = isTreat; self.cloths = cloths; self.colorLetters = colorLetters; self.paperCount = paperCount; self.levelCount = levelCount
    }
    public static let lenient: SaveCatalog = {
        let word: (String) -> Bool = { !$0.isEmpty && $0.count <= 40 && $0.allSatisfy { $0.isLetter || $0.isNumber || $0 == "-" || $0 == "_" } }
        return SaveCatalog(puzzleExists: { g, i in g == "go" ? i < 300 : true }, isFigure: word, isWorld: word, isTreat: word,
            cloths: ["canvas", "rose", "moss", "denim", "ink", "sea", "clay", "heather", "fog", "forest", "honey", "frost", "petal", "sand", "amber"],
            colorLetters: Set("CYTWGPNBOSVLKR$~"), paperCount: 108)
    }()
}

public extension Save {
    struct Rejected: Error {}

    /// Reads a save or backup from untrusted JSON and keeps only what is valid (`clean` in game/app.js, with `Native.clean`'s era).
    /// now: milliseconds since 1970, used to throw out times in the future.
    static func clean(_ text: String, now: Double = Date().timeIntervalSince1970 * 1000, catalog: SaveCatalog = .lenient) throws -> Save {
        guard let any = try? JSONSerialization.jsonObject(with: Data(text.utf8)), let o = any as? [String: Any], let st = o["stars"] as? [String: Any] else { throw Rejected() }
        _ = st
        func dict(_ x: Any?) -> [String: Any] { (x as? [String: Any]) ?? [:] }
        func num(_ v: Any?) -> Double? { if let d = v as? Double { return d }; if let i = v as? Int { return Double(i) }; if let n = v as? NSNumber { return n.doubleValue }; return nil }
        func int(_ v: Any?, _ a: Int, _ b: Int) -> Int? { guard let d = num(v), d == d.rounded(), d >= Double(a), d <= Double(b) else { return nil }; return Int(d) }
        func truthy(_ v: Any?) -> Bool { if let b = v as? Bool { return b }; if let d = num(v) { return d != 0 }; if let s = v as? String { return !s.isEmpty }; return false }
        func groups(_ pattern: String, _ s: String) -> [String]? {
            guard let re = try? NSRegularExpression(pattern: pattern), let m = re.firstMatch(in: s, range: NSRange(s.startIndex..., in: s)) else { return nil }
            return (1..<m.numberOfRanges).map { i in m.range(at: i).location == NSNotFound ? "" : String(s[Range(m.range(at: i), in: s)!]) }
        }
        func isDate(_ k: String) -> Bool {
            guard let g = groups("^(20\\d\\d)-(\\d\\d)-(\\d\\d)$", k), k >= Save.firstDay else { return false }
            let y = Int(g[0])!, mo = Int(g[1])!, d = Int(g[2])!; guard (1...12).contains(mo), d >= 1 else { return false }
            return d <= [31, (y % 4 == 0 && (y % 100 != 0 || y % 400 == 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1]
        }
        func isPuzzle(_ k: String) -> Bool { guard let g = groups("^([a-z]+\\d*)-(\\d{1,3})$", k) else { return false }; return catalog.puzzleExists(g[0], Int(g[1])!) }
        func isSrc(_ t: Any?) -> Bool {
            guard let s = t as? String, groups("^raw:[0-9a-f]{30}:[^\\s]{240}$", s) != nil else { return false }
            return s.dropFirst(35).allSatisfy { catalog.colorLetters.contains($0) }
        }
        func time(_ v: Any?) -> Double { if let d = num(v), d.isFinite, d > 0, d <= now + 864e5 { return d }; return 1 }

        var n = Save(); n.v = nil          // a backup keeps its own version; none means it comes from before versions
        for (k, v) in dict(o["stars"]) where isPuzzle(k) { if let i = int(v, 1, 3) { n.stars[k] = i } }
        for (k, v) in dict(o["best"]) where isPuzzle(k) { if let i = int(v, 1, 999) { n.best[k] = i } }
        for (k, v) in dict(o["days"]) where isDate(k) { if let i = int(v, 1, 3) { n.days[k] = i } }
        for (k, v) in dict(o["on"]) where isDate(k) && truthy(v) { n.on[k] = 1 }
        if o["whole"] != nil { var w: [String: Int] = [:]; for (k, v) in dict(o["whole"]) where catalog.isFigure(k) && truthy(v) { w[k] = 1 }; n.whole = w }
        for (k, v) in dict(o["open"]) where catalog.isWorld(k) && truthy(v) { n.open[k] = 1 }
        if let f = o["first"] as? [String] { var seen = Set<String>(); n.first = f.filter { Save.order.contains($0) && seen.insert($0).inserted } } else { n.first = [] }
        if let f = int(o["folds"], 0, 10_000_000) { n.folds = f }
        n.at = time(o["at"])
        if let v = int(o["v"], 1, Save.currentVersion) { n.v = v }
        for (k, v) in dict(o["treats"]) where truthy(v) && (catalog.isTreat(k) || catalog.cloths.contains(k)) { n.treats[k] = 1 }
        n.last = int(o["last"], 0, 1_000_000) ?? 0
        for (k, raw) in dict(o["naps"]) where isDate(k) || isPuzzle(k) {
            let v = dict(raw); guard let c = v["c"] as? String, c.count == 1, catalog.colorLetters.contains(c.first!), v["all"] is [String: Any] else { continue }
            var all: [String: Int] = [:]
            for (letter, idx) in dict(v["all"]) where letter.count == 1 && catalog.colorLetters.contains(letter.first!) { if let i = int(idx, -1, catalog.paperCount - 1) { all[letter] = i } }
            if all[c] == nil { all[c] = -1 }
            n.naps[k] = Nap(c: c, at: time(v["at"]), all: all)
        }
        for (k, raw) in dict(o["mine"]) where groups("^p[0-9a-z]{1,16}$", k) != nil {
            let m = dict(raw); guard !m.isEmpty else { continue }
            if truthy(m["gone"]) { n.mine[k] = Mine(gone: 1, at: time(m["at"])) }
            else if isSrc(m["src"]), let par = int(m["par"], 1, 99) {
                let name = String((m["name"] as? String ?? "").prefix(24))
                n.mine[k] = Mine(name: name.isEmpty ? "Puzzle" : name, src: m["src"] as? String, par: par, at: time(m["at"]), best: int(m["best"], 1, 999))
            }
        }
        for (key, a, b) in [("pace", 0.6, 2.4), ("music", 0.0, 1.0), ("fx", 0.0, 1.0)] {
            if let d = num(o[key]), d.isFinite { let x = max(a, min(b, d)); switch key { case "pace": n.pace = x; case "music": n.music = x; default: n.fx = x } }
        }
        if let b = int(o["back"], -1, catalog.paperCount - 1) { n.back = b }
        if let c = o["cloth"] as? String, catalog.cloths.contains(c) { n.cloth = c }
        let dr = dict(o["draft"])
        if isSrc(dr["src"]), let s = dr["src"] as? String {
            let id = dr["id"] as? String
            n.draft = Draft(src: s, name: String((dr["name"] as? String ?? "").prefix(24)), id: id.flatMap { groups("^p[0-9a-z]{1,16}$", $0) != nil ? $0 : nil })
        }
        if let e = int(o["era"], 1, 999_999) { n.era = e }
        if n.on.isEmpty { for k in n.days.keys { n.on[k] = 1 } }
        return n
    }
}
