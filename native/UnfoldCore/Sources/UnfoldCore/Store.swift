// The store's rules, with no StoreKit in them: what is for sale, what each thing unlocks or grants, what is free, and what can be restored.
// From design-assets/ASSEMBLY-SPEC.md (prices approved by Kelly, Dec 27, 2026) and POLICIES.md; the web game's store page (game/app.js, `PACKS`)
// is only a preview and holds the same list. Nothing here is a real App Store product id: the ids below are our own short names, and the
// product ids registered in App Store Connect are Alfred's and Kelly's to choose and map to these.
import Foundation

public struct Product: Equatable {
    public enum Kind: String { case pack, unlockAll, hints, papers, bundle }
    public let id: String
    public let kind: Kind
    public let name: String
    /// US dollars in cents; the App Store shows the real price for the country
    public let cents: Int
    /// puzzle numbers a pack opens (inclusive), main puzzles 1 to 300
    public let puzzles: ClosedRange<Int>?
    /// hint credits it grants (consumable)
    public let hints: Int
    /// the paper collection it opens, by product id
    public let papers: String?
    public var price: String { String(format: "$%d.%02d", cents / 100, cents % 100) }
    /// A one-time purchase that is tied to the Apple account and can be restored; hint credits are consumable and cannot.
    public var restorable: Bool { kind != .hints }
}

public enum Store {
    /// puzzles 1 to 50 and the daily puzzle are free; 51 to 300 are sold in packs
    public static let freePuzzles = 50, lastPuzzle = 300
    /// The daily puzzle is free every day, and the calendar of past days is open: nothing about the daily is behind a purchase (Kelly, Dec 30, 2026).
    public static let dailyIsFree = true, calendarIsGated = false

    public static let products: [Product] = [
        Product(id: "crease", kind: .pack, name: "Crease", cents: 149, puzzles: 51...100, hints: 0, papers: nil),
        Product(id: "pleat", kind: .pack, name: "Pleat", cents: 149, puzzles: 101...150, hints: 0, papers: nil),
        Product(id: "origami", kind: .pack, name: "Origami", cents: 149, puzzles: 151...200, hints: 0, papers: nil),
        Product(id: "tess", kind: .pack, name: "Tessellation", cents: 199, puzzles: 201...250, hints: 0, papers: nil),
        Product(id: "master", kind: .pack, name: "Master Fold", cents: 199, puzzles: 251...300, hints: 0, papers: nil),
        Product(id: "all", kind: .unlockAll, name: "Unlock All", cents: 599, puzzles: 51...300, hints: 0, papers: nil),
        Product(id: "h10", kind: .hints, name: "10 hints", cents: 99, puzzles: nil, hints: 10, papers: nil),
        Product(id: "h35", kind: .hints, name: "35 hints", cents: 199, puzzles: nil, hints: 35, papers: nil),
        Product(id: "h100", kind: .hints, name: "100 hints", cents: 399, puzzles: nil, hints: 100, papers: nil),
        Product(id: "sakura", kind: .papers, name: "Sakura", cents: 149, puzzles: nil, hints: 0, papers: "sakura"),
        Product(id: "indigo", kind: .papers, name: "Indigo Nights", cents: 149, puzzles: nil, hints: 0, papers: "indigo"),
        Product(id: "gold", kind: .papers, name: "Gold Foil Deluxe", cents: 199, puzzles: nil, hints: 0, papers: "gold"),
        Product(id: "starter", kind: .bundle, name: "Starter Bundle", cents: 299, puzzles: nil, hints: 30, papers: "sakura"),
    ]
    public static func product(_ id: String) -> Product? { products.first { $0.id == id } }
    public static var packs: [Product] { products.filter { $0.kind == .pack } }
    public static var hintPacks: [Product] { products.filter { $0.kind == .hints } }
    public static var paperPacks: [Product] { products.filter { $0.kind == .papers } }
    /// the pack that holds a puzzle number, nil for the free ones
    public static func pack(holding number: Int) -> Product? { packs.first { $0.puzzles!.contains(number) } }
}

/// What the player is allowed to open, worked out from the product ids they own.
public struct Entitlements: Equatable {
    public let owned: Set<String>
    public init(owned: Set<String>) { self.owned = owned }
    public var unlockedAll: Bool { owned.contains("all") }
    /// Free puzzles are always open; every other main puzzle needs its pack or Unlock All. Numbers outside 1 to 300 are not main puzzles and are never open here.
    public func owns(puzzle number: Int) -> Bool {
        guard number >= 1, number <= Store.lastPuzzle else { return false }
        if number <= Store.freePuzzles || unlockedAll { return true }
        guard let p = Store.pack(holding: number) else { return false }
        return owned.contains(p.id)
    }
    /// the daily puzzle of any day, today's or one in the calendar, is always open to play (the days themselves open by date, which `Progress` knows)
    public var ownsDaily: Bool { Store.dailyIsFree }
    public func owns(pack id: String) -> Bool {
        guard let p = Store.product(id) else { return false }
        return p.kind == .pack ? (owned.contains(id) || unlockedAll) : owned.contains(id)
    }
    /// A paper collection is owned by buying it or by the Starter Bundle (which carries Sakura). Unlock All does not include papers.
    public func owns(papers id: String) -> Bool { owned.contains(id) || (id == "sakura" && owned.contains("starter")) }
    /// The packs the player still lacks (what the store page offers), each with its puzzle count.
    public var missingPacks: [Product] { unlockedAll ? [] : Store.packs.filter { !owned.contains($0.id) } }
    /// Unlock All costs $5.99, the five packs $8.45: it is worth it once two or more packs are still missing, and for three or more it clearly is.
    public var unlockAllSaves: Int { unlockedAll ? 0 : max(0, missingPacks.reduce(0) { $0 + $1.cents } - Store.product("all")!.cents) }
}
