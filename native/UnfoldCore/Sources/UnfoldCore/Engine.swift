// Board and solver, ported line by line from game/engine.js (the specification).
// A board is W x H squares, each cut on one diagonal into two triangles. Triangle ids: 2*(y*W+x) and +1.
// A move recolours one connected region. Numbers are kept as Int (the solver's bit masks hold at most 31 areas,
// so every mask fits the 32-bit range the JavaScript used) and 32-bit wrapping arithmetic is written out where the
// JavaScript used Math.imul, shifts and `| 0`, so the seeded daily generator matches bit for bit.
import Foundation

public enum Engine {
    public static let W = 10, H = 12, N = W * H * 2

    // MARK: types

    public struct Edge { public let to: Int; public let a: (Int, Int); public let b: (Int, Int) }

    public struct Board {
        public var diag: [Int]
        public var col: [String]
        public var tri: [[(Int, Int)]]
        public var adj: [[Edge]]
        public var paints: [String]
        public var veil: Set<Int> = []              // glow paper: colour hidden until something is unfolded beside it
        public var link: [Int: [Int]]? = nil        // linked paper: the pieces always change together
    }

    public struct Node { public var c: Int; public var t: Int; public var size: Int; public var adj: Int }
    public struct Move: Equatable { public let t: Int; public let c: String }
    public struct Solved { public var moves: [Move]?; public var exact: Bool; public var lb: Int?; public var n: Int; public var count: Int? }
    public struct Hint { public let t: Int; public let c: String; public let left: Int? }
    public struct DayRule { public let extra: String; public let min: Int; public let most: Int
        public init(extra: String = "", min: Int = 5, most: Int = 9) { self.extra = extra; self.min = min; self.most = most } }

    // MARK: pictures -> triangles. Shapes are painted in order; see game/levels.js for the notation.

    private static func inPoly(_ p: [(Double, Double)], _ x: Double, _ y: Double) -> Bool {
        var r = false, j = p.count - 1
        for i in 0..<p.count {
            let (a, b) = p[i], (c, d) = p[j]
            if (b > y) != (d > y) && x < (c - a) * (y - b) / (d - b) + a { r.toggle() }
            j = i
        }
        return r
    }

    private static func trimmed(_ s: Substring) -> String { s.trimmingCharacters(in: .whitespacesAndNewlines) }
    private static func words(_ s: String) -> [String] { s.split(whereSeparator: { $0.isWhitespace }).map(String.init) }
    private static func number(_ s: String) -> Double { Double(s) ?? .nan }

    private static func painter(_ src: String) -> (Double, Double) -> String {
        let all = src.split(separator: ";", omittingEmptySubsequences: false).map(trimmed).filter { !$0.isEmpty }
        let bg = all[0], rest = Array(all.dropFirst())
        let halves = bg.split(separator: ":", omittingEmptySubsequences: false).map(String.init)
        let cols = Array(halves[0]), st = halves.count > 1 ? halves[1] : ""
        let A = String(cols[0]), B = cols.count > 1 ? String(cols[1]) : A
        let w = Double(W), h = Double(H)
        let back: (Double, Double) -> Bool
        switch st {
        case "v": back = { x, _ in x < 5 }
        case "h": back = { _, y in y < 6 }
        case "q": back = { x, y in (x < 5) == (y < 6) }
        case "s": back = { x, _ in (Int(x) >> 1) % 2 == 0 }
        case "z": back = { _, y in Int(y / 2) % 2 == 0 }
        case "d": back = { x, y in Swift.min(x, w - x) + Swift.min(y, h - y) > 3 }
        case "f": back = { x, y in x > 1 && y > 1 && x < w - 1 && y < h - 1 }
        case "k": back = { x, y in abs(x - 5) + abs(y - 6) < 5 }
        default: back = { _, _ in true }
        }
        struct Shape { let col: String; let f: (Double, Double) -> Bool }
        let shapes: [Shape] = rest.map { s in
            let t = words(s), col = t[0], kind = t[1]
            let n = t.dropFirst(2).joined(separator: " ").split(whereSeparator: { $0 == " " || $0 == "," || $0.isWhitespace }).map { number(String($0)) }
            let mir = kind == kind.uppercased(), k = kind.lowercased()
            var f: (Double, Double) -> Bool = { _, _ in false }
            if k == "p" { var p: [(Double, Double)] = []; var i = 0; while i + 1 < n.count { p.append((n[i], n[i + 1])); i += 2 }; f = { x, y in inPoly(p, x, y) } }
            if k == "c" { let ry = (n.count > 3 && n[3] != 0 && !n[3].isNaN) ? n[3] : n[2]
                f = { x, y in let u = (x - n[0]) / n[2], v = (y - n[1]) / ry; return u * u + v * v < 1 } }
            if k == "r" { f = { x, y in x > n[0] && y > n[1] && x < n[0] + n[2] && y < n[1] + n[3] } }
            if k == "k" { f = { x, y in abs(x - n[0]) + abs(y - n[1]) < n[2] } }
            let g = f
            let mirrored: (Double, Double) -> Bool = { x, y in g(x, y) || g(w - x, y) }
            return Shape(col: col, f: mir ? mirrored : g)
        }
        return { x, y in var c = back(x, y) ? A : B; for s in shapes where s.f(x, y) { c = s.col }; return c }
    }

