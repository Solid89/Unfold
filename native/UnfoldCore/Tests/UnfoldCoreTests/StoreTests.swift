// The store, hints, achievements and settings rules, worked by hand from the spec (docs/ACHIEVEMENTS.md, ASSEMBLY-SPEC.md, POLICIES.md).
import XCTest
import UnfoldCore

final class StoreTests: XCTestCase {
    func testProductsAndPrices() {
        XCTAssertEqual(Store.products.count, 13)
        let price = { (id: String) in Store.product(id)!.price }
        XCTAssertEqual(["crease", "pleat", "origami", "tess", "master", "all"].map(price), ["$1.49", "$1.49", "$1.49", "$1.99", "$1.99", "$5.99"])
        XCTAssertEqual(["h10", "h35", "h100", "sakura", "indigo", "gold", "starter"].map(price), ["$0.99", "$1.99", "$3.99", "$1.49", "$1.49", "$1.99", "$2.99"])
        XCTAssertEqual(Store.hintPacks.map { $0.hints }, [10, 35, 100]); XCTAssertEqual(Store.product("starter")!.hints, 30)
        XCTAssertEqual(Store.packs.map { $0.puzzles! }, [51...100, 101...150, 151...200, 201...250, 251...300])
        XCTAssertEqual(Store.packs.reduce(0) { $0 + $1.cents }, 845); XCTAssertEqual(Set(Store.products.map { $0.id }).count, 13)
        XCTAssertFalse(Store.product("h10")!.restorable); XCTAssertTrue(Store.product("crease")!.restorable); XCTAssertTrue(Store.product("starter")!.restorable)
        XCTAssertEqual(Store.pack(holding: 51)?.id, "crease"); XCTAssertEqual(Store.pack(holding: 300)?.id, "master"); XCTAssertNil(Store.pack(holding: 50))
    }

    func testRulingsOfDec30() {
        XCTAssertEqual(Extras.startingHints, 3); XCTAssertTrue(Store.dailyIsFree); XCTAssertFalse(Store.calendarIsGated); XCTAssertTrue(Extras().entitlements.ownsDaily, "free with nothing bought")
        for over in 0...4 { XCTAssertEqual(Stars.earned(moves: 5 + over, par: 5, paintCount: 4), Stars.worth(moves: 5 + over, par: 5, paintCount: 4, hinted: false)) }
        XCTAssertEqual(Stars.earned(moves: 5, par: 5, paintCount: 4), 3, "a hint taken in the play does not change it"); XCTAssertEqual(Stars.worth(moves: 5, par: 5, paintCount: 4, hinted: true), 2, "the web game's rule is unchanged")
    }

    func testWhatIsOpen() {
        var x = Extras(); var e = x.entitlements
        XCTAssertTrue(e.owns(puzzle: 1)); XCTAssertTrue(e.owns(puzzle: 50)); XCTAssertFalse(e.owns(puzzle: 51)); XCTAssertFalse(e.owns(puzzle: 300))
        XCTAssertFalse(e.owns(puzzle: 0)); XCTAssertFalse(e.owns(puzzle: 301), "not a main puzzle")
        XCTAssertEqual(e.missingPacks.count, 5); XCTAssertEqual(e.unlockAllSaves, 845 - 599)
        XCTAssertTrue(x.buy("pleat", receipt: "t1")); e = x.entitlements
        XCTAssertTrue(e.owns(puzzle: 101)); XCTAssertTrue(e.owns(puzzle: 150)); XCTAssertFalse(e.owns(puzzle: 100)); XCTAssertFalse(e.owns(puzzle: 151))
        XCTAssertEqual(e.missingPacks.count, 4); XCTAssertEqual(e.unlockAllSaves, 845 - 149 - 599)
        XCTAssertTrue(x.buy("all", receipt: "t2")); e = x.entitlements
        XCTAssertTrue((1...300).allSatisfy { e.owns(puzzle: $0) }); XCTAssertTrue(e.owns(pack: "crease")); XCTAssertTrue(e.missingPacks.isEmpty); XCTAssertEqual(e.unlockAllSaves, 0)
        XCTAssertFalse(e.owns(papers: "sakura"), "Unlock All is puzzles only"); XCTAssertFalse(e.owns(papers: "gold"))
    }

