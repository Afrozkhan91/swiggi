const restaurants = [
  { name: "The Good Bowl", rating: "4.4", time: "25-30 mins", area: "Healthy bowls", image: "assets/images/food1.jpg" },
  { name: "Burger House", rating: "4.2", time: "20-25 mins", area: "Burgers, Fast Food", image: "assets/images/food2.jpg" },
  { name: "South Kitchen", rating: "4.5", time: "30-35 mins", area: "South Indian", image: "assets/images/food3.jpg" },
  { name: "Pizza Street", rating: "4.1", time: "25-30 mins", area: "Pizza, Italian", image: "assets/images/food4.jpg" },
  { name: "The Dessert Cafe", rating: "4.6", time: "15-20 mins", area: "Desserts, Bakery", image: "assets/images/food5.jpg" }
];

const content = document.querySelector("#content");

function topbar(title) {
  return `
    <header class="topbar">
      <strong>${title}</strong>
      <span class="offer">Offers</span>
    </header>`;
}

function restaurantCards(items = restaurants) {
  return `
    <div class="restaurant-list">
      ${items.map((restaurant) => `
        <button class="restaurant-card" type="button" onclick="showRestaurant('${restaurant.name}')">
          <img src="${restaurant.image}" alt="${restaurant.name}">
          <div>
            <h3>${restaurant.name}</h3>
            <p><span class="rating">★ ${restaurant.rating}</span> · ${restaurant.time}</p>
            <p>${restaurant.area}</p>
          </div>
        </button>
      `).join("")}
    </div>`;
}

function homePage() {
  content.innerHTML = `
    ${topbar("Other")}
    <section class="section">
      <h2 class="section-title">What’s on your mind?</h2>
      <div class="quick-grid">
        <button class="quick-card" type="button"><img src="assets/images/burger.png" alt=""><span>Best Sellers</span></button>
        <button class="quick-card" type="button"><img src="assets/images/pizza-delivery-boy.png" alt=""><span>Pizza</span></button>
        <button class="quick-card" type="button"><img src="assets/images/food1.jpg" alt=""><span>Biryani</span></button>
        <button class="quick-card" type="button"><img src="assets/images/grocery.png" alt=""><span>Grocery</span></button>
      </div>
    </section>
    <section class="section">
      <img class="banner" src="assets/images/banner1.jpg" alt="Food delivery offer">
    </section>
    <section class="section">
      <h2 class="section-title">Top picks for you</h2>
      ${restaurantCards(restaurants.slice(0, 3))}
    </section>
    <section class="section">
      <h2 class="section-title">Popular restaurants</h2>
      ${restaurantCards()}
    </section>`;
}

function searchPage() {
  content.innerHTML = `
    ${topbar("Search")}
    <div class="search-wrap">
      <input id="search-input" type="search" placeholder="Search for restaurants and food" aria-label="Search">
      <div class="search-tabs">
        <button class="active" type="button">Restaurant</button>
        <button type="button">Dishes</button>
      </div>
      <div id="search-results">${restaurantCards()}</div>
    </div>`;

  const input = document.querySelector("#search-input");
  input.addEventListener("input", () => {
    const query = input.value.trim().toLower();
    const matches = restaurants.filter((restaurant) =>
      `${restaurant.name} ${restaurant.area}`.toLower().includes(query)
    );
    document.querySelector("#search-results").innerHTML =
      matches.length ? restaurantCards(matches) : "<p>No results found.</p>";
  });
}

function cartPage() {
  content.innerHTML = `
    ${topbar("Cart")}
    <div class="empty-cart">
      <img src="assets/images/delivery-boy.png" alt="Empty cart">
      <h2>Good food is waiting</h2>
      <p>Your cart is empty. Add something delicious to get started.</p>
      <button class="primary-button" type="button" onclick="navigate('home')">Browse restaurants</button>
    </div>`;
}

function accountPage() {
  content.innerHTML = `
    ${topbar("Account")}
    <header class="account-header">
      <div>
        <h2>Vinoth</h2>
        <small>+91 98765 43210</small>
      </div>
      <button class="primary-button" type="button">Edit</button>
    </header>
    <ul class="account-menu">
      <li>My Account<small>Addresses, payments and favourites</small></li>
      <li>Swiggy Money<small>Balance and transactions</small></li>
      <li>Help<small>FAQ and support</small></li>
      <li>Past Orders</li>
    </ul>`;
}

function showRestaurant(name) {
  content.innerHTML = `
    ${topbar(name)}
    <section class="section">
      <h2 class="section-title">${name}</h2>
      <p>★ 4.4 · 25-30 mins</p>
      <p>Recommended</p>
      ${restaurantCards(restaurants.filter((restaurant) => restaurant.name !== name).slice(0, 3))}
      <button class="primary-button" type="button" onclick="navigate('home')">Back</button>
    </section>`;
}

function navigate(page) {
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.page === page);
  });

  const pages = { home: homePage, search: searchPage, cart: cartPage, account: accountPage };
  pages[page]();
  content.scrollTop = 0;
  window.scrollTo(0, 0);
}

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => navigate(item.dataset.page));
});

homePage();
