import SwiftUI
import WidgetKit

struct Day: Codable { var key: String; var name: String; var done: Bool; var png: String? }
struct WidgetDays: Codable { var streak: Int; var days: [Day] }

struct Entry: TimelineEntry { var date: Date; var name: String?; var picture: UIImage?; var done = false; var streak = 0 }

struct Provider: TimelineProvider {
    private func read() -> WidgetDays? {
        guard let group = Bundle.main.object(forInfoDictionaryKey: "UnfoldGroup") as? String, let folder = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: group),
              let data = try? Data(contentsOf: folder.appendingPathComponent("days.json")) else { return nil }
        return try? JSONDecoder().decode(WidgetDays.self, from: data)
    }

    private func entries() -> [Entry] {
        let calendar = Calendar(identifier: .gregorian), today = calendar.startOfDay(for: Date()), all = read()
        let list: [Entry] = (all?.days ?? []).compactMap { day in
            let d = day.key.split(separator: "-").compactMap { Int($0) }
            guard d.count == 3, let date = calendar.date(from: DateComponents(year: d[0], month: d[1], day: d[2])), date >= today else { return nil }
            return Entry(date: date, name: day.name, picture: day.png.flatMap { Data(base64Encoded: $0) }.flatMap { UIImage(data: $0) }, done: day.done, streak: date == today ? all?.streak ?? 0 : 0)
        }
        // after a week without opening the game there are no more pictures: then a plain invitation
        let after = list.last.flatMap { calendar.date(byAdding: .day, value: 1, to: $0.date) } ?? Date()
        return list + [Entry(date: after)]
    }

    func placeholder(in context: Context) -> Entry { Entry(date: Date()) }
    func getSnapshot(in context: Context, completion: @escaping (Entry) -> Void) { completion(entries()[0]) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> Void) { completion(Timeline(entries: entries(), policy: .atEnd)) }
}

struct DailyView: View {
    @Environment(\.widgetFamily) private var family
    var entry: Entry
    private let ink = Color(red: 0.2, green: 0.153, blue: 0.165)

    private var picture: some View {
        Group {
            if let image = entry.picture { Image(uiImage: image).resizable().interpolation(.high).scaledToFit() }
            else { Image(systemName: "square.on.square.dashed").resizable().scaledToFit().padding(18).foregroundStyle(ink.opacity(0.5)) }
        }
        .shadow(color: ink.opacity(0.35), radius: 3, x: 1, y: 3)
        .overlay(alignment: .bottomTrailing) {
            if entry.done { Image(systemName: "star.fill").font(.title2).foregroundStyle(Color(red: 0.97, green: 0.72, blue: 0.16)).shadow(color: ink.opacity(0.5), radius: 2, y: 1).offset(x: 9, y: 7) }
        }
    }

    var body: some View {
        let title = Text(entry.name ?? "Today’s puzzle").font(.system(family == .systemSmall ? .caption : .title3, design: .rounded).weight(.heavy)).foregroundStyle(ink)
        Group {
            if family == .systemSmall {
                VStack(spacing: 7) { picture; title.lineLimit(1).minimumScaleFactor(0.7) }
            } else {
                HStack(spacing: 18) {
                    picture
                    VStack(alignment: .leading, spacing: 5) {
                        title.lineLimit(2)
                        Text(entry.done ? "Folded" : "Ready to fold").font(.system(.subheadline, design: .rounded).weight(.semibold)).foregroundStyle(ink.opacity(0.75))
                        if entry.streak > 1 { Text("\(entry.streak) days in a row").font(.system(.caption, design: .rounded).weight(.semibold)).foregroundStyle(ink.opacity(0.75)) }
                    }
                    Spacer(minLength: 0)
                }
            }
        }
        .containerBackground(Color(red: 0.93, green: 0.89, blue: 0.81), for: .widget)
        .widgetURL(URL(string: "unfold://daily"))
    }
}

@main
struct DailyWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "daily", provider: Provider()) { DailyView(entry: $0) }
            .configurationDisplayName("Today’s puzzle")
            .description("The daily puzzle, ready to fold.")
            .supportedFamilies([.systemSmall, .systemMedium])
    }
}