    func testBuyingPaysOnceAndRestoreHasNoHints() {
        var x = Extras()
        XCTAssertTrue(x.buy("h35", receipt: "a")); XCTAssertEqual(x.hints, 38); XCTAssertFalse(x.buy("h35", receipt: "a"), "the same transaction again"); XCTAssertEqual(x.hints, 38)
        XCTAssertTrue(x.buy("h10", receipt: "b")); XCTAssertEqual(x.hints, 48); XCTAssertFalse(x.buy("nothing", receipt: "c")); XCTAssertTrue(x.owned.isEmpty, "hints are not an entitlement")
        XCTAssertTrue(x.buy("starter", receipt: "d")); XCTAssertEqual(x.hints, 78); XCTAssertTrue(x.entitlements.owns(papers: "sakura")); XCTAssertTrue(x.owned.contains("sakura"))
        var y = Extras(); y.restore(productIds: ["starter", "h100", "crease", "bogus"])
        XCTAssertEqual(y.hints, 3, "hint credits cannot be restored: only the 3 a new player starts with"); XCTAssertEqual(y.owned, ["starter", "sakura", "crease"]); XCTAssertTrue(y.entitlements.owns(papers: "sakura"))
    }

    func testHints() {
        var x = Extras(); XCTAssertEqual(Extras.startingHints, 3); XCTAssertEqual(x.hints, 3, "a new player starts with 3"); XCTAssertTrue(x.hinted.isEmpty)
        XCTAssertTrue(x.useHint(on: "go-4")); XCTAssertEqual(x.hints, 2); XCTAssertEqual(x.hinted, [5])
        XCTAssertTrue(x.useHint(on: "daily")); XCTAssertEqual(x.hints, 1); XCTAssertEqual(x.hinted, [5], "a daily is not a main puzzle")
        XCTAssertTrue(x.useHint(on: nil)); XCTAssertEqual(x.hints, 0); XCTAssertFalse(x.useHint(on: "go-5"), "none to spend"); XCTAssertEqual(x.hints, 0); XCTAssertEqual(x.hinted, [5])
        x.buy("h10", receipt: "r0"); XCTAssertEqual(x.hints, 10); XCTAssertTrue(x.useHint(on: "go-6")); XCTAssertEqual(x.hints, 9)
        XCTAssertTrue(x.claimFeedbackGift()); XCTAssertEqual(x.hints, 12); XCTAssertFalse(x.claimFeedbackGift()); XCTAssertEqual(x.hints, 12)
        x.finished(level: "go-9", stars: 3, aided: false); XCTAssertEqual(x.unaided, [10]); XCTAssertEqual(x.unaidedStars, [10])
        x.finished(level: "go-9", stars: 3, aided: false); XCTAssertEqual(x.unaided, [10], "a replay adds nothing")
        x.finished(level: "go-10", stars: 2, aided: false); XCTAssertEqual(x.unaided, [10, 11]); XCTAssertEqual(x.unaidedStars, [10])
        x.finished(level: "go-11", stars: 3, aided: true); XCTAssertEqual(x.unaided, [10, 11], "a hint pressed, even if undone")
        x.finished(level: "garden-3", stars: 3, aided: false); x.finished(level: "p1abc", stars: 3, aided: false); x.finished(level: "2026-12-05", stars: 3, aided: false); x.finished(level: "go-300", stars: 3, aided: false)
        XCTAssertEqual(x.unaided, [10, 11], "only the 300 main puzzles")
    }

    func testTheList() {
        XCTAssertEqual(Achievements.all.count, 19); XCTAssertEqual(Set(Achievements.all.map { $0.id }).count, 19)
        XCTAssertEqual(Achievements.totalHints, 48); XCTAssertEqual(Achievements.figureNames, ["Paper doll", "Gilded crane", "Paper fan", "Torii gate", "Paper kite"])
        XCTAssertEqual(Shelf.allCases.map { s in Achievements.all.filter { $0.shelf == s }.count }, [3, 3, 3, 3, 3, 4])
        XCTAssertEqual(Achievements.all.filter { if case .hints = $0.reward { return true }; return false }.count, 14)
        XCTAssertEqual(Achievements.mainNumber("go-0"), 1); XCTAssertEqual(Achievements.mainNumber("go-299"), 300); XCTAssertNil(Achievements.mainNumber("go-300")); XCTAssertNil(Achievements.mainNumber("go-01")); XCTAssertNil(Achievements.mainNumber("garden-0")); XCTAssertNil(Achievements.mainNumber("go--1"))
    }