    public static func build(_ src: String) throws -> Board {
        struct Bad: Error {}
        if src.hasPrefix("raw:") {
            let p = src.split(separator: ":", omittingEmptySubsequences: false).map(String.init)
            guard p.count == 3, p[1].count == 30, p[1].allSatisfy({ $0.isHexDigit && !$0.isUppercase }), p[2].count == N else { throw Bad() }
            let diag = p[1].flatMap { h -> [Int] in let v = Int(String(h), radix: 16)!; return [(v >> 3) & 1, (v >> 2) & 1, (v >> 1) & 1, v & 1] }
            return finish(diag, p[2].map { String($0) })
        }
        let parts = src.split(separator: ";", omittingEmptySubsequences: false).map(trimmed)
        func mark(_ k: Character) -> [[[Double]]] {
            parts.filter { $0.first == k }.map { s in words(trimmed(s.dropFirst())).map { $0.split(separator: ",", omittingEmptySubsequences: false).map { number(String($0)) } } }
        }
        let at = painter(parts.filter { $0.first != "?" && $0.first != "&" }.joined(separator: ";"))
        var diag: [Int] = [], col: [String] = []
        for y in 0..<H { for x in 0..<W {
            let fx = Double(x), fy = Double(y)
            let n = at(fx + 0.5, fy + 0.17), e = at(fx + 0.83, fy + 0.5), s = at(fx + 0.5, fy + 0.83), w = at(fx + 0.17, fy + 0.5)
            let d = n == w && s == e && n != s ? 0 : n == e && s == w && n != s ? 1 : (x + y) % 2
            diag.append(d); col.append(n); col.append(s)
        } }
        var b = finish(diag, col)
        func id(_ p: [Double]) -> Int {
            let x = p[0], y = p[1], i = Int(y) * W + Int(x), fx = x.truncatingRemainder(dividingBy: 1), fy = y.truncatingRemainder(dividingBy: 1)
            return 2 * i + (diag[i] != 0 ? (fy > fx ? 1 : 0) : (fx + fy > 1 ? 1 : 0))
        }
        b.veil = Set(mark("?").flatMap { $0 }.flatMap { flood(b, col, id($0)) })
        let links = mark("&").map { g in g.flatMap { flood(b, col, id($0)) } }
        if !links.isEmpty { var m: [Int: [Int]] = [:]; for g in links { for i in g { m[i] = g } }; b.link = m }
        return b
    }

