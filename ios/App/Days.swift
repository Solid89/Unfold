import Foundation
import UserNotifications
import WidgetKit

/// The coming daily puzzles, as the game tells them: for the widget, and for the reminder.
struct Day: Codable, Equatable {
    var key: String          // 2026-12-24
    var name: String
    var done: Bool
    var png: String?
}

struct Remind: Codable, Equatable {
    var on = false
    var time = "18:00"
}

final class Days {
    var denied: () -> Void = {}
    private let defaults = UserDefaults.standard
    private(set) var list: [Day] = []

    static var shared: URL? {
        (Bundle.main.object(forInfoDictionaryKey: "UnfoldGroup") as? String).flatMap { FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: $0) }
    }

    var remind: Remind {
        get { defaults.data(forKey: "remind").flatMap { try? JSONDecoder().decode(Remind.self, from: $0) } ?? Remind() }
        set { defaults.set(try? JSONEncoder().encode(newValue), forKey: "remind") }
    }

    func learn(_ list: [Day], streak: Int) {
        self.list = list
        if let folder = Self.shared, let data = try? JSONEncoder().encode(WidgetDays(streak: streak, days: list.filter { $0.png != nil })) {
            try? data.write(to: folder.appendingPathComponent("days.json"), options: .atomic)
            WidgetCenter.shared.reloadAllTimelines()
        }
        plan()
    }

    func set(_ new: Remind) {
        remind = new
        guard new.on else { return plan() }
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound]) { yes, _ in
            DispatchQueue.main.async {
                if yes { self.plan() } else { self.remind.on = false; self.denied() }
            }
        }
    }

    /// One reminder for each of the coming days that is not folded yet. They are planned anew whenever the game is opened or a daily puzzle is won.
    static func requests(_ list: [Day], _ remind: Remind, now: Date = Date()) -> [UNNotificationRequest] {
        let time = remind.time.split(separator: ":").compactMap { Int($0) }
        guard remind.on, time.count == 2 else { return [] }
        return list.filter { !$0.done }.compactMap { day in
            let d = day.key.split(separator: "-").compactMap { Int($0) }
            guard d.count == 3 else { return nil }
            let when = DateComponents(year: d[0], month: d[1], day: d[2], hour: time[0], minute: time[1])
            guard let date = Calendar(identifier: .gregorian).date(from: when), date > now else { return nil }
            let note = UNMutableNotificationContent()
            note.title = day.name
            note.body = "Today’s puzzle is waiting to be folded."
            note.sound = .default
            return UNNotificationRequest(identifier: "daily-" + day.key, content: note, trigger: UNCalendarNotificationTrigger(dateMatching: when, repeats: false))
        }
    }

    private func plan() {
        let center = UNUserNotificationCenter.current(), new = Self.requests(list, remind)
        center.removeAllPendingNotificationRequests()
        new.forEach { center.add($0) }
    }
}

struct WidgetDays: Codable { var streak: Int; var days: [Day] }