    func testCountsAndClaiming() {
        var s = Save(), x = Extras()
        XCTAssertTrue(Achievements.status(save: s, extras: x).allSatisfy { $0.state == .locked && $0.have == 0 })
        for i in 0..<12 { s.stars["go-\(i)"] = i < 10 ? 3 : 1 }
        s.stars["garden-0"] = 3; s.stars["go-300"] = 3; s.days["2026-12-01"] = 2; s.days["2026-12-02"] = 0; s.on["2026-12-01"] = 1; s.folds = 60
        let st = { Dictionary(uniqueKeysWithValues: Achievements.status(save: s, extras: x).map { ($0.achievement.id, $0) }) }
        var m = st()
        XCTAssertEqual(m["first-fold"]!.have, 12, "world puzzles and numbers past 300 do not count"); XCTAssertEqual(m["spotless"]!.have, 10); XCTAssertEqual(m["todays-paper"]!.have, 1, "a daily with no stars is not solved")
        XCTAssertEqual(m["steady-hands"]!.have, 1); XCTAssertEqual(m["warm-up"]!.have, 60)
        XCTAssertEqual(["first-fold", "todays-paper", "spotless", "ten-perfect", "warm-up"].map { m[$0]!.state }, Array(repeating: .ready, count: 5))
        XCTAssertEqual(m["twenty-five-steps"]!.state, .locked); XCTAssertEqual(m["twenty-five-steps"]!.shown, 12); XCTAssertEqual(m["warm-up"]!.shown, 50)
        XCTAssertEqual(Achievements.ready(save: s, extras: x), 5)
        XCTAssertNil(x.claim("twenty-five-steps", save: s), "not yet"); XCTAssertNil(x.claim("nonsense", save: s))
        XCTAssertEqual(x.claim("first-fold", save: s), .hints(2)); XCTAssertEqual(x.hints, 5); XCTAssertNil(x.claim("first-fold", save: s), "once"); XCTAssertEqual(x.hints, 5)
        XCTAssertEqual(x.claim("ten-perfect", save: s), .hints(3)); XCTAssertEqual(x.hints, 8); m = st(); XCTAssertEqual(m["first-fold"]!.state, .claimed); XCTAssertEqual(Achievements.ready(save: s, extras: x), 3)
        for i in 0..<28 { s.days["2027-01-\(String(format: "%02d", i + 1))"] = 1 }
        XCTAssertEqual(x.claim("a-whole-month", save: s), .figure("Paper doll")); XCTAssertEqual(x.figures, ["Paper doll"]); XCTAssertEqual(x.hints, 8, "a figure pays no hints")
        for i in 0..<300 { s.stars["go-\(i)"] = 3 }
        XCTAssertEqual(st()["the-whole-road"]!.state, .ready); XCTAssertEqual(st()["flawless"]!.state, .ready)
        x.hinted = [3]; x.unaided = Set(1...25); x.unaidedStars = Set(1...25)
        m = st(); XCTAssertEqual(m["a-little-help"]!.state, .ready); XCTAssertEqual(m["own-way"]!.state, .ready); XCTAssertEqual(m["sure-hands"]!.have, 25); XCTAssertEqual(m["unaided"]!.have, 25)
    }

    func testTheUnlockPopupFindsOnlyWhatIsNew() {
        var s = Save(); let x = Extras(); s.stars["go-0"] = 3
        var s2 = s; s2.stars["go-1"] = 3
        XCTAssertEqual(Achievements.newlyReady(before: x, beforeSave: Save(), after: x, afterSave: s).map { $0.id }, ["first-fold", "spotless"])
        XCTAssertTrue(Achievements.newlyReady(before: x, beforeSave: s, after: x, afterSave: s2).isEmpty)
        s2.folds = 50; XCTAssertEqual(Achievements.newlyReady(before: x, beforeSave: s, after: x, afterSave: s2).map { $0.id }, ["warm-up"])
    }

