import UIKit

/// Small taps to feel, one kind for each sound of the game. iPads have no motor for this and stay quiet.
final class Touch {
    private let light = UIImpactFeedbackGenerator(style: .light)
    private let soft = UIImpactFeedbackGenerator(style: .soft)
    private let firm = UIImpactFeedbackGenerator(style: .rigid)
    private let choice = UISelectionFeedbackGenerator()
    private let news = UINotificationFeedbackGenerator()
    private var last = 0.0

    func feel(_ what: String, _ much: Double) {
        let now = CACurrentMediaTime()
        // many flaps can fall together: a few of them are enough
        if what == "flap" || what == "tick", now - last < 0.06 { return }
        last = now
        switch what {
        case "pick", "undo": choice.selectionChanged()
        case "tick": light.impactOccurred(intensity: 0.4)
        case "flap": soft.impactOccurred(intensity: 0.55)
        case "crease": soft.impactOccurred(intensity: max(0.4, min(1, 0.4 + 0.6 * much)))
        case "star": firm.impactOccurred(intensity: 0.8)
        case "bounce": firm.impactOccurred(intensity: max(0.25, min(1, much)))
        case "boop", "hint": light.impactOccurred()
        case "gift": news.notificationOccurred(.success)
        case "no": news.notificationOccurred(.warning)
        case "crumple": for i in 0..<5 { DispatchQueue.main.asyncAfter(deadline: .now() + Double(i) * 0.07) { self.light.impactOccurred(intensity: .random(in: 0.4...0.9)) } }
        default: break
        }
    }
}
