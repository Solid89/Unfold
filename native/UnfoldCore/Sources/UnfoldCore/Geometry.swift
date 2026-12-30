// Where everything on the board is, in pixels: the layout, tap to triangle, a triangle's corners, the flap's hinge, and the order in which
// a fold ripples out. A port of the geometry in game/board.js. No drawing here: the app draws with these numbers.
import Foundation

public struct Pt: Equatable { public var x: Double; public var y: Double; public init(_ x: Double, _ y: Double) { self.x = x; self.y = y } }

/// The board's size on screen. `cell` is one square in points, `scale` the screen's pixel scale (the web game caps it at 2).
public struct Layout: Equatable {
    public let u: Double          // one square, in pixels
    public let m: Double          // margin round the sheet, in pixels (room for the shadow and the flaps in the air)
    public init(cell: Double, scale: Double = 1) { u = (cell * min(2, scale)).rounded(); m = (u * 0.55).rounded() }
    public var width: Double { Double(Engine.W) * u + 2 * m }
    public var height: Double { Double(Engine.H) * u + 2 * m }
    /// a board corner (in squares) to canvas pixels
    public func point(_ p: (Int, Int)) -> Pt { Pt(m + Double(p.0) * u, m + Double(p.1) * u) }
    public func point(_ p: Pt) -> Pt { Pt(m + p.x * u, m + p.y * u) }
}

public enum Geometry {
    /// The triangle under a tap, or -1 off the sheet. (x, y) are in squares from the sheet's top-left corner (0...10, 0...12).
    public static func hit(_ b: Engine.Board, x: Double, y: Double) -> Int {
        if x < 0 || y < 0 || x >= Double(Engine.W) || y >= Double(Engine.H) { return -1 }
        let cx = Int(x), cy = Int(y), i = cy * Engine.W + cx, fx = x - Double(cx), fy = y - Double(cy)
        return 2 * i + (b.diag[i] != 0 ? (fy > fx ? 1 : 0) : (fx + fy > 1 ? 1 : 0))
    }
    /// The same for a tap in canvas pixels (the canvas starts at the margin's outer edge).
    public static func hit(_ b: Engine.Board, px: Double, py: Double, layout l: Layout) -> Int {
        hit(b, x: (px - l.m) / l.u, y: (py - l.m) / l.u)
    }

    /// A triangle's three corners in canvas pixels.
    public static func corners(_ b: Engine.Board, _ i: Int, layout l: Layout) -> [Pt] { b.tri[i].map { l.point($0) } }

    /// One step of the ripple: which triangle, how many steps from the tapped one, which triangle it spreads from, and the shared edge.
    public struct Step { public let i: Int; public let d: Int; public let par: Int; public let a: (Int, Int)?; public let b: (Int, Int)? }

    /// The order in which the pieces of `inside` change, spreading out from the tapped triangle. `inside` is in the order the game lists it
    /// (that order decides ties). Pieces that change without touching the tapped one (a stitched partner, or ember turning by itself)
    /// start their own ripple, two steps in, so they follow close behind.
    public static func walk(_ b: Engine.Board, start: Int, inside list: [Int]) -> [Step] {
        let inside = Set(list); var out = [Step(i: start, d: 0, par: -1, a: nil, b: nil)], seen: Set<Int> = [start], q = 0
        func spread(from k: Int) {
            var q = k
            while q < out.count { let n = out[q]; for e in b.adj[n.i] where inside.contains(e.to) && !seen.contains(e.to) { seen.insert(e.to); out.append(Step(i: e.to, d: n.d + 1, par: n.i, a: e.a, b: e.b)) }; q += 1 }
        }
        spread(from: q); q = 0
        var seenFirst: [Int] = []; var uniq = Set<Int>()
        for s in list where uniq.insert(s).inserted { seenFirst.append(s) }
        for s in seenFirst where !seen.contains(s) { let k = out.count; seen.insert(s); out.append(Step(i: s, d: 2, par: -1, a: nil, b: nil)); spread(from: k) }
        return out
    }

    /// The flap's hinge A-B and tip C in canvas pixels for a step of the walk. With no shared edge (a piece that changes by itself) the hinge is
    /// the triangle's longest side.
    public static func hinge(_ b: Engine.Board, _ n: Step, layout l: Layout) -> [Pt] {
        let t = b.tri[n.i]; var a = n.a, e = n.b
        if a == nil {
            var best = 0.0
            for k in 0..<3 { let p = t[k], r = t[(k + 1) % 3], len = hypot(Double(p.0 - r.0), Double(p.1 - r.1)); if len > best { best = len; a = p; e = r } }
        }
        let c = t.first { !($0.0 == a!.0 && $0.1 == a!.1) && !($0.0 == e!.0 && $0.1 == e!.1) }!
        return [a!, e!, c].map { l.point($0) }
    }
}
