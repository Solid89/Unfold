// What is open and what is on, for one player on one day: ports of the menu, level-select and daily rules in game/app.js. Everything here is a
// pure function of the saved game, the day and the content, so the screens only have to show the answers.
import Foundation

/// A puzzle ready to play, as `level(id)` in the web game returns it.
public struct PlayLevel: Equatable {
    public let id: String, name: String, src: String, par: Int
    public var next: String?            // the id of the next picture in its group
    public var home = ""                // where "back" goes: "levels", "world-garden", "events", "mural", "make", or "" for the home screen
    public var scene: String?           // whose music and look: a world id, or an event's
    public var tip: Tip?
    public var event = false            // a season, festival or weekend picture (not a world's or the main path's)
    public var daily = false, key: String?, weekday: Int?
    public var step: Int?               // the lesson step of a main-path level
    public var own: String?             // the id of a puzzle the player made
    public init(id: String, name: String, src: String, par: Int, next: String? = nil, home: String = "", scene: String? = nil, tip: Tip? = nil, event: Bool = false, daily: Bool = false, key: String? = nil, weekday: Int? = nil, step: Int? = nil, own: String? = nil) {
        self.id = id; self.name = name; self.src = src; self.par = par; self.next = next; self.home = home; self.scene = scene; self.tip = tip; self.event = event; self.daily = daily; self.key = key; self.weekday = weekday; self.step = step; self.own = own
    }
}

public struct Progress {
    public let save: Save, today: Day, content: Content, catalog: Catalog, rewards: Rewards
    public init(save: Save, today: Day, content: Content = .main, catalog: Catalog = .main, rewards: Rewards = .main) { self.save = save; self.today = today; self.content = content; self.catalog = catalog; self.rewards = rewards }

    static let firstDay = Day(2026, 12, 1)!

    // MARK: stars and worlds
    public var total: Int { save.totalStars }
    public func stars(_ id: String) -> Int { save.stars[id] ?? 0 }
    public func worldStars(_ w: Catalog.World) -> Int { w.pictures.indices.reduce(0) { $0 + stars("\(w.id)-\($1)") } }
    /// A world is open when it was opened by hand, when enough stars are in, or when it already has a star in it.
    public func isOpen(_ w: Catalog.World) -> Bool { (save.open[w.id] ?? 0) != 0 || total >= w.need || worldStars(w) > 0 }
    /// A world's first three pictures open with it; the other three open `later` stars on, one at a time.
    public func picNeed(_ w: Catalog.World, _ i: Int) -> Int { w.need + catalog.later[i] }
    public func picOpen(_ w: Catalog.World, _ i: Int) -> Bool { (save.open[w.id] ?? 0) != 0 || stars("\(w.id)-\(i)") != 0 || isOpen(w) && total >= picNeed(w, i) }
    /// How many main-path levels are cleared in a row: the number of the next level to play (0 = first).
    public var upTo: Int { save.upTo(levels: content.steps.count * 10) }

    // MARK: events, festivals, weekends
    public func foldedIn(_ s: Catalog.PuzzleSet) -> Int { s.puzzles.indices.filter { stars("\(s.id)-\($0)") != 0 }.count }
    /// The seasonal event that is on today, as this year's season.
    public var liveEvent: Catalog.PuzzleSet? { catalog.events.first { catalog.span($0, now: today).live }.flatMap { catalog.seasonNow($0, now: today) } }
    public var liveFestival: Catalog.PuzzleSet? { catalog.festivals.first { catalog.span($0, now: today).live }.flatMap { catalog.set($0.id) } }
    /// Every season of an event so far, the first year to this one.
    public func seasons(of e: Catalog.Event) -> [Catalog.PuzzleSet] { (catalog.firstYear(e)...max(catalog.firstYear(e), today.year)).compactMap { catalog.season(e, year: $0) } }
    /// This weekend if it is on (Saturday or Sunday), otherwise the next one.
    public var thisWeekend: Catalog.PuzzleSet {
        let d = today.number - Day(2026, 12, 5)!.number, n = d >= 0 ? d / 7 : -((-d + 6) / 7)       // rounds down, as Math.floor does
        let w = catalog.weekend(max(0, n))!; return catalog.isLive(w, now: today) ? w : catalog.weekend(max(0, n + 1))!
    }
    public func isLive(_ w: Catalog.PuzzleSet) -> Bool { catalog.isLive(w, now: today) }
    /// Weekends with all three puzzles folded.
    public var weekendsDone: Int {
        save.stars.keys.filter { $0.hasPrefix("we") && $0.hasSuffix("-0") && $0.dropFirst(2).dropLast(2).allSatisfy({ $0.isASCII && $0.isNumber }) && $0.count > 4 }
            .filter { k in Int(k.dropFirst(2).dropLast(2)).flatMap { catalog.weekend($0) }.map { foldedIn($0) == 3 } ?? false }.count
    }

    // MARK: daily
    /// The daily puzzles that can be played: from the first day to today.
    public func dailyOpen(_ key: String) -> Bool { guard let d = Day(key: key) else { return false }; return d >= Progress.firstDay && d <= today }
    public var streak: Int { save.streak(today: today.key) }

