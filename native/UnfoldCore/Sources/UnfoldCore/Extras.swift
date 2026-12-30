// The parts of the saved game that only the app has: the hint balance, which puzzles were solved with and without a hint, which achievements
// were claimed, what was bought, and the settings the web game has no switch for. Kept apart from `Save` (the web game's own save format),
// so a backup still goes both ways between the browser and the app; a backup from the browser simply carries none of this.
import Foundation

public struct Extras: Codable, Equatable {
    public static let key = "unfold-extras-1"
    /// hint credits in hand. Today's web game has no credits (a hint costs a star); what a new player starts with is not decided yet.
    public static let startingHints = 0
    /// what "Tell us what you think" pays, once
    public static let feedbackHints = 3

    public var hints = Extras.startingHints
    /// main puzzle numbers on which a hint was ever used / that were solved in a play without a hint / the same, with three stars
    public var hinted = Set<Int>(), unaided = Set<Int>(), unaidedStars = Set<Int>()
    public var claimed = Set<String>()          // achievement ids whose reward was taken
    public var figures = Set<String>()          // achievement figures received, by name (the figure art and ids are still stand-ins)
    public var owned = Set<String>()            // one-time purchases: product ids
    public var receipts = Set<String>()         // purchases already paid out, so a hint pack is never paid twice
    public var feedbackGift = false
    public var haptics = true, colorblind = false, notifications = true

    public init() {}
    private enum K: String, CodingKey { case hints, hinted, unaided, unaidedStars, claimed, figures, owned, receipts, feedbackGift, haptics, colorblind, notifications }
    public init(from d: Decoder) throws {
        let c = try d.container(keyedBy: K.self)
        hints = try c.decodeIfPresent(Int.self, forKey: .hints) ?? Extras.startingHints
        hinted = Set(try c.decodeIfPresent([Int].self, forKey: .hinted) ?? []); unaided = Set(try c.decodeIfPresent([Int].self, forKey: .unaided) ?? []); unaidedStars = Set(try c.decodeIfPresent([Int].self, forKey: .unaidedStars) ?? [])
        claimed = Set(try c.decodeIfPresent([String].self, forKey: .claimed) ?? []); figures = Set(try c.decodeIfPresent([String].self, forKey: .figures) ?? [])
        owned = Set(try c.decodeIfPresent([String].self, forKey: .owned) ?? []); receipts = Set(try c.decodeIfPresent([String].self, forKey: .receipts) ?? [])
        feedbackGift = try c.decodeIfPresent(Bool.self, forKey: .feedbackGift) ?? false
        haptics = try c.decodeIfPresent(Bool.self, forKey: .haptics) ?? true; colorblind = try c.decodeIfPresent(Bool.self, forKey: .colorblind) ?? false; notifications = try c.decodeIfPresent(Bool.self, forKey: .notifications) ?? true
        self = cleaned()
    }
    public func encode(to e: Encoder) throws {
        var c = e.container(keyedBy: K.self)
        try c.encode(hints, forKey: .hints)
        try c.encode(hinted.sorted(), forKey: .hinted); try c.encode(unaided.sorted(), forKey: .unaided); try c.encode(unaidedStars.sorted(), forKey: .unaidedStars)
        try c.encode(claimed.sorted(), forKey: .claimed); try c.encode(figures.sorted(), forKey: .figures)
        try c.encode(owned.sorted(), forKey: .owned); try c.encode(receipts.sorted(), forKey: .receipts)
        try c.encode(feedbackGift, forKey: .feedbackGift); try c.encode(haptics, forKey: .haptics); try c.encode(colorblind, forKey: .colorblind); try c.encode(notifications, forKey: .notifications)
    }
    public static func decode(_ text: String) throws -> Extras { try JSONDecoder().decode(Extras.self, from: Data(text.utf8)) }
    public func encoded() throws -> String { let e = JSONEncoder(); e.outputFormatting = [.sortedKeys]; return String(decoding: try e.encode(self), as: UTF8.self) }

