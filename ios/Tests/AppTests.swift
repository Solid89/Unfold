import UserNotifications
import WebKit
import XCTest
@testable import Unfold

/// Runs inside the real app, with the real game.
@MainActor
final class AppTests: XCTestCase {
    private var game: GameViewController { GameViewController.current! }

    private func js(_ code: String) async throws -> Any? { try await game.web.callAsyncJavaScript(code, contentWorld: .page) }

    private func wait(_ what: String, _ seconds: Double = 60, until good: () async throws -> Bool) async throws {
        let end = Date().addingTimeInterval(seconds)
        while Date() < end { if try await good() { return }; try await Task.sleep(nanoseconds: 200_000_000) }
        XCTFail("waited in vain: " + what)
    }

    /// Asks the Mac for a picture of the simulator's real screen (see ios.yml): it takes one for each file named <picture>.want
    private func shot(_ name: String) async throws {
        let env = ProcessInfo.processInfo.environment
        guard let folder = env["SHOTS"], let device = env["SIMULATOR_UDID"] else { return }
        try await Task.sleep(nanoseconds: 2_500_000_000)
        let want = URL(fileURLWithPath: folder).appendingPathComponent("\(UIDevice.current.userInterfaceIdiom == .pad ? "ipad" : "iphone")-\(name).want")
        try device.write(to: want, atomically: true, encoding: .utf8)
        let end = Date().addingTimeInterval(60)
        while Date() < end, FileManager.default.fileExists(atPath: want.path) { try await Task.sleep(nanoseconds: 200_000_000) }
    }

    private func home() async throws {
        try await wait("the front page") {
            guard game.ready else { return false }
            _ = try await js("if (!document.querySelector('.land')) Native.open('')")
            return try await js("return document.querySelectorAll('.land').length") as? Int == 17
        }
    }

    func test1StartsAndShowsItself() async throws {
        try await home()
        let seen1 = try await js("return document.querySelectorAll('.land canvas.name').length")
        XCTAssertEqual(seen1 as? Int, 17)
        let seen2 = try await js("return document.documentElement.scrollWidth <= innerWidth")
        XCTAssertEqual(seen2 as? Bool, true)
        let seen3 = try await js("localStorage.setItem('probe', 'x'); return localStorage.getItem('probe')")
        XCTAssertEqual(seen3 as? String, "x")
        try await shot("home")
        _ = try await js("window.scrollTo(0, 700)"); try await shot("worlds")
    }

    func test2SolvesALevelAndKeepsIt() async throws {
        try await home()
        let before = (try? saved()["stars"] as? [String: Any])?.count ?? 0
        _ = try await js("Native.open('play-shapes-0')")
        try await wait("the board") { (try await js("return !!document.querySelector('#cv')")) as? Bool == true }
        _ = try await js("document.querySelector('[data-close]')?.click()")
        try await shot("play")
        _ = try await js("""
            const b = Engine.build(WORLDS[0].puzzles[0][1]);
            for (const m of Engine.solve(b, b.col).moves) {
              document.querySelector(`[data-pick="${m.c}"]`).click();
              const cv = document.querySelector('#cv'), r = cv.getBoundingClientRect(), u = r.width / 11.1, i = m.t >> 1, q = b.diag[i] ? (m.t % 2 ? [.3, .7] : [.7, .3]) : (m.t % 2 ? [.7, .7] : [.3, .3]);
              cv.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.x + u * (.55 + i % 10 + q[0]), clientY: r.y + u * (.55 + (i / 10 | 0) + q[1]) }));
              await new Promise(f => setTimeout(f, 150));
            }
            """)
        try await wait("the stars") { (try await js("return !!document.querySelector('.dlg .won')")) as? Bool == true }
        try await Task.sleep(nanoseconds: 3_000_000_000)
        try await shot("win")
        let stars = try XCTUnwrap(saved()["stars"] as? [String: Any])
        XCTAssertNotNil(stars["shapes-0"], "the win is in the app's own file")
        XCTAssertGreaterThanOrEqual(stars.count, max(1, before))
    }

    func test3AnotherDeviceAndALostPage() async throws {
        try await home()
        // what another device sends through iCloud is added
        game.saves.changed([#"{"v":7,"stars":{"go-0":3,"go-1":3,"go-2":2},"days":{},"at":5}"#, "{broken"])
        try await wait("the other device's stars") { (try? self.saved()["stars"] as? [String: Any])?["go-2"] as? Int == 2 }
        // even with the web view's storage gone, the file brings progress back
        _ = try await js("localStorage.clear()")
        game.load(); try await home()
        let text = try await js("return document.querySelector('.total').innerText.trim()") as? String
        let total = Int(text ?? "") ?? 0
        XCTAssertGreaterThanOrEqual(total, 8)
    }

    func test4WidgetAndReminder() async throws {
        try await home()
        try await wait("the coming days") { game.days.list.count == 14 && game.days.list.filter { $0.png != nil }.count == 7 }
        let list = game.days.list
        XCTAssertEqual(list.filter { $0.png != nil }.count, 7)
        XCTAssertNotNil(list[0].png.flatMap { Data(base64Encoded: $0) }.flatMap { UIImage(data: $0) })
        if let folder = Days.shared { XCTAssertEqual(try JSONDecoder().decode(WidgetDays.self, from: Data(contentsOf: folder.appendingPathComponent("days.json"))).days.count, 7) }
        let morning = Calendar.current.startOfDay(for: Date()), open = list.filter { !$0.done }.count
        let plans = Days.requests(list, Remind(on: true, time: "18:30"), now: morning)
        XCTAssertEqual(plans.count, open)
        XCTAssertEqual((plans.first?.trigger as? UNCalendarNotificationTrigger)?.dateComponents.hour, 18)
        XCTAssertTrue(Days.requests(list, Remind(on: false, time: "18:30"), now: morning).isEmpty)
    }

    func test5Settings() async throws {
        try await home()
        _ = try await js("document.querySelector('[data-settings]').click()")
        let seen4 = try await js("return !!document.querySelector('#v-bell') && !document.querySelector('[data-install]')")
        XCTAssertEqual(seen4 as? Bool, true)
        try await shot("settings")
        _ = try await js("document.querySelector('[data-reset]')?.click()"); try await shot("reset")
        _ = try await js("document.querySelector('[data-close]')?.click()")
    }

    func test6StaysInside() throws {
        XCTAssertFalse(FileManager.default.fileExists(atPath: GameFiles.root.appendingPathComponent("tools").path))
        XCTAssertTrue(FileManager.default.fileExists(atPath: GameFiles.root.appendingPathComponent("index.html").path))
    }

    private func saved() throws -> [String: Any] {
        try XCTUnwrap(JSONSerialization.jsonObject(with: Data(contentsOf: URL.applicationSupportDirectory.appendingPathComponent("progress.json"))) as? [String: Any])
    }
}
