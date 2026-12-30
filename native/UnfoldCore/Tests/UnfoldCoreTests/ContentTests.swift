// The content files against what the JavaScript has: the same 300 levels with the same pars, the same lessons, the same weekday rules,
// and the same boards from every lesson picture (including glow paper, stitched pieces, ice and ember).
import XCTest
import UnfoldCore

private struct GLevel: Decodable { let n: Int; let src: String; let par: Int }
private struct GDemo: Decodable { let id: String; let src: String; let pack: String; let paints: [String]; let veil: [Int]; let links: [[Int]] }
private struct GMeta: Decodable { let levels: Int; let days: Int; let firstDay: String; let lastDay: String; let dailyPalettes: [String] }
private struct GDay: Decodable { let date: String; let src: String; let pack: String; let par: Int; let tries: Int }
private let golden = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent("golden")
private func load<T: Decodable>(_ name: String, _ type: T.Type) throws -> T { try JSONDecoder().decode(T.self, from: Data(contentsOf: golden.appendingPathComponent(name))) }

final class ContentTests: XCTestCase {
    func testTheThreeHundredLevelsMatchTheGoldenFile() throws {
        let c = Content.main, gold = try load("levels.json", [GLevel].self)
        XCTAssertEqual(c.steps.count, 30); XCTAssertEqual(c.levels.count, 300)
        for (l, g) in zip(c.levels, gold) { XCTAssertEqual(l.src, g.src, "level \(g.n)"); XCTAssertEqual(l.par, g.par, "level \(g.n)"); XCTAssertEqual(l.id, "go-\(g.n - 1)"); XCTAssertEqual(l.name, "Level \(g.n)") }
        XCTAssertEqual(c.level(299)?.step, 29); XCTAssertNil(c.level(300))
    }

    func testLessonsAndTips() {
        let c = Content.main
        XCTAssertEqual(c.steps[0].name, "First folds"); XCTAssertNil(c.steps[0].say)
        XCTAssertEqual(c.steps[2].name, "The order matters")
        XCTAssertEqual(c.steps[29].name, "The long way")
        XCTAssertTrue(c.steps.dropFirst().allSatisfy { $0.say?.isEmpty == false })
        XCTAssertEqual(c.basics, ["spot", "middle", "count", "join"]); XCTAssertEqual(Set(c.twists.keys), ["spot", "middle", "count", "join", "glow", "ice", "link", "ember"])
        XCTAssertEqual([2, 3, 4, 5, 6, 7, 8, 9].map { c.basic(at: $0) }, ["spot", "middle", "middle", "count", "count", "join", "join", "join"].enumerated().map { ["spot", "spot", "middle", "middle", "count", "count", "join", "join"][$0.offset] })
        XCTAssertEqual(c.basic(at: 0), "spot")
    }

    func testEveryLessonPictureBuildsTheSameBoardAsTheWebGame() throws {
        let demos = try load("demos.json", [GDemo].self)
        XCTAssertEqual(demos.count, 38)
        for d in demos {
            let b = try Engine.build(d.src)
            XCTAssertEqual(Engine.pack(b), d.pack, "\(d.id): packed board"); XCTAssertEqual(b.paints, d.paints, "\(d.id): paints")
            XCTAssertEqual(b.veil.sorted(), d.veil, "\(d.id): glow paper")
            let groups = Set((b.link ?? [:]).values.map { Array(Set($0)).sorted() }).sorted { $0[0] < $1[0] }
            XCTAssertEqual(groups, d.links, "\(d.id): stitched pieces")
        }
    }

    func testDailyRulesAndTheStoredAttempts() throws {
        let c = Content.main, meta = try load("meta.json", GMeta.self)
        XCTAssertEqual(c.dailyPalettes, meta.dailyPalettes); XCTAssertEqual(c.firstDay, meta.firstDay); XCTAssertEqual(c.days.count, meta.days)
        XCTAssertEqual(c.week.count, 7); XCTAssertEqual(c.week[0].name, "Big Sunday"); XCTAssertEqual(c.dailyRule(weekday: 1).most, 4); XCTAssertEqual(c.dailyRule(weekday: 4).extra, "~~")
        XCTAssertEqual(Content.dayNumber("2026-12-01"), 20_788); XCTAssertEqual(Content.dayNumber("1970-01-02"), 1)
    }

    func testDailyFromADateKeyMatchesEveryStoredDay() throws {
        let c = Content.main, days = try load("daily.json", [GDay].self)
        for d in days { let got = try XCTUnwrap(c.daily(d.date), d.date); XCTAssertEqual(got.src, d.src, d.date); XCTAssertEqual(got.par, d.par, d.date); XCTAssertEqual(Engine.pack(got.board), d.pack, d.date) }
        XCTAssertNil(c.daily("nonsense"))
    }

    func testColours() {
        let c = Content.main.colors
        XCTAssertEqual(c["P"]?.name, "Blossom"); XCTAssertEqual(c["K"]?.name, "Ebony"); XCTAssertEqual(c["K"]?.hex, "#292220"); XCTAssertEqual(c.count, 16)
    }
}
