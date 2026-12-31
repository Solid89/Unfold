// iCloud sync, the widget and the reminder, worked by hand against the app's own Saves.swift, Days.swift and DailyWidget.swift.
import XCTest
import UnfoldCore

final class CloudTests: XCTestCase {
    let a = "AAAAAAAA-1111-2222-3333-444444444444", b = "BBBBBBBB-1111-2222-3333-444444444444"

    func testDeviceIdsAndKeys() {
        XCTAssertTrue(Cloud.isDevice(a)); XCTAssertTrue(Cloud.isDevice("abcdefgh")); XCTAssertFalse(Cloud.isDevice("short")); XCTAssertFalse(Cloud.isDevice("has space in it")); XCTAssertFalse(Cloud.isDevice(String(repeating: "a", count: 65))); XCTAssertFalse(Cloud.isDevice(""))
        XCTAssertEqual(Cloud.saveKey(a), "save-" + a); XCTAssertEqual(Cloud.extrasKey(a), "extras-" + a)
    }

    func testTwoDevicesLoseNothing() throws {
        var s1 = Save(), s2 = Save(); s1.stars["go-0"] = 3; s1.at = 100; s2.stars["go-1"] = 2; s2.stars["go-0"] = 1; s2.at = 200; s2.folds = 5; s1.folds = 2
        var x1 = Extras(), x2 = Extras(); x1.device = a; x2.device = b
        let cloud = [Cloud.saveKey(b): try s2.encoded(), Cloud.extrasKey(b): try x2.encoded(), Cloud.saveKey(a): try s1.encoded()]
        let m = Cloud.merge(save: s1, extras: x1, cloud: cloud)
        XCTAssertEqual(m.save.stars["go-0"], 3, "the best of both"); XCTAssertEqual(m.save.stars["go-1"], 2); XCTAssertTrue(m.changed); XCTAssertTrue(m.ignored.isEmpty)
        let again = Cloud.merge(save: m.save, extras: m.extras, cloud: cloud); XCTAssertEqual(again.save.stars, m.save.stars); XCTAssertEqual(again.extras, m.extras, "merging again changes nothing")
        XCTAssertFalse(Cloud.merge(save: s1, extras: x1, cloud: [Cloud.saveKey(a): try s1.encoded()]).changed, "only our own old copy: nothing to do")
        XCTAssertFalse(Cloud.merge(save: s1, extras: x1, cloud: [:]).changed)
    }

    func testHintsAcrossTwoDevicesAreNeverCountedTwice() throws {
        var x1 = Extras(), x2 = Extras(); x1.device = a; x2.device = b; var s = Save(); s.stars["go-0"] = 3
        x1.buy("h35", receipt: "tx1"); XCTAssertTrue(x1.claim("first-fold", save: s) != nil)     // 35 + 2
        for _ in 0..<2 { x1.useHint(on: nil) }
        x2.claim("first-fold", save: s)                                                      // the same achievement claimed on the other device, apart
        for _ in 0..<3 { x2.buy("h10", receipt: "tx2-\(x2.receipts.count)"); x2.useHint(on: nil) }  // 3 packs of 10 bought on B, 3 spent
        XCTAssertEqual(x1.hints, 3 + 35 + 2 - 2); XCTAssertEqual(x2.hints, 3 + 2 + 30 - 3)
        let m1 = Extras.merge(x1, x2), m2 = Extras.merge(x2, x1)
        XCTAssertEqual(m1.hints, 3 + 35 + 30 + 2 - 5, "the 3 to start with once, the claim is paid once, everything bought is in, everything spent is out"); XCTAssertEqual(m1.hints, m2.hints, "the same from either side")
        XCTAssertEqual(Extras.merge(m1, x2).hints, m1.hints); XCTAssertEqual(Extras.merge(m1, m1), m1)
        XCTAssertEqual(m1.device, a); XCTAssertEqual(m2.device, b, "settings and device stay each device's own")
        var y1 = Extras(), y2 = Extras(); y1.device = a; y2.device = b; y1.buy("h10", receipt: "same"); y2.buy("h10", receipt: "same")
        XCTAssertEqual(Extras.merge(y1, y2).hints, 13, "one transaction, seen by both, pays once")
        var g1 = Extras(), g2 = Extras(); g1.device = a; g2.device = b; g1.claimFeedbackGift(); g2.claimFeedbackGift(); XCTAssertEqual(Extras.merge(g1, g2).hints, 6)
        var z1 = Extras(), z2 = Extras(); z1.device = a; z2.device = b; z1.buy("h10", receipt: "t"); z2.buy("h10", receipt: "t"); z1.useHint(on: nil); z2.useHint(on: nil); z2.useHint(on: nil)
        XCTAssertEqual(Extras.merge(z1, z2).hints, 10)
        var o1 = Extras(), o2 = Extras(); o1.device = a; o2.device = b; o1.buy("crease", receipt: "c"); o2.hinted = [3]; XCTAssertEqual(Extras.merge(o1, o2).owned, ["crease"]); XCTAssertEqual(Extras.merge(o1, o2).hinted, [3])
    }

