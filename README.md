# Swiggi food delivery UI

A responsive React food-delivery interface served by a small Python web server. It includes restaurant discovery, search and filters, restaurant details, and a working demo cart.

## Run

You need Python 3.10 or newer and a modern browser. No npm installation or Python packages are required.

From the `SwiggyUI` folder, run:

```powershell
cd python_app
python app.py
```

Open <http://127.0.0.1:5000>. React 18 is loaded from unpkg, so the browser needs an internet connection the first time it loads the page. Press `Ctrl+C` in the terminal to stop the server.

## Deploy to Vercel

Import this repository into Vercel and leave **Root Directory** set to the repository root. The root `vercel.json` publishes the `python_app/` folder as the static site, while `api/restaurants.py` serves the `/api/restaurants` Python Function. Vercel does not run the local `python_app/app.py` HTTP server.

## Features

- Responsive restaurant home page with food categories and offers
- Live restaurant and cuisine search
- Top-rated, fast-delivery, offers, and vegetarian filters
- Restaurant detail dialog and add-to-cart controls
- Cart quantity controls and order total
- Mobile bottom navigation and desktop navigation
- Python JSON endpoint at `/api/restaurants`

## Project files

```text
python_app/
  app.py      Python web server and restaurant API
  index.html  React entry point
  styles.css  Responsive app styles
  app.js      React views and interactions
  assets/     Food images and icons
```
