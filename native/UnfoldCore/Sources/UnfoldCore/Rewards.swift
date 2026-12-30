// The rest of the game's data: cloths, patterned papers, the order treats are handed out in, the origami models and the monthly murals' names.
// Read from Resources/rewards.json, which native/golden/export_rewards.js writes out of the web game (the specification).
import Foundation

public struct Rewards: Decodable {
    public struct Cloth: Decodable { public let id: String, name: String, hex: String
        /// "0": free from the start, "1": turns up on the way (see `treats`), else an event id: all seven puzzles of one of its seasons
        public let unlock: String }
    public struct Dye: Decodable { public let name: String, ink: String, ground: String, accent: String }
    public struct Paper: Decodable { public let name: String; public let motif: Int; public let dye: Int }
    public struct Papers: Decodable {
        public let motifs: [String], dyes: [Dye], list: [Paper]
        /// where each kind of paper starts in the numbering: daily 0, levels 28, seasons 43, weekends 52, festivals 78, half 82, more 93, end 108
        public let from: From
        public struct From: Decodable { public let daily: Int, levels: Int, seasons: Int, weekends: Int, fests: Int, half: Int, more: Int, end: Int }
    }
    public struct Origami: Decodable { public let id: String, name: String, units: Int; public let papers: [String] }

    public let cloths: [Cloth]
    public let papers: Papers
    /// the order treats (papers and cloths, by number or cloth id) are handed out in
    public let treats: [String]
    /// the wins between one treat and the next cycle through these (by how many are had)
    public let gaps: [Int]
    public let origami: [Origami]
    /// the single-sheet figures (a world's first prize, an event's figure, the crane) by id
    public let figures: [String: String]
    struct Murals: Decodable { let names: [String] }
    let murals: Murals
    public var muralNames: [String] { murals.names }

    public static let main: Rewards = {
        guard let url = Bundle.module.url(forResource: "rewards", withExtension: "json"), let data = try? Data(contentsOf: url),
              let c = try? JSONDecoder().decode(Rewards.self, from: data) else { fatalError("UnfoldCore: rewards.json is missing or damaged") }
        return c
    }()

    /// the units of a modular origami (nil for an id that is not one)
    public func units(of id: String) -> Int? { origami.first { $0.id == id }?.units }
    /// a prize's name, modular or single-sheet
    public func name(of id: String) -> String? { origami.first { $0.id == id }?.name ?? figures[id] }
    public func cloth(_ id: String) -> Cloth? { cloths.first { $0.id == id } }

    /// The paper-cut mural for a month: there are 24 scenes; the first twelve run from December 2026 to November 2027, the next twelve for the year after, then they take turns.
    public static func muralArt(year: Int, month: Int) -> Int {
        let k = ((year - 2026) * 12 + month - 12)
        let years = k >= 0 ? k / 12 : -((-k + 11) / 12)     // rounds down, as Math.floor does
        return month + (((years % 2) + 2) % 2 == 1 ? 12 : 0)
    }
    /// a mural's name by its art number 1...24
    public func muralName(art: Int) -> String? { muralNames.indices.contains(art - 1) ? muralNames[art - 1] : nil }
}

public extension SaveCatalog {
    /// What a backup may hold, exactly: the puzzles, worlds, figures, treats, cloths and papers that exist.
    static func main(catalog: Catalog = .main, rewards: Rewards = .main, content: Content = .main) -> SaveCatalog {
        let treats = Set(rewards.treats), figures = Set(rewards.origami.map { $0.id } + rewards.figures.keys)
        return SaveCatalog(puzzleExists: { g, i in
            if g == "go" { return i < content.steps.count * 10 }
            if let w = catalog.world(g) { return i < w.pictures.count }
            return catalog.set(g).map { i < $0.puzzles.count } ?? false
        }, isFigure: { figures.contains($0) }, isWorld: { catalog.world($0) != nil }, isTreat: { treats.contains($0) },
        cloths: Set(rewards.cloths.map { $0.id }), colorLetters: Set(content.colors.keys.compactMap { $0.count == 1 ? $0.first : nil }), paperCount: rewards.papers.list.count, levelCount: content.steps.count * 10)
    }
}
