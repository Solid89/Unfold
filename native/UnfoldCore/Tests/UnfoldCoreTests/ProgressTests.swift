// The menu, level and daily rules against what game/app.js answers (native/golden/rules.json: 84 combinations of saved game and day,
// each asked about 130 puzzle ids), and hand-worked cases for the calendar and the catalog.
import XCTest
import UnfoldCore

private struct GWorld: Decodable { let open: Int, stars: Int, pics: String
    init(from d: Decoder) throws { var c = try d.unkeyedContainer(); open = try c.decode(Int.self); stars = try c.decode(Int.self); pics = try c.decode(String.self) } }
private struct GFolded: Decodable { let id: String, n: Int
    init(from d: Decoder) throws { var c = try d.unkeyedContainer(); id = try c.decode(String.self); n = try c.decode(Int.self) } }
private struct GGot: Decodable { let day: Int, stars: Int
    init(from d: Decoder) throws { var c = try d.unkeyedContainer(); day = try c.decode(Int.self); stars = try c.decode(Int.self) } }
private struct GLevel: Decodable { let id: String, name: String, h: UInt32, par: Int?, next: String?, home: String, scene: String, tip: String, event: Bool, daily: Bool, key: String, step: Int }
private struct GCase: Decodable {
    struct Weekend: Decodable { let n: Int, live: Bool, name: String, id: String }
    struct Month: Decodable { let n: Int, gold: Int, got: [GGot], full: Bool, rich: Bool, name: String }
    let save: String, now: String, total: Int, upTo: Int, streak: Int, liveEvent: String, liveFest: String, weekend: Weekend, weekendsDone: Int
    let worlds: [GWorld], foldedIn: [[GFolded]], month: Month, levels: [String: GLevel?]
}
private struct GSave: Decodable { let id: String; let s: AnyJSON }
private struct Gold: Decodable { let cases: [GCase]; let saves: [GSave] }
/// any JSON value, kept to hand back to Save.decode
private struct AnyJSON: Decodable {
    let value: Any
    init(from d: Decoder) throws {
        if let c = try? d.container(keyedBy: Key.self) { var o: [String: Any] = [:]; for k in c.allKeys { o[k.stringValue] = try c.decode(AnyJSON.self, forKey: k).value }; value = o }
        else if var c = try? d.unkeyedContainer() { var a: [Any] = []; while !c.isAtEnd { a.append(try c.decode(AnyJSON.self).value) }; value = a }
        else { let c = try d.singleValueContainer(); if let i = try? c.decode(Int.self) { value = i } else if let s = try? c.decode(String.self) { value = s } else { value = try c.decode(Bool.self) } }
    }
    struct Key: CodingKey { var stringValue: String; var intValue: Int? { nil }; init?(stringValue: String) { self.stringValue = stringValue }; init?(intValue: Int) { nil } }
}
private let gold: Gold = {
    let url = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent("golden/rules.json")
    return try! JSONDecoder().decode(Gold.self, from: Data(contentsOf: url))
}()
private func hash(_ t: String) -> UInt32 { t.unicodeScalars.reduce(UInt32(7)) { $0 &* 31 &+ $1.value } }
private func save(_ id: String) throws -> Save {
    let s = try XCTUnwrap(gold.saves.first { $0.id == id }); return try Save.decode(String(data: JSONSerialization.data(withJSONObject: s.s.value), encoding: .utf8)!)
}

