// The settings screen's rows and rules. The rows are the ones on the settings prototype (assembly/settings.html), plus the two the spec asks for
// that it leaves out (Restore Purchases from POLICIES.md, Colorblind Assist from the technical list); those two are marked.
import Foundation

public struct SettingRow: Equatable {
    public enum Kind: Equatable { case toggle, link }
    public let id: String, title: String, note: String?, kind: Kind
    /// not on the prototype page; added from the spec
    public let fromSpec: Bool
}

public enum Settings {
    public static let rows: [SettingRow] = [
        SettingRow(id: "music", title: "Music", note: nil, kind: .toggle, fromSpec: false),
        SettingRow(id: "sound", title: "Sound", note: "Paper folds and taps", kind: .toggle, fromSpec: false),
        SettingRow(id: "haptics", title: "Haptics", note: nil, kind: .toggle, fromSpec: false),
        SettingRow(id: "reminder", title: "Daily reminder", note: "A gentle nudge at the time you choose", kind: .toggle, fromSpec: true),
        SettingRow(id: "colorblind", title: "Colorblind Assist", note: nil, kind: .toggle, fromSpec: true),
        SettingRow(id: "language", title: "Language", note: "English", kind: .link, fromSpec: false),
        SettingRow(id: "restore", title: "Restore Purchases", note: nil, kind: .link, fromSpec: true),
        SettingRow(id: "feedback", title: "Tell us what you think", note: nil, kind: .link, fromSpec: false),
        SettingRow(id: "credits", title: "Credits", note: nil, kind: .link, fromSpec: false),
        SettingRow(id: "privacy", title: "Privacy", note: nil, kind: .link, fromSpec: false),
    ]
    /// the languages the game has: English only, for now
    public static let languages = ["English"]
    /// Credits for the recorded sounds and music (CC0, so none are owed; the list is a kindness), from game/sound/LICENSES.md.
    public static let credits = ["starninjas", "luckius", "artisticdude", "pwl", "The Cynic Project", "Kistol"]

    /// Is a switch on? Music and sound are volumes in the save; the switch is on while the volume is above 0.
    public static func isOn(_ id: String, save: Save, extras: Extras) -> Bool? {
        switch id {
        case "music": return save.music > 0
        case "sound": return save.fx > 0
        case "haptics": return extras.haptics
        case "colorblind": return extras.colorblind
        default: return nil
        }
    }
    /// Flip a switch. Switching music or sound on brings back its usual level (music 0.5, sound 0.8); switching off sets it to 0.
    public static func set(_ id: String, on: Bool, save: inout Save, extras: inout Extras) {
        switch id {
        case "music": save.music = on ? (save.music > 0 ? save.music : Mix().music) : 0
        case "sound": save.fx = on ? (save.fx > 0 ? save.fx : Mix().fx) : 0
        case "haptics": extras.haptics = on
        case "colorblind": extras.colorblind = on
        default: break
        }
    }
    /// whether the phone should tap-feel an effect: the Haptics switch, then the effect's own strength
    public static func hapticStrength(_ e: Effect, argument: Double? = nil, extras: Extras, rules: SoundRules = .main) -> Double {
        extras.haptics ? rules.hapticStrength(e, argument: argument) : 0
    }
}
