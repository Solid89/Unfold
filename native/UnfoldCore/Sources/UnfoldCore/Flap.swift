// A flap is one triangle turning over to show its new colour: a hinge on the shared edge, the flap cut into strips that bend as it
// turns, and a tilt toward the viewer. A port of flapShape() and the timing in game/board.js.
import Foundation

public enum Flap {
    public struct V4: Equatable { public var x, y, shadowX, shadowY: Double }   // screen position, and where the shadow lands
    /// One strip of the flap: its four corners (prev-A, prev-B, next-B, next-A), whether its front (the new colour) faces the viewer, and its light.
    public struct Strip { public let q: [V4]; public let front: Bool; public let light: Double }

    public static let strips = 6

    /// The flap's shape at an instant. A, B are the hinge and C the tip, in canvas pixels. `th` is how far it has turned (0 flat out, pi folded
    /// back over the hinge) and `curl` how much it bends. `canvas` is the board canvas's size and `u` one square in pixels (the camera is 13 squares away).
    public static func shape(a A: Pt, b B: Pt, c C: Pt, th: Double, curl: Double, canvasWidth: Double, canvasHeight: Double, u: Double) -> [Strip] {
        let dx = B.x - A.x, dy = B.y - A.y, L = hypot(dx, dy), ex = dx / L, ey = dy / L
        var nx = -ey, ny = ex, h = (C.x - A.x) * nx + (C.y - A.y) * ny
        if h < 0 { nx = -nx; ny = -ny; h = -h }
        let K = Double(strips), cx = canvasWidth / 2, cy = canvasHeight / 2, D = u * 13
        var X = 0.0, Z = 0.0
        func at(_ s: Double) -> [V4] {
            let k = s / h
            return [Pt(A.x + (C.x - A.x) * k, A.y + (C.y - A.y) * k), Pt(B.x + (C.x - B.x) * k, B.y + (C.y - B.y) * k)].map { p in
                let al = (p.x - A.x) * ex + (p.y - A.y) * ey, px = A.x + ex * al + nx * X, py = A.y + ey * al + ny * X, m = D / (D - max(0, Z))
                return V4(x: cx + (px - cx) * m, y: cy + (py - cy) * m, shadowX: px + Z * 0.5, shadowY: py + Z * 0.62)
            }
        }
        var prev = at(0), out: [Strip] = []
        for i in 1...strips {
            let ph = th + curl * (Double(i) - 0.5) / K
            X += cos(ph) * h / K; Z += sin(ph) * h / K
            let c = at(h * Double(i) / K), front = cos(ph) > 0, sg = front ? 1.0 : -1.0
            let li = (-0.75 * -ny * sin(ph) + 0.66 * cos(ph)) * sg / 0.66
            out.append(Strip(q: [prev[0], prev[1], c[1], c[0]], front: front, light: li)); prev = c
        }
        return out
    }

    /// How far a flap has turned and how much it bends, `u` being 0...1 through its time. A flap that folds away eases in and out and nearly
    /// turns right over; one that opens swings out fast and settles.
    public static func pose(progress p: Double, folding: Bool) -> (th: Double, curl: Double) {
        let u = max(0, p), e = folding ? u * u * (3 - 2 * u) : 1 - (0.3 * u + 0.7 * u * u * (1.7 - 0.7 * u))
        return (Double.pi * (folding ? 0.985 : 0.9) * e, (folding ? -0.9 : 0.95) * sin(Double.pi * u))
    }

    /// How a fold's ripple is paced: the gap between steps and how long each flap takes, in milliseconds. `far` is the number of steps to the
    /// furthest piece; `pace` is the player's speed setting (1 normal).
    public static func timing(far: Int, pace: Double = 1) -> (gap: Double, duration: Double) {
        let gap = min(230, 2700 / Double(far + 1)) / pace
        return (gap, max(300 / pace, gap * 1.9))
    }
    /// When each step of the walk starts, in ms after the tap (the game then adds up to 26 ms of random jitter so the flaps do not move in lock step,
    /// and waits for flaps still in the air). `wait` is the delay of a fold that follows another.
    public static func starts(_ walk: [Geometry.Step], gap: Double, wait: Double = 0) -> [Double] {
        var at = [Int: Double](), out: [Double] = []
        for n in walk {
            let base = n.par < 0 && n.d > 0 ? wait + Double(n.d) * gap : n.d > 0 ? at[n.par]! + gap * (wait > 0 && n.d == 1 ? 0.4 : 1) : wait
            at[n.i] = base; out.append(base)
        }
        return out
    }
}