final class ProgressTests: XCTestCase {
    func testWebGameRulesCaseByCase() throws {
        XCTAssertEqual(gold.cases.count, 84)
        for c in gold.cases {
            let p = Progress(save: try save(c.save), today: try XCTUnwrap(Day(key: c.now))), tag = "\(c.save) on \(c.now)"
            XCTAssertEqual(p.total, c.total, tag); XCTAssertEqual(p.upTo, c.upTo, tag); XCTAssertEqual(p.streak, c.streak, tag)
            XCTAssertEqual(p.liveEvent?.id ?? "", c.liveEvent, tag); XCTAssertEqual(p.liveFestival?.id ?? "", c.liveFest, tag)
            let w = p.thisWeekend; XCTAssertEqual(w.number, c.weekend.n, tag); XCTAssertEqual(p.isLive(w), c.weekend.live, tag); XCTAssertEqual(w.name, c.weekend.name, tag); XCTAssertEqual(w.id, c.weekend.id, tag)
            XCTAssertEqual(p.weekendsDone, c.weekendsDone, tag)
            for (k, world) in p.catalog.worlds.enumerated() {
                let g = c.worlds[k]; XCTAssertEqual(p.isOpen(world) ? 1 : 0, g.open, "\(tag) \(world.id) open"); XCTAssertEqual(p.worldStars(world), g.stars, "\(tag) \(world.id) stars")
                XCTAssertEqual((0..<6).map { p.picOpen(world, $0) ? "1" : "0" }.joined(), g.pics, "\(tag) \(world.id) pictures")
            }
            for (k, e) in p.catalog.events.enumerated() { XCTAssertEqual(p.seasons(of: e).map { [$0.id, "\(p.foldedIn($0))"] }, c.foldedIn[k].map { [$0.id, "\($0.n)"] }, "\(tag) \(e.id) seasons") }
            let m = try XCTUnwrap(p.month(String(c.now.prefix(7)))); XCTAssertEqual(m.days, c.month.n, tag); XCTAssertEqual(m.gold, c.month.gold, tag); XCTAssertEqual(m.name, c.month.name, tag)
            XCTAssertEqual(m.full, c.month.full, tag); XCTAssertEqual(m.rich, c.month.rich, tag); XCTAssertEqual(m.got, Dictionary(uniqueKeysWithValues: c.month.got.map { ($0.day, $0.stars) }), tag)
            for (id, want) in c.levels {
                let got = p.level(id), what = "\(tag): \(id)"
                guard let w = want, let wp = w.par else { XCTAssertNil(got, what); continue }
                let l = try XCTUnwrap(got, what)
                XCTAssertEqual(l.name, w.name, what); XCTAssertEqual(hash(l.src), w.h, what); XCTAssertEqual(l.par, wp, what); XCTAssertEqual(l.next, w.next, what); XCTAssertEqual(l.home, w.home, what)
                XCTAssertEqual(l.tip?.tag ?? "", w.tip, what); XCTAssertEqual(l.event, w.event, what); XCTAssertEqual(l.daily, w.daily, what); XCTAssertEqual(l.key ?? "", w.key, what); XCTAssertEqual(l.step ?? -1, w.step, what)
                if !w.daily { XCTAssertEqual(l.scene ?? "", w.scene, what) }
            }
        }
    }

    func testDays() throws {
        XCTAssertEqual(Day(2026, 12, 1)!.number, 20_788); XCTAssertEqual(Day(1970, 1, 1)!.number, 0); XCTAssertEqual(Day(number: 20_788).key, "2026-12-01")
        XCTAssertEqual(Day(2026, 12, 5)!.weekday, 6, "5 December 2026 is a Saturday"); XCTAssertEqual(Day(2026, 12, 1)!.weekday, 2, "Tuesday"); XCTAssertEqual(Day(1970, 1, 1)!.weekday, 4)
        XCTAssertNil(Day(2027, 2, 29)); XCTAssertNotNil(Day(2028, 2, 29)); XCTAssertNil(Day(key: "2026-12-1")); XCTAssertNil(Day(key: "2026-13-01")); XCTAssertNil(Day(key: " 2026-12-01")); XCTAssertEqual(Day(key: "2026-12-31")!.adding(1).key, "2027-01-01")
        XCTAssertEqual(Day.rolled(2026, 12, 32).key, "2027-01-01"); XCTAssertTrue(Day(2026, 12, 1)! < Day(2027, 1, 1)!)
        for n in stride(from: -800, to: 40_000, by: 97) { let d = Day(number: n); XCTAssertEqual(Day(d.year, d.month, d.day)!.number, n) }
    }

    func testTheCatalog() {
        let c = Catalog.main
        XCTAssertEqual(c.worlds.count, 17); XCTAssertEqual(c.events.map { $0.id }, ["lights", "blossom", "midsummer", "harvest"]); XCTAssertEqual(c.festivals.count, 4); XCTAssertEqual(c.themes.count, 7)
        XCTAssertTrue(c.worlds.allSatisfy { $0.pictures.count == 6 && $0.pictures.allSatisfy { $0.par >= 1 } })
        XCTAssertEqual(c.worlds[0].pictures[0].name, "Diamond"); XCTAssertEqual(c.worlds[0].fig, ["boat", "k-shapes"]); XCTAssertEqual(c.world("palace")?.note, "Gold leaf never changes. Match everything around it.")
        XCTAssertEqual(c.season(c.events[0], year: 2027)?.puzzles.count, 7); XCTAssertEqual(c.season(c.events[0], year: 2027)?.id, "lights27"); XCTAssertEqual(c.season(c.events[0], year: 2026)?.id, "lights")
        XCTAssertEqual(c.season(c.events[0], year: 2027)?.puzzles[3].name, "Frost"); XCTAssertEqual(c.season(c.events[0], year: 2029)?.puzzles[3].src, c.season(c.events[0], year: 2028)?.puzzles[3].src)
        XCTAssertNil(c.season(c.events[1], year: 2026), "Blossom Week began in 2027")
        XCTAssertEqual(c.weekend(0)?.name, "Gold Weekend"); XCTAssertEqual(c.weekend(0)?.from?.key, "2026-12-05"); XCTAssertEqual(c.weekend(0)?.to?.key, "2026-12-07"); XCTAssertEqual(c.weekend(8)?.name, "Glow Weekend"); XCTAssertNil(c.weekend(-1))
        XCTAssertEqual(c.set("we3")?.number, 3); XCTAssertEqual(c.set("lights27")?.year, 2027); XCTAssertEqual(c.set("lantern")?.kind, .festival); XCTAssertNil(c.set("we")); XCTAssertNil(c.set("Lights")); XCTAssertNil(c.set("lights2x"))
    }

