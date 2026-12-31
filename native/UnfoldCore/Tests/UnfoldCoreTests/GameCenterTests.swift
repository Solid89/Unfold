// Game Center rules: the ids to register, what is reported when, and only once.
import XCTest
import UnfoldCore

final class GameCenterTests: XCTestCase {
    func testTheIdList() {
        XCTAssertEqual(GameCenter.achievementIDs.count, 19); XCTAssertEqual(GameCenter.leaderboardIDs.count, 3)
        let all = GameCenter.achievementIDs + GameCenter.leaderboardIDs; XCTAssertEqual(Set(all).count, 22)
        XCTAssertEqual(GameCenter.achievementIDs[0], "com.gettribune.unfold.ach.first-fold"); XCTAssertEqual(GameCenter.leaderboardIDs, ["com.gettribune.unfold.lb.total_stars", "com.gettribune.unfold.lb.longest_daily_streak", "com.gettribune.unfold.lb.perfect_puzzles"])
        XCTAssertTrue(all.allSatisfy { $0.count <= 100 && $0.hasPrefix("com.gettribune.unfold.") && $0.allSatisfy { $0.isASCII && ($0.isLetter || $0.isNumber || ".-_".contains($0)) } })
        XCTAssertEqual(GameCenter.Board.allCases.map { $0.title }, ["Total stars", "Longest daily streak", "Perfect puzzles"])
    }

    /// the list Kelly approved on Dec 31, 2026 (docs/GAME-CENTER-REGISTRY.md): these exact 22 ids, in this order, are what gets registered
    func testTheApprovedRegistry() {
        let ids = ["first-fold", "todays-paper", "spotless", "seven-mornings", "steady-hands", "a-whole-month", "ten-perfect", "fifty-perfect", "flawless", "warm-up", "busy-hands", "folding-master", "twenty-five-steps", "one-hundred", "the-whole-road", "a-little-help", "own-way", "sure-hands", "unaided"]
        XCTAssertEqual(GameCenter.achievementIDs, ids.map { "com.gettribune.unfold.ach." + $0 }, "the 19 achievements, in the order of the screen")
        XCTAssertEqual(Achievements.all.map { $0.id }, ids)
        XCTAssertEqual(GameCenter.Board.allCases.map { $0.rawValue }, ["total_stars", "longest_daily_streak", "perfect_puzzles"])
        XCTAssertFalse((GameCenter.achievementIDs + GameCenter.leaderboardIDs).contains(where: { $0.hasPrefix("unfold.") }), "no placeholder is left")
    }

    func testLongestStreakAndScores() {
        var s = Save(); XCTAssertEqual(s.longestStreak, 0)
        for d in 1...5 { s.on["2026-12-0\(d)"] = 1 }; XCTAssertEqual(s.longestStreak, 5)
        for d in 9...11 { s.on["2026-12-\(String(format: "%02d", d))"] = 1 }; XCTAssertEqual(s.longestStreak, 5, "a later, shorter run does not lower it")
        s.on["2026-12-06"] = 1; s.on["2026-12-07"] = 1; s.on["2026-12-08"] = 1; XCTAssertEqual(s.longestStreak, 11)
        var t = Save(); t.stars["go-0"] = 3; t.stars["go-1"] = 2; t.stars["go-2"] = 3; t.stars["garden-0"] = 3; t.days["2026-12-01"] = 2
        XCTAssertEqual(GameCenter.score(.stars, save: t), 3 + 2 + 3 + 3 + 2); XCTAssertEqual(GameCenter.score(.perfect, save: t), 2, "only the 300 main puzzles")
    }

    func testOnlyChangesAreSentAndOnlyOnce() {
        var s = Save(), x = Extras()
        XCTAssertTrue(GameCenter.updates(save: s, extras: x).isEmpty, "a new player: nothing to report")
        for i in 0..<10 { s.stars["go-\(i)"] = 3 }
        var u = GameCenter.updates(save: s, extras: x); let byID = { Dictionary(uniqueKeysWithValues: u.map { ($0.id, $0) }) }
        XCTAssertEqual(byID()["com.gettribune.unfold.ach.first-fold"]?.value, 100); XCTAssertEqual(byID()["com.gettribune.unfold.ach.ten-perfect"]?.value, 100); XCTAssertEqual(byID()["com.gettribune.unfold.ach.twenty-five-steps"]?.value, 40)
        XCTAssertEqual(byID()["com.gettribune.unfold.ach.fifty-perfect"]?.value, 20); XCTAssertNil(byID()["com.gettribune.unfold.ach.a-whole-month"], "nothing at 0"); XCTAssertEqual(byID()["com.gettribune.unfold.lb.total_stars"]?.value, 30); XCTAssertEqual(byID()["com.gettribune.unfold.lb.perfect_puzzles"]?.value, 10); XCTAssertNil(byID()["com.gettribune.unfold.lb.longest_daily_streak"])
        XCTAssertEqual(u.filter { $0.isScore }.count, 2); XCTAssertEqual(u.filter { !$0.isScore }.count, 8)
        XCTAssertEqual(GameCenter.updates(save: s, extras: x), u, "until marked, the same again: a send that failed is retried")
        x.markReported(u); XCTAssertTrue(GameCenter.updates(save: s, extras: x).isEmpty)
        s.stars["go-10"] = 3; u = GameCenter.updates(save: s, extras: x)
        XCTAssertEqual(Set(u.map { $0.id }), ["com.gettribune.unfold.ach.twenty-five-steps", "com.gettribune.unfold.ach.one-hundred", "com.gettribune.unfold.ach.fifty-perfect", "com.gettribune.unfold.ach.flawless", "com.gettribune.unfold.lb.total_stars", "com.gettribune.unfold.lb.perfect_puzzles"])
        XCTAssertEqual(byID()["com.gettribune.unfold.ach.twenty-five-steps"]?.value, 44); XCTAssertEqual(byID()["com.gettribune.unfold.ach.fifty-perfect"]?.value, 22); XCTAssertEqual(byID()["com.gettribune.unfold.lb.total_stars"]?.value, 33)
        x.claim("first-fold", save: s); XCTAssertEqual(GameCenter.updates(save: s, extras: x), u, "claiming a reward is not progress, so it reports nothing new")
        x.markReported([GameCenter.Update(id: "com.gettribune.unfold.lb.total_stars", value: 5, isScore: true)]); XCTAssertEqual(x.reported["com.gettribune.unfold.lb.total_stars"], 30, "values only go up")
    }

    func testReportedSurvivesMergeAndStorage() throws {
        var a = Extras(), b = Extras(); a.reported = ["com.gettribune.unfold.lb.total_stars": 30, "x": 5]; b.reported = ["com.gettribune.unfold.lb.total_stars": 50]
        XCTAssertEqual(Extras.merge(a, b).reported["com.gettribune.unfold.lb.total_stars"], 50); XCTAssertEqual(Extras.merge(b, a).reported["com.gettribune.unfold.lb.total_stars"], 50)
        XCTAssertEqual(try Extras.decode(try a.encoded()), a); XCTAssertEqual(try Extras.decode(#"{"reported":{"a":-3,"":4}}"#).reported, ["a": 0])
    }
}
