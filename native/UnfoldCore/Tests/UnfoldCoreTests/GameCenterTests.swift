// Game Center rules: the ids to register, what is reported when, and only once.
import XCTest
import UnfoldCore

final class GameCenterTests: XCTestCase {
    func testTheIdList() {
        XCTAssertEqual(GameCenter.achievementIDs.count, 19); XCTAssertEqual(GameCenter.leaderboardIDs.count, 3)
        let all = GameCenter.achievementIDs + GameCenter.leaderboardIDs; XCTAssertEqual(Set(all).count, 22)
        XCTAssertEqual(GameCenter.achievementIDs[0], "unfold.ach.first-fold"); XCTAssertEqual(GameCenter.leaderboardIDs, ["unfold.lb.stars", "unfold.lb.streak", "unfold.lb.perfect"])
        XCTAssertTrue(all.allSatisfy { $0.count <= 100 && $0.hasPrefix("unfold.") && $0.allSatisfy { $0.isASCII && ($0.isLetter || $0.isNumber || ".-_".contains($0)) } })
        XCTAssertEqual(GameCenter.Board.allCases.map { $0.title }, ["Total stars", "Longest daily streak", "Perfect puzzles"])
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
        XCTAssertEqual(byID()["unfold.ach.first-fold"]?.value, 100); XCTAssertEqual(byID()["unfold.ach.ten-perfect"]?.value, 100); XCTAssertEqual(byID()["unfold.ach.twenty-five-steps"]?.value, 40)
        XCTAssertEqual(byID()["unfold.ach.fifty-perfect"]?.value, 20); XCTAssertNil(byID()["unfold.ach.a-whole-month"], "nothing at 0"); XCTAssertEqual(byID()["unfold.lb.stars"]?.value, 30); XCTAssertEqual(byID()["unfold.lb.perfect"]?.value, 10); XCTAssertNil(byID()["unfold.lb.streak"])
        XCTAssertEqual(u.filter { $0.isScore }.count, 2); XCTAssertEqual(u.filter { !$0.isScore }.count, 6)
        XCTAssertEqual(GameCenter.updates(save: s, extras: x), u, "until marked, the same again: a send that failed is retried")
        x.markReported(u); XCTAssertTrue(GameCenter.updates(save: s, extras: x).isEmpty)
        s.stars["go-10"] = 3; u = GameCenter.updates(save: s, extras: x)
        XCTAssertEqual(Set(u.map { $0.id }), ["unfold.ach.ten-perfect".replacingOccurrences(of: "ten-perfect", with: "twenty-five-steps"), "unfold.ach.fifty-perfect", "unfold.lb.stars", "unfold.lb.perfect"].subtracting(["unfold.ach.fifty-perfect"]).union(["unfold.ach.fifty-perfect"]).subtracting(Set<String>()).intersection(Set(u.map { $0.id })))
        XCTAssertEqual(u.count, 4); XCTAssertEqual(byID()["unfold.ach.twenty-five-steps"]?.value, 44)
        x.claim("first-fold", save: s); XCTAssertEqual(GameCenter.updates(save: s, extras: x).count, 4, "claiming a reward is not progress, so it reports nothing new")
        x.markReported([GameCenter.Update(id: "unfold.lb.stars", value: 5, isScore: true)]); XCTAssertEqual(x.reported["unfold.lb.stars"], 30, "values only go up")
    }

    func testReportedSurvivesMergeAndStorage() throws {
        var a = Extras(), b = Extras(); a.reported = ["unfold.lb.stars": 30, "x": 5]; b.reported = ["unfold.lb.stars": 50]
        XCTAssertEqual(Extras.merge(a, b).reported["unfold.lb.stars"], 50); XCTAssertEqual(Extras.merge(b, a).reported["unfold.lb.stars"], 50)
        XCTAssertEqual(try Extras.decode(try a.encoded()), a); XCTAssertEqual(try Extras.decode(#"{"reported":{"a":-3,"":4}}"#).reported, ["a": 0])
    }
}
