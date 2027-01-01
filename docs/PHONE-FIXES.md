# TestFlight v3 problems: what was fixed in the web game, and what is left for the app

Kelly's phone verdict (Dec 31, 10:31pm, from a screen recording of **TestFlight v3**): 1) bottom menu floats above the screen edge; 2) sound glitchy and does not start at startup; 3) pages ghost and double while moving between them; 4) no bonus collections. Nothing here was tried on a real iPhone: there is none in this container. Web-side fixes were tested in a desktop browser only.

## Fixed in `game/` (branch `phone-fixes`, not on `main` yet)

| Problem | Cause found | Fix | Checked |
|---|---|---|---|
| 3. Pages ghost and double | While one page slides over another (440 ms), the sliding page and the page underneath were painted on the **old grey linen cloth**, so the cream text on the wood pages looked washed out and doubled. The wood table only showed once the slide ended. | Both sit on the wood table during the slide (`skin.css`, `app.js` `leave()`), so text stays crisp | Before/after pictures of the Home to Collection slide; new test "pages slide on the wood table" |
| 2a. Sound does not start at startup | The page waited for a first tap before starting audio. | In the app (`Native.on`) the game now starts sound straight away, from the loading page on. The app already allows audio without a tap (`mediaTypesRequiringUserActionForPlayback = []`). In a browser a tap is still required; that is the browser's rule. | Tested in a browser with a stand-in for the app bridge: music starts with no tap and keeps playing |
| 2b. Sound glitchy | **Likely cause, not confirmed on a device:** `GameFiles.swift` answers every request with the whole file (status 200) and ignores `Range` requests, which iPhone media playback makes for a music file. If the two music loops fail to load, the game falls back to its built-in synthesized music, which sounds different and rough. | In the app the loops are now fetched whole and played from memory (a blob address), so no byte ranges are needed. A start that the phone blocks is now treated as "try again at the first tap", not as a broken file. | New test: in app mode the loop plays from a blob and advances; a blocked start is not counted as broken |

Also fixed: a date-dependent test (`daily`) that failed during the first three days of any month.

## Left for the app (`ios/` is Alfred's folder; I did not touch it)

1. **Range support in `GameFiles.swift` (optional now, good for robustness).** The web fix above removes the need, but the loader should still answer `Range` properly for anything else that streams. An untested sketch (not compiled, no Swift in this container):
```swift
var start = 0, end = data.count - 1, status = 200
if let r = task.request.value(forHTTPHeaderField: "Range"), r.hasPrefix("bytes=") {
    let p = r.dropFirst(6).split(separator: "-", omittingEmptySubsequences: false)
    if let s = Int(p[0]), s < data.count { start = s; if p.count > 1, let e = Int(p[1]) { end = min(e, data.count - 1) }; status = 206 }
}
var head = ["Content-Type": Self.type(of: file), "Content-Length": "\(end - start + 1)", "Accept-Ranges": "bytes", "Access-Control-Allow-Origin": "*", "Cache-Control": "no-cache"]
if status == 206 { head["Content-Range"] = "bytes \(start)-\(end)/\(data.count)" }
task.didReceive(HTTPURLResponse(url: url, statusCode: status, httpVersion: "HTTP/1.1", headerFields: head)!)
task.didReceive(data.subdata(in: start..<(end + 1)))
task.didFinish()
```
2. **Silent switch.** `AppDelegate.swift` sets the audio session to `.ambient`, which is muted by the phone's silent switch. If Kelly's phone was on silent, v3 had no sound at all. Whether to use `.playback` (plays over the switch) is a product decision for Kelly.
3. **Bottom menu.** In a desktop browser with the phone's 34 pt bottom inset simulated, the bar sits flush at the very bottom (bar 742 to 844 of 844; icons in the top 66 pt, 34 pt of dark padding below). The app sets a launch screen, so this is not letterboxing. I cannot see the cause without the video. If the bar was floating with the page visible below it, that points at the web view's frame or the build that v3 packed.
4. **Which commit is v3?** The app packs whatever `game/` it finds at build time, and the new screens only reached `main` at 5:35pm EST on Dec 31 (`ba7097b`). `ios.yml` does not upload to TestFlight, so the repo cannot say. If v3 was built before that, parts of the report may be the old game.

## Not understood yet

**"No bonus collections."** The game has Napkins, Papers and Cloths under Collection, a Bonus heading on Home and Events. Which screen, and what was expected, is needed from Kelly.
