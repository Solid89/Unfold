// Saves and stars. The star rule is checked against stars.json, which export_stars.js reads out of game/app.js. The save rules
// (merge, streak, clean, round trip) are checked against cases worked out by hand from the web game's code.
import XCTest
import UnfoldCore

private struct StarCase: Decodable { let moves: Int; let par: Int; let paints: Int; let hinted: Bool; let stars: Int }
private let goldenDir = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent("golden")

final class SaveTests: XCTestCase {
    func testStarRuleMatchesTheWebGame() throws {
        let rows = try JSONDecoder().decode([StarCase].self, from: Data(contentsOf: goldenDir.appendingPathComponent("stars.json")))
        XCTAssertEqual(rows.count, 576)
        for r in rows { XCTAssertEqual(Stars.worth(moves: r.moves, par: r.par, paintCount: r.paints, hinted: r.hinted), r.stars, "\(r)") }
    }

    func testRoundTripKeepsEverything() throws {
        let text = #"{"v":7,"stars":{"go-0":3,"go-1":2},"best":{"go-0":4},"days":{"2026-12-02":2},"on":{"2026-12-02":1},"naps":{"go-0":{"c":"P","at":1798000000000,"all":{"P":-1,"N":3}}},"mine":{"pabc":{"name":"Mine","src":"raw:00000000000000000000000000000x","par":3,"at":5}},"open":{"meadow":1},"treats":{"rose":1},"last":4,"folds":9,"back":2,"pace":1.2,"music":0.3,"fx":0.8,"cloth":"rose","era":0,"at":1798000000500,"draft":null,"whole":{"k-garden":1},"first":["k-shapes"]}"#
        let s = try Save.decode(text)
        XCTAssertEqual(s.stars["go-1"], 2); XCTAssertEqual(s.naps["go-0"]?.all["N"], 3); XCTAssertEqual(s.cloth, "rose"); XCTAssertEqual(s.first, ["k-shapes"])
        XCTAssertEqual(try Save.decode(try s.encoded()), s)
    }

