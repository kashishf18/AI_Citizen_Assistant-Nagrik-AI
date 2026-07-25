import requests

BASE = "http://127.0.0.1:8000"
ORIGIN = "http://localhost:5174"
HEADERS = {"Origin": ORIGIN, "Content-Type": "application/json"}

print("=" * 60)

# GET /docs
r = requests.get(f"{BASE}/docs", headers={"Origin": ORIGIN})
print(f"GET /docs                -> {r.status_code}")

# GET /api/health
r = requests.get(f"{BASE}/api/health", headers={"Origin": ORIGIN})
print(f"GET /api/health          -> {r.status_code}  {r.json()}")

# POST /api/chat (no auth - guest mode)
r = requests.post(f"{BASE}/api/chat", headers=HEADERS, json={"message": "What schemes are available for farmers?", "language": "en"})
print(f"POST /api/chat           -> {r.status_code}")
print(f"  CORS header present?   -> {'access-control-allow-origin' in r.headers}")
print(f"  Body: {r.text[:120]}")

# POST /api/user/migrate-guest (requires auth - expect 503/401, not 500)
r = requests.post(f"{BASE}/api/user/migrate-guest", headers=HEADERS, json={"guest_id": "00000000-0000-0000-0000-000000000000"})
print(f"POST /api/user/migrate-guest -> {r.status_code} (expecting 401 or 503, not 500)")
print(f"  Body: {r.text[:120]}")

# OPTIONS preflight for /api/chat
r = requests.options(f"{BASE}/api/chat", headers={
    "Origin": ORIGIN,
    "Access-Control-Request-Method": "POST",
    "Access-Control-Request-Headers": "content-type"
})
print(f"OPTIONS /api/chat preflight  -> {r.status_code}")
print(f"  access-control-allow-origin: {r.headers.get('access-control-allow-origin', 'MISSING')}")
print(f"  access-control-allow-methods: {r.headers.get('access-control-allow-methods', 'MISSING')}")
print("=" * 60)
