import AVFoundation
import UIKit
import UserNotifications

@main
final class AppDelegate: UIResponder, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // Music mixes with whatever is already playing, and the mute switch silences it.
        try? AVAudioSession.sharedInstance().setCategory(.ambient)
        UNUserNotificationCenter.current().delegate = self
        return true
    }

    // The reminder was tapped: straight to the daily puzzle.
    func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse, withCompletionHandler done: @escaping () -> Void) {
        DispatchQueue.main.async { GameViewController.wanted = "play-daily"; GameViewController.current?.openWanted(); done() }
    }
}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        note(options.urlContexts)
        let window = UIWindow(windowScene: scene)
        window.rootViewController = GameViewController()
        window.makeKeyAndVisible()
        self.window = window
    }

    func scene(_ scene: UIScene, openURLContexts contexts: Set<UIOpenURLContext>) {
        note(contexts)
        GameViewController.current?.openWanted()
    }

    // The widget opens unfold://daily
    private func note(_ contexts: Set<UIOpenURLContext>) {
        if contexts.contains(where: { $0.url.scheme == "unfold" && $0.url.host == "daily" }) { GameViewController.wanted = "play-daily" }
    }
}
