// Saves from older versions of the game, brought up to version 7 (`fresh` in game/app.js). Each step only adds: what was had stays had.
import Foundation

public extension Save {
    /// Brings a save from an older version up to the current one. A save at version 7 or newer comes back as it is.
    func migrated(catalog: Catalog = .main, rewards: Rewards = .main) -> Save {
        var s = self; let worlds = catalog.worlds, f = rewards.papers.from
        func units(_ id: String) -> Int { rewards.units(of: id) ?? 0 }
        func sumOf(_ w: Catalog.World) -> Int { w.pictures.indices.reduce(0) { $0 + (s.stars["\(w.id)-\($1)"] ?? 0) } }
        func all() -> Int { s.totalStars }
        let had = { (k: String) -> Bool in (s.stars[k] ?? 0) != 0 }
        if s.on.isEmpty { for k in s.days.keys { s.on[k] = 1 } }
        if (s.v ?? 0) == 0 {
            var got: [String: Int] = [:]
            for w in worlds { for (i, n) in [9, 18].enumerated() where sumOf(w) >= n { got[w.fig[i]] = 1 } }
            for e in catalog.events where (0..<3).allSatisfy({ had("\(e.id)-\($0)") }) { if let fig = e.fig { got[fig] = 1 } }
            if s.days.count >= 7 { got["crane"] = 1 }
            s.whole = got.merging(s.whole ?? [:]) { _, old in old }
            // the gold and tracing levels changed places: levels 61-70 and 71-80 swap, keeping their stars
            func move<T>(_ o: [String: T]) -> [String: T] {
                var n: [String: T] = [:]
                for (k, v) in o { if k.count == 5, k.hasPrefix("go-"), let d = Int(k.dropFirst(3)), (60...79).contains(d), k.dropFirst(3).first.map({ $0 == "6" || $0 == "7" }) == true { n["go-\(d < 70 ? d + 10 : d - 10)"] = v } else { n[k] = v } }
                return n
            }
            s.stars = move(s.stars); s.best = move(s.best); s.naps = move(s.naps)
            for k in s.best.keys where k.hasPrefix("volcano-") { s.best[k] = nil }
            s.v = 2
        }
        // the second origami of every world became a kusudama: whoever had it folded has the kusudama
        if s.v! < 3 {
            let was = ["star", "butterfly", "lantern", "candy", "owl", "koi", "turtle", "sewbird", "crescent", "scorpion", "polarbear", "horse", "songbird", "train", "balloon", "dragon", "phoenix"]
            var w = s.whole ?? [:]
            for (i, id) in was.enumerated() where (w[id] ?? 0) != 0 { w[id] = nil; w[worlds[i].fig[1]] = 1 }
            s.whole = w; s.v = 3
        }
        // units came next, one for every puzzle: a kusudama that already had both its halves stays whole
        if s.v! < 4 {
            var w = s.whole ?? [:]
            for (k, world) in worlds.enumerated() where had("go-\(6 * k + 5 > 99 ? 99 : 6 * k + 5)") && sumOf(world) >= 18 { w[world.fig[1]] = 1 }
            s.whole = w; s.v = 4
        }
        // worlds open later and their harder pictures later still: what was open stays open. The origami changed places: the ones begun keep theirs.
        if s.v! < 5 {
            let sum = all(), was = [0, 6, 10, 14, 23, 27, 32, 36, 40, 45, 50, 55, 60, 66, 72, 78, 85]
            if sum != 0 { for (i, w) in worlds.enumerated() where sum >= was[i] || w.pictures.indices.contains(where: { had("\(w.id)-\($0)") }) { s.open[w.id] = 1 } }
            var left = s.wins; var first: [String] = []
            for w in worlds { let id = w.fig[1]; if (s.whole?[id] ?? 0) == 0 { if left <= 0 { break }; left -= units(id) }; first.append(id) }
            s.first = first
            for i in 70..<90 { s.best["go-\(i)"] = nil }
            s.v = 5
        }
        // papers and cloths became one kind of treat, further apart. Whatever the old rules had given stays
        if s.v! < 6 {
            var t = s.treats; let total = all(), alloted = s.allot(unitsOf: units)
            for (id, n) in [("rose", 12), ("moss", 30), ("denim", 55), ("ink", 85), ("sea", 130), ("clay", 190), ("heather", 260), ("fog", 340), ("forest", 430), ("honey", 530)] where total >= n { t[id] = 1 }
            for i in 0..<min(28, s.days.count) { t["\(i)"] = 1 }
            for i in 0..<30 where had("go-\(i * 10 + 9)") { t["\(i < 15 ? f.levels + i : f.more + i - 15)"] = 1 }
            for (i, id) in Save.order.filter({ units($0) >= 16 }).enumerated() where (alloted[id] ?? 0) >= (units(id) + 1) / 2 { t["\(f.half + i)"] = 1 }
            for e in catalog.events {
                for y in 2026...2030 {                         // every season there is data for
                    guard y <= 2028, y >= catalog.firstYear(e), let set = catalog.season(e, year: y) else { continue }
                    if (0..<7).filter({ had("\(set.id)-\($0)") }).count >= 5, let c = rewards.cloths.first(where: { $0.unlock == e.id }) { t[c.id] = 1 }
                }
            }
            s.treats = t; s.last = t.isEmpty ? 0 : s.wins; s.v = 6
        }
        // worlds open further apart: what was open stays open
        if s.v! < 7 {
            let sum = all()
            for (i, n) in [0, 6, 12, 20, 30, 42, 55, 70, 85, 100, 118, 136, 155, 175, 198, 222, 250].enumerated() where sum != 0 && sum >= n { s.open[worlds[i].id] = 1 }
            s.v = 7
        }
        return s
    }
}
