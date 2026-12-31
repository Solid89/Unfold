// swift-tools-version: 6.0
import PackageDescription

// UnfoldCore: the game's rules with no screens. Step 1 of the native build.
// The web game (game/engine.js) is the specification; Tests/ replay the golden files in ../golden.
let package = Package(
    name: "UnfoldCore",
    platforms: [.iOS(.v18), .macOS(.v14)],
    products: [.library(name: "UnfoldCore", targets: ["UnfoldCore"])],
    targets: [
        .target(name: "UnfoldCore", resources: [.copy("Resources/content.json"), .copy("Resources/catalog.json"), .copy("Resources/rewards.json"), .copy("Resources/sound.json")]),
        .testTarget(name: "UnfoldCoreTests", dependencies: ["UnfoldCore"]),
    ],
    swiftLanguageModes: [.v5]
)