    func testMissingFieldsTakeTheBlankSaveDefaults() throws {
        let s = try Save.decode(#"{"stars":{"go-0":1},"days":{"2026-12-05":3}}"#)
        XCTAssertEqual(s.pace, 1.6); XCTAssertEqual(s.music, 0.5); XCTAssertEqual(s.fx, 0.8); XCTAssertEqual(s.cloth, "canvas"); XCTAssertEqual(s.back, -1)
        XCTAssertEqual(s.on, ["2026-12-05": 1], "old saves: every daily was played on its day")
    }

    func testANewGameIsAtTheCurrentVersion() throws {
        XCTAssertEqual(Save().v, Save.currentVersion)
        XCTAssertTrue(try Save().encoded().contains(#"\"v\":7"#))
        XCTAssertNil(try Save.decode(#"{\"stars\":{}}"#).v, "a save with no version stays unversioned")
    }

    func testWinsTotalsAndNextLevel() {
        var s = Save(); s.stars = ["go-0": 3, "go-1": 2, "go-2": 0]; s.days = ["2026-12-01": 1]
        XCTAssertEqual(s.totalStars, 6); XCTAssertEqual(s.wins, 3); XCTAssertEqual(s.upTo(levels: 300), 2)
        s.stars["go-2"] = 1; XCTAssertEqual(s.upTo(levels: 3), 3)
    }

    func testCreditKeepsTheBest() {
        var s = Save(); s.creditLevel("go-0", moves: 6, stars: 2); s.creditLevel("go-0", moves: 4, stars: 3); s.creditLevel("go-0", moves: 9, stars: 1)
        XCTAssertEqual(s.stars["go-0"], 3); XCTAssertEqual(s.best["go-0"], 4); XCTAssertEqual(s.folds, 3)
        s.creditDaily("2026-12-03", today: "2026-12-03", stars: 2); s.creditDaily("2026-12-02", today: "2026-12-03", stars: 3)
        XCTAssertEqual(s.days["2026-12-03"], 2); XCTAssertEqual(s.on["2026-12-03"], 1); XCTAssertNil(s.on["2026-12-02"], "a late daily does not count for the streak")
    }

    func testMergeTakesTheBestOfBothSides() {
        var a = Save(), b = Save()
        a.stars = ["go-0": 2, "go-1": 3]; b.stars = ["go-0": 3, "go-2": 1]; a.best = ["go-0": 7]; b.best = ["go-0": 5, "go-1": 9]
        a.days = ["2026-12-01": 1]; b.days = ["2026-12-01": 3]; a.folds = 4; b.folds = 6; a.at = 10; b.at = 20; a.cloth = "rose"; b.cloth = "moss"
        a.last = 3; b.last = 8; a.first = ["k-shapes", "k-garden"]; b.first = ["k-shapes"]
        let m = Save.merge(a, b)
        XCTAssertEqual(m.stars, ["go-0": 3, "go-1": 3, "go-2": 1]); XCTAssertEqual(m.best, ["go-0": 5, "go-1": 9]); XCTAssertEqual(m.days["2026-12-01"], 3)
        XCTAssertEqual(m.folds, 6); XCTAssertEqual(m.cloth, "moss", "the later save wins for single values"); XCTAssertEqual(m.last, 8)
        XCTAssertEqual(m.first, ["k-shapes", "k-garden"], "the longer origami order is kept")
        XCTAssertEqual(Save.merge(b, a).stars, m.stars, "order does not matter for what was earned")
    }

    func testMergeKeepsTheNewerNapAndJoinsTheirPapers() {
        var a = Save(), b = Save()
        a.naps = ["go-0": .init(c: "P", at: 5, all: ["P": 1, "N": 2])]; b.naps = ["go-0": .init(c: "N", at: 9, all: ["N": 4, "S": 6])]
        let n = Save.merge(a, b).naps["go-0"]!
        XCTAssertEqual(n.c, "N"); XCTAssertEqual(n.all, ["P": 1, "N": 4, "S": 6])
    }

    func testMergeAfterAResetKeepsOnlyThePuzzlesMade() {
        var old = Save(), fresh = Save(); old.era = 0; fresh.era = 1
        old.stars = ["go-0": 3]; old.mine = ["pa": .init(name: "Old", src: "x", par: 2, at: 5)]; fresh.mine = ["pb": .init(name: "New", src: "y", par: 3, at: 9)]
        let m = Save.merge(old, fresh)
        XCTAssertEqual(m.era, 1); XCTAssertTrue(m.stars.isEmpty); XCTAssertEqual(Set(m.mine.keys), ["pa", "pb"])
    }

    func testAFinishedFigureStaysFinishedAfterAMerge() {
        // a folded the garden first and finished it (8 wins); b folded the shapes first with few wins and has the longer order,
        // so the merged lineup puts the shapes first and would take the garden's units away: the garden is marked whole instead
        var a = Save(), b = Save()
        a.first = ["k-garden"]; a.stars = Dictionary(uniqueKeysWithValues: (0..<8).map { ("go-\($0)", 3) })
        b.first = ["k-shapes", "k-garden"]; b.stars = ["go-0": 3]
        let units: (String) -> Int = { _ in 8 }
        XCTAssertEqual(a.allot(unitsOf: units)["k-garden"], 8)
        let m = Save.merge(a, b, unitsOf: units)
        XCTAssertEqual(m.first, ["k-shapes", "k-garden"])
        XCTAssertEqual(m.whole?["k-garden"], 1)
        XCTAssertEqual(m.allot(unitsOf: units)["k-garden"], 8, "nothing that was finished on either side comes apart")
        XCTAssertNil(Save.merge(a, b).whole?["k-garden"], "without the unit table the guard is skipped")
    }

    func testStreakCountsDaysInARowAndForgivesOneMissInSeven() {
        var s = Save(); let t = "2026-12-20"
        XCTAssertEqual(s.streak(today: t), 0)
        for d in 17...20 { s.on["2026-12-\(d)"] = 1 }
        XCTAssertEqual(s.streak(today: t), 4)
        var s2 = Save(); for d in [14, 15, 16, 18, 19] { s2.on["2026-12-\(d)"] = 1 }        // today (20th) not played yet; 17th missed
        XCTAssertEqual(s2.streak(today: t), 5, "one missed day is forgiven")
        var s3 = Save(); for d in [14, 15, 18, 19] { s3.on["2026-12-\(d)"] = 1 }            // 16th and 17th both missed
        XCTAssertEqual(s3.streak(today: t), 2)
        XCTAssertEqual(Save.addDays("2026-12-31", 1), "2027-01-01"); XCTAssertEqual(Save.addDays("2028-03-01", -1), "2028-02-29")
    }

    func testCleanThrowsOutWhatIsNotValid() throws {
        let src = "raw:" + String(repeating: "0", count: 30) + ":" + String(repeating: "P", count: 240)
        let text = """
        {"stars":{"go-0":3,"go-1":9,"go-300":2,"bad":1,"go-2":2.5},"best":{"go-0":4,"go-1":0},"days":{"2026-12-02":2,"2026-11-30":1,"2026-02-30":3,"2026-12-03":4},
         "on":{"2026-12-02":1,"nonsense":1},"at":99999999999999,"v":9,"era":2,"pace":9,"music":-1,"fx":0.4,"cloth":"nope","back":500,"folds":-3,
         "naps":{"go-0":{"c":"P","at":5,"all":{"P":3,"Z":1,"N":999}},"go-1":{"c":"?"}},
         "mine":{"pgood":{"name":"\(String(repeating: "x", count: 40))","src":"\(src)","par":4,"at":7},"pbad":{"name":"n","src":"short","par":4},"BAD":{"gone":1},"pgone":{"gone":1,"at":3}},
         "draft":{"src":"\(src)","name":"d","id":"p1"}}
        """
        let s = try Save.clean(text, now: 1_798_700_000_000)
        XCTAssertEqual(s.stars, ["go-0": 3]); XCTAssertEqual(s.best, ["go-0": 4]); XCTAssertEqual(s.days, ["2026-12-02": 2]); XCTAssertEqual(s.on, ["2026-12-02": 1])
        XCTAssertEqual(s.at, 1, "a time in the far future is thrown out"); XCTAssertNil(s.v, "a version newer than this app knows is dropped")
        XCTAssertEqual(s.era, 2); XCTAssertEqual(s.pace, 2.4); XCTAssertEqual(s.music, 0); XCTAssertEqual(s.fx, 0.4); XCTAssertEqual(s.cloth, "canvas"); XCTAssertEqual(s.back, -1); XCTAssertEqual(s.folds, 0)
        XCTAssertEqual(s.naps["go-0"]?.all, ["P": 3]); XCTAssertNil(s.naps["go-1"])
        XCTAssertEqual(Set(s.mine.keys), ["pgood", "pgone"]); XCTAssertEqual(s.mine["pgood"]?.name?.count, 24); XCTAssertEqual(s.mine["pgone"]?.gone, 1)
        XCTAssertEqual(s.draft?.id, "p1")
        XCTAssertThrowsError(try Save.clean("[1,2]")); XCTAssertThrowsError(try Save.clean("not json")); XCTAssertThrowsError(try Save.clean(#"{"days":{}}"#))
    }
}