    /// One month of the daily calendar: which days have stars, and whether the mural is whole ("full") or all gold ("rich").
    public struct Month: Equatable { public let year: Int, month: Int, days: Int, got: [Int: Int], gold: Int, full: Bool, rich: Bool, name: String
        /// which of the 24 paper-cut scenes this month's mural is (1...24); see `Rewards.muralName`
        public let art: Int }
    public func month(_ ym: String) -> Month? {
        let p = ym.split(separator: "-").compactMap { Int($0) }; guard p.count == 2, (1...12).contains(p[1]) else { return nil }
        let n = Day.daysIn(p[0], p[1]); var got: [Int: Int] = [:]
        for i in 1...n { if let st = save.days[String(format: "%04d-%02d-%02d", p[0], p[1], i)], st != 0 { got[i] = st } }
        let gold = got.values.filter { $0 == 3 }.count
        return Month(year: p[0], month: p[1], days: n, got: got, gold: gold, full: got.count == n, rich: gold == n,
                     name: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][p[1] - 1], art: Rewards.muralArt(year: p[0], month: p[1]))
    }

    // MARK: finding a puzzle by its id
    /// The puzzle behind an id ("go-12", "garden-3", "lights27-5", "we2-1", "lantern-0", "daily-2026-12-25", "mine-ab12"), or nil when it does not exist or
    /// is not open yet. `fromLevels` is where the player came from: back goes to the level list instead of the home screen. ("relax" picks at random: see `relax`.)
    public func level(_ id: String, fromLevels: Bool = false) -> PlayLevel? {
        if id.hasPrefix("daily") {
            let k = id.count > 6 ? String(id.dropFirst(6)) : today.key
            guard dailyOpen(k), let d = Day(key: k), let p = content.daily(k) else { return nil }
            return PlayLevel(id: id, name: content.week[d.weekday].name, src: p.src, par: p.par, next: nil, home: "mural", daily: true, key: k, weekday: d.weekday)
        }
        if id.hasPrefix("mine-") {
            let k = String(id.dropFirst(5)); guard let m = save.mine[k], (m.gone ?? 0) == 0, let src = m.src else { return nil }
            return PlayLevel(id: id, name: m.name ?? "", src: src, par: m.par ?? 0, home: "make", scene: "kitchen", own: k)
        }
        if id.hasPrefix("go-") {
            guard let n = Progress.index(id.dropFirst(3)), let l = content.level(n), n <= upTo else { return nil }
            let early = n < 150, near = early ? Array(catalog.worlds.prefix(7)) : Array(catalog.worlds.dropFirst(7))
            return PlayLevel(id: id, name: l.name, src: l.src, par: l.par, next: content.level(n + 1) != nil ? "go-\(n + 1)" : nil, home: fromLevels ? "levels" : "",
                             scene: near[l.step % near.count].id, tip: n < 10 ? .basic(content.basic(at: n)) : .step(l.step), step: l.step)
        }
        let parts = id.split(separator: "-", omittingEmptySubsequences: false).map(String.init); guard parts.count >= 2, let n = Progress.index(parts[1][...]) else { return nil }
        let g = parts[0]
        if let w = catalog.world(g) {
            let pics = w.pictures; guard pics.indices.contains(n), picOpen(w, n) else { return nil }
            return PlayLevel(id: id, name: pics[n].name, src: pics[n].src, par: pics[n].par, next: pics.indices.contains(n + 1) ? "\(g)-\(n + 1)" : nil, home: "world-" + g, scene: g, tip: w.tip)
        }
        guard let e = catalog.set(g), e.id == g, e.puzzles.indices.contains(n) else { return nil }   // only the ids the screens make (not "lights26" or "we007")
        let open: Bool
        switch e.kind {
        case .festival: open = catalog.festivals.first { $0.id == e.id }.map { catalog.span($0, now: today).live } ?? false
        case .season: open = catalog.events.first { $0.id == e.baseID }.map { ev in catalog.span(ev, now: today).live && catalog.seasonNow(ev, now: today)?.id == e.id } ?? false
        case .weekend: open = isLive(e)
        }
        guard open else { return nil }
        let p = e.puzzles[n]
        return PlayLevel(id: id, name: p.name, src: p.src, par: p.par, next: e.puzzles.indices.contains(n + 1) ? "\(g)-\(n + 1)" : nil, home: "events", scene: e.scene, tip: e.tip, event: true)
    }

    /// "Relax": any old daily puzzle from day 380 on, with no par, picked at random by the app (`pick` is any number; it is folded into range).
    public func relax(pick: Int) -> PlayLevel? {
        let first = 380, count = content.days.count; guard count > first else { return nil }
        let n = Progress.firstDay.number + first + ((pick % (count - first)) + (count - first)) % (count - first), d = Day(number: n)
        guard let p = content.daily(d.key) else { return nil }
        return PlayLevel(id: "relax", name: "Relax", src: p.src, par: 0, home: "make", scene: "relax")
    }

    /// a whole non-negative number written in plain digits ("5", not "05", "5.0" or "+5")
    static func index(_ s: Substring) -> Int? { guard !s.isEmpty, s.allSatisfy({ $0.isASCII && $0.isNumber }), s.count < 7, let n = Int(s), String(n) == s else { return nil }; return n }
}