    func testExtrasSurviveTheRoundTripAndBadData() throws {
        var x = Extras(); x.buy("h10", receipt: "r0"); x.device = "phone"; x.spent["phone"] = 3; x.hinted = [3, 1]; x.unaided = [2]; x.unaidedStars = [2]; x.claimed = ["first-fold"]; x.figures = ["Paper doll"]; x.owned = ["crease", "sakura"]; x.receipts["r1"] = "crease"; x.feedbackGift = true; x.haptics = false; x.colorblind = true; x.notifications = false
        let t = try x.encoded(); XCTAssertEqual(try Extras.decode(t), x); XCTAssertEqual(try x.encoded(), t, "the same text every time"); XCTAssertTrue(t.contains("\"hinted\":[1,3]"))
        let d = try Extras.decode(#"{"spent":{"a":-4,"b":2,"":9},"receipts":{"x":"h10","y":"nonsense"},"hinted":[0,1,301,2],"unaided":[5],"unaidedStars":[5,6],"claimed":["first-fold","bogus"],"figures":["Paper doll","Mona Lisa"],"owned":["crease","h10","nope"],"haptics":false}"#)
        XCTAssertEqual(d.hints, 13, "3 to start, 10 bought and 2 for the claimed First Fold, less 2 spent; the negative count counts as 0"); XCTAssertEqual(d.receipts, ["x": "h10"]); XCTAssertEqual(d.spent, ["a": 0, "b": 2]); XCTAssertEqual(d.hinted, [1, 2]); XCTAssertEqual(d.unaidedStars, [5], "three-star unaided plays are unaided plays"); XCTAssertEqual(d.claimed, ["first-fold"]); XCTAssertEqual(d.figures, ["Paper doll"]); XCTAssertEqual(d.owned, ["crease"]); XCTAssertFalse(d.haptics); XCTAssertTrue(d.notifications)
        XCTAssertEqual(try Extras.decode("{}"), Extras())
    }

    func testSettings() {
        XCTAssertEqual(Settings.rows.map { $0.id }, ["music", "sound", "haptics", "reminder", "colorblind", "language", "restore", "feedback", "credits", "privacy"])
        XCTAssertEqual(Settings.rows.filter { $0.fromSpec }.map { $0.id }, ["reminder", "colorblind", "restore"]); XCTAssertEqual(Settings.rows.filter { $0.kind == .toggle }.count, 5); XCTAssertNil(Settings.isOn("reminder", save: Save(), extras: Extras()), "the reminder switch belongs to the app (`Remind`)")
        XCTAssertEqual(Settings.languages, ["English"]); XCTAssertEqual(Settings.credits.count, 6)
        var s = Save(), x = Extras()
        XCTAssertEqual(Settings.isOn("music", save: s, extras: x), true); XCTAssertEqual(Settings.isOn("colorblind", save: s, extras: x), false); XCTAssertNil(Settings.isOn("credits", save: s, extras: x))
        Settings.set("music", on: false, save: &s, extras: &x); XCTAssertEqual(s.music, 0); XCTAssertEqual(Settings.isOn("music", save: s, extras: x), false)
        Settings.set("music", on: true, save: &s, extras: &x); XCTAssertEqual(s.music, 0.5)
        s.fx = 0.3; Settings.set("sound", on: true, save: &s, extras: &x); XCTAssertEqual(s.fx, 0.3, "already on: unchanged"); Settings.set("sound", on: false, save: &s, extras: &x); Settings.set("sound", on: true, save: &s, extras: &x); XCTAssertEqual(s.fx, 0.8)
        Settings.set("haptics", on: false, save: &s, extras: &x); XCTAssertFalse(x.haptics); XCTAssertEqual(Settings.hapticStrength(.crease, argument: 0.4, extras: x), 0)
        Settings.set("haptics", on: true, save: &s, extras: &x); XCTAssertEqual(Settings.hapticStrength(.crease, argument: 0.4, extras: x), 0.4); XCTAssertEqual(Settings.hapticStrength(.flap, argument: 0.4, extras: x), 1)
        Settings.set("colorblind", on: true, save: &s, extras: &x); XCTAssertTrue(x.colorblind)
    }
}
