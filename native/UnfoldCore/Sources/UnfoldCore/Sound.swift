// The rules for sound, with no sound in them: which music scene plays where, what the scenes are, which effects exist and which recording each
// uses, how loud things are, and how the two music loops take turns. Ports of the rules in game/audio.js and the places game/app.js and
// game/board.js play sounds. Read from Resources/sound.json, which native/golden/export_sound.js writes out of the web game.
// Not here: the live-made fallback sounds and generated music of the web game (the app plays the recordings), and playing audio itself.
import Foundation

public struct MusicScene: Equatable {
    public enum Lead: String { case soft, pluck, glass }                      // the sound of the little tune; soft is the default
    public enum Extra: String { case birds, owl, bell, clink, tick, chime }   // a small extra sound now and then
    public let name: String
    public let key: Int                 // semitones up or down from the home key
    public let bpm: Double
    public let lead: Lead
    public let extra: Extra?
    public let drums: Bool
}

public enum Effect: String, CaseIterable {
    case flap, crease, pick, fold, gift, star, tick, crumple, bounce, boop, no, undo, hint
}

public struct SoundRules: Decodable {
    struct RawScene: Decodable { let name: String; let key: Int?; let bpm: Double?; let lead: String?; let extra: String?; let drums: Int? }
    let scenes: [RawScene]
    let rec: [String: [String]], gain: [String: Double]
    public let loops: [String]
    /// seconds of crossfade between loops
    public let fade: Double

    public static let main: SoundRules = {
        guard let url = Bundle.module.url(forResource: "sound", withExtension: "json"), let data = try? Data(contentsOf: url),
              let c = try? JSONDecoder().decode(SoundRules.self, from: data) else { fatalError("UnfoldCore: sound.json is missing or damaged") }
        return c
    }()

    // MARK: scenes
    /// all scene names in the web game's order (the daily puzzle picks by position)
    public var sceneNames: [String] { scenes.map { $0.name } }
    /// A scene by name; a name that is not a scene plays the home scene's music.
    public func scene(_ name: String) -> MusicScene {
        let r = scenes.first { $0.name == name } ?? scenes.first { $0.name == "home" }!
        return MusicScene(name: r.name, key: r.key ?? 0, bpm: r.bpm ?? 74, lead: r.lead.flatMap(MusicScene.Lead.init) ?? .soft, extra: r.extra.flatMap(MusicScene.Extra.init), drums: r.drums != 0)
    }
    /// The scene while playing a puzzle: the daily puzzle has one for each weekday (Sunday is the first world's, Saturday the seventh's), every other
    /// puzzle brings its own (a world's, an event's, a weekend's), and with none it is home.
    public func sceneName(for level: PlayLevel) -> String {
        if level.daily, let w = level.weekday, sceneNames.indices.contains(1 + w) { return sceneNames[1 + w] }
        return level.scene ?? "home"
    }
    /// The scene on a screen that is not a puzzle: a world's page plays that world's music, everything else is home. (`hash` is the page, "world-garden".)
    public func sceneName(forScreen hash: String) -> String { hash.hasPrefix("world-") ? String(hash.dropFirst(6)) : "home" }
    /// The monthly mural plays its own tune (m1 to m24) once it is whole and the player has not stepped aside to an old month; otherwise home.
    public func sceneName(muralArt art: Int, full: Bool, apart: Bool = false) -> String { full && !apart ? "m\(art)" : "home" }

