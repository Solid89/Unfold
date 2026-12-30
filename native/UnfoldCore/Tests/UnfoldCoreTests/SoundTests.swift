// The sound rules against game/audio.js and game/board.js (native/golden/sound_golden.json), and hand-worked cases.
import XCTest
import UnfoldCore

private struct Thin: Decodable { let times: [Double]; let kept: [Double] }
private struct Gold: Decodable { let thinning: [Thin] }
private let gold: Gold = {
    let url = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent("golden/sound_golden.json")
    return try! JSONDecoder().decode(Gold.self, from: Data(contentsOf: url))
}()

final class SoundTests: XCTestCase {
    let r = SoundRules.main

    func testFlapSoundsAreThinnedTheSameWay() {
        XCTAssertEqual(gold.thinning.count, 68)
        for t in gold.thinning { XCTAssertEqual(SoundRules.thin(t.times), t.kept, "\(t.times)") }
        XCTAssertEqual(SoundRules.flapSoundTimes(starts: [0, 50, 100], duration: 400), [0.3, 0.4])
    }

    func testScenes() {
        XCTAssertEqual(r.sceneNames.count, 47); XCTAssertEqual(r.sceneNames[0], "home"); XCTAssertEqual(r.sceneNames[1], "shapes")
        let home = r.scene("home"); XCTAssertEqual(home.bpm, 74); XCTAssertEqual(home.key, 0); XCTAssertEqual(home.lead, .soft); XCTAssertNil(home.extra); XCTAssertTrue(home.drums)
        let palace = r.scene("palace"); XCTAssertEqual(palace.key, -2); XCTAssertEqual(palace.bpm, 72); XCTAssertEqual(palace.lead, .pluck); XCTAssertEqual(palace.extra, .bell)
        XCTAssertFalse(r.scene("relax").drums); XCTAssertEqual(r.scene("relax").bpm, 58); XCTAssertEqual(r.scene("m1").lead, .glass); XCTAssertFalse(r.scene("m1").drums)
        XCTAssertEqual(r.scene("nowhere"), r.scene("home"), "an unknown scene plays the home music")
        XCTAssertTrue((1...24).allSatisfy { r.sceneNames.contains("m\($0)") }, "a tune for each of the 24 murals")
        XCTAssertTrue(r.sceneNames.allSatisfy { r.scene($0).bpm >= 50 && r.scene($0).bpm <= 90 })
        XCTAssertEqual(Set(r.sceneNames).count, r.sceneNames.count)
    }

    func testEverySceneAPuzzleCanAskForExists() {
        let c = Catalog.main
        for w in c.worlds { XCTAssertTrue(r.sceneNames.contains(w.id), w.id) }
        for e in c.events { XCTAssertTrue(r.sceneNames.contains(e.id), e.id) }
        for f in c.festivals { XCTAssertTrue(r.sceneNames.contains(f.scene ?? ""), f.id) }
        for t in c.themes { XCTAssertTrue(r.sceneNames.contains(t.scene), t.name) }
        XCTAssertTrue(r.sceneNames.contains("relax")); XCTAssertTrue(r.sceneNames.contains("kitchen"))
    }

    func testWhichSceneWhere() {
        var s = Save(); s.stars["go-0"] = 3
        let p = Progress(save: s, today: Day(2026, 12, 1)!)
        XCTAssertEqual(r.sceneName(for: p.level("go-1")!), r.scene(p.level("go-1")!.scene!).name)
        let daily = p.level("daily")!; XCTAssertEqual(daily.weekday, 2); XCTAssertEqual(r.sceneName(for: daily), "palace", "Tuesday is the third world's tune")
        let sunday = Progress(save: s, today: Day(2026, 12, 6)!).level("daily")!; XCTAssertEqual(r.sceneName(for: sunday), "shapes")
        let saturday = Progress(save: s, today: Day(2026, 12, 5)!).level("daily")!; XCTAssertEqual(r.sceneName(for: saturday), "ocean")
        XCTAssertEqual(r.sceneName(for: PlayLevel(id: "x", name: "", src: "", par: 1)), "home")
        XCTAssertEqual(r.sceneName(forScreen: "world-garden"), "garden"); XCTAssertEqual(r.sceneName(forScreen: "levels"), "home"); XCTAssertEqual(r.sceneName(forScreen: ""), "home")
        XCTAssertEqual(r.sceneName(muralArt: 5, full: true), "m5"); XCTAssertEqual(r.sceneName(muralArt: 5, full: false), "home"); XCTAssertEqual(r.sceneName(muralArt: 5, full: true, apart: true), "home")
    }

