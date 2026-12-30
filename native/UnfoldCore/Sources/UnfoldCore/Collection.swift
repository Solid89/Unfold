// What has been earned: the origami being folded and the prizes, the treats (patterned papers and cloths) handed out as the player wins,
// and which papers and cloths are owned. Ports of the "what has been earned" rules in game/app.js.
import Foundation

public struct Model: Equatable {
    public let id: String
    public let group: String     // the world it belongs to, or "gold" for the second round
    public let got: Int, of: Int
    public var have: Bool { got == of }
}
public struct Prize: Equatable {
    public let id: String, group: String
    public let got: Int          // 3 when had; for a modular model the units folded so far
    public let of: Int?          // a modular model's units
    public let have: Bool
    public let how: String       // how to earn it ("9 stars in Garden", "3 of 10 units")
}

public extension Progress {
    func units(_ id: String) -> Int { rewards.units(of: id) ?? 0 }

    /// The modular origami in order, how many units of each are folded (one unit for every puzzle won for the first time, of any kind).
    var models: [Model] {
        let g = save.allot(unitsOf: units)
        return save.lineup().map { id in Model(id: id, group: catalog.worlds.first { $0.fig.count > 1 && $0.fig[1] == id }?.id ?? "gold", got: g[id] ?? 0, of: units(id)) }
    }
    /// The model being folded now: the first not yet whole.
    var inWork: Model? { models.first { !$0.have } }

    /// Every prize in the collection, in the order the screen shows them: each world's figure (9 stars) and model, the golden second round once all
    /// first models are done, each event's figure (five puzzles of it), and the crane (seven daily puzzles).
    var prizes: [Prize] {
        let ms = models, days = save.days.count
        func unit(_ m: Model) -> Prize { Prize(id: m.id, group: m.group, got: m.got, of: m.of, have: m.have, how: "\(m.got) of \(m.of) units") }
        func prize(_ id: String, _ group: String, _ ok: Bool, _ how: String) -> Prize { let have = ok || (save.whole?[id] ?? 0) != 0; return Prize(id: id, group: group, got: have ? 3 : 0, of: nil, have: have, how: how) }
        var out: [Prize] = []
        for w in catalog.worlds {
            out.append(prize(w.fig[0], w.id, worldStars(w) >= 9, "9 stars in \(w.name)"))
            if let m = ms.first(where: { $0.id == w.fig[1] }) { out.append(unit(m)) }
        }
        if ms.allSatisfy({ $0.have || $0.group == "gold" }) { out += ms.filter { $0.group == "gold" }.map(unit) }
        for e in catalog.events { out.append(prize(e.fig ?? "", e.id, (seasons(of: e).map(foldedIn).max() ?? 0) >= 5, "Five \(e.name) puzzles")) }
        out.append(prize("crane", "daily", days >= 7, "Seven daily puzzles"))
        return out
    }

    // MARK: treats
    /// How many wins must pass before the next treat: the first comes after 5 wins, then about ten new wins lie between two of them.
    var treatDue: Int {
        let n = rewards.treats.filter { (save.treats[$0] ?? 0) != 0 }.count
        return n > 0 ? save.last + rewards.gaps[n % 5] : 5
    }
    /// After a win: is it time for a treat? `busy`: this win already brings something, so the treat waits a little longer. Gives the new save and the treat, if any.
    func afterWin(busy: Bool = false) -> (save: Save, treat: String?) {
        var s = save; let n = s.wins
        guard let k = rewards.treats.first(where: { (s.treats[$0] ?? 0) == 0 }), n >= treatDue + (busy ? 6 : 0) else { return (s, nil) }
        s.treats[k] = 1; s.last = n; return (s, k)
    }

    /// The patterned papers owned: treats, a season paper for two puzzles of a season, a weekend paper for each weekend done, a festival paper for each festival done.
    var ownPapers: Set<Int> {
        let f = rewards.papers.from; var o = Set(save.treats.filter { $0.value != 0 }.keys.compactMap { k in k.allSatisfy { $0.isASCII && $0.isNumber } && !k.isEmpty ? Int(k) : nil })
        for e in catalog.events { for s in seasons(of: e) where foldedIn(s) >= 2 { if let at = s.at { o.insert(f.seasons + at) } } }
        for i in 0..<max(0, min(weekendsDone, f.fests - f.weekends)) { o.insert(f.weekends + i) }
        for (i, fest) in catalog.festivals.enumerated() { if let s = catalog.set(fest.id), foldedIn(s) == 3 { o.insert(f.fests + i) } }
        return o
    }
    /// Is this cloth owned? Free ones always; the rest by treat, or by folding all seven puzzles of an event's season.
    func ownCloth(_ c: Rewards.Cloth) -> Bool {
        if c.unlock == "0" || (save.treats[c.id] ?? 0) != 0 { return true }
        guard c.unlock != "1", let e = catalog.events.first(where: { $0.id == c.unlock }) else { return false }
        return seasons(of: e).contains { foldedIn($0) >= 7 }
    }
}
