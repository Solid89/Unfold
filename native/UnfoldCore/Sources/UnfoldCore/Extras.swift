// The parts of the saved game that only the app has: the hint balance, which puzzles were solved with and without a hint, which achievements
// were claimed, what was bought, and the settings the web game has no switch for. Kept apart from `Save` (the web game's own save format),
// so a backup still goes both ways between the browser and the app; a backup from the browser simply carries none of this.
import Foundation

public struct Extras: Codable, Equatable {
    public static let key = "unfold-extras-1"
    /// What a new player starts with (Kelly, Dec 30, 2026). The web game has no credits; there a hint costs a star.
    public static let startingHints = 3
    /// what "Tell us what you think" pays, once
    public static let feedbackHints = 3

    /// Which device wrote this copy (the app gives each install its own id). Only used to say whose hints were spent.
    public var device = "local"
    /// Hints spent, for each device. The balance is worked out, never stored: it is what was gained (bought, claimed, given) minus everything
    /// spent on every device. Gains come from sets that only grow (receipts, claims), so two devices can merge without counting anything twice,
    /// and a number that only goes up on each device cannot be merged wrongly.
    public var spent = [String: Int]()
    /// main puzzle numbers on which a hint was ever used / that were solved in a play without a hint / the same, with three stars
    public var hinted = Set<Int>(), unaided = Set<Int>(), unaidedStars = Set<Int>()
    public var claimed = Set<String>()          // achievement ids whose reward was taken
    public var figures = Set<String>()          // achievement figures received, by name (the figure art and ids are still stand-ins)
    public var owned = Set<String>()            // one-time purchases: product ids
    public var receipts = [String: String]()    // transaction id -> product id, for every purchase paid out, so a hint pack is never paid twice
    public var feedbackGift = false
    /// What was already sent to Game Center (achievement id -> percent, leaderboard id -> score), so only a change is sent. It only grows.
    public var reported = [String: Int]()
    public var haptics = true, colorblind = false, notifications = true

    public init() {}
    private enum K: String, CodingKey { case device, spent, reported, hinted, unaided, unaidedStars, claimed, figures, owned, receipts, feedbackGift, haptics, colorblind, notifications }
    public init(from d: Decoder) throws {
        let c = try d.container(keyedBy: K.self)
        device = try c.decodeIfPresent(String.self, forKey: .device) ?? "local"; spent = try c.decodeIfPresent([String: Int].self, forKey: .spent) ?? [:]; reported = try c.decodeIfPresent([String: Int].self, forKey: .reported) ?? [:]
        hinted = Set(try c.decodeIfPresent([Int].self, forKey: .hinted) ?? []); unaided = Set(try c.decodeIfPresent([Int].self, forKey: .unaided) ?? []); unaidedStars = Set(try c.decodeIfPresent([Int].self, forKey: .unaidedStars) ?? [])
        claimed = Set(try c.decodeIfPresent([String].self, forKey: .claimed) ?? []); figures = Set(try c.decodeIfPresent([String].self, forKey: .figures) ?? [])
        owned = Set(try c.decodeIfPresent([String].self, forKey: .owned) ?? []); receipts = try c.decodeIfPresent([String: String].self, forKey: .receipts) ?? [:]
        feedbackGift = try c.decodeIfPresent(Bool.self, forKey: .feedbackGift) ?? false
        haptics = try c.decodeIfPresent(Bool.self, forKey: .haptics) ?? true; colorblind = try c.decodeIfPresent(Bool.self, forKey: .colorblind) ?? false; notifications = try c.decodeIfPresent(Bool.self, forKey: .notifications) ?? true
        self = cleaned()
    }
    public func encode(to e: Encoder) throws {
        var c = e.container(keyedBy: K.self)
        try c.encode(device, forKey: .device); try c.encode(spent, forKey: .spent); try c.encode(reported, forKey: .reported)
        try c.encode(hinted.sorted(), forKey: .hinted); try c.encode(unaided.sorted(), forKey: .unaided); try c.encode(unaidedStars.sorted(), forKey: .unaidedStars)
        try c.encode(claimed.sorted(), forKey: .claimed); try c.encode(figures.sorted(), forKey: .figures)
        try c.encode(owned.sorted(), forKey: .owned); try c.encode(receipts, forKey: .receipts)
        try c.encode(feedbackGift, forKey: .feedbackGift); try c.encode(haptics, forKey: .haptics); try c.encode(colorblind, forKey: .colorblind); try c.encode(notifications, forKey: .notifications)
    }
    public static func decode(_ text: String) throws -> Extras { try JSONDecoder().decode(Extras.self, from: Data(text.utf8)) }
    public func encoded() throws -> String { let e = JSONEncoder(); e.outputFormatting = [.sortedKeys]; return String(decoding: try e.encode(self), as: UTF8.self) }