    func testBadCopiesAreSkippedNotFatal() throws {
        var x = Extras(); x.device = a; var other = Save(); other.stars["go-0"] = 2
        let m = Cloud.merge(save: Save(), extras: x, cloud: [Cloud.saveKey(b): try other.encoded(), "save-xx": "{}", Cloud.saveKey("CCCCCCCC"): "not json", Cloud.extrasKey("DDDDDDDD"): "[1,2", "other": "x", "extras-" + String(repeating: "?", count: 9): "{}"])
        XCTAssertEqual(m.save.stars["go-0"], 2); XCTAssertEqual(Set(m.ignored), ["save-xx", "save-CCCCCCCC", "extras-DDDDDDDD", "extras-?????????"])
    }

    func testWhatFitsInTheStore() {
        XCTAssertEqual(Cloud.writes(save: "S", extras: "E", device: a, cloud: [:]), [Cloud.saveKey(a): "S", Cloud.extrasKey(a): "E"])
        let big = String(repeating: "x", count: 850_000)
        XCTAssertEqual(Cloud.writes(save: String(repeating: "y", count: 60_000), extras: "E", device: a, cloud: [Cloud.saveKey(b): big]), [Cloud.extrasKey(a): "E"], "the save no longer fits, the small copy still does")
        XCTAssertEqual(Cloud.writes(save: String(repeating: "y", count: 40_000), extras: "E", device: a, cloud: [Cloud.saveKey(b): big]).count, 2)
        XCTAssertEqual(Cloud.writes(save: "S", extras: "E", device: a, cloud: [Cloud.saveKey(a): big, "unrelated": big]).count, 2, "our own old copy and other apps' keys are not counted")
        XCTAssertTrue(Cloud.writes(save: "S", extras: "E", device: "bad id", cloud: [:]).isEmpty)
    }

    func testWidgetFile() {
        var s = Save(); s.days["2026-12-30"] = 3; s.days["2026-12-29"] = 2; s.on["2026-12-30"] = 1; s.on["2026-12-29"] = 1
        let today = Day(2026, 12, 30)!, f = WidgetPlan.make(save: s, today: today)
        XCTAssertEqual(f.days.count, 14); XCTAssertEqual(f.days[0].key, "2026-12-30"); XCTAssertEqual(f.days[3].key, "2027-01-02"); XCTAssertTrue(f.days[0].done); XCTAssertFalse(f.days[1].done)
        XCTAssertEqual(f.streak, 2); XCTAssertEqual(f.days[0].name, Content.main.week[today.weekday].name)
        XCTAssertTrue(f.days[0..<7].allSatisfy { $0.src != nil }); XCTAssertTrue(f.days[7...].allSatisfy { $0.src == nil }); XCTAssertEqual(f.days[2].src, Content.main.daily("2027-01-01")?.src)
        let old = #"{"streak":3,"days":[{"key":"2026-12-30","name":"Tuesday","done":false,"png":"AAA"}]}"#
        XCTAssertEqual(try JSONDecoder().decode(WidgetFile.self, from: Data(old.utf8)).days[0].png, "AAA", "the file the widget reads today still decodes")
        XCTAssertEqual(WidgetPlan.changeKey(save: s, today: today), "2026-12-30,3,0"); s.era = 2; XCTAssertEqual(WidgetPlan.changeKey(save: s, today: today), "2026-12-30,3,2")
    }

