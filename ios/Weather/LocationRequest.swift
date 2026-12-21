import CoreLocation
import Foundation

/// One foreground fix on request. Never start monitoring at launch or register
/// for background updates. The page gets a coarse coordinate, not a location log.
@MainActor
final class LocationRequest: NSObject, CLLocationManagerDelegate {
    typealias Reply = ([String: Any]) -> Void
    private var manager: CLLocationManager?
    private var timeout: Task<Void, Never>?
    private var pending: Reply?
    private var requestedFix = false

    func begin(_ reply: @escaping Reply) {
        guard pending == nil else {
            reply(["code": 2])
            return
        }
        let manager = CLLocationManager()
        self.manager = manager
        pending = reply
        manager.desiredAccuracy = kCLLocationAccuracyKilometer
        manager.delegate = self
        timeout = Task { [weak self] in
            do { try await Task.sleep(for: .seconds(20)) } catch { return }
            self?.finish(["code": 3])
        }
        if manager.authorizationStatus == .notDetermined {
            manager.requestWhenInUseAuthorization()
        } else {
            requestIfAuthorized(manager)
        }
    }

    func cancel() { finish(["code": 2]) }

    private func requestIfAuthorized(_ sender: CLLocationManager) {
        guard sender === manager, !requestedFix else { return }
        switch sender.authorizationStatus {
        case .authorizedAlways, .authorizedWhenInUse:
            requestedFix = true
            sender.requestLocation()
        case .notDetermined:
            break
        case .denied, .restricted:
            finish(["code": 1])
        @unknown default:
            finish(["code": 2])
        }
    }

    func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        requestIfAuthorized(manager)
    }

    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard manager === self.manager else { return }
        guard let fix = locations.last(where: {
            $0.horizontalAccuracy >= 0 && abs($0.timestamp.timeIntervalSinceNow) <= 120
                && CLLocationCoordinate2DIsValid($0.coordinate)
        }) else {
            finish(["code": 2])
            return
        }
        func coarse(_ value: Double) -> Double { (value * 100).rounded() / 100 }
        finish([
            "latitude": coarse(fix.coordinate.latitude),
            "longitude": coarse(fix.coordinate.longitude),
            "accuracy": max(fix.horizontalAccuracy, 1000),
            "timestamp": fix.timestamp.timeIntervalSince1970 * 1000
        ])
    }

    func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        guard manager === self.manager else { return }
        finish(["code": (error as? CLError)?.code == .denied ? 1 : 2])
    }

    private func finish(_ result: [String: Any]) {
        let reply = pending
        pending = nil
        timeout?.cancel()
        timeout = nil
        manager?.delegate = nil
        manager?.stopUpdatingLocation()
        manager = nil
        requestedFix = false
        reply?(result)
    }
}
