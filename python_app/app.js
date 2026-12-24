const h = React.createElement;
const { useEffect, useMemo, useState } = React;

const categories = [
  { name: "All", icon: "✦" },
  { name: "Biryani", icon: "🍛" },
  { name: "Pizza", icon: "🍕" },
  { name: "Burgers", icon: "🍔" },
  { name: "South Indian", icon: "🥞" },
  { name: "Desserts", icon: "🍰" },
  { name: "Healthy", icon: "🥗" },
];

const navigation = [
  { id: "home", icon: "⌂", label: "Home" },
  { id: "search", icon: "⌕", label: "Search" },
  { id: "cart", icon: "▣", label: "Cart" },
  { id: "account", icon: "○", label: "Account" },
];

function App() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [page, setPage] = useState("home");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [filters, setFilters] = useState([]);
  const [cart, setCart] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);

  useEffect(() => {
    let active = true;
    fetch("/api/restaurants")
      .then((response) => {
        if (!response.ok) throw new Error(`Server returned ${response.status}`);
        return response.json();
      })
      .then((data) => {
        if (active) setRestaurants(data.restaurants);
      })
      .catch((error) => {
        if (active) setLoadError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleRestaurants = useMemo(() => {
    let result = restaurants.filter((restaurant) => {
      const matchesCategory =
        category === "All" || restaurant.category === category;
      const searchText =
        `${restaurant.name} ${restaurant.cuisines} ${restaurant.category}`.toLowerCase();
      const matchesQuery = searchText.includes(query.trim().toLowerCase());
      return matchesCategory && matchesQuery;
    });

    if (filters.includes("Veg only")) {
      result = result.filter((restaurant) => restaurant.is_veg);
    }
    if (filters.includes("Offers")) {
      result = result.filter((restaurant) => restaurant.offer);
    }
    if (filters.includes("Fast delivery")) {
      result = [...result].sort(
        (first, second) =>
          Number.parseInt(first.delivery_time, 10) -
          Number.parseInt(second.delivery_time, 10)
      );
    }
    if (filters.includes("Top rated")) {
      result = [...result].sort(
        (first, second) => Number(second.rating) - Number(first.rating)
      );
    }
    return result;
  }, [restaurants, category, query, filters]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  function addToCart(restaurant) {
    setCart((currentCart) => {
      const existing = currentCart.find((item) => item.id === restaurant.id);
      if (existing) {
        return currentCart.map((item) =>
          item.id === restaurant.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...currentCart, { ...restaurant, quantity: 1 }];
    });
  }

  function changeQuantity(id, amount) {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + amount } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function toggleFilter(filter) {
    setFilters((current) =>
      current.includes(filter)
        ? current.filter((item) => item !== filter)
        : [...current, filter]
    );
  }

  function goTo(nextPage) {
    setPage(nextPage);
    if (nextPage === "search") {
      window.setTimeout(() => document.querySelector("#restaurant-search")?.focus(), 0);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function restaurantCard(restaurant) {
    const cartItem = cart.find((item) => item.id === restaurant.id);
    return h(
      "article",
      {
        className: "restaurant-card",
        key: restaurant.id,
        onClick: () => setSelectedRestaurant(restaurant),
      },
      h(
        "div",
        { className: "restaurant-photo-wrap" },
        h("img", {
          className: "restaurant-photo",
          src: restaurant.image,
          alt: restaurant.name,
          loading: "lazy",
        }),
        restaurant.offer &&
          h("span", { className: "offer-ribbon" }, restaurant.offer)
      ),
      h(
        "div",
        { className: "restaurant-info" },
        h(
          "div",
          { className: "restaurant-title-row" },
          h("h3", null, restaurant.name),
          h("span", { className: "rating" }, "★ ", restaurant.rating)
        ),
        h("p", { className: "cuisines" }, restaurant.cuisines),
        h(
          "div",
          { className: "restaurant-meta" },
          h("span", null, "◷ ", restaurant.delivery_time),
          h("span", null, "·"),
          h("span", null, `₹${restaurant.price_for_two} for two`),
          restaurant.is_veg && h("span", { className: "veg-label" }, "VEG")
        ),
        h(
          "button",
          {
            className: `add-button${cartItem ? " has-quantity" : ""}`,
            type: "button",
            "aria-label": `Add ${restaurant.name} to cart`,
            onClick: (event) => {
              event.stopPropagation();
              addToCart(restaurant);
            },
          },
          cartItem ? `+ ${cartItem.quantity}` : "+"
        )
      )
    );
  }

  function restaurantGrid(items) {
    if (loading) {
      return h("div", { className: "status-message" }, "Finding great food nearby…");
    }
    if (loadError) {
      return h(
        "div",
        { className: "status-message error-message" },
        `Could not load restaurants: ${loadError}. Check that the Python server is running, then refresh.`
      );
    }
    if (!items.length) {
      return h(
        "div",
        { className: "status-message" },
        "No restaurants found. Try another search or filter."
      );
    }
    return h("div", { className: "restaurant-grid" }, items.map(restaurantCard));
  }

  function categoryList() {
    return h(
      "div",
      { className: "category-list" },
      categories.map((item) =>
        h(
          "button",
          {
            className: `category-item${category === item.name ? " selected" : ""}`,
            type: "button",
            key: item.name,
            onClick: () => {
              setCategory(item.name);
              setPage("home");
            },
          },
          h("span", { className: "category-icon", "aria-hidden": "true" }, item.icon),
          h("span", null, item.name)
        )
      )
    );
  }

  function filterList() {
    return h(
      "div",
      { className: "filter-list", "aria-label": "Restaurant filters" },
      ["Top rated", "Fast delivery", "Offers", "Veg only"].map((filter) =>
        h(
          "button",
          {
            className: `filter-chip${filters.includes(filter) ? " active" : ""}`,
            type: "button",
            key: filter,
            onClick: () => toggleFilter(filter),
          },
          filters.includes(filter) ? "✓ " : "⌄ ",
          filter
        )
      )
    );
  }

  function header() {
    return h(
      "header",
      { className: "site-header" },
      h(
        "div",
        { className: "header-inner" },
        h(
          "button",
          {
            className: "brand",
            type: "button",
            onClick: () => goTo("home"),
            "aria-label": "Swiggi home",
          },
          h("span", { className: "brand-mark" }, "S"),
          h("span", null, "swiggi")
        ),
        h(
          "button",
          { className: "location-button", type: "button", onClick: () => goTo("account") },
          h("span", { className: "location-pin" }, "⌖"),
          h(
            "span",
            null,
            h("strong", null, "Other"),
            h("small", null, "Bengaluru, Karnataka")
          ),
          h("span", { className: "chevron" }, "⌄")
        ),
        h(
          "label",
          { className: "header-search" },
          h("span", { "aria-hidden": "true" }, "⌕"),
          h("input", {
            id: "restaurant-search",
            type: "search",
            value: query,
            placeholder: "Search for restaurants and food",
            onFocus: () => setPage("search"),
            onChange: (event) => {
              setQuery(event.target.value);
              setPage("search");
            },
          })
        ),
        h(
          "nav",
          { className: "desktop-nav", "aria-label": "Main navigation" },
          navigation.map((item) =>
            h(
              "button",
              {
                className: `desktop-nav-item${page === item.id ? " active" : ""}`,
                type: "button",
                key: item.id,
                onClick: () => goTo(item.id),
              },
              h("span", { "aria-hidden": "true" }, item.icon),
              item.id === "cart" && cartCount > 0
                ? `${item.label} (${cartCount})`
                : item.label
            )
          )
        )
      )
    );
  }

  function homePage() {
    return h(
      React.Fragment,
      null,
      h(
        "section",
        { className: "hero" },
        h(
          "div",
          { className: "hero-copy" },
          h("span", { className: "eyebrow" }, "GOOD FOOD, GOOD MOOD"),
          h("h1", null, "Hungry? Your ", h("span", null, "favourites"), " are close."),
          h("p", null, "The best meals in your neighbourhood, delivered fresh to your door."),
          h(
            "button",
            {
              className: "hero-button",
              type: "button",
              onClick: () =>
                document.querySelector("#restaurants")?.scrollIntoView({ behavior: "smooth" }),
            },
            "Explore restaurants",
            h("span", { "aria-hidden": "true" }, " →")
          ),
          h("div", { className: "hero-note" }, "✦  Fresh picks, just for you")
        ),
        h(
          "div",
          { className: "hero-art", "aria-hidden": "true" },
          h("div", { className: "hero-orbit orbit-one" }),
          h("div", { className: "hero-orbit orbit-two" }),
          h("img", { src: "assets/images/plate-food.jpg", alt: "" }),
          h("span", { className: "hero-sticker sticker-top" }, "Made with ♥"),
          h("span", { className: "hero-sticker sticker-bottom" }, "30 min or less")
        )
      ),
      h(
        "section",
        { className: "content-section categories-section" },
        h(
          "div",
          { className: "section-heading" },
          h("div", null, h("span", { className: "eyebrow" }, "A LITTLE BIT OF EVERYTHING"), h("h2", null, "What are you craving?")),
          h("span", { className: "section-aside" }, "Scroll to explore →")
        ),
        categoryList()
      ),
      h(
        "section",
        { className: "promo-banner" },
        h(
          "div",
          null,
          h("span", { className: "promo-kicker" }, "A LITTLE TREAT FOR YOU"),
          h("h2", null, "Good days call for ", h("span", null, "great food.")),
          h("p", null, "Discover something delicious around the corner."),
          h("button", { type: "button", onClick: () => toggleFilter("Offers") }, "See today's offers →")
        ),
        h("img", { src: "assets/images/banner2.jpg", alt: "A spread of delicious food", loading: "lazy" })
      ),
      h(
        "section",
        { className: "content-section restaurants-section", id: "restaurants" },
        h(
          "div",
          { className: "section-heading" },
          h("div", null, h("span", { className: "eyebrow" }, "HANDPICKED FOR YOU"), h("h2", null, "Popular near you")),
          h("span", { className: "restaurant-count" }, `${visibleRestaurants.length} restaurants`)
        ),
        filterList(),
        restaurantGrid(visibleRestaurants)
      )
    );
  }

  function searchPage() {
    return h(
      "section",
      { className: "content-section inner-page" },
      h("span", { className: "eyebrow" }, "FIND YOUR NEXT FAVOURITE"),
      h("h1", { className: "page-title" }, "Search restaurants"),
      h(
        "label",
        { className: "large-search" },
        h("span", { "aria-hidden": "true" }, "⌕"),
        h("input", {
          type: "search",
          value: query,
          placeholder: "Try “pizza”, “biryani” or a restaurant name",
          onChange: (event) => setQuery(event.target.value),
        })
      ),
      categoryList(),
      filterList(),
      restaurantGrid(visibleRestaurants)
    );
  }

  function cartPage() {
    const subtotal = cart.reduce(
      (total, item) => total + item.price_for_two * item.quantity,
      0
    );
    return h(
      "section",
      { className: "content-section inner-page" },
      h("span", { className: "eyebrow" }, "YOUR ORDER"),
      h("h1", { className: "page-title" }, "Your cart"),
      cart.length
        ? h(
            "div",
            { className: "cart-layout" },
            h(
              "div",
              { className: "cart-items" },
              cart.map((item) =>
                h(
                  "div",
                  { className: "cart-row", key: item.id },
                  h("img", { src: item.image, alt: "", loading: "lazy" }),
                  h("div", { className: "cart-item-copy" }, h("strong", null, item.name), h("span", null, item.cuisines)),
                  h(
                    "div",
                    { className: "quantity-control" },
                    h("button", { type: "button", onClick: () => changeQuantity(item.id, -1), "aria-label": "Remove one" }, "−"),
                    h("span", null, item.quantity),
                    h("button", { type: "button", onClick: () => changeQuantity(item.id, 1), "aria-label": "Add one" }, "+")
                  ),
                  h("strong", { className: "cart-price" }, `₹${item.price_for_two * item.quantity}`)
                )
              )
            ),
            h(
              "aside",
              { className: "bill-card" },
              h("h2", null, "Bill details"),
              h("div", { className: "bill-line" }, h("span", null, "Item total"), h("span", null, `₹${subtotal}`)),
              h("div", { className: "bill-line" }, h("span", null, "Delivery fee"), h("span", null, "₹25")),
              h("div", { className: "bill-total" }, h("strong", null, "To pay"), h("strong", null, `₹${subtotal + 25}`)),
              h("button", { className: "checkout-button", type: "button", onClick: () => window.alert("Checkout is a demo feature.") }, "Continue to checkout")
            )
          )
        : h(
            "div",
            { className: "empty-state" },
            h("span", { className: "empty-icon" }, "▣"),
            h("h2", null, "Your cart is taking a little break"),
            h("p", null, "Add a restaurant you love and your order will show up here."),
            h("button", { className: "hero-button", type: "button", onClick: () => goTo("home") }, "Explore restaurants →")
          )
    );
  }

  function accountPage() {
    return h(
      "section",
      { className: "content-section inner-page" },
      h("span", { className: "eyebrow" }, "YOUR SWIGGI"),
      h("h1", { className: "page-title" }, "Your account"),
      h(
        "div",
        { className: "account-card" },
        h("img", { src: "assets/images/user.jpg", alt: "", className: "account-avatar" }),
        h("div", null, h("h2", null, "Hello there!"), h("p", null, "Manage your profile, addresses and orders.")),
        h("button", { type: "button", onClick: () => window.alert("Profile settings are a demo feature.") }, "Edit profile")
      ),
      h(
        "div",
        { className: "account-options" },
        ["Your orders", "Saved addresses", "Payment methods", "Help & support"].map((label) =>
          h("button", { type: "button", key: label, onClick: () => window.alert(`${label} is a demo feature.`) }, h("span", null, label), h("span", null, "→"))
        )
      )
    );
  }

  function restaurantDialog() {
    if (!selectedRestaurant) return null;
    const item = cart.find((entry) => entry.id === selectedRestaurant.id);
    return h(
      "div",
      {
        className: "dialog-backdrop",
        role: "presentation",
        onClick: () => setSelectedRestaurant(null),
      },
      h(
        "section",
        {
          className: "restaurant-dialog",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": selectedRestaurant.name,
          onClick: (event) => event.stopPropagation(),
        },
        h("button", { className: "dialog-close", type: "button", onClick: () => setSelectedRestaurant(null), "aria-label": "Close details" }, "×"),
        h("img", { className: "dialog-image", src: selectedRestaurant.image, alt: selectedRestaurant.name }),
        h("div", { className: "dialog-content" },
          h("span", { className: "eyebrow" }, "LOCAL FAVOURITE"),
          h("h2", null, selectedRestaurant.name),
          h("p", { className: "cuisines" }, selectedRestaurant.cuisines),
          h("div", { className: "dialog-meta" }, h("span", { className: "rating" }, "★ ", selectedRestaurant.rating), h("span", null, "◷ ", selectedRestaurant.delivery_time), h("span", null, `₹${selectedRestaurant.price_for_two} for two`)),
          selectedRestaurant.offer && h("p", { className: "dialog-offer" }, "✦ ", selectedRestaurant.offer),
          h("button", { className: "checkout-button", type: "button", onClick: () => addToCart(selectedRestaurant) }, item ? `Add another · ${item.quantity} in cart` : "Add to cart · +")
        )
      )
    );
  }

  return h(
    React.Fragment,
    null,
    header(),
    h(
      "main",
      { className: "main-content" },
      page === "home" && homePage(),
      page === "search" && searchPage(),
      page === "cart" && cartPage(),
      page === "account" && accountPage()
    ),
    h(
      "footer",
      { className: "site-footer" },
      h("span", { className: "footer-brand" }, "swiggi"),
      h("span", null, "Made for good food and good company."),
      h("span", null, "© 2026 Swiggi")
    ),
    h(
      "nav",
      { className: "mobile-nav", "aria-label": "Main navigation" },
      navigation.map((item) =>
        h(
          "button",
          {
            className: `mobile-nav-item${page === item.id ? " active" : ""}`,
            type: "button",
            key: item.id,
            onClick: () => goTo(item.id),
          },
          h("span", { className: "mobile-nav-icon", "aria-hidden": "true" }, item.icon),
          h("span", null, item.label),
          item.id === "cart" && cartCount > 0 && h("span", { className: "cart-badge" }, cartCount)
        )
      )
    ),
    restaurantDialog()
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(h(App));
