// How the paper is shaded and which paper each piece is: ports of the rules in game/board.js. The numbers only ever DARKEN (never a pale
// overlay): a lit slope is just left a little less dark. The app turns these into colours and draws them.
import Foundation

public enum Shading {
    // MARK: paper
    /// Which paper texture a colour is printed on: gold is washi, tracing paper is the "back" texture, every other colour takes one of four
    /// in turn by its place in the colour table (`Content.colorOrder`).
    public static func stock(of c: String, order: [String]) -> String {
        if c == "$" { return "washi" }; if c == "~" { return "back" }
        let k = order.firstIndex(of: c) ?? -1
        return ["laid", "linen", "washi", "cotton"][((k % 4) + 4) % 4]
    }

    /// What is printed on a triangle: its colour letter (with * ice or ! ember), then & when it is stitched to a partner (gold is never marked).
    public static func face(_ b: Engine.Board, _ col: [String], _ i: Int) -> String {
        col[i] + ((b.link?[i] != nil) && col[i] != "$" ? "&" : "")
    }

    // MARK: the sheet is not flat
    /// How much darker a triangle is, 0...0.06. Every square rises a little and settles back, no two by the same amount; light comes from the
    /// top of the screen, so the half of a square facing north is lit and the half facing south is in shade. Gold is shaded a fifth more.
    public static func rise(_ b: Engine.Board, _ i: Int) -> Double {
        let t = b.tri[i], x = Double(t[0].0 + t[1].0 + t[2].0) / 3, y = Double(t[0].1 + t[1].1 + t[2].1) / 3
        let cx = x.rounded(.down), cy = y.rounded(.down), fx = x - cx, fy = y - cy
        let v = abs(sin(cx * 12.9898 + cy * 78.233) * 43758.5453).truncatingRemainder(dividingBy: 1), amp = 0.35 + 0.65 * v
        let s = sin(Double.pi * fx), slope = amp * s * s * sin(2 * Double.pi * fy)
        return min(0.06, max(0, 0.024 - 0.04 * slope))
    }
    /// The dark overlay's opacity for a tile (colour (30,15,10)).
    public static func tileDarkness(_ b: Engine.Board, _ col: [String], _ i: Int) -> Double { rise(b, i) * (col[i] == "$" ? 1.2 : 1) }

    // MARK: seams between pieces
    public struct Seam { public let i: Int; public let j: Int; public let from: (Int, Int); public let to: (Int, Int); public let cut: Bool }
    /// Every seam between neighbouring triangles. A seam is "cut" where the two sides differ in colour; with glow paper about, where exactly one
    /// side is hidden. `only` limits it to seams touching those triangles (what is redrawn after a flap lands).
    public static func seams(_ b: Engine.Board, _ col: [String], veil: Set<Int> = [], gone: Set<Int> = [], only: Set<Int>? = nil) -> [Seam] {
        var out: [Seam] = []
        for i in 0..<Engine.N { for e in b.adj[i] where i < e.to && (only == nil || only!.contains(i) || only!.contains(e.to)) && !gone.contains(i) && !gone.contains(e.to) {
            let j = e.to, cut = veil.contains(i) || veil.contains(j) ? veil.contains(i) != veil.contains(j) : col[i] != col[j]
            out.append(Seam(i: i, j: j, from: e.a, to: e.b, cut: cut))
        } }
        return out
    }
    /// How a seam is stroked: two lines, a dark one pushed down-right and a light one up-left. (offset in pixels at scale 1, red, green, blue, alpha, width)
    public struct Stroke { public let offset: Double; public let rgba: (Double, Double, Double, Double); public let width: Double }
    public static func seamStrokes(cut: Bool) -> [Stroke] {
        cut ? [Stroke(offset: 0.9, rgba: (25, 12, 8, 0.26), width: 1.6), Stroke(offset: -0.5, rgba: (255, 250, 240, 0.30), width: 0.7)]
            : [Stroke(offset: 0.4, rgba: (25, 12, 8, 0.085), width: 0.8), Stroke(offset: -0.4, rgba: (255, 250, 240, 0.13), width: 0.7)]
    }

    // MARK: the turning flap
    /// The shade of one strip of a bending flap, by how much it faces the light (`Strip.light`): darker the further it turns away. Opacity of (35,18,20).
    public static func flapShade(light: Double) -> Double { min(0.55, max(0, (1.12 - light) * 0.42)) }
    /// The soft shadow under a flap is the strip drawn again, stretched along its drop at these two fractions, each at this opacity of (38,18,12).
    public static let flapShadowStretch = [0.8, 1.15], flapShadowOpacity = 0.13

    // MARK: paper marks
    /// The glow paper's and ember paper's speckles are not random: the same points every time. Positions in 0...1 of the paper tile.
    public static func speck(_ i: Int) -> (x: Double, y: Double) {
        func frac(_ v: Double) -> Double { v - v.rounded(.down) }
        return (frac(0.31 + Double(i) * 0.7548777), frac(0.17 + Double(i) * 0.5698403))
    }
    /// A speckle's pseudo-random size factor 0...1.
    public static func speckSize(_ i: Int) -> Double { let v = sin(Double(i) * 91.7) * 4375.5; return v - v.rounded(.down) }
    public static let glowSpecks = 26, emberSpecks = 46, goldFlecks = 26
}
