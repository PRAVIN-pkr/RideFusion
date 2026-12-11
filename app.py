
from flask import Flask, render_template, request, redirect, url_for
import random

app = Flask(__name__)

generated_otp = None
rates = {"Bike": 8, "Auto": 10, "Car": 15, "EV": 9}


# ─── LOGIN (OTP Flow) ───────────────────────────────────────────────────────
@app.route("/", methods=["GET", "POST"])
def login():
    global generated_otp
    message = ""
    mobile = ""
    otp_value = ""

    if request.method == "POST":
        action = request.form.get("action")
        mobile = request.form.get("mobile", "")
        otp_value = request.form.get("otp", "")

        if action == "send":
            generated_otp = str(random.randint(1000, 9999))
            print("Generated OTP:", generated_otp)
            message = "OTP generated! Check CMD."

        elif action == "verify":
            if otp_value == generated_otp:
                return redirect(url_for("vehicles"))
            else:
                message = "Invalid OTP! Please try again."

    return render_template("login.html", message=message, mobile=mobile, otp=otp_value)


# ─── VEHICLES ───────────────────────────────────────────────────────────────
@app.route("/vehicles")
def vehicles():
    return render_template("vehicles.html")


# ─── FARE ───────────────────────────────────────────────────────────────────
@app.route("/fare", methods=["POST"])
def fare():
    pickup = request.form["pickup"]
    drop = request.form["drop"]
    distance = abs(len(pickup) - len(drop)) + 3
    fares = {k: v * distance for k, v in rates.items()}
    return render_template("fare.html", distance=distance, fares=fares)


# ─── PAYMENT ────────────────────────────────────────────────────────────────
@app.route("/payment")
def payment():
    return render_template("payment.html")


# ─── SUCCESS ────────────────────────────────────────────────────────────────
@app.route("/success")
def success():
    return render_template("success.html")


if __name__ == "__main__":
    app.run(debug=True)
