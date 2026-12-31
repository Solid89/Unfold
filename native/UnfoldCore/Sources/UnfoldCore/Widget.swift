// The Home Screen widget and the daily reminder, as pure rules: what the app tells the widget and the reminder about the coming days, which of them
// the widget shows, and which reminders to plan. Ports of game/app.js (`Native.send('days', ...)`) and the app's `Days.swift` and `DailyWidget.swift`.
// The file format is the one the app's widget already reads (`days.json` in the app group), so the widget keeps working as it is.
// Drawing the picture is not here: `src` is the puzzle's picture text, for the app to draw (the web game draws a small PNG from it and sends it as `png`).
import Foundation

public struct WidgetDay: Codable, Equatable {
    public var key: String            // 2026-12-24
    public var name: String           // the weekday's name for the daily puzzle
    public var done: Bool
    public var png: String?           // base 64 picture, filled in by the app's drawing code
    public var src: String?           // the picture text, for the first seven days
    public init(key: String, name: String, done: Bool, png: String? = nil, src: String? = nil) { self.key = key; self.name = name; self.done = done; self.png = png; self.src = src }
}
public struct WidgetFile: Codable, Equatable { public var streak: Int; public var days: [WidgetDay]
    public init(streak: Int, days: [WidgetDay]) { self.streak = streak; self.days = days } }

public enum WidgetPlan {
    /// the coming days told to the app: 14 days from today (the reminder uses them all), the first 7 with a picture to draw
    public static func make(save: Save, today: Day, content: Content = .main) -> WidgetFile {
        let days = (0..<14).map { n -> WidgetDay in
            let d = today.adding(n), k = d.key
            return WidgetDay(key: k, name: content.week[d.weekday].name, done: (save.days[k] ?? 0) != 0, png: nil, src: n < 7 ? content.daily(k)?.src : nil)
        }
        return WidgetFile(streak: save.streak(today: today.key), days: days)
    }
    /// The web game tells the app again only when this changes: the day, today's stars, or a reset.
    public static func changeKey(save: Save, today: Day) -> String { "\(today.key),\(save.days[today.key] ?? 0),\(save.era)" }

    public struct Entry: Equatable {
        public let day: Day?              // nil for the plain invitation after the last picture
        public let name: String?, src: String?, png: String?
        public let done: Bool, streak: Int
        public var hasPicture: Bool { src != nil || png != nil }
    }
    /// What the widget shows, one entry for each day from today on that has a picture, with the streak on today's only; after the last one, a plain
    /// invitation (a week without opening the game leaves no more pictures).
    public static func timeline(_ file: WidgetFile?, today: Day) -> [Entry] {
        var list: [Entry] = []
        for d in file?.days ?? [] {
            guard (d.src != nil || d.png != nil), let day = Day(key: d.key), day >= today else { continue }
            list.append(Entry(day: day, name: d.name, src: d.src, png: d.png, done: d.done, streak: day == today ? file?.streak ?? 0 : 0))
        }
        return list + [Entry(day: list.last.flatMap { $0.day?.adding(1) } ?? today, name: nil, src: nil, png: nil, done: false, streak: 0)]
    }
    /// The words under the picture: "Folded" or "Ready to fold", and the streak from 2 days on.
    public static func caption(_ e: Entry) -> (status: String, streak: String?) {
        (e.done ? "Folded" : "Ready to fold", e.streak > 1 ? "\(e.streak) days in a row" : nil)
    }
}

/// The reminder's setting: whether it is on and the time of day, "18:00".
public struct Remind: Codable, Equatable {
    public var on = false, time = "18:00"
    public init(on: Bool = false, time: String = "18:00") { self.on = on; self.time = time }
    /// hour and minute, nil when the text is not a real time of day
    public var parts: (hour: Int, minute: Int)? {
        let p = time.split(separator: ":", omittingEmptySubsequences: false)
        guard p.count == 2, p.allSatisfy({ !$0.isEmpty && $0.count <= 2 && $0.allSatisfy { $0.isASCII && $0.isNumber } }), let h = Int(p[0]), let m = Int(p[1]), (0..<24).contains(h), (0..<60).contains(m) else { return nil }
        return (h, m)
    }
}

public struct ReminderPlan: Equatable { public let id: String, day: Day, hour: Int, minute: Int, title: String, body: String }

public enum Reminders {
    /// iOS keeps at most 64 pending local notifications
    public static let most = 64
    /// The words under the daily's name: short, warm and never guilty. One a day, chosen by the date so two days in a row are never the same and the
    /// same date always gets the same words (nothing is random, nothing repeats within twelve days).
    public static let lines = [
        "A fresh sheet is waiting for you.", "Today’s paper is ready to unfold.", "One small fold today?", "The paper is smooth and waiting.",
        "A quiet minute for a fold?", "Your daily sheet has arrived.", "Come and see what today folds into.", "A little paper, a little calm.",
        "Today’s puzzle is waiting to be folded.", "Time for a gentle fold.", "Something new is hiding in today’s sheet.", "Fold a little, breathe a little.",
    ]
    /// With a streak of two days or more, today's reminder says so, kindly.
    public static func body(for day: Day, streak: Int, isToday: Bool) -> String {
        if isToday && streak >= 2 { return "Your \(streak) days in a row are waiting for today’s fold." }
        return lines[((day.number % lines.count) + lines.count) % lines.count]
    }
    /// One reminder for each coming day that is not folded yet, at the chosen time, if that moment is still ahead. They are planned anew whenever the
    /// game is opened or a daily puzzle is won. `nowMinutes` is minutes since midnight now, in the player's own day.
    public static func plan(_ days: [WidgetDay], remind: Remind, today: Day, nowMinutes: Int, streak: Int = 0) -> [ReminderPlan] {
        guard remind.on, let t = remind.parts else { return [] }
        return days.compactMap { d -> ReminderPlan? in
            guard !d.done, let day = Day(key: d.key), day > today || (day == today && t.hour * 60 + t.minute > nowMinutes) else { return nil }
            return ReminderPlan(id: "daily-" + d.key, day: day, hour: t.hour, minute: t.minute, title: d.name, body: body(for: day, streak: streak, isToday: day == today))
        }.prefix(most).map { $0 }
    }
}