    func testWidgetTimeline() {
        var s = Save(); s.on["2026-12-30"] = 1; s.on["2026-12-29"] = 1; s.days["2026-12-30"] = 3
        let f = WidgetPlan.make(save: s, today: Day(2026, 12, 30)!), t = WidgetPlan.timeline(f, today: Day(2026, 12, 30)!)
        XCTAssertEqual(t.count, 8); XCTAssertEqual(t[0].day, Day(2026, 12, 30)); XCTAssertEqual(t[0].streak, 2); XCTAssertEqual(t[1].streak, 0); XCTAssertTrue(t[0].done); XCTAssertEqual(t[6].day, Day(2027, 1, 5))
        XCTAssertNil(t[7].name); XCTAssertEqual(t[7].day, Day(2027, 1, 6), "the invitation comes after the last picture"); XCTAssertFalse(t[7].hasPicture)
        let later = WidgetPlan.timeline(f, today: Day(2027, 1, 2)!); XCTAssertEqual(later.count, 5); XCTAssertEqual(later[0].streak, 2, "the file's streak goes on whichever entry is today, as in the widget today")
        XCTAssertEqual(WidgetPlan.timeline(f, today: Day(2027, 3, 1)!).map { $0.day }, [Day(2027, 3, 1)], "a long absence: only the invitation")
        XCTAssertEqual(WidgetPlan.timeline(nil, today: Day(2026, 12, 30)!).count, 1)
        XCTAssertEqual(WidgetPlan.caption(t[0]).status, "Folded"); XCTAssertEqual(WidgetPlan.caption(t[0]).streak, "2 days in a row"); XCTAssertEqual(WidgetPlan.caption(t[1]).status, "Ready to fold"); XCTAssertNil(WidgetPlan.caption(t[1]).streak)
        var one = t[0]; one = WidgetPlan.timeline(WidgetFile(streak: 1, days: [WidgetDay(key: "2026-12-30", name: "x", done: false, png: "p", src: nil)]), today: Day(2026, 12, 30)!)[0]; XCTAssertNil(WidgetPlan.caption(one).streak, "one day is not 'in a row'")
    }

    func testReminders() {
        let today = Day(2026, 12, 30)!; var s = Save(); s.days["2026-12-31"] = 1
        let days = WidgetPlan.make(save: s, today: today).days
        let r = Remind(on: true, time: "18:00")
        let evening = Reminders.plan(days, remind: r, today: today, nowMinutes: 17 * 60 + 59)
        XCTAssertEqual(evening.count, 13, "today is still ahead, tomorrow is done"); XCTAssertEqual(evening[0].id, "daily-2026-12-30"); XCTAssertEqual(evening[1].id, "daily-2027-01-01"); XCTAssertEqual(evening[0].hour, 18); XCTAssertEqual(evening[0].title, days[0].name); XCTAssertEqual(evening[0].body, Reminders.lines[today.number % 12])
        XCTAssertEqual(Reminders.plan(days, remind: r, today: today, nowMinutes: 18 * 60).count, 12, "6 pm has passed at 6 pm")
        XCTAssertTrue(Reminders.plan(days, remind: Remind(on: false), today: today, nowMinutes: 0).isEmpty)
        for bad in ["25:00", "18:60", "1800", "a:b", "", "18:", ":30", "18:00:00", "-1:00"] { XCTAssertTrue(Reminders.plan(days, remind: Remind(on: true, time: bad), today: today, nowMinutes: 0).isEmpty, bad) }
        XCTAssertEqual(Reminders.plan(days, remind: Remind(on: true, time: "7:05"), today: today, nowMinutes: 0)[0].minute, 5)
        let many = (0..<100).map { WidgetDay(key: today.adding($0).key, name: "n", done: false, png: nil, src: nil) }; XCTAssertEqual(Reminders.plan(many, remind: r, today: today, nowMinutes: 0).count, 64)
        XCTAssertEqual(Remind().on, false); XCTAssertEqual(Remind().time, "18:00")
        // the words
        XCTAssertEqual(Reminders.lines.count, 12); XCTAssertEqual(Set(Reminders.lines).count, 12); XCTAssertTrue(Reminders.lines.allSatisfy { $0.count <= 60 && !$0.contains("!") && !$0.lowercased().contains("miss") && !$0.lowercased().contains("don’t") })
        for n in 0..<40 { XCTAssertNotEqual(Reminders.body(for: today.adding(n), streak: 0, isToday: false), Reminders.body(for: today.adding(n + 1), streak: 0, isToday: false), "two days in a row differ") }
        XCTAssertEqual(Reminders.body(for: today, streak: 5, isToday: true), "Your 5 days in a row are waiting for today’s fold.")
        XCTAssertEqual(Reminders.body(for: today, streak: 1, isToday: true), Reminders.lines[today.number % 12], "one day is not a streak"); XCTAssertEqual(Reminders.body(for: today.adding(1), streak: 5, isToday: false), Reminders.lines[today.adding(1).number % 12], "tomorrow's says nothing of a streak")
        let withStreak = Reminders.plan(days, remind: r, today: today, nowMinutes: 0, streak: 4); XCTAssertEqual(withStreak[0].body, "Your 4 days in a row are waiting for today’s fold."); XCTAssertEqual(withStreak[1].body, Reminders.body(for: withStreak[1].day, streak: 0, isToday: false))
    }
}