    // d=0: cut "/", triangles top-left + bottom-right.  d=1: cut "\", top-right + bottom-left.
    public static func finish(_ diag: [Int], _ col: [String]) -> Board {
        var tri: [[(Int, Int)]] = [], adj = [[Edge]](repeating: [], count: N)
        struct Side { var n = 0, e = 0, s = 0, w = 0 }
        var side: [Side] = []
        for i in 0..<(W * H) {
            let x = i % W, y = i / W, a = (x, y), b = (x + 1, y), c = (x + 1, y + 1), d = (x, y + 1)
            if diag[i] != 0 { tri.append([a, b, c]); tri.append([a, c, d]); side.append(Side(n: 2 * i, e: 2 * i, s: 2 * i + 1, w: 2 * i + 1)) }
            else { tri.append([a, b, d]); tri.append([b, c, d]); side.append(Side(n: 2 * i, e: 2 * i + 1, s: 2 * i + 1, w: 2 * i)) }
        }
        func link(_ p: Int, _ q: Int, _ u: (Int, Int), _ v: (Int, Int)) { adj[p].append(Edge(to: q, a: u, b: v)); adj[q].append(Edge(to: p, a: u, b: v)) }
        for i in 0..<(W * H) {
            let x = i % W, y = i / W
            if diag[i] != 0 { link(2 * i, 2 * i + 1, (x, y), (x + 1, y + 1)) } else { link(2 * i, 2 * i + 1, (x + 1, y), (x, y + 1)) }
            if x < W - 1 { link(side[i].e, side[i + 1].w, (x + 1, y), (x + 1, y + 1)) }
            if y < H - 1 { link(side[i].s, side[i + W].n, (x, y + 1), (x + 1, y + 1)) }
        }
        var paints: [String] = []
        for c in col { let f = String(c.first!); if f != "$" && f != "~" && !paints.contains(f) { paints.append(f) } }
        return Board(diag: diag, col: col, tri: tri, adj: adj, paints: paints)
    }

    // A colour letter can carry a mark: "T*" is teal under ice, "T!" is teal ember. Pieces join by letter alone.
    public static func flood(_ b: Board, _ col: [String], _ start: Int) -> [Int] {
        var seen = [start], inSet: Set<Int> = [start], idx = 0
        let k = col[start].first!
        while idx < seen.count {
            let i = seen[idx]; idx += 1
            for e in b.adj[i] where col[e.to].first! == k && !inSet.contains(e.to) { inSet.insert(e.to); seen.append(e.to) }
            if let l = b.link?[i] { for j in l where col[j].first! == k && !inSet.contains(j) { inSet.insert(j); seen.append(j) } }
        }
        return seen
    }

    public static func graph(_ b: Board, _ col: [String]) -> (id: [Int], nodes: [Node]) {
        var id = [Int](repeating: -1, count: N), nodes: [Node] = []
        for i in 0..<N where id[i] < 0 {
            let t = flood(b, col, i)
            for k in t { id[k] = nodes.count }
            let c = col[i] == "$" ? 30 : col[i] == "~" ? 31 : (b.paints.firstIndex(of: String(col[i].first!)) ?? -1)
            nodes.append(Node(c: c, t: t[0], size: t.count, adj: 0))
        }
        if nodes.count <= 31 { for i in 0..<N { for e in b.adj[i] where id[i] != id[e.to] { nodes[id[i]].adj |= 1 << id[e.to] } } }
        return (id, nodes)
    }

    // MARK: special papers. "$" gold leaf can never be recoloured. "~" tracing paper can't be tapped:
    // it takes the colour unfolded next to it, and so joins up whatever lies beyond it.

    public static func special(_ c: String) -> Bool { c == "$" || c == "~" }

    /// every triangle that changes when region t becomes a new colour
    public static func touched(_ b: Board, _ col: [String], _ t: Int) -> [Int] {
        let r = flood(b, col, t); var s = r, inS = Set(r)
        for i in r { for e in b.adj[i] where col[e.to] == "~" && !inS.contains(e.to) { for k in flood(b, col, e.to) where !inS.contains(k) { inS.insert(k); s.append(k) } } }
        return s
    }

    // ice only cracks the first time and keeps its colour; ember that is still burning moves on to the next colour after every move
    private static func after(_ b: Board, _ c: String) -> String { b.paints[(b.paints.firstIndex(of: String(c.first!))! + 1) % b.paints.count] + "!" }

    public static func play(_ b: Board, _ col: [String], _ t: Int, _ c: String) -> [String] {
        var o = col
        for i in touched(b, col, t) { o[i] = o[i].count > 1 && o[i].dropFirst().first == "*" ? String(o[i].first!) : c }
        for i in 0..<N where o[i].count > 1 && o[i].dropFirst().first == "!" { o[i] = after(b, o[i]) }
        return o
    }