    /// Only what can exist: a balance of 0 or more, puzzle numbers 1 to 300, achievements and products that are real, figures an achievement can give.
    func cleaned() -> Extras {
        var x = self
        x.device = String(device.prefix(64)).isEmpty ? "local" : String(device.prefix(64))
        x.spent = Dictionary(uniqueKeysWithValues: spent.filter { !$0.key.isEmpty && $0.key.count <= 64 }.map { ($0.key, max(0, min($0.value, 1_000_000))) })
        x.reported = Dictionary(uniqueKeysWithValues: reported.filter { !$0.key.isEmpty && $0.key.count <= 96 }.map { ($0.key, max(0, min($0.value, 1_000_000_000))) })
        let nums = { (s: Set<Int>) in s.filter { $0 >= 1 && $0 <= Store.lastPuzzle } }
        x.hinted = nums(hinted); x.unaided = nums(unaided); x.unaidedStars = nums(unaidedStars).intersection(x.unaided)
        x.claimed = claimed.filter { Achievements.find($0) != nil }
        x.figures = figures.intersection(Achievements.figureNames)
        x.owned = owned.filter { Store.product($0)?.restorable == true }
        x.receipts = receipts.filter { !$0.key.isEmpty && $0.key.count <= 128 && Store.product($0.value) != nil }
        return x
    }

    public var entitlements: Entitlements { Entitlements(owned: owned) }

    // MARK: hints
    /// The hints in hand: what was bought, claimed from achievements and given for feedback, plus the starting hints, less everything spent on
    /// any device. Never below 0 (two devices that both spend the last hint while apart cost one hint too many, never a negative balance).
    public var hints: Int {
        let bought = receipts.values.reduce(0) { $0 + (Store.product($1)?.hints ?? 0) }
        let won = claimed.reduce(0) { if case .hints(let n)? = Achievements.find($1)?.reward { return $0 + n }; return $0 }
        return max(0, Extras.startingHints + bought + won + (feedbackGift ? Extras.feedbackHints : 0) - spent.values.reduce(0, +))
    }
    /// Spend one hint credit on a play. False, with nothing changed, when there is none (the app then shows "out of hints").
    /// `level` is the puzzle's save id; a main puzzle is remembered as one a hint was used on.
    @discardableResult public mutating func useHint(on level: String?) -> Bool {
        guard hints > 0 else { return false }
        spent[device, default: 0] += 1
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
        feedbackGift = true; return true
    }

    // MARK: achievements
    /// Take an achievement's reward. Nil when it is not ready, already claimed, or unknown. Hints go to the balance; a figure is noted by name
    /// (the app adds it to the collection once the figure art and ids exist).
    @discardableResult public mutating func claim(_ id: String, save: Save) -> Reward? {   // the hints of a claim count through `claimed`, so two devices claiming the same one pay it once
        guard let a = Achievements.find(id), !claimed.contains(id), Achievements.have(a.measure, save: save, extras: self) >= a.need else { return nil }
        claimed.insert(id)
        if case .figure(let name) = a.reward { figures.insert(name) }
        return a.reward
    }

    // MARK: buying
    /// Pay out a purchase the App Store has confirmed. `receipt` is the transaction id: the same one is never paid twice (the store can deliver
    /// a transaction again at launch). Hint packs add credits; the rest add what they unlock; the Starter Bundle does both. False if unknown or already paid.
    @discardableResult public mutating func buy(_ id: String, receipt: String) -> Bool {
        guard let p = Store.product(id), !receipt.isEmpty, receipts[receipt] == nil else { return false }
        receipts[receipt] = id
        if p.restorable { owned.insert(id); if let paper = p.papers { owned.insert(paper) } }
        return true
    }
    /// Restore Purchases: the product ids the App Store says the account owns. One-time purchases come back, and so does the Sakura paper that came with
    /// the Starter Bundle; hint credits never do (a consumable, once spent, is gone, and a restore is not a second purchase).
    public mutating func restore(productIds: [String]) {
        for id in productIds { if let p = Store.product(id), p.restorable { owned.insert(id); if let paper = p.papers { owned.insert(paper) } } }
    }
}

public extension Extras {
    /// Two copies of the app-only save, from this device and another, into one. Everything that only grows is joined (what was solved with and
    /// without a hint, claims, figures, purchases, paid transactions), each device's spent count takes its larger value, and the gift is given
    /// if either side gave it. Settings and the device id stay this device's.
    static func merge(_ mine: Extras, _ other: Extras) -> Extras {
        var m = mine
        m.hinted.formUnion(other.hinted); m.unaided.formUnion(other.unaided); m.unaidedStars.formUnion(other.unaidedStars)
        m.claimed.formUnion(other.claimed); m.figures.formUnion(other.figures); m.owned.formUnion(other.owned)
        m.receipts.merge(other.receipts) { a, _ in a }
        m.spent.merge(other.spent) { max($0, $1) }; m.reported.merge(other.reported) { max($0, $1) }
        m.feedbackGift = mine.feedbackGift || other.feedbackGift
        return m.cleaned()
    }
}
