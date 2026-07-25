import requests

url = "http://127.0.0.1:8000/api/chat"
headers = {
    "Origin": "http://localhost:5174",
    "Content-Type": "application/json"
}
data = {
    "message": "hello",
    "language": "en"
}

try:
    response = requests.post(url, headers=headers, json=data)
    print("Status:", response.status_code)
    print("Headers:", dict(response.headers))
    print("Body:", response.text)
except Exception as e:
    print("Error:", e)