    public static func done(_ col: [String]) -> Bool {
        guard let f = col.first(where: { $0 != "$" })?.first else { return true }
        return f != "~" && col.allSatisfy { $0 == "$" || $0.first! == f }
    }

    // MARK: exact solver for ice and ember, whose pieces do not simply melt together: tries every move, one depth at a time.
    // A piece is a colour number and a mark (1 ice, 2 ember). Gold is left out; tracing paper is the colour K, which no move can pick.

    private static func bit(_ m: Int) -> Int { m.trailingZeroBitCount }
    private static func lowest(_ m: Int) -> Int { m & -m }
    private static func stableByGainDescending(_ opts: inout [(g: Double, v: Int, k: Int, eat: Int)]) {
        let order = opts.enumerated().sorted { p, q in p.element.g != q.element.g ? p.element.g > q.element.g : p.offset < q.offset }
        opts = order.map { $0.element }
    }

    public static func solveTwist(_ b: Board, _ col: [String], max: Int = 12, budget: Int = 400_000) -> Solved {
        var id = [Int](repeating: -1, count: N)
        struct TNode { var t: Int; var c: Int; var f: Int }
        var nodes: [TNode] = []; let K = b.paints.count
        for i in 0..<N where id[i] < 0 && col[i] != "$" {
            var q = [i], inQ: Set<Int> = [i], qi = 0
            while qi < q.count { let x = q[qi]; qi += 1; for e in b.adj[x] where col[e.to] == col[i] && !inQ.contains(e.to) { inQ.insert(e.to); q.append(e.to) } }
            for x in q { id[x] = nodes.count }
            let second = col[i].dropFirst().first
            nodes.append(TNode(t: i, c: col[i] == "~" ? K : (b.paints.firstIndex(of: String(col[i].first!)) ?? -1), f: second == "*" ? 1 : second == "!" ? 2 : 0))
        }
        let n = nodes.count
        if n > 31 { return Solved(moves: nil, exact: false, lb: nil, n: n, count: nil) }
        var adj = [Int](repeating: 0, count: n), tie = [Int](repeating: 0, count: n)
        for i in 0..<N where id[i] >= 0 {
            for e in b.adj[i] where id[e.to] >= 0 && id[i] != id[e.to] { adj[id[i]] |= 1 << id[e.to] }
            if let l = b.link?[i] { for j in l where id[j] >= 0 && id[i] != id[j] { tie[id[i]] |= 1 << id[j] } }
        }
        func bound(_ s: [Int]) -> Int {
            var m = 0, a = 0
            for v in s { a |= 1 << (v >> 2); if (v & 3) != 2 && v >> 2 != K { m |= 1 << (v >> 2) } }
            if a & (a - 1) == 0 { return 0 }
            return Swift.max(1, m.nonzeroBitCount - 1)
        }
        var count = 0, stop = false
        var seen: [[Int]: Int] = [:]
        let s0 = nodes.map { $0.c << 2 | $0.f }
        var path: [(Int, Int)] = []
        func spread(_ from: Int, _ c: Int, _ s: [Int]) -> Int {
            var r = from, f = from
            while f != 0 {
                var nx = 0; var m = f
                while m != 0 { let u = bit(m); nx |= adj[u] | tie[u]; m &= m - 1 }
                f = 0; m = nx & ~r
                while m != 0 { let u = bit(m); if s[u] >> 2 == c { f |= 1 << u }; m &= m - 1 }
                r |= f
            }
            return r
        }
        func dfs(_ s: [Int], _ left: Int) -> Bool {
            let lb = bound(s); if lb == 0 { return true }; if lb > left { return false }
            count += 1; if count > budget { stop = true; return false }
            if let was = seen[s], was >= left { return false }; seen[s] = left
            var opts: [(g: Double, v: Int, k: Int, eat: Int)] = []
            var did = 0
            for v in 0..<n {
                if (did >> v) & 1 != 0 || s[v] >> 2 == K { continue }
                var r = spread(1 << v, s[v] >> 2, s), ring = 0, tr = 0
                did |= r
                var m = r; while m != 0 { ring |= adj[bit(m)]; m &= m - 1 }
                ring &= ~r
                m = ring; while m != 0 { if s[bit(m)] >> 2 == K { tr |= lowest(m) }; m &= m - 1 }
                if tr != 0 {
                    tr = spread(tr, K, s)
                    m = tr; while m != 0 { ring |= adj[bit(m)]; m &= m - 1 }
                    r |= tr; ring &= ~r
                }
                var by = [Int](repeating: 0, count: K)
                m = ring; while m != 0 { let q = s[bit(m)] >> 2; if q < K { by[q] += 1 }; m &= m - 1 }
                for c in 0..<K where c != s[v] >> 2 { opts.append((Double(by[c]), v, c, r)) }
            }
            stableByGainDescending(&opts)
            for (_, v, c, r) in opts {
                var o = s
                for i in 0..<n {
                    if (r >> i) & 1 != 0 { o[i] = (o[i] & 3) == 1 ? o[i] & ~3 : c << 2 }
                    if (o[i] & 3) == 2 { o[i] = (((o[i] >> 2) + 1) % K) << 2 | 2 }
                }
                path.append((v, c)); if dfs(o, left - 1) { return true }; path.removeLast(); if stop { return false }
            }
            return false
        }
        let lb = bound(s0)
        var d = lb
        while d <= max {
            seen = [:]
            if dfs(s0, d) { return Solved(moves: path.map { Move(t: nodes[$0.0].t, c: b.paints[$0.1]) }, exact: true, lb: lb, n: n, count: count) }
            if stop { break }
            d += 1
        }
        return Solved(moves: nil, exact: false, lb: lb, n: n, count: count)
    }

