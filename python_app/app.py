from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import argparse
import json
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parent
RESTAURANTS = [
    {
        "id": "good-bowl",
        "name": "The Good Bowl",
        "cuisines": "Healthy bowls, North Indian",
        "rating": "4.4",
        "delivery_time": "25–30 min",
        "price_for_two": 350,
        "image": "assets/images/food1.jpg",
        "offer": "20% OFF UP TO ₹100",
        "is_veg": True,
        "category": "Healthy",
    },
    {
        "id": "burger-house",
        "name": "Burger House",
        "cuisines": "Burgers, American, Fast food",
        "rating": "4.2",
        "delivery_time": "20–25 min",
        "price_for_two": 400,
        "image": "assets/images/food2.jpg",
        "offer": "FREE DELIVERY",
        "is_veg": False,
        "category": "Burgers",
    },
    {
        "id": "south-kitchen",
        "name": "South Kitchen",
        "cuisines": "South Indian, Dosa, Idli",
        "rating": "4.5",
        "delivery_time": "30–35 min",
        "price_for_two": 250,
        "image": "assets/images/food3.jpg",
        "offer": "",
        "is_veg": True,
        "category": "South Indian",
    },
    {
        "id": "pizza-street",
        "name": "Pizza Street",
        "cuisines": "Pizza, Italian, Pasta",
        "rating": "4.1",
        "delivery_time": "25–30 min",
        "price_for_two": 500,
        "image": "assets/images/food4.jpg",
        "offer": "20% OFF UP TO ₹125",
        "is_veg": True,
        "category": "Pizza",
    },
    {
        "id": "dessert-cafe",
        "name": "The Dessert Cafe",
        "cuisines": "Desserts, Bakery, Beverages",
        "rating": "4.6",
        "delivery_time": "15–20 min",
        "price_for_two": 300,
        "image": "assets/images/food5.jpg",
        "offer": "",
        "is_veg": True,
        "category": "Desserts",
    },
    {
        "id": "spice-route",
        "name": "Spice Route Biryani",
        "cuisines": "Biryani, Hyderabadi, Kebabs",
        "rating": "4.3",
        "delivery_time": "30–35 min",
        "price_for_two": 450,
        "image": "assets/images/food6.jpg",
        "offer": "FLAT ₹100 OFF",
        "is_veg": False,
        "category": "Biryani",
    },
    {
        "id": "green-table",
        "name": "The Green Table",
        "cuisines": "Healthy, Salads, Continental",
        "rating": "4.5",
        "delivery_time": "20–25 min",
        "price_for_two": 400,
        "image": "assets/images/food7.jpg",
        "offer": "",
        "is_veg": True,
        "category": "Healthy",
    },
    {
        "id": "dough-story",
        "name": "Dough & Co.",
        "cuisines": "Pizza, Italian, Desserts",
        "rating": "4.2",
        "delivery_time": "25–30 min",
        "price_for_two": 550,
        "image": "assets/images/food8.jpg",
        "offer": "10% OFF ON ORDERS",
        "is_veg": True,
        "category": "Pizza",
    },
]


class AppHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        if urlsplit(self.path).path == "/api/restaurants":
            payload = json.dumps({"restaurants": RESTAURANTS}).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
            return
        if urlsplit(self.path).path.startswith("/api/"):
            self.send_error(404, "API endpoint not found")
            return
        super().do_GET()


def main():
    parser = argparse.ArgumentParser(description="Run the Swiggy UI web app")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=5000)
    args = parser.parse_args()

    server = ThreadingHTTPServer((args.host, args.port), AppHandler)
    print(f"Swiggy UI is available at http://{args.host}:{args.port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