    func testEventWindows() {
        let c = Catalog.main, lights = c.events[0]
        XCTAssertTrue(c.span(lights, now: Day(2027, 1, 5)!).live, "to and including 5 January"); XCTAssertFalse(c.span(lights, now: Day(2027, 1, 6)!).live)
        XCTAssertTrue(c.span(lights, now: Day(2026, 12, 15)!).live); XCTAssertFalse(c.span(lights, now: Day(2026, 12, 14)!).live)
        XCTAssertEqual(c.span(lights, now: Day(2027, 1, 2)!).from.key, "2026-12-15"); XCTAssertEqual(c.seasonNow(lights, now: Day(2027, 1, 2)!)?.id, "lights", "a window over the new year belongs to the year it began in")
        XCTAssertEqual(c.seasonNow(lights, now: Day(2027, 12, 20)!)?.id, "lights27"); XCTAssertEqual(c.seasonNow(c.events[1], now: Day(2026, 12, 1)!)?.id, "blossom", "never before its first year")
    }

    func testTheWeekendAndTheLevelRules() throws {
        let sat = Progress(save: Save(), today: Day(2026, 12, 5)!), mon = Progress(save: Save(), today: Day(2026, 12, 7)!), before = Progress(save: Save(), today: Day(2026, 12, 1)!)
        XCTAssertEqual(sat.thisWeekend.number, 0); XCTAssertTrue(sat.isLive(sat.thisWeekend)); XCTAssertEqual(mon.thisWeekend.number, 1); XCTAssertFalse(mon.isLive(mon.thisWeekend)); XCTAssertEqual(before.thisWeekend.number, 0)
        XCTAssertNotNil(sat.level("we0-2")); XCTAssertNil(mon.level("we0-2"), "closed on Monday"); XCTAssertNil(sat.level("we0-3"))
        // the first level is always open; the next only after it has a star; a gap never opens
        var s = Save(); let p0 = Progress(save: s, today: Day(2026, 12, 1)!)
        XCTAssertEqual(p0.level("go-0")?.tip, .basic("spot")); XCTAssertNil(p0.level("go-1")); XCTAssertEqual(p0.level("go-0")?.next, "go-1")
        s.stars["go-0"] = 2; let p1 = Progress(save: s, today: Day(2026, 12, 1)!); XCTAssertNotNil(p1.level("go-1")); XCTAssertNil(p1.level("go-2")); XCTAssertEqual(p1.level("go-1", fromLevels: true)?.home, "levels")
        XCTAssertNil(p1.level("go-05")); XCTAssertNil(p1.level("go-x")); XCTAssertNil(p1.level("")); XCTAssertNil(p1.level("shapes")); XCTAssertNil(p1.level("garden-0"), "a world with too few stars is shut")
        XCTAssertEqual(p1.level("shapes-0")?.home, "world-shapes"); XCTAssertNil(p1.level("shapes-3"), "the fourth picture needs 22 stars"); XCTAssertEqual(p1.level("shapes-2")?.next, "shapes-3")
        // daily: from the first day to today
        XCTAssertNotNil(p1.level("daily")); XCTAssertEqual(p1.level("daily")?.key, "2026-12-01"); XCTAssertNil(p1.level("daily-2026-12-02")); XCTAssertNil(p1.level("daily-2026-11-30")); XCTAssertEqual(p1.level("daily")?.name, "Tracing Tuesday")
        // relax
        XCTAssertEqual(Progress(save: s, today: Day(2026, 12, 1)!).relax(pick: 5)?.par, 0); XCTAssertEqual(p1.relax(pick: -3)?.id, "relax")
    }

    func testMonths() throws {
        var s = Save(); for d in 1...31 { s.days[String(format: "2026-12-%02d", d)] = 3 }
        let m = try XCTUnwrap(Progress(save: s, today: Day(2026, 12, 31)!).month("2026-12")); XCTAssertTrue(m.full); XCTAssertTrue(m.rich); XCTAssertEqual(m.days, 31)
        s.days["2026-12-31"] = 2; let n = try XCTUnwrap(Progress(save: s, today: Day(2026, 12, 31)!).month("2026-12")); XCTAssertTrue(n.full); XCTAssertFalse(n.rich); XCTAssertEqual(n.gold, 30)
        XCTAssertEqual(Progress(save: s, today: Day(2026, 12, 31)!).month("2027-02")?.days, 28); XCTAssertNil(Progress(save: s, today: Day(2026, 12, 31)!).month("2027-13"))
    }
}