    // MARK: exact solver: iterative deepening. Gold is a wall, so it is left out of the graph.
    // A position needs at least max(colours - 1, the summed radius of its separate parts) moves.

    public static func solve(_ b: Board, _ col: [String], max: Int = 12, budget: Int = 400_000, anyColour: Bool = false) -> Solved {
        if col.contains(where: { $0.count > 1 }) { return solveTwist(b, col, max: max, budget: budget) }
        let (_, nodes) = graph(b, col), n = nodes.count, K = b.paints.count, V = 31
        if n > 31 { return Solved(moves: nil, exact: false, lb: nil, n: n, count: nil) }
        var alive0 = 0, vel = false
        for (i, v) in nodes.enumerated() { if v.c != 30 { alive0 |= 1 << i }; if v.c == V { vel = true } }
        let Z = K + 1
        func ci(_ c: Int) -> Int { c == V ? K : c }
        var z1: [Int32] = [], z2: [UInt32] = []
        var sd: Int32 = 7
        func rnd() -> Int32 {
            let u = UInt32(bitPattern: sd) >> 15
            let m = (sd ^ Int32(bitPattern: u)) &* Int32(truncatingIfNeeded: 2246822519)
            sd = Int32(truncatingIfNeeded: Int(m) + 0x9e3779b9)
            return sd ^ Int32(bitPattern: UInt32(bitPattern: sd) >> 13)
        }
        for _ in 0..<(n * Z) { z1.append(rnd()); z2.append(UInt32(bitPattern: rnd()) >> 11) }
        var count = 0, stop = false, parts = 0
        var seen: [Int: Int] = [:]
        func radius(_ alive: Int, _ adj: [Int]) -> Int {
            var sum = 0; parts = 0
            var rest = alive
            while rest != 0 {
                var comp = lowest(rest), f = comp
                while f != 0 { var nx = 0; while f != 0 { nx |= adj[bit(f)]; f &= f - 1 }; f = nx & ~comp; comp |= nx }
                var best = 99, m = comp
                while m != 0 {
                    var got = lowest(m), fr = got, r = 0
                    while got != comp {
                        var nx = 0; while fr != 0 { nx |= adj[bit(fr)]; fr &= fr - 1 }
                        fr = nx & ~got; got |= nx; r += 1; if r >= best { break }
                    }
                    if r < best { best = r }
                    m &= m - 1
                }
                sum += vel ? (best + 1) / 2 : best; parts += 1; rest &= ~comp
            }
            return sum
        }
        func lower(_ alive: Int, _ adj: [Int], _ c: [Int]) -> Int {
            var m = 0, tr = 0, a = alive
            while a != 0 { let x = c[bit(a)]; if x == V { tr = 1 } else { m |= 1 << x }; a &= a - 1 }
            return Swift.max(m.nonzeroBitCount - 1, tr, radius(alive, adj))
        }
        func dfs(_ alive: Int, _ adj: [Int], _ c: [Int], _ mem: [Int], _ left: Int, _ h1: Int32, _ h2: UInt32, _ path: inout [(Int, Int)]) -> Bool {
            let lb = lower(alive, adj, c), free = anyColour || parts > 1
            if lb == 0 { return true }
            count += 1; if count > budget { stop = true; return false }
            if lb > left { return false }
            let key = Int(UInt32(bitPattern: h1)) * 2097152 + Int(h2)
            if let was = seen[key], was >= left { return false }; seen[key] = left
            var opts: [(g: Double, v: Int, k: Int, eat: Int)] = []
            var m = alive
            while m != 0 {
                let v = bit(m); m &= m - 1
                if c[v] == V { continue }
                var by = [Int](repeating: 0, count: K), tr = 0, far = adj[v]
                var a = adj[v]
                while a != 0 { let u = bit(a); if c[u] == V { tr |= 1 << u; far |= adj[u] }; a &= a - 1 }
                a = far & ~(1 << v)
                while a != 0 { let u = bit(a); if c[u] != V { by[c[u]] |= 1 << u }; a &= a - 1 }
                for k in 0..<K where k != c[v] {
                    let eat = by[k] | tr
                    if eat == 0 && !free { continue }
                    var reach = adj[v], g = 0.0, e = eat
                    while e != 0 { reach |= adj[bit(e)]; g += 1; e &= e - 1 }
                    while reach != 0 { g += 0.1; reach &= reach - 1 }
                    opts.append((g, v, k, eat))
                }
            }
            stableByGainDescending(&opts)
            for (_, v, k, eat) in opts {
                var A = adj, C = c, M = mem
                var nb = adj[v], a1 = h1, a2 = h2
                var e = eat | 1 << v
                while e != 0 {
                    let u = bit(e); nb |= adj[u]; M[v] |= mem[u]
                    if c[u] != k { var mm = mem[u]; while mm != 0 { let o = bit(mm) * Z; a1 ^= z1[o + ci(c[u])] ^ z1[o + k]; a2 ^= z2[o + ci(c[u])] ^ z2[o + k]; mm &= mm - 1 } }
                    e &= e - 1
                }
                nb &= ~(eat | 1 << v); A[v] = nb; C[v] = k
                var q = nb
                while q != 0 { let u = bit(q); A[u] = (A[u] & ~eat) | 1 << v; q &= q - 1 }
                path.append((v, k)); if dfs(alive & ~eat, A, C, M, left - 1, a1, a2, &path) { return true }; path.removeLast(); if stop { return false }
            }
            return false
        }
        let adj = nodes.map { $0.adj & alive0 }, c = nodes.map { $0.c }, mem = nodes.indices.map { 1 << $0 }
        var h1: Int32 = 0, h2: UInt32 = 0
        for (i, v) in nodes.enumerated() where v.c != 30 { h1 ^= z1[i * Z + ci(v.c)]; h2 ^= z2[i * Z + ci(v.c)] }
        let lb = lower(alive0, adj, c)
        var d = lb
        while d <= max {
            seen = [:]; var path: [(Int, Int)] = []
            if dfs(alive0, adj, c, mem, d, h1, h2, &path) { return Solved(moves: path.map { Move(t: nodes[$0.0].t, c: b.paints[$0.1]) }, exact: true, lb: lb, n: n, count: count) }
            if stop { break }
            d += 1
        }
        return Solved(moves: nil, exact: false, lb: lb, n: n, count: count)
    }

