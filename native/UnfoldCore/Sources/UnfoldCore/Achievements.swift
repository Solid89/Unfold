// The 19 achievements (docs/ACHIEVEMENTS.md, locked by Kelly on Dec 29, 2026): what each asks, how it is counted, what it pays, and the claim flow.
// Each pays ONE payout: a number of hints or one origami figure. No coins, no timers, no ads, nothing to buy. Counts read the shared save
// (`Save`) and the native-only extras (`Extras`: hints used, unaided plays, claims).
import Foundation

public enum Shelf: String, CaseIterable { case discovery = "Discovery", patience = "Patience", mastery = "Mastery", folding = "Folding", journey = "Journey", resolve = "Resolve" }
public enum Measure { case solved, dailies, perfect, steady, sheets, hinted, unaided, unaidedStars }
public enum Reward: Equatable { case hints(Int), figure(String) }

public struct Achievement: Equatable {
    public let id: String
    public let shelf: Shelf
    public let name: String
    public let text: String
    public let measure: Measure
    public let need: Int
    public let reward: Reward
}

public enum AchievementState: Equatable { case locked, ready, claimed }
public struct AchievementStatus: Equatable {
    public let achievement: Achievement
    public let have: Int
    public let state: AchievementState
    /// what to show as progress: never more than the goal
    public var shown: Int { min(have, achievement.need) }
}

public enum Achievements {
    static func a(_ id: String, _ s: Shelf, _ name: String, _ text: String, _ m: Measure, _ need: Int, _ r: Reward) -> Achievement { Achievement(id: id, shelf: s, name: name, text: text, measure: m, need: need, reward: r) }
    public static let all: [Achievement] = [
        a("first-fold", .discovery, "First Fold", "Solve your first puzzle.", .solved, 1, .hints(2)),
        a("todays-paper", .discovery, "Today’s Paper", "Solve a daily puzzle.", .dailies, 1, .hints(2)),
        a("spotless", .discovery, "Spotless", "Earn three stars on a puzzle.", .perfect, 1, .hints(2)),
        a("seven-mornings", .patience, "Seven Mornings", "Solve 7 daily puzzles.", .dailies, 7, .hints(5)),
        a("steady-hands", .patience, "Steady Hands", "Solve the daily on its own day, on 14 different days.", .steady, 14, .hints(5)),
        a("a-whole-month", .patience, "A Whole Month", "Solve 28 daily puzzles.", .dailies, 28, .figure("Paper doll")),
        a("ten-perfect", .mastery, "Ten Perfect", "Three stars on 10 puzzles.", .perfect, 10, .hints(3)),
        a("fifty-perfect", .mastery, "Fifty Perfect", "Three stars on 50 puzzles.", .perfect, 50, .hints(5)),
        a("flawless", .mastery, "Flawless", "Three stars on 150 puzzles.", .perfect, 150, .figure("Gilded crane")),
        a("warm-up", .folding, "Warm Up", "Finish 50 sheets. Replays count.", .sheets, 50, .hints(2)),
        a("busy-hands", .folding, "Busy Hands", "Finish 250 sheets.", .sheets, 250, .hints(5)),
        a("folding-master", .folding, "Folding Master", "Finish 1,000 sheets.", .sheets, 1000, .figure("Paper fan")),
        a("twenty-five-steps", .journey, "Twenty-five Steps", "Solve 25 puzzles.", .solved, 25, .hints(3)),
        a("one-hundred", .journey, "One Hundred", "Solve 100 puzzles.", .solved, 100, .hints(5)),
        a("the-whole-road", .journey, "The Whole Road", "Solve all 300 puzzles.", .solved, 300, .figure("Torii gate")),
        a("a-little-help", .resolve, "A Little Help", "Use a hint for the first time.", .hinted, 1, .hints(1)),
        a("own-way", .resolve, "Own Way", "Solve 25 puzzles without using a hint on them.", .unaided, 25, .hints(3)),
        a("sure-hands", .resolve, "Sure Hands", "Solve 100 puzzles without using a hint on them.", .unaided, 100, .hints(5)),
        a("unaided", .resolve, "Unaided", "Three stars on 50 puzzles without using a hint on them.", .unaidedStars, 50, .figure("Paper kite")),
    ]
    public static func find(_ id: String) -> Achievement? { all.first { $0.id == id } }
    public static var figureNames: Set<String> { Set(all.compactMap { if case .figure(let n) = $0.reward { return n }; return nil }) }
    public static var totalHints: Int { all.reduce(0) { if case .hints(let n) = $1.reward { return $0 + n }; return $0 } }

    /// The main puzzle number (1 to 300) of a save key such as "go-0" (puzzle 1), nil for any other key.
    public static func mainNumber(_ key: String) -> Int? {
        guard key.hasPrefix("go-"), let n = Int(key.dropFirst(3)), n >= 0, n < Store.lastPuzzle, String(n) == key.dropFirst(3) else { return nil }
        return n + 1
    }

    /// How far along one count is. Every count is of distinct puzzles or days, so replaying never counts twice, except sheets, which counts every finished puzzle.
    public static func have(_ m: Measure, save: Save, extras: Extras) -> Int {
        switch m {
        case .solved: return save.stars.filter { mainNumber($0.key) != nil && $0.value > 0 }.count
        case .perfect: return save.stars.filter { mainNumber($0.key) != nil && $0.value == 3 }.count
        case .dailies: return save.days.values.filter { $0 > 0 }.count
        case .steady: return save.on.count
        case .sheets: return save.folds
        case .hinted: return extras.hinted.count
        case .unaided: return extras.unaided.count
        case .unaidedStars: return extras.unaidedStars.count
        }
    }
    public static func status(save: Save, extras: Extras) -> [AchievementStatus] {
        all.map { x in
            let n = have(x.measure, save: save, extras: extras)
            return AchievementStatus(achievement: x, have: n, state: extras.claimed.contains(x.id) ? .claimed : n >= x.need ? .ready : .locked)
        }
    }
    /// how many are waiting to be claimed (the badge on the Achievements button)
    public static func ready(save: Save, extras: Extras) -> Int { status(save: save, extras: extras).filter { $0.state == .ready }.count }
    /// the ones that became ready between two moments (for the "achievement unlocked" popup), in list order
    public static func newlyReady(before: Extras, beforeSave: Save, after: Extras, afterSave: Save) -> [Achievement] {
        let was = Set(status(save: beforeSave, extras: before).filter { $0.state != .locked }.map { $0.achievement.id })
        return status(save: afterSave, extras: after).filter { $0.state == .ready && !was.contains($0.achievement.id) }.map { $0.achievement }
    }
}
