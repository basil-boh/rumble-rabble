import AVFoundation
import UIKit
import WebKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?

    func application(_ app: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        try? AVAudioSession.sharedInstance().setCategory(.ambient) // the silent switch works, and your own music keeps playing
        window = UIWindow(frame: UIScreen.main.bounds)
        window?.rootViewController = GameViewController()
        window?.makeKeyAndVisible()
        return true
    }
}

/// The whole game runs in here, full screen. The app adds taps you can feel and a proper screen for when there is no internet.
final class GameViewController: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    private let ink = UIColor(red: 0x1d / 255, green: 0x2a / 255, blue: 0x2b / 255, alpha: 1)
    private let gold = UIColor(red: 0xf0 / 255, green: 0xb2 / 255, blue: 0x3c / 255, alpha: 1)
    private let cover = UIStackView(), words = UILabel(), retry = UIButton(type: .system), spinner = UIActivityIndicatorView(style: .large)
    private let taps: [String: UIImpactFeedbackGenerator] = ["light": .init(style: .light), "medium": .init(style: .medium), "heavy": .init(style: .heavy)]
    private var web: WKWebView!

    /// The live game. A test copy can start with `-GameServer http://localhost:3000`.
    private var server: URL {
        #if DEBUG
        if let other = UserDefaults.standard.string(forKey: "GameServer"), let url = URL(string: other) { return url }
        #endif
        return URL(string: Bundle.main.object(forInfoDictionaryKey: "GameServer") as! String)!
    }

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { false }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all } // a stray swipe by the pad needs a second one to leave the game
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .landscape }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = ink
        let setup = WKWebViewConfiguration()
        setup.allowsInlineMediaPlayback = true
        setup.mediaTypesRequiringUserActionForPlayback = []
        setup.userContentController.add(Weak(self), name: "buzz")
        web = GameWebView(frame: view.bounds, configuration: setup)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.isOpaque = false
        web.backgroundColor = ink
        web.scrollView.backgroundColor = ink
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.scrollView.pinchGestureRecognizer?.isEnabled = false
        web.allowsLinkPreview = false
        web.navigationDelegate = self
        web.uiDelegate = self
        #if DEBUG
        web.isInspectable = true
        #endif
        view.addSubview(web)
        // Typing pushes the game up to make room for the keyboard. Put it back afterwards.
        NotificationCenter.default.addObserver(forName: UIResponder.keyboardDidHideNotification, object: nil, queue: .main) { [weak self] _ in
            self?.web.scrollView.setContentOffset(.zero, animated: true)
        }
        addCover()
        load()
    }

    private func addCover() {
        let title = UILabel()
        title.text = "Rumble Rabble"
        title.font = UIFont(name: "Copperplate-Bold", size: 40)
        title.textColor = gold
        words.font = .systemFont(ofSize: 17, weight: .medium)
        words.textColor = .white
        words.numberOfLines = 0
        words.textAlignment = .center
        var look = UIButton.Configuration.filled()
        look.title = "Try again"
        look.baseBackgroundColor = gold
        look.baseForegroundColor = ink
        look.contentInsets = .init(top: 12, leading: 28, bottom: 12, trailing: 28)
        retry.configuration = look
        retry.addAction(UIAction { [weak self] _ in self?.load() }, for: .touchUpInside)
        spinner.color = gold
        cover.axis = .vertical
        cover.alignment = .center
        cover.spacing = 18
        for item in [title, words, spinner, retry] as [UIView] { cover.addArrangedSubview(item) }
        cover.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(cover)
        NSLayoutConstraint.activate([
            cover.centerXAnchor.constraint(equalTo: view.centerXAnchor), cover.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            cover.widthAnchor.constraint(lessThanOrEqualTo: view.safeAreaLayoutGuide.widthAnchor, multiplier: 0.8),
        ])
    }

    private func load() {
        show(problem: nil)
        web.load(URLRequest(url: server, timeoutInterval: 20))
    }

    private func show(problem: String?) {
        cover.isHidden = false
        web.isHidden = true
        words.text = problem
        words.isHidden = problem == nil
        retry.isHidden = problem == nil
        if problem == nil { spinner.startAnimating() } else { spinner.stopAnimating() }
    }

    private func failed(_ error: Error) {
        let e = error as NSError
        if e.code == NSURLErrorCancelled || (e.domain == "WebKitErrorDomain" && e.code == 102) { return } // a page we stopped ourselves
        show(problem: e.code == NSURLErrorNotConnectedToInternet ? "You are offline. Rumble Rabble needs the internet to play." : "Could not reach the game. Please try again in a moment.")
    }

    // MARK: loading

    func webView(_ web: WKWebView, didFinish navigation: WKNavigation!) {
        cover.isHidden = true
        spinner.stopAnimating()
        web.isHidden = false
        taps.values.forEach { $0.prepare() }
    }

    func webView(_ web: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { failed(error) }
    func webView(_ web: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { failed(error) }
    func webViewWebContentProcessDidTerminate(_ web: WKWebView) { load() } // iOS took the memory back while the app was away

    func webView(_ web: WKWebView, decidePolicyFor response: WKNavigationResponse) async -> WKNavigationResponsePolicy {
        guard response.isForMainFrame, let code = (response.response as? HTTPURLResponse)?.statusCode, code >= 400 else { return .allow }
        show(problem: "The game is having a rest. Please try again in a moment.")
        return .cancel
    }

    func webView(_ web: WKWebView, decidePolicyFor action: WKNavigationAction) async -> WKNavigationActionPolicy {
        guard let url = action.request.url, url.scheme?.hasPrefix("http") == true, url.host?.lowercased() != server.host?.lowercased() else { return .allow }
        await UIApplication.shared.open(url) // anything outside the game opens in the browser
        return .cancel
    }

    // MARK: taps you can feel

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        if let word = message.body as? String, word == "stay" || word == "rest" { UIApplication.shared.isIdleTimerDisabled = word == "stay"; return } // watching a match must not put the screen to sleep, a menu may
        guard let tap = taps[message.body as? String ?? ""] else { return }
        tap.impactOccurred()
        tap.prepare()
    }
}

/// Without the bar of arrows iPhones float above the keyboard. Held sideways it lands on top of the box you are typing in, and the game has its own Done button.
private final class GameWebView: WKWebView {
    override var inputAccessoryView: UIView? { nil }
}

/// The web view keeps its message handler forever, so it gets this instead of the screen itself.
private final class Weak: NSObject, WKScriptMessageHandler {
    weak var target: WKScriptMessageHandler?
    init(_ target: WKScriptMessageHandler) { self.target = target }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) { target?.userContentController(controller, didReceive: message) }
}