    // MARK: effects
    /// The effects the web game makes live (tick, crumple, bounce, boop, no, undo, hint). The native app plays stand-in files for them, made by
    /// native/sounds/make_standins.py from the web game's own recipes (m4a files in native/sounds/, named as below). Real recordings can replace them.
    public static let standIns: [Effect: String] = [.tick: "tick", .crumple: "crumple", .bounce: "bounce", .boop: "boop", .no: "no", .undo: "undo", .hint: "hint"]
    /// whether an effect plays a stand-in rather than a recorded sound from the web game's set
    public func isStandIn(_ e: Effect) -> Bool { rec[e.rawValue] == nil && SoundRules.standIns[e] != nil }
    /// The recordings an effect uses (a short effect is picked from its pool): the web game's recordings, or for the seven it makes live, its stand-in.
    public func recordings(_ e: Effect) -> [String] { rec[e.rawValue] ?? SoundRules.standIns[e].map { [$0] } ?? [] }
    public func gain(_ e: Effect) -> Double { gain[e.rawValue] ?? 0.7 }
    /// seconds to wait before the sound: flap, gift and star take it as their first argument, the others play at once
    public func delay(_ e: Effect, first: Double? = nil) -> Double { [.flap, .gift, .star].contains(e) ? (first ?? 0) : 0 }
    /// Which recording to play: any of the pool except the one played last (when there is a choice). `random` is 0..<1.
    public func chooseRecording(_ e: Effect, last: String? = nil, random: Double) -> String? {
        let names = recordings(e); guard !names.isEmpty else { return nil }
        let pool = names.count > 1 ? names.filter { $0 != last } : names
        return pool[min(pool.count - 1, Int(random * Double(pool.count)))]
    }
    /// How fast to play it: a little different every time (0.97 to 1.03), and the star chime rises by a third and a fifth for the second and third star.
    public func rate(_ e: Effect, starIndex: Int? = nil, random: Double) -> Double {
        (0.97 + random * 0.06) * (e == .star ? pow(2, Double([0, 4, 7][safe: starIndex ?? -1] ?? 0) / 12) : 1)
    }
    /// How hard the phone's tap-feel goes with an effect: bounce and crease carry their own strength, every other is 1.
    public func hapticStrength(_ e: Effect, argument: Double? = nil) -> Double { e == .bounce || e == .crease ? (argument ?? 1) : 1 }

    // MARK: flaps landing
    /// A fold's flaps land one after another; a sound for each would be a rattle, so a sound is dropped when it is within 90 ms of the last one kept.
    /// `times` are the start times of the flaps in milliseconds; the answer is the kept ones.
    public static func thin(_ times: [Double]) -> [Double] {
        var kept: [Double] = []
        for t in times.sorted() { if let h = kept.last, t - h <= 90 { continue }; kept.append(t) }
        return kept
    }
    /// Seconds after the tap at which each kept flap sound plays: three quarters of the way through the flap's turn.
    public static func flapSoundTimes(starts: [Double], duration: Double) -> [Double] { thin(starts).map { ($0 + duration * 0.75) / 1000 } }
}

/// The volume rules.
public struct Mix: Equatable {
    public var music: Double, fx: Double
    public init(music: Double = 0.5, fx: Double = 0.8) { self.music = Mix.clamp(music); self.fx = Mix.clamp(fx) }
    static func clamp(_ v: Double) -> Double { max(0, min(1, v)) }
    /// the generated music's level (the web game's fallback)
    public var generatedMusicGain: Double { music * 2.8 }
    public var effectsGain: Double { fx }
    /// the recorded loops' level
    public var loopGain: Double { music * 0.9 }
    /// seconds a volume change takes to settle: music 0.08, effects 0.02
    public static let musicSettle = 0.08, effectsSettle = 0.02
    /// Music is off at 0: the loop stops and nothing plays until it is turned up. Effects at 0 play nothing.
    public var musicOn: Bool { music > 0 }
    public var effectsOn: Bool { fx > 0 }
    /// everything passes a limiter so nothing clips: threshold in dB, ratio, attack in seconds
    public static let limiter = (threshold: -6.0, ratio: 16.0, attack: 0.002)
}

/// The two recorded loops take turns, each crossfading into the next near its end.
public struct LoopPlan {
    public let rules: SoundRules
    public init(rules: SoundRules = .main) { self.rules = rules }
    /// the first loop is chosen at random; it starts at once with no fade
    public func first(random: Double) -> String { rules.loops[min(rules.loops.count - 1, Int(random * Double(rules.loops.count)))] }
    /// the loop that follows
    public func next(after name: String) -> String { rules.loops[((rules.loops.firstIndex(of: name) ?? -1) + 1) % rules.loops.count] }
    /// When to start the next loop (fading in over `fade` seconds while this one fades out): once, when no more than fade + 0.5 s are left.
    public func shouldStartNext(duration: Double, currentTime: Double, alreadyStarted: Bool) -> Bool {
        !alreadyStarted && duration > 0 && duration.isFinite && duration - currentTime <= rules.fade + 0.5
    }
    /// the old loop is stopped this long after the crossfade starts (seconds)
    public var stopAfter: Double { rules.fade + 0.2 }
}

private extension Array { subscript(safe i: Int) -> Element? { indices.contains(i) ? self[i] : nil } }
