import SwiftUI

@main
struct WeatherApp: App {
    var body: some Scene {
        WindowGroup {
            WeatherWindow()
                .preferredColorScheme(.dark)
        }
    }
}

private struct WeatherWindow: View {
    @StateObject private var session = WeatherSession()
    @Environment(\.scenePhase) private var phase

    var body: some View {
        ZStack {
            Color(red: 4 / 255, green: 18 / 255, blue: 42 / 255)
                .ignoresSafeArea()
            WeatherSurface(session: session)
                .ignoresSafeArea(.keyboard)
            if let issue = session.issue {
                VStack(spacing: 16) {
                    Image(systemName: "cloud")
                        .font(.largeTitle)
                        .accessibilityHidden(true)
                    Text("Weather couldn’t open")
                        .font(.title2.bold())
                    Text(issue)
                        .foregroundStyle(.secondary)
                    Button("Try again") { session.retry() }
                        .buttonStyle(.borderedProminent)
                        .controlSize(.large)
                }
                .multilineTextAlignment(.center)
                .padding(28)
                .frame(maxWidth: 440)
                .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 26))
                .padding(20)
                .accessibilityElement(children: .contain)
            }
        }
        .onChange(of: phase) { _, next in session.phaseChanged(next) }
        .onOpenURL { session.open($0) }
    }
}
