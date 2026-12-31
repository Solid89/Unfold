// The board's geometry and shading against what game/board.js works out (native/golden/board.json), and a few hand-worked cases.
import XCTest
import UnfoldCore

private struct Gold: Decodable {
    let order: [String]; let stock: [String: String]; let cell: Double; let margin: Double
    struct Rise: Decodable { let n: Int; let v: [Double] }
    struct Walk: Decodable { let n: Int; let t: Int; let region: [Int]; let nodes: [[Int]] }
    struct Hinge: Decodable { let n: Int; let t: Int; let nodes: [HN]; struct HN: Decodable { let i: Int; let pts: [[Double]] } }
    struct Faces: Decodable { let id: String; let src: String; let faces: [String]; let cuts: String }
    struct FlapCase: Decodable { let A: [Double]; let B: [Double]; let C: [Double]; let th: Double; let curl: Double; let strips: [S]
        struct S: Decodable { let q: [[Double]]; let front: Bool; let li: Double } }
    let rise: [Rise]; let hit: [[Double]]; let walk: [Walk]; let hinge: [Hinge]; let faces: [Faces]; let flap: [FlapCase]
}
private let gold: Gold = {
    let url = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent("golden/board.json")
    return try! JSONDecoder().decode(Gold.self, from: Data(contentsOf: url))
}()
private func board(_ n: Int) throws -> Engine.Board { try Engine.build(try XCTUnwrap(Content.main.level(n)).src) }
private let layout = Layout(cell: 40)

final class BoardTests: XCTestCase {
    func testTheLayoutIsTheWebGames() {
        XCTAssertEqual(layout.u, 40); XCTAssertEqual(layout.m, 22); XCTAssertEqual(layout.width, 444); XCTAssertEqual(layout.height, 524)
        XCTAssertEqual(Layout(cell: 37, scale: 3).u, 74, "the scale is capped at 2"); XCTAssertEqual(Layout(cell: 37, scale: 2).m, 41)
        XCTAssertEqual(gold.cell, layout.u); XCTAssertEqual(gold.margin, layout.m)
    }

    func testPaperStock() {
        for (c, s) in gold.stock { XCTAssertEqual(Shading.stock(of: c, order: gold.order), s, c) }
        XCTAssertEqual(gold.order, Content.main.colorOrder)
    }

    func testRiseMatchesTheWebShading() throws {
        for r in gold.rise { let b = try board(r.n); for i in 0..<Engine.N { XCTAssertEqual(Shading.rise(b, i), r.v[i], accuracy: 1e-5, "level \(r.n + 1) triangle \(i)") } }
        let b = try board(0); XCTAssertTrue((0..<Engine.N).allSatisfy { (0...0.06).contains(Shading.rise(b, $0)) })
    }

    func testTapsLandOnTheSameTriangle() throws {
        var boards: [Int: Engine.Board] = [:]; var bad = 0
        for h in gold.hit { let n = Int(h[0]); if boards[n] == nil { boards[n] = try board(n) }
            let got = Geometry.hit(boards[n]!, px: layout.m + h[1] * layout.u, py: layout.m + h[2] * layout.u, layout: layout)
            if got != Int(h[3]) { bad += 1 } }
        XCTAssertEqual(bad, 0, "of \(gold.hit.count) taps"); XCTAssertEqual(Geometry.hit(try board(0), x: 10, y: 3), -1); XCTAssertEqual(Geometry.hit(try board(0), x: -0.01, y: 3), -1)
    }

    func testFacesAndSeams() throws {
        for f in gold.faces {
            let b = try Engine.build(f.src)
            XCTAssertEqual((0..<Engine.N).map { Shading.face(b, b.col, $0) }, f.faces, f.id)
            XCTAssertEqual(Shading.seams(b, b.col, veil: b.veil).map { $0.cut ? "1" : "0" }.joined(), f.cuts, f.id)
        }
    }

