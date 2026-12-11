import os
import random
import uuid
from datetime import datetime
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

otp_store: dict[str, str] = {}
booking_history: dict[str, list[dict]] = {}

BASE_RATES = {
    "Bike": 8,
    "Auto": 10,
    "EV": 9,
    "Car": 15,
}

PROVIDERS = [
    {"name": "Rapido", "multiplier": 0.92, "eta_offset": 0, "color": "#facc15"},
    {"name": "Ola", "multiplier": 1.00, "eta_offset": 2, "color": "#38bdf8"},
    {"name": "Uber", "multiplier": 1.08, "eta_offset": 1, "color": "#a855f7"},
]


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "RideFusion API"})


@app.route("/api/auth/send-otp", methods=["POST"])
def send_otp():
    data = request.get_json(silent=True) or {}
    mobile = str(data.get("mobile", "")).strip()
    if len(mobile) < 10:
        return jsonify({"ok": False, "error": "Enter a valid 10-digit mobile number."}), 400

    otp = str(random.randint(1000, 9999))
    otp_store[mobile] = otp
    print(f"[RideFusion] OTP for {mobile}: {otp}", flush=True)
    return jsonify({"ok": True, "message": "OTP generated!", "demo_otp": otp})


@app.route("/api/auth/verify-otp", methods=["POST"])
def verify_otp():
    data = request.get_json(silent=True) or {}
    mobile = str(data.get("mobile", "")).strip()
    otp = str(data.get("otp", "")).strip()

    expected = otp_store.get(mobile)
    if not expected or otp != expected:
        return jsonify({"ok": False, "error": "Invalid OTP. Please try again."}), 401

    otp_store.pop(mobile, None)
    return jsonify({"ok": True, "token": str(uuid.uuid4()), "mobile": mobile})


@app.route("/api/rides/compare", methods=["POST"])
def compare_rides():
    data = request.get_json(silent=True) or {}
    pickup = str(data.get("pickup", "")).strip()
    drop = str(data.get("drop", "")).strip()

    if not pickup or not drop:
        return jsonify({"ok": False, "error": "Pickup and drop locations are required."}), 400

    distance = abs(len(pickup) - len(drop)) + 3
    base_eta = max(3, distance + 2)

    options = []
    for vehicle, rate in BASE_RATES.items():
        for provider in PROVIDERS:
            fare = round(rate * distance * provider["multiplier"])
            options.append(
                {
                    "id": f"{provider['name'].lower()}-{vehicle.lower()}",
                    "provider": provider["name"],
                    "vehicle": vehicle,
                    "fare": fare,
                    "eta": base_eta + provider["eta_offset"],
                    "color": provider["color"],
                }
            )

    options.sort(key=lambda item: item["fare"])
    return jsonify(
        {
            "ok": True,
            "pickup": pickup,
            "drop": drop,
            "distance": distance,
            "options": options,
        }
    )


@app.route("/api/rides/book", methods=["POST"])
def book_ride():
    data = request.get_json(silent=True) or {}
    mobile = str(data.get("mobile", "guest")).strip()
    booking_id = f"RF-{random.randint(100000, 999999)}"
    record = {
        "booking_id": booking_id,
        "provider": data.get("provider", "RideFusion"),
        "vehicle": data.get("vehicle", "Car"),
        "fare": data.get("fare", 0),
        "pickup": data.get("pickup", ""),
        "drop": data.get("drop", ""),
        "payment_method": data.get("payment_method", "UPI"),
        "booked_at": datetime.now().strftime("%d %b %Y, %I:%M %p"),
    }
    booking_history.setdefault(mobile, []).insert(0, record)
    return jsonify({"ok": True, **record})


@app.route("/api/rides/history", methods=["GET"])
def get_history():
    mobile = str(request.args.get("mobile", "")).strip()
    return jsonify({"ok": True, "bookings": booking_history.get(mobile, [])})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
