// The collection, treats, papers, cloths, murals, old-save migrations and backup cleaning against what game/app.js works out
// (native/golden/rewards_golden.json), and a few hand-worked cases.
import XCTest
import UnfoldCore

private struct GModels: Decodable {
    let save: String, allot: [String: Int], treatDue: Int, ownPapers: [Int], ownCloth: String
    let models: [GModel], prizes: [GPrize]
}
private struct GModel: Decodable { let id: String, group: String, got: Int, of: Int, have: Bool
    init(from d: Decoder) throws { var c = try d.unkeyedContainer(); id = try c.decode(String.self); group = try c.decode(String.self); got = try c.decode(Int.self); of = try c.decode(Int.self); have = try c.decode(Bool.self) } }
private struct GPrize: Decodable { let id: String, group: String, got: Int, have: Bool, how: String
    init(from d: Decoder) throws { var c = try d.unkeyedContainer(); id = try c.decode(String.self); group = try c.decode(String.self); got = try c.decode(Int.self); have = try c.decode(Bool.self); how = try c.decode(String.self) } }
private struct GGot: Decodable { let win: Int, treat: String, last: Int
    init(from d: Decoder) throws { var c = try d.unkeyedContainer(); win = try c.decode(Int.self); treat = try c.decode(String.self); last = try c.decode(Int.self) } }
private struct GRun: Decodable { let name: String, busyEvery: Int, got: [GGot] }
private struct GView: Decodable { let v: Int?, stars: [String: Int], best: [String: Int]?, naps: [String], whole: [String: Int]?, open: [String: Int], first: [String]?, treats: [String: Int], last: Int, on: [String: Int] }
private struct GMigrate: Decodable { let name: String, input: AnyJSON, result: GView }
private struct GNap: Decodable { let c: String, at: Double, all: [String: Int] }
private struct GMine: Decodable { let gone: Int?, name: String?, par: Int?, at: Double, best: Int? }
private struct GDraft: Decodable { let name: String, id: String? }
private struct GClean: Decodable {
    let v: Int?, stars: [String: Int], best: [String: Int], days: [String: Int], on: [String: Int], whole: [String], open: [String], first: [String], treats: [String], last: Int, folds: Int, at: Double
    let naps: [String: GNap], mine: [String: GMine], pace: Double, music: Double, fx: Double, back: Int, cloth: String, draft: GDraft?, era: Int
}
private struct GCleanCase: Decodable { let name: String, input: AnyJSON, result: GClean? }
private struct GSave: Decodable { let id: String, s: AnyJSON }
private struct Gold: Decodable { let saves: [GSave], models: [GModels], treatRuns: [GRun], migrate: [GMigrate], clean: [GCleanCase], nowMs: Double }
/// any JSON value, kept to hand back to Save.decode and Save.clean
private struct AnyJSON: Decodable {
    let value: Any
    init(from d: Decoder) throws {
        if let c = try? d.container(keyedBy: Key.self) { var o: [String: Any] = [:]; for k in c.allKeys { o[k.stringValue] = try c.decode(AnyJSON.self, forKey: k).value }; value = o }
        else if var c = try? d.unkeyedContainer() { var a: [Any] = []; while !c.isAtEnd { a.append(try c.decode(AnyJSON.self).value) }; value = a }
        else { let c = try d.singleValueContainer(); if let b = try? c.decode(Bool.self) { value = b } else if let i = try? c.decode(Int.self) { value = i } else if let x = try? c.decode(Double.self) { value = x } else { value = try c.decode(String.self) } }
    }
    struct Key: CodingKey { var stringValue: String; var intValue: Int? { nil }; init?(stringValue: String) { self.stringValue = stringValue }; init?(intValue: Int) { nil } }
    var text: String { String(data: try! JSONSerialization.data(withJSONObject: value), encoding: .utf8)! }
}
private let gold: Gold = {
    let url = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent("golden/rewards_golden.json")
    return try! JSONDecoder().decode(Gold.self, from: Data(contentsOf: url))
}()
private let june2027 = Day(2027, 6, 15)!

final class RewardsTests: XCTestCase {
    func testModelsPrizesAndOwnedThingsCaseByCase() throws {
        XCTAssertEqual(gold.models.count, 9)
        for g in gold.models {
            let s = try Save.decode(try XCTUnwrap(gold.saves.first { $0.id == g.save }).s.text), p = Progress(save: s, today: june2027)
            XCTAssertEqual(p.models.map { [$0.id, $0.group, "\($0.got)", "\($0.of)", "\($0.have)"] }, g.models.map { [$0.id, $0.group, "\($0.got)", "\($0.of)", "\($0.have)"] }, g.save)
            XCTAssertEqual(s.allot(unitsOf: p.units), g.allot, g.save)
            XCTAssertEqual(p.prizes.map { [$0.id, $0.group, "\($0.got)", "\($0.have)", $0.how] }, g.prizes.map { [$0.id, $0.group, "\($0.got)", "\($0.have)", $0.how] }, g.save)
            XCTAssertEqual(p.treatDue, g.treatDue, g.save); XCTAssertEqual(p.ownPapers.sorted(), g.ownPapers, g.save)
            XCTAssertEqual(p.rewards.cloths.map { p.ownCloth($0) ? "1" : "0" }.joined(), g.ownCloth, g.save)
        }
    }

