// Game Center, as pure rules (Kelly, Dec 30, 2026: every game has it; the in-game achievements stay as designed and Game Center mirrors them;
// leaderboards where a score is worth ranking). No GameKit calls here: this lists the ids to register and says what to report when.
// The ids are the ones Kelly approved on Dec 31, 2026, in Alfred's `com.gettribune` scheme: `com.gettribune.unfold.ach.<id>` for the 19 achievements
// and `com.gettribune.unfold.lb.total_stars`, `.longest_daily_streak` and `.perfect_puzzles`. Alfred and Kelvin register exactly these in App Store
// Connect (nothing is created there yet; the 1024x1024 images are still owed). The list is in docs/GAME-CENTER-REGISTRY.md. Game Center is separate from iCloud save sync.
import Foundation

public enum GameCenter {
    public static let prefix = "com.gettribune.unfold."

    /// the raw value is the end of the leaderboard's id
    public enum Board: String, CaseIterable {
        case stars = "total_stars", streak = "longest_daily_streak", perfect = "perfect_puzzles"
        public var title: String { switch self { case .stars: return "Total stars"; case .streak: return "Longest daily streak"; case .perfect: return "Perfect puzzles" } }
        public var detail: String { switch self { case .stars: return "Every star from the 300 puzzles and the daily puzzles."; case .streak: return "The most days in a row with the daily folded on its own day (one missed day in seven is forgiven)."; case .perfect: return "Puzzles folded with three stars, of the 300." } }
    }
    public static func achievementID(_ a: Achievement) -> String { prefix + "ach." + a.id }
    public static func boardID(_ b: Board) -> String { prefix + "lb." + b.rawValue }
    /// everything to register in App Store Connect: the 19 achievements, then the 3 leaderboards
    public static var achievementIDs: [String] { Achievements.all.map(achievementID) }
    public static var leaderboardIDs: [String] { Board.allCases.map(boardID) }

    /// The score for a leaderboard. Higher is better, and none is ever shown for a player with nothing yet.
    public static func score(_ b: Board, save: Save) -> Int {
        switch b {
        case .stars: return save.totalStars
        case .streak: return save.longestStreak
        case .perfect: return Achievements.have(.perfect, save: save, extras: Extras())
        }
    }
    /// how far along an achievement is, 0 to 100, as Game Center wants it; 100 exactly when the goal is reached (claimed or not)
    public static func percent(_ s: AchievementStatus) -> Int { s.have >= s.achievement.need ? 100 : s.have * 100 / s.achievement.need }

    public struct Update: Equatable {
        public let id: String
        /// the percent (achievement) or the score (leaderboard)
        public let value: Int
        public let isScore: Bool
        public init(id: String, value: Int, isScore: Bool) { self.id = id; self.value = value; self.isScore = isScore }
    }
    /// What to send now: every achievement whose percent has risen and every leaderboard whose score has risen since the last report, nothing else.
    /// Nothing at 0. Call `Extras.markReported` with the updates once Game Center has accepted them, so a failed send is tried again next time.
    public static func updates(save: Save, extras: Extras) -> [Update] {
        var out: [Update] = []
        for s in Achievements.status(save: save, extras: extras) {
            let id = achievementID(s.achievement), p = percent(s)
            if p > 0 && p > (extras.reported[id] ?? 0) { out.append(Update(id: id, value: p, isScore: false)) }
        }
        for b in Board.allCases {
            let id = boardID(b), v = score(b, save: save)
            if v > 0 && v > (extras.reported[id] ?? 0) { out.append(Update(id: id, value: v, isScore: true)) }
        }
        return out
    }
}

public extension Extras {
    /// Note what Game Center has accepted. Values only go up.
    mutating func markReported(_ updates: [GameCenter.Update]) { for u in updates { reported[u.id] = Swift.max(reported[u.id] ?? 0, u.value) } }
}