    func testEffects() {
        XCTAssertEqual(r.recordings(.flap), ["crease", "crease-2"]); XCTAssertEqual(r.recordings(.pick), ["tap", "tap-2"]); XCTAssertEqual(r.recordings(.fold), ["unfold"]); XCTAssertEqual(r.recordings(.gift), ["petal"]); XCTAssertEqual(r.recordings(.star), ["chime"])
        for e in [Effect.tick, .crumple, .bounce, .boop, .no, .undo, .hint] { XCTAssertEqual(r.recordings(e), [e.rawValue], "a stand-in file named for it"); XCTAssertTrue(r.isStandIn(e)) }
        for e in [Effect.flap, .crease, .pick, .fold, .gift, .star] { XCTAssertFalse(r.isStandIn(e)) }
        XCTAssertTrue(Effect.allCases.allSatisfy { !r.recordings($0).isEmpty }, "every effect has something to play")
        XCTAssertEqual(r.chooseRecording(.boop, last: "boop", random: 0.3), "boop", "a pool of one repeats")
        XCTAssertEqual(r.gain(.flap), 0.5); XCTAssertEqual(r.gain(.crease), 0.7); XCTAssertEqual(r.gain(.pick), 0.8); XCTAssertEqual(r.gain(.fold), 0.6); XCTAssertEqual(r.gain(.hint), 0.7, "the default")
        XCTAssertEqual(r.delay(.flap, first: 0.4), 0.4); XCTAssertEqual(r.delay(.gift), 0); XCTAssertEqual(r.delay(.pick, first: 3), 0, "only flap, gift and star wait")
        XCTAssertEqual(r.chooseRecording(.flap, last: "crease", random: 0.1), "crease-2", "never the same twice in a row"); XCTAssertEqual(r.chooseRecording(.flap, last: "crease-2", random: 0.9), "crease")
        XCTAssertEqual(r.chooseRecording(.flap, last: nil, random: 0.7), "crease-2"); XCTAssertEqual(r.chooseRecording(.gift, last: "petal", random: 0.5), "petal", "a pool of one repeats"); XCTAssertEqual(r.chooseRecording(.no, random: 0.5), "no")
        XCTAssertEqual(r.rate(.pick, random: 0), 0.97, accuracy: 1e-12); XCTAssertEqual(r.rate(.pick, random: 1), 1.03, accuracy: 1e-12)
        XCTAssertEqual(r.rate(.star, starIndex: 1, random: 0.5), pow(2, 4.0 / 12), accuracy: 1e-12); XCTAssertEqual(r.rate(.star, starIndex: 2, random: 0.5), pow(2, 7.0 / 12), accuracy: 1e-12); XCTAssertEqual(r.rate(.star, starIndex: 0, random: 0.5), 1, accuracy: 1e-12); XCTAssertEqual(r.rate(.star, random: 0.5), 1, accuracy: 1e-12)
        XCTAssertEqual(r.hapticStrength(.crease, argument: 0.4), 0.4); XCTAssertEqual(r.hapticStrength(.crease), 1); XCTAssertEqual(r.hapticStrength(.flap, argument: 0.4), 1)
    }

    func testTheStandInFilesExist() throws {
        let dir = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent("sounds")
        for e in Effect.allCases where r.isStandIn(e) {
            for n in r.recordings(e) {
                let d = try Data(contentsOf: dir.appendingPathComponent(n + ".m4a")); XCTAssertGreaterThan(d.count, 1000, n); XCTAssertEqual(d.subdata(in: 4..<8), Data("ftyp".utf8), "\(n) is an MPEG-4 audio file")
            }
        }
    }

    func testVolumeAndLoops() {
        let m = Mix(); XCTAssertEqual(m.music, 0.5); XCTAssertEqual(m.fx, 0.8); XCTAssertEqual(m.loopGain, 0.45, accuracy: 1e-12); XCTAssertEqual(m.generatedMusicGain, 1.4, accuracy: 1e-12); XCTAssertEqual(m.effectsGain, 0.8)
        XCTAssertEqual(Mix(music: 7, fx: -1), Mix(music: 1, fx: 0)); XCTAssertFalse(Mix(music: 0).musicOn); XCTAssertFalse(Mix(fx: 0).effectsOn); XCTAssertTrue(m.musicOn)
        XCTAssertEqual(Mix.limiter.threshold, -6); XCTAssertEqual(Mix.limiter.ratio, 16)
        let l = LoopPlan(); XCTAssertEqual(r.loops, ["loop-a", "loop-b"]); XCTAssertEqual(r.fade, 6)
        XCTAssertEqual(l.first(random: 0.2), "loop-a"); XCTAssertEqual(l.first(random: 0.7), "loop-b"); XCTAssertEqual(l.first(random: 0.999), "loop-b")
        XCTAssertEqual(l.next(after: "loop-a"), "loop-b"); XCTAssertEqual(l.next(after: "loop-b"), "loop-a"); XCTAssertEqual(l.next(after: "gone"), "loop-a")
        XCTAssertFalse(l.shouldStartNext(duration: 100, currentTime: 90, alreadyStarted: false), "10 s left"); XCTAssertTrue(l.shouldStartNext(duration: 100, currentTime: 93.5, alreadyStarted: false), "6.5 s left")
        XCTAssertFalse(l.shouldStartNext(duration: 100, currentTime: 99, alreadyStarted: true), "only once"); XCTAssertFalse(l.shouldStartNext(duration: 0, currentTime: 0, alreadyStarted: false)); XCTAssertFalse(l.shouldStartNext(duration: .nan, currentTime: 0, alreadyStarted: false))
        XCTAssertEqual(l.stopAfter, 6.2, accuracy: 1e-12)
    }
}