    /// a best next move, or a sensible one if the exact search runs out of budget
    public static func hint(_ b: Board, _ col: [String]) -> Hint? {
        let s = solve(b, col, budget: 50_000)
        if let m = s.moves { return m.isEmpty ? nil : Hint(t: m[0].t, c: m[0].c, left: m.count) }
        var best: (t: Int, c: String, n: Int)? = nil
        for v in graph(b, col).nodes where v.c < 30 {
            for (i, c) in b.paints.enumerated() where i != v.c {
                let n = graph(b, play(b, col, v.t, c)).nodes.count
                if best == nil || n < best!.n { best = (v.t, c, n) }
            }
        }
        return best.map { Hint(t: $0.t, c: $0.c, left: nil) }
    }

    public static func pack(_ b: Board) -> String {
        var hex = ""
        for i in stride(from: 0, to: b.diag.count, by: 4) { hex += String(b.diag[i] << 3 | b.diag[i + 1] << 2 | b.diag[i + 2] << 1 | b.diag[i + 3], radix: 16) }
        return "raw:" + hex + ":" + b.col.joined()
    }

    // MARK: daily puzzle: a symmetrical pattern grown from a number, always solved before it is shown

    /// known: the attempt number and par stored for that day, so nothing has to be solved again
    public static func daily(seed: Int, palettes: [String], rule: DayRule = DayRule(), known: (tries: Int, par: Int)? = nil) -> (src: String, par: Int, board: Board, tries: Int) {
        func wrap(_ x: Int) -> Int32 { Int32(truncatingIfNeeded: x) }
        var s = wrap(seed * 7919 + 13)
        func r() -> Double {
            let u = UInt32(bitPattern: s) >> 15
            let m = (s ^ Int32(bitPattern: u)) &* (1 | s)
            s = wrap(Int(m) + 0x6d2b79f5)
            let v = UInt32(bitPattern: s ^ Int32(bitPattern: UInt32(bitPattern: s) >> 14))
            return Double(v) / 4294967296
        }
        func ri(_ n: Int) -> Int { Int(r() * Double(n)) }
        var min = rule.min
        var tries = 0
        while true {
            let step = Int32(truncatingIfNeeded: tries) &* Int32(bitPattern: UInt32(0x9e3779b9))
            s = wrap(Int(s) + Int(step))
            if tries > 0 && tries % 300 == 0 && min > 4 { min -= 1 }
            let pal = Array(palettes[ri(palettes.count)])
            var parts = [String(pal[0]) + String(pal[1]) + ":" + String(Array("fkdq")[ri(4)])]
            func shape(_ c: String) {
                let x = ri(5), y = ri(6), t = ri(4), w = 1 + ri(3)
                if t == 0 { parts.append("\(c) k 5,6 \(1 + ri(4))") }
                else if t == 1 { parts.append("\(c) K \(x),\(y) \(w)"); parts.append("\(c) K \(x),\(H - y) \(w)") }
                else if t == 2 { for yy in [y, H - y] { let e = yy + (yy < 6 ? w : -w); parts.append("\(c) P \(x),\(yy) \(x + w),\(e) \(x),\(e)") } }
                else { parts.append("\(c) R \(x),\(y) \(w),\(w)"); parts.append("\(c) R \(x),\(H - y - w) \(w),\(w)") }
            }
            var i = 0
            while i < 3 + ri(3) { shape(String(pal[ri(4)])); i += 1 }      // the loop test draws a number every time round, as the JavaScript did
            for c in rule.extra { shape(String(c)) }
            shape(String(pal[ri(4)]))
            if let k = known, tries < k.tries { tries += 1; continue }
            let src = parts.joined(separator: ";"), b = try! build(src)
            if let k = known { return (src, k.par, b, tries) }
            if b.paints.count < 4 || rule.extra.contains(where: { !b.col.contains(String($0)) }) { tries += 1; continue }
            let n = graph(b, b.col).nodes.count
            if n < 11 || n > (rule.extra.isEmpty ? 30 : 24) { tries += 1; continue }
            let v = solve(b, b.col, max: Swift.min(rule.most, min + 1), budget: 2500)
            if let mv = v.moves, mv.count >= min { return (src, mv.count, b, tries) }
            tries += 1
        }
    }
}