    func testTreatsArriveInTheSameOrderOnTheSameWins() throws {
        for run in gold.treatRuns {
            var s = Save(); s.v = 7; var got: [[String]] = []
            for i in 0..<140 {
                s.stars["go-\(i)"] = 1
                let r = Progress(save: s, today: june2027).afterWin(busy: run.busyEvery > 0 && i % run.busyEvery == 0)
                if let t = r.treat { got.append(["\(i + 1)", t, "\(r.save.last)"]) }; s = r.save
            }
            XCTAssertEqual(got, run.got.map { ["\($0.win)", $0.treat, "\($0.last)"] }, run.name); XCTAssertGreaterThan(got.count, 10)
        }
    }

    func testOldSavesComeUpToVersionSeven() throws {
        XCTAssertEqual(gold.migrate.count, 10)
        for m in gold.migrate {
            let s = try Save.decode(m.input.text).migrated(), r = m.result
            XCTAssertEqual(s.v, r.v, m.name); XCTAssertEqual(s.stars, r.stars, m.name); XCTAssertEqual(s.best, r.best ?? [:], m.name); XCTAssertEqual(s.naps.keys.sorted(), r.naps, m.name)
            XCTAssertEqual(s.whole, r.whole, m.name); XCTAssertEqual(s.open, r.open, m.name); XCTAssertEqual(s.first, r.first, m.name); XCTAssertEqual(s.treats, r.treats, m.name)
            XCTAssertEqual(s.last, r.last, m.name); XCTAssertEqual(s.on, r.on, m.name)
        }
        let again = try Save.decode(gold.migrate[4].input.text).migrated(); XCTAssertEqual(again.migrated(), again, "migrating twice changes nothing")
    }

