// Replays the golden files (../../../golden) that the JavaScript engine wrote. These are the five checks listed in
// native/golden/README.md: build, play, solve, hint and the 762 daily boards. Any difference is a port bug.
import XCTest
import CryptoKit
@testable import UnfoldCore

private struct GNode: Decodable { let t: Int; let c: Int; let adj: Int }
private struct GMove: Decodable { let t: Int; let c: String }
private struct GHint: Decodable { let t: Int; let c: String; let left: Int? }
private struct GLevel: Decodable {
    let n: Int; let src: String; let par: Int; let pack: String; let paints: [String]; let start: [String]
    let graph: [GNode]; let solution: [GMove]; let states: [String]; let hintWalk: [GHint]; let hintWalkKey: String
}
private struct GDay: Decodable { let date: String; let seed: Int; let weekday: Int; let tries: Int; let par: Int; let src: String; let pack: String }
private struct GRule: Decodable { let name: String; let extra: String; let min: Int; let most: Int? }
private struct GMeta: Decodable { let dailyPalettes: [String]; let week: [GRule] }

private let golden = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent("golden")
private func load<T: Decodable>(_ name: String, _ type: T.Type) throws -> T { try JSONDecoder().decode(T.self, from: Data(contentsOf: golden.appendingPathComponent(name))) }
private func key(_ col: [String]) -> String { Insecure.SHA1.hash(data: Data(col.joined(separator: ",").utf8)).map { String(format: "%02x", $0) }.joined().prefix(12).description }

final class GoldenTests: XCTestCase {
    func testBoardBuildAndGraph() throws {
        let levels = try load("levels.json", [GLevel].self)
        XCTAssertEqual(levels.count, 300)
        for L in levels {
            let b = try Engine.build(L.src)
            XCTAssertEqual(Engine.pack(b), L.pack, "level \(L.n): pack")
            XCTAssertEqual(b.paints, L.paints, "level \(L.n): paints")
            XCTAssertEqual(b.col, L.start, "level \(L.n): start colours")
            let g = Engine.graph(b, b.col).nodes
            XCTAssertEqual(g.count, L.graph.count, "level \(L.n): areas")
            for (x, y) in zip(g, L.graph) { XCTAssertTrue(x.t == y.t && x.c == y.c && x.adj == y.adj, "level \(L.n): graph node") }
        }
    }

    func testPlayReplaysTheSolution() throws {
        for L in try load("levels.json", [GLevel].self) {
            let b = try Engine.build(L.src)
            var col = b.col
            XCTAssertEqual(L.solution.count, L.par)
            for (i, m) in L.solution.enumerated() { col = Engine.play(b, col, m.t, m.c); XCTAssertEqual(key(col), L.states[i], "level \(L.n) move \(i + 1)") }
            XCTAssertTrue(Engine.done(col), "level \(L.n) finishes")
        }
    }

    func testSolverIsExact() throws {
        for L in try load("levels.json", [GLevel].self) {
            let b = try Engine.build(L.src)
            let s = Engine.solve(b, b.col, budget: 2_000_000)
            XCTAssertEqual(s.moves?.count, L.par, "level \(L.n): par")
            if let m = s.moves { var col = b.col; for x in m { col = Engine.play(b, col, x.t, x.c) }; XCTAssertTrue(Engine.done(col), "level \(L.n): solver's moves finish") }
        }
    }

    func testHintWalk() throws {
        for L in try load("levels.json", [GLevel].self) {
            let b = try Engine.build(L.src)
            var col = b.col, walk: [GHint] = []
            var k = 0
            while k < L.par + 6 && !Engine.done(col) {
                guard let h = Engine.hint(b, col) else { break }
                walk.append(GHint(t: h.t, c: h.c, left: h.left)); col = Engine.play(b, col, h.t, h.c); k += 1
            }
            XCTAssertEqual(walk.count, L.hintWalk.count, "level \(L.n): hint count")
            for (x, y) in zip(walk, L.hintWalk) { XCTAssertTrue(x.t == y.t && x.c == y.c && x.left == y.left, "level \(L.n): hint") }
            XCTAssertEqual(key(col), L.hintWalkKey, "level \(L.n): hint walk ends the same")
        }
    }

    func testDailyBoardsAllDays() throws {
        let days = try load("daily.json", [GDay].self), meta = try load("meta.json", GMeta.self)
        XCTAssertEqual(days.count, 762)
        for d in days {
            let r = meta.week[d.weekday]
            let got = Engine.daily(seed: d.seed, palettes: meta.dailyPalettes, rule: Engine.DayRule(extra: r.extra, min: r.min, most: r.most ?? 9), known: (d.tries, d.par))
            XCTAssertEqual(got.src, d.src, "\(d.date): src")
            XCTAssertEqual(Engine.pack(got.board), d.pack, "\(d.date): pack")
        }
    }

    // A few days are also solved from scratch with no stored attempt number, which checks the live generator path.
    func testDailyGeneratorFindsTheStoredAttempt() throws {
        let days = try load("daily.json", [GDay].self), meta = try load("meta.json", GMeta.self)
        for d in days.prefix(14) {
            let r = meta.week[d.weekday]
            let got = Engine.daily(seed: d.seed, palettes: meta.dailyPalettes, rule: Engine.DayRule(extra: r.extra, min: r.min, most: r.most ?? 9))
            XCTAssertEqual(got.tries, d.tries, "\(d.date): attempt")
            XCTAssertEqual(got.par, d.par, "\(d.date): par")
            XCTAssertEqual(got.src, d.src, "\(d.date): src")
        }
    }
}
