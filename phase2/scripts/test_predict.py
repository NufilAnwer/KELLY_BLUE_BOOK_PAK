import requests, json
payload = {
    "make": "Toyota",
    "model": "Corolla",
    "variant": "GLi",
    "year": 2018,
    "mileage_km": 50000,
    "registered_city": "Lahore",
    "engine_cc": 1300,
    "transmission": "Automatic",
    "fuel_type": "Petrol",
    "bonnet": "genuine",
    "roof": "genuine",
    "trunk": "genuine",
    "front_left_door": "genuine",
    "front_right_door": "genuine",
    "rear_left_door": "genuine",
    "rear_right_door": "genuine",
    "front_left_fender": "genuine",
    "front_right_fender": "genuine",
    "rear_left_fender": "genuine",
    "rear_right_fender": "genuine"
}
url = "http://127.0.0.1:5050/api/predict"
try:
    resp = requests.post(url, json=payload, timeout=10)
    print("Status:", resp.status_code)
    print("Response:", resp.text)
except Exception as e:
    print("Error:", e)