    func testTheRippleAndTheHinges() throws {
        for w in gold.walk {
            let b = try board(w.n), steps = Geometry.walk(b, start: w.t, inside: w.region)
            XCTAssertEqual(steps.map { [$0.i, $0.d, $0.par] }, w.nodes, "level \(w.n + 1) tap \(w.t)")
        }
        for h in gold.hinge {
            let b = try board(h.n), region = gold.walk.first { $0.n == h.n && $0.t == h.t }!.region
            let steps = Geometry.walk(b, start: h.t, inside: region)
            for (k, node) in h.nodes.enumerated() {
                let pts = Geometry.hinge(b, steps[k], layout: layout)
                XCTAssertEqual(steps[k].i, node.i); XCTAssertEqual(pts.map { [$0.x, $0.y] }, node.pts, "level \(h.n + 1) tap \(h.t) step \(k)")
            }
        }
    }

    func testTheBendingFlap() {
        XCTAssertEqual(gold.flap.count, 45)
        for f in gold.flap {
            let s = Flap.shape(a: Pt(f.A[0], f.A[1]), b: Pt(f.B[0], f.B[1]), c: Pt(f.C[0], f.C[1]), th: f.th, curl: f.curl, canvasWidth: layout.width, canvasHeight: layout.height, u: layout.u)
            XCTAssertEqual(s.count, 6)
            for (a, e) in zip(s, f.strips) {
                XCTAssertEqual(a.front, e.front); XCTAssertEqual(a.light, e.li, accuracy: 1e-5)
                for (p, q) in zip(a.q, e.q) { for (x, y) in zip([p.x, p.y, p.shadowX, p.shadowY], q) { XCTAssertEqual(x, y, accuracy: 1e-4) } }
            }
        }
    }

    func testPacingAndPoses() {
        let (g, d) = Flap.timing(far: 5); XCTAssertEqual(g, 230); XCTAssertEqual(d, 437, accuracy: 1e-9)
        XCTAssertEqual(Flap.timing(far: 20).gap, 2700.0 / 21, accuracy: 1e-9); XCTAssertEqual(Flap.timing(far: 0, pace: 2).gap, 115); XCTAssertEqual(Flap.timing(far: 0, pace: 2).duration, 218.5, accuracy: 1e-9)
        let open0 = Flap.pose(progress: 0, folding: false), open1 = Flap.pose(progress: 1, folding: false), fold1 = Flap.pose(progress: 1, folding: true)
        XCTAssertEqual(open0.th, Double.pi * 0.9, accuracy: 1e-12, "an opening flap starts turned over"); XCTAssertEqual(open1.th, 0, accuracy: 1e-9, "and lands flat")
        XCTAssertEqual(fold1.th, Double.pi * 0.985, accuracy: 1e-9); XCTAssertEqual(Flap.pose(progress: 0.5, folding: true).curl, -0.9, accuracy: 1e-9)
    }

    func testStartTimesFollowTheRipple() throws {
        let b = try board(0), region = Array(Set([100] + Engine.touched(b, b.col, 100))).sorted(), w = Geometry.walk(b, start: 100, inside: region)
        let (gap, _) = Flap.timing(far: w.map { $0.d }.max()!), t = Flap.starts(w, gap: gap)
        XCTAssertEqual(t[0], 0)
        for (k, n) in w.enumerated() where n.par >= 0 { let p = w.firstIndex { $0.i == n.par }!; XCTAssertEqual(t[k], t[p] + gap, accuracy: 1e-9) }
        XCTAssertEqual(Flap.starts(w, gap: gap, wait: 100).first, 100)
    }

    func testDarkAndSeamRules() {
        XCTAssertEqual(Shading.flapShade(light: 1.12), 0); XCTAssertEqual(Shading.flapShade(light: -5), 0.55); XCTAssertEqual(Shading.flapShade(light: 0.12), 0.42, accuracy: 1e-12)
        XCTAssertEqual(Shading.seamStrokes(cut: true).count, 2); XCTAssertEqual(Shading.seamStrokes(cut: false)[0].rgba.3, 0.085)
        XCTAssertEqual(Shading.speck(0).x, 0.31, accuracy: 1e-12); XCTAssertEqual(Shading.speck(2).y, 0.17 + 2 * 0.5698403 - 1, accuracy: 1e-9)
    }
}