    func testBackupCleaningWithTheRealCatalog() throws {
        let catalog = SaveCatalog.main()
        for c in gold.clean {
            guard let w = c.result else { XCTAssertThrowsError(try Save.clean(c.input.text, now: gold.nowMs, catalog: catalog), c.name); continue }
            let s = try Save.clean(c.input.text, now: gold.nowMs, catalog: catalog), what = c.name
            XCTAssertEqual(s.v, w.v, what); XCTAssertEqual(s.stars, w.stars, what); XCTAssertEqual(s.best, w.best, what); XCTAssertEqual(s.days, w.days, what); XCTAssertEqual(s.on, w.on, what)
            XCTAssertEqual((s.whole ?? [:]).keys.sorted(), w.whole, what); XCTAssertEqual(s.open.keys.sorted(), w.open, what); XCTAssertEqual(s.first ?? [], w.first, what); XCTAssertEqual(s.treats.keys.sorted(), w.treats, what)
            XCTAssertEqual(s.last, w.last, what); XCTAssertEqual(s.folds, w.folds, what); XCTAssertEqual(s.at, w.at, what)
            XCTAssertEqual(s.naps.keys.sorted(), w.naps.keys.sorted(), what); for (k, n) in w.naps { XCTAssertEqual(s.naps[k]?.c, n.c, what); XCTAssertEqual(s.naps[k]?.at ?? -1, n.at, what); XCTAssertEqual(s.naps[k]?.all, n.all, what) }
            XCTAssertEqual(s.mine.keys.sorted(), w.mine.keys.sorted(), what)
            for (k, m) in w.mine { let x = try XCTUnwrap(s.mine[k], what); XCTAssertEqual(x.gone, m.gone, what); XCTAssertEqual(x.name, m.name, what); XCTAssertEqual(x.par, m.par, what); XCTAssertEqual(x.at ?? -1, m.at, what); XCTAssertEqual(x.best, m.best, what) }
            XCTAssertEqual(s.pace, w.pace, accuracy: 1e-12, what); XCTAssertEqual(s.music, w.music, accuracy: 1e-12, what); XCTAssertEqual(s.fx, w.fx, accuracy: 1e-12, what)
            XCTAssertEqual(s.back, w.back, what); XCTAssertEqual(s.cloth, w.cloth, what); XCTAssertEqual(s.draft?.name, w.draft?.name, what); XCTAssertEqual(s.draft?.id, w.draft?.id, what); XCTAssertEqual(s.era, w.era, what)
        }
        // a made puzzle with no name is called "Puzzle" (the web game's JavaScript calls it "undefined")
        let raw = "raw:" + String(repeating: "0123456789abcdef", count: 2).prefix(30) + ":" + String(repeating: "CYTW", count: 60)
        let m = try Save.clean(#"{"stars":{},"mine":{"pnoname":{"src":"\#(raw)","par":2}}}"#, now: gold.nowMs, catalog: catalog); XCTAssertEqual(m.mine["pnoname"]?.name, "Puzzle")
        // a date that does not exist is thrown out (the web game's JavaScript lets 30 February through)
        let s = try Save.clean(#"{"stars":{},"days":{"2027-02-30":1,"2027-02-28":2}}"#, now: gold.nowMs, catalog: catalog); XCTAssertEqual(s.days, ["2027-02-28": 2])
    }

    func testTheData() {
        let r = Rewards.main
        XCTAssertEqual(r.cloths.count, 15); XCTAssertEqual(r.cloth("ink")?.name, "Charcoal"); XCTAssertEqual(r.cloth("frost")?.unlock, "lights"); XCTAssertEqual(r.cloth("canvas")?.unlock, "0")
        XCTAssertEqual(r.papers.list.count, 108); XCTAssertEqual(r.papers.list[0].name, "Indigo waves"); XCTAssertEqual(r.papers.from.end, 108); XCTAssertEqual(r.papers.motifs.count, 16); XCTAssertEqual(r.papers.dyes.count, 10)
        XCTAssertEqual(r.treats.count, 79); XCTAssertEqual(Set(r.treats).count, 79, "no treat twice"); XCTAssertEqual(r.gaps, [9, 11, 10, 12, 8])
        XCTAssertEqual(r.origami.count, 34); XCTAssertEqual(r.units(of: "k-shapes"), 8); XCTAssertEqual(r.units(of: "k-shapes-2"), 8); XCTAssertEqual(r.name(of: "k-shapes"), "Magic ring"); XCTAssertEqual(r.name(of: "k-shapes-2"), "Golden magic ring"); XCTAssertEqual(r.name(of: "crane"), "Crane"); XCTAssertNil(r.name(of: "nothing"))
        XCTAssertTrue(Save.order.allSatisfy { r.units(of: $0) != nil })
        XCTAssertEqual(r.muralNames.count, 24); XCTAssertEqual(r.muralName(art: 1), "First snow"); XCTAssertNil(r.muralName(art: 25))
    }

    func testMurals() {
        // December 2026 is the first mural of the first set; January to November 2027 follow; the second set starts in December 2027
        XCTAssertEqual(Rewards.muralArt(year: 2026, month: 12), 12); XCTAssertEqual(Rewards.muralArt(year: 2027, month: 1), 1); XCTAssertEqual(Rewards.muralArt(year: 2027, month: 11), 11)
        XCTAssertEqual(Rewards.muralArt(year: 2027, month: 12), 24); XCTAssertEqual(Rewards.muralArt(year: 2028, month: 1), 13); XCTAssertEqual(Rewards.muralArt(year: 2028, month: 11), 23); XCTAssertEqual(Rewards.muralArt(year: 2028, month: 12), 12, "they take turns")
        XCTAssertEqual(Progress(save: Save(), today: june2027).month("2026-12")?.art, 12)
    }

    func testTreatRulesByHand() throws {
        var s = Save(); let p = Progress(save: s, today: june2027)
        XCTAssertEqual(p.treatDue, 5); XCTAssertNil(p.afterWin().treat, "no wins yet")
        for i in 0..<5 { s.stars["go-\(i)"] = 1 }
        let a = Progress(save: s, today: june2027).afterWin(); XCTAssertEqual(a.treat, "rose"); XCTAssertEqual(a.save.last, 5)
        XCTAssertNil(Progress(save: s, today: june2027).afterWin(busy: true).treat, "a busy win waits six more")
        XCTAssertEqual(Progress(save: a.save, today: june2027).treatDue, 5 + 11, "after one treat the gap is gaps[1]")
        XCTAssertTrue(Progress(save: Save(), today: june2027).ownCloth(Rewards.main.cloth("canvas")!)); XCTAssertFalse(Progress(save: Save(), today: june2027).ownCloth(Rewards.main.cloth("rose")!))
        s.treats["rose"] = 1; XCTAssertTrue(Progress(save: s, today: june2027).ownCloth(Rewards.main.cloth("rose")!))
        for i in 0..<7 { s.stars["lights-\(i)"] = 1 }; XCTAssertTrue(Progress(save: s, today: Day(2026, 12, 20)!).ownCloth(Rewards.main.cloth("frost")!), "all seven puzzles of a season give its cloth")
    }
}
