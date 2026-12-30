// A calendar day with no time of day or time zone in it, which is all the game's calendar rules need ("2026-12-01"). The game works in the
// player's own local days, so the app makes a Day from today's date in the player's calendar and passes it in.
import Foundation

public struct Day: Hashable, Comparable, CustomStringConvertible {
    public let year: Int, month: Int, day: Int
    /// nil for a date that does not exist (month 13, 30 February...)
    public init?(_ year: Int, _ month: Int, _ day: Int) {
        guard (1...12).contains(month), day >= 1, day <= Day.daysIn(year, month) else { return nil }
        self.year = year; self.month = month; self.day = day
    }
    /// "2026-12-01" and nothing looser (four digits, two, two), as the saved game writes it
    public init?(key: String) {
        let c = Array(key.utf8)
        guard c.count == 10, c[4] == 45, c[7] == 45, (c[0..<4] + c[5..<7] + c[8..<10]).allSatisfy({ (48...57).contains($0) }) else { return nil }
        guard let y = Int(key.prefix(4)), let m = Int(key.dropFirst(5).prefix(2)), let d = Int(key.suffix(2)) else { return nil }
        self.init(y, m, d)
    }
    /// the date in a calendar (the player's own, for "today")
    public init(_ date: Date, calendar: Calendar = .current) {
        let c = calendar.dateComponents([.year, .month, .day], from: date)
        self.init(c.year!, c.month!, c.day!)!
    }
    /// A date that may run over its month (the way JavaScript's Date does: 32 December is 1 January). Month 1 to 12 only.
    public static func rolled(_ year: Int, _ month: Int, _ day: Int) -> Day { Day(number: number(year, month, 1) + day - 1) }

    public static func daysIn(_ y: Int, _ m: Int) -> Int { [31, (y % 4 == 0 && (y % 100 != 0 || y % 400 == 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1] }
    static func number(_ y0: Int, _ m: Int, _ d: Int) -> Int {
        let y = m <= 2 ? y0 - 1 : y0, era = (y >= 0 ? y : y - 399) / 400, yoe = y - era * 400, doy = (153 * (m + (m > 2 ? -3 : 9)) + 2) / 5 + d - 1, doe = yoe * 365 + yoe / 4 - yoe / 100 + doy
        return era * 146_097 + doe - 719_468
    }
    /// days since 1 January 1970
    public var number: Int { Day.number(year, month, day) }
    public init(number z0: Int) {
        let z = z0 + 719_468, era = (z >= 0 ? z : z - 146_096) / 146_097, doe = z - era * 146_097, yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365
        let doy = doe - (365 * yoe + yoe / 4 - yoe / 100), mp = (5 * doy + 2) / 153, d = doy - (153 * mp + 2) / 5 + 1, m = mp < 10 ? mp + 3 : mp - 9
        self.year = yoe + era * 400 + (m <= 2 ? 1 : 0); self.month = m; self.day = d
    }
    /// 0 = Sunday ... 6 = Saturday
    public var weekday: Int { ((number + 4) % 7 + 7) % 7 }
    public func adding(_ days: Int) -> Day { Day(number: number + days) }
    public var key: String { String(format: "%04d-%02d-%02d", year, month, day) }
    public var description: String { key }
    public static func < (a: Day, b: Day) -> Bool { a.number < b.number }
}