    /// Only what can exist: a balance of 0 or more, puzzle numbers 1 to 300, achievements and products that are real, figures an achievement can give.
    func cleaned() -> Extras {
        var x = self
        x.hints = max(0, min(hints, 1_000_000))
        let nums = { (s: Set<Int>) in s.filter { $0 >= 1 && $0 <= Store.lastPuzzle } }
        x.hinted = nums(hinted); x.unaided = nums(unaided); x.unaidedStars = nums(unaidedStars).intersection(x.unaided)
        x.claimed = claimed.filter { Achievements.find($0) != nil }
        x.figures = figures.intersection(Achievements.figureNames)
        x.owned = owned.filter { Store.product($0)?.restorable == true }
        x.receipts = Set(receipts.filter { !$0.isEmpty && $0.count <= 128 }.prefix(100_000))
        return x
    }

    public var entitlements: Entitlements { Entitlements(owned: owned) }

    // MARK: hints
    /// Spend one hint credit on a play. False, with nothing changed, when there is none (the app then shows "out of hints").
    /// `level` is the puzzle's save id; a main puzzle is remembered as one a hint was used on.
    @discardableResult public mutating func useHint(on level: String?) -> Bool {
        guard hints > 0 else { return false }
        hints -= 1
        if let l = level, let n = Achievements.mainNumber(l) { hinted.insert(n) }
        return true
    }
    /// A main puzzle was finished. `aided` is whether a hint was pressed anywhere in that play, even if the move was then undone.
    /// Dailies, free play and the player's own puzzles are left out of these counts, so they only grow by solving the 300.
    public mutating func finished(level: String, stars: Int, aided: Bool) {
        guard let n = Achievements.mainNumber(level), stars >= 1 else { return }
        if aided { return }
        unaided.insert(n); if stars == 3 { unaidedStars.insert(n) }
    }
    /// "Tell us what you think" pays 3 hints once, for sending feedback and not for a rating. True if it paid now.
    @discardableResult public mutating func claimFeedbackGift() -> Bool {
        guard !feedbackGift else { return false }
        feedbackGift = true; hints += Extras.feedbackHints; return true
    }

    // MARK: achievements
    /// Take an achievement's reward. Nil when it is not ready, already claimed, or unknown. Hints go to the balance; a figure is noted by name
    /// (the app adds it to the collection once the figure art and ids exist).
    @discardableResult public mutating func claim(_ id: String, save: Save) -> Reward? {
        guard let a = Achievements.find(id), !claimed.contains(id), Achievements.have(a.measure, save: save, extras: self) >= a.need else { return nil }
        claimed.insert(id)
        switch a.reward { case .hints(let n): hints += n; case .figure(let name): figures.insert(name) }
        return a.reward
    }

    // MARK: buying
    /// Pay out a purchase the App Store has confirmed. `receipt` is the transaction id: the same one is never paid twice (the store can deliver
    /// a transaction again at launch). Hint packs add credits; the rest add what they unlock; the Starter Bundle does both. False if unknown or already paid.
    @discardableResult public mutating func buy(_ id: String, receipt: String) -> Bool {
        guard let p = Store.product(id), !receipts.contains(receipt) else { return false }
        receipts.insert(receipt)
        hints += p.hints
        if p.restorable { owned.insert(id); if let paper = p.papers { owned.insert(paper) } }
        return true
    }
    /// Restore Purchases: the product ids the App Store says the account owns. One-time purchases come back, and so does the Sakura paper that came with
    /// the Starter Bundle; hint credits never do (a consumable, once spent, is gone, and a restore is not a second purchase).
    public mutating func restore(productIds: [String]) {
        for id in productIds { if let p = Store.product(id), p.restorable { owned.insert(id); if let paper = p.papers { owned.insert(paper) } } }
    }
}
