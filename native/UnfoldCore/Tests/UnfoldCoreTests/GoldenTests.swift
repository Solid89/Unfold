// Replays the golden files (../../../golden) that the JavaScript engine wrote. These are the five checks listed in
// native/golden/README.md: build, play, solve, hint and the 762 daily boards. Any difference is a port bug.
import XCTest
import UnfoldCore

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
// SHA-1 written out so the tests also run on Linux (no CryptoKit there). Only the first 12 hex digits are compared.
private func sha1(_ message: [UInt8]) -> [UInt8] {
    var h: [UInt32] = [0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0]
    var m = message; m.append(0x80)
    while m.count % 64 != 56 { m.append(0) }
    let bits = UInt64(message.count) * 8
    for i in (0..<8).reversed() { m.append(UInt8((bits >> UInt64(i * 8)) & 0xff)) }
    func rol(_ x: UInt32, _ n: UInt32) -> UInt32 { (x << n) | (x >> (32 - n)) }
    for chunk in stride(from: 0, to: m.count, by: 64) {
        var w = [UInt32](repeating: 0, count: 80)
        for i in 0..<16 { w[i] = (UInt32(m[chunk + 4 * i]) << 24) | (UInt32(m[chunk + 4 * i + 1]) << 16) | (UInt32(m[chunk + 4 * i + 2]) << 8) | UInt32(m[chunk + 4 * i + 3]) }
        for i in 16..<80 { w[i] = rol(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1) }
        var a = h[0], b = h[1], c = h[2], d = h[3], e = h[4]
        for i in 0..<80 {
            let f: UInt32, k: UInt32
            switch i { case 0..<20: f = (b & c) | (~b & d); k = 0x5A827999
            case 20..<40: f = b ^ c ^ d; k = 0x6ED9EBA1
            case 40..<60: f = (b & c) | (b & d) | (c & d); k = 0x8F1BBCDC
            default: f = b ^ c ^ d; k = 0xCA62C1D6 }
            let t = rol(a, 5) &+ f &+ e &+ k &+ w[i]; e = d; d = c; c = rol(b, 30); b = a; a = t
        }
        h[0] = h[0] &+ a; h[1] = h[1] &+ b; h[2] = h[2] &+ c; h[3] = h[3] &+ d; h[4] = h[4] &+ e
    }
    return h.flatMap { v in [UInt8(v >> 24), UInt8((v >> 16) & 0xff), UInt8((v >> 8) & 0xff), UInt8(v & 0xff)] }
}
private func key(_ col: [String]) -> String { String(sha1(Array(col.joined(separator: ",").utf8)).map { String(format: "%02x", $0) }.joined().prefix(12)) }

final class GoldenTests: XCTestCase {
    func testSha1MatchesKnownValue() { XCTAssertEqual(sha1(Array("abc".utf8)).map { String(format: "%02x", $0) }.joined(), "a9993e364706816aba3e25717850c26c9cd0d89d") }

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
