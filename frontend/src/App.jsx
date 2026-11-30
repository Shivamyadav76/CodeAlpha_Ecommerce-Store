import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";
const API =
  import.meta.env.VITE_API_URL || "https://codealpha-ecommerce-store-1zio.onrender.com/api";

const CATEGORY_ICONS = {
  All: "🛍️",
  "Kitchen & Coffee": "☕",
  "Home & Living": "🏡",
  "Books & Stationery": "📚",
  "Fitness & Outdoors": "🏕️",
  "Bags & Travel": "🎒",
  "Smart Gadgets": "⚡",
  "Fashion & Apparel": "👕",
  "Personal Care": "✨"
};

const FALLBACK_IMAGES = {
  "Kitchen & Coffee": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600",
  "Home & Living": "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600",
  "Books & Stationery": "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600",
  "Fitness & Outdoors": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600",
  "Bags & Travel": "https://images.unsplash.com/photo-1547949003-9792a18a2601?w=600",
  "Smart Gadgets": "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600",
  "Fashion & Apparel": "https://images.unsplash.com/photo-1445205170230-053b83016050?w=600",
  "Personal Care": "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=600"
};

const handleImageError = (e, category) => {
  const fallback =
    FALLBACK_IMAGES[category] ||
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600";
  if (e.currentTarget.src !== fallback) {
    e.currentTarget.src = fallback;
  }
};

export default function App() {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [view, setView] = useState("shop");
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")) || null);
  const [orders, setOrders] = useState([]);
  const [latestReceipt, setLatestReceipt] = useState(null);
  const [toast, setToast] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [priceRange, setPriceRange] = useState("all");
  const [minRating, setMinRating] = useState("all");
  const [onlyDeals, setOnlyDeals] = useState(false);
  const [sortBy, setSortBy] = useState("default");
  const [city, setCity] = useState("Bareilly");

  const [couponInput, setCouponInput] = useState("");
  const [discountApplied, setDiscountApplied] = useState(false);

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [address, setAddress] = useState("");
  const [paymentMode, setPaymentMode] = useState("Cash on Delivery");

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  };

  useEffect(() => {
    axios
      .get(`${API}/products`)
      .then((res) => {
        const enriched = res.data.map((item, idx) => {
          const fixedImg =
            item.title === "3-in-1 Foldable Magnetic Charging Stand"
              ? "https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=600"
              : item.image;
          const discountPct = 15 + ((idx * 7) % 36);
          const mrp = Math.round(item.price / (1 - discountPct / 100));
          const tag =
            idx % 4 === 0
              ? "Limited time deal"
              : idx % 4 === 1
              ? "Best Seller"
              : idx % 4 === 2
              ? "Top Pick"
              : "Festive Offer";
          return {
            ...item,
            image: fixedImg,
            rating: Number((4.2 + ((idx * 3) % 8) * 0.1).toFixed(1)),
            reviewsCount: 64 + ((idx * 29) % 420),
            mrp,
            discountPct,
            dealTag: tag
          };
        });
        setProducts(enriched);
      })
      .catch(() => notify("Products load karne mein problem aayi."));
  }, []);

  const fetchOrders = async (userId) => {
    try {
      const res = await axios.get(`${API}/orders/${userId}`);
      setOrders(res.data);
    } catch {
      notify("Orders load nahi ho paaye.");
    }
  };

  useEffect(() => {
    if (user && view === "orders") {
      fetchOrders(user.id);
    }
  }, [user, view]);

  const toggleWishlist = (id) => {
    setWishlist((prev) => {
      const exists = prev.includes(id);
      notify(exists ? "Wishlist se hata diya gaya" : "Wishlist mein save kiya gaya");
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const addToCart = (product) => {
    setCart((prev) => {
      const exists = prev.find((item) => item._id === product._id);
      if (exists) {
        return prev.map((item) =>
          item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    notify(`${product.title} cart mein add hua`);
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item._id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const mrpTotal = cart.reduce((sum, item) => sum + (item.mrp || item.price) * item.quantity, 0);
  const catalogSavings = Math.max(0, mrpTotal - subtotal);
  const discountAmount = discountApplied ? Math.round(subtotal * 0.1) : 0;
  const deliveryFee = subtotal > 0 && subtotal < 1999 ? 79 : 0;
  const finalTotal = subtotal - discountAmount + deliveryFee;
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const categories = ["All", ...new Set(products.map((p) => p.category))];

  const filteredProducts = products
    .filter((p) => {
      const matchCat = category === "All" || p.category === category;
      const matchSearch =
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase());

      let matchPrice = true;
      if (priceRange === "under1000") matchPrice = p.price < 1000;
      else if (priceRange === "1000to2500") matchPrice = p.price >= 1000 && p.price <= 2500;
      else if (priceRange === "above2500") matchPrice = p.price > 2500;

      const matchRating = minRating === "all" || p.rating >= 4.5;
      const matchDeal = !onlyDeals || p.discountPct >= 25;

      return matchCat && matchSearch && matchPrice && matchRating && matchDeal;
    })
    .sort((a, b) => {
      if (sortBy === "low") return a.price - b.price;
      if (sortBy === "high") return b.price - a.price;
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "discount") return b.discountPct - a.discountPct;
      if (sortBy === "az") return a.title.localeCompare(b.title);
      return 0;
    });

  const wishlistedProducts = products.filter((p) => wishlist.includes(p._id));

  const collageBoxes = [
    {
      heading: "Up to 50% off | Deals on Gadgets",
      cta: "Explore Smart Gadgets",
      targetCat: "Smart Gadgets",
      items: products.filter((p) => p.category === "Smart Gadgets").slice(0, 4)
    },
    {
      heading: "Starting ₹399 | Home & Coffee Edit",
      cta: "Shop Home & Living",
      targetCat: "Home & Living",
      items: [
        ...products.filter((p) => p.category === "Home & Living").slice(0, 2),
        ...products.filter((p) => p.category === "Kitchen & Coffee").slice(0, 2)
      ]
    },
    {
      heading: "Style & Fitness | Daily Essentials",
      cta: "Shop Fashion & Apparel",
      targetCat: "Fashion & Apparel",
      items: [
        ...products.filter((p) => p.category === "Fashion & Apparel").slice(0, 2),
        ...products.filter((p) => p.category === "Fitness & Outdoors").slice(0, 2)
      ]
    }
  ];

  const applyCoupon = () => {
    if (couponInput.trim().toUpperCase() === "WELCOME10") {
      setDiscountApplied(true);
      notify("Coupon WELCOME10 applied! 10% extra discount mila.");
    } else {
      notify("Valid coupon code: WELCOME10");
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      if (isRegister) {
        await axios.post(`${API}/auth/register`, { name, email, password });
        notify("Account ban gaya! Ab Sign In karein.");
        setIsRegister(false);
        setPassword("");
      } else {
        const res = await axios.post(`${API}/auth/login`, { email, password });
        localStorage.setItem("user", JSON.stringify(res.data.user));
        setUser(res.data.user);
        notify(`Welcome back, ${res.data.user.name}!`);
        setView("shop");
      }
    } catch (err) {
      notify(err.response?.data?.message || "Authentication failed");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    setOrders([]);
    notify("Logged out");
  };

  const handleOrder = async (e) => {
    e.preventDefault();
    if (!user) {
      notify("Order place karne ke liye pehle Sign In karein");
      setView("auth");
      return;
    }
    if (!address.trim()) {
      notify("Delivery address likhna zaroori hai");
      return;
    }

    try {
      const items = cart.map((item) => ({
        productId: item._id,
        title: item.title,
        price: item.price,
        quantity: item.quantity
      }));

      const res = await axios.post(`${API}/orders`, {
        userId: user.id,
        items,
        totalAmount: finalTotal,
        address: `${address}, ${city} (${paymentMode})`
      });

      setLatestReceipt(res.data.order);
      setCart([]);
      setAddress("");
      setDiscountApplied(false);
      setCouponInput("");
      notify("Order confirmed! Receipt generate ho gayi.");
      setView("orders");
    } catch {
      notify("Order place karne mein error aaya");
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const selectCategoryAndShop = (cat) => {
    setCategory(cat);
    setSelectedProduct(null);
    setView("shop");
  };

  const showCatalog =
    category === "All" &&
    search === "" &&
    priceRange === "all" &&
    minRating === "all" &&
    !onlyDeals;

  return (
    <div className="app-shell">
      {toast && <div className="toast-banner">{toast}</div>}

      <header className="navbar">
        <div className="nav-inner">
          <div
            className="brand"
            onClick={() => {
              setSelectedProduct(null);
              setCategory("All");
              setSearch("");
              setPriceRange("all");
              setMinRating("all");
              setOnlyDeals(false);
              setView("shop");
            }}
          >
            <span className="brand-mark">BV</span>
            <div>
              <div className="brand-name">BuyVault</div>
              <div className="brand-tag">.in</div>
            </div>
          </div>

          <div className="location-box" title="Change Delivery City">
            <span className="loc-pin">📍</span>
            <div>
              <small>Deliver to</small>
              <select
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  notify(`Delivery city set to ${e.target.value}`);
                }}
                className="city-select"
              >
                <option value="Bareilly">Bareilly 243001</option>
                <option value="Lucknow">Lucknow 226001</option>
                <option value="Dehradun">Dehradun 248001</option>
                <option value="Delhi NCR">Delhi NCR 110001</option>
                <option value="Mumbai">Mumbai 400001</option>
              </select>
            </div>
          </div>

          <div className="nav-search-box">
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                if (view !== "shop") setView("shop");
              }}
              className="search-cat-select"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "All" ? "All Categories" : cat}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Search BuyVault.in for products, deals and more..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (view !== "shop") setView("shop");
              }}
            />
            {search && (
              <button className="clear-search" onClick={() => setSearch("")}>
                ✕
              </button>
            )}
            <button
              type="button"
              className="search-go-btn"
              onClick={() => setView("shop")}
            >
              🔍
            </button>
          </div>

          <div className="nav-actions">
            {user ? (
              <button
                className={`nav-account-btn ${view === "orders" ? "active" : ""}`}
                onClick={() => setView("orders")}
              >
                <small>Hello, {user.name.split(" ")[0]}</small>
                <strong>Orders & Account</strong>
              </button>
            ) : (
              <button
                className={`nav-account-btn ${view === "auth" ? "active" : ""}`}
                onClick={() => setView("auth")}
              >
                <small>Hello, sign in</small>
                <strong>Account & Lists</strong>
              </button>
            )}

            <button
              className={`nav-btn ${view === "wishlist" ? "active" : ""}`}
              onClick={() => setView("wishlist")}
            >
              ♥ Wishlist <span className="count-pill">{wishlist.length}</span>
            </button>

            <button
              className={`nav-btn cart-nav-btn ${view === "cart" ? "active" : ""}`}
              onClick={() => setView("cart")}
            >
              🛒 Cart <span className="count-pill">{totalItems}</span>
            </button>

            {user && (
              <button className="ghost-btn sm" onClick={handleLogout}>
                Sign Out
              </button>
            )}
          </div>
        </div>

        <div className="sub-nav">
          <div className="sub-nav-inner">
            <button
              className={`sub-link ${category === "All" && view === "shop" ? "active-sub" : ""}`}
              onClick={() => {
                setOnlyDeals(false);
                selectCategoryAndShop("All");
              }}
            >
              ☰ All
            </button>
            <button
              className={`sub-link ${onlyDeals ? "active-sub" : ""}`}
              onClick={() => {
                setOnlyDeals(!onlyDeals);
                setView("shop");
                notify(!onlyDeals ? "Flash Deals (25%+ OFF) active" : "Showing all deals");
              }}
            >
              🔥 Lightning Deals
            </button>
            <button
              className="sub-link"
              onClick={() => {
                setPriceRange("under1000");
                setView("shop");
                notify("Budget Store (Under ₹1,000) active");
              }}
            >
              💸 Under ₹999 Store
            </button>
            <button
              className={`sub-link ${category === "Smart Gadgets" ? "active-sub" : ""}`}
              onClick={() => selectCategoryAndShop("Smart Gadgets")}
            >
              Smart Gadgets
            </button>
            <button
              className={`sub-link ${category === "Fashion & Apparel" ? "active-sub" : ""}`}
              onClick={() => selectCategoryAndShop("Fashion & Apparel")}
            >
              Fashion
            </button>
            <button
              className={`sub-link ${category === "Home & Living" ? "active-sub" : ""}`}
              onClick={() => selectCategoryAndShop("Home & Living")}
            >
              Home & Living
            </button>
            <button
              className={`sub-link ${category === "Kitchen & Coffee" ? "active-sub" : ""}`}
              onClick={() => selectCategoryAndShop("Kitchen & Coffee")}
            >
              Kitchen & Coffee
            </button>
            <button
              className={`sub-link ${category === "Books & Stationery" ? "active-sub" : ""}`}
              onClick={() => selectCategoryAndShop("Books & Stationery")}
            >
              Books
            </button>
            <span className="sub-promo-tag">
              Code <b>WELCOME10</b> • Extra 10% OFF + Free Delivery ₹1,999+
            </span>
          </div>
        </div>
      </header>

      <main className="main-wrap">
        {view === "shop" && !selectedProduct && (
          <>
            <section className="hero-banner">
              <div className="hero-text">
                <span className="badge">MEGA VAULT FESTIVAL • UP TO 50% OFF</span>
                <h1>Everything you need—from morning coffee to weekend gear.</h1>
                <p>
                  Unlock limited-time lightning deals, budget picks under ₹999, extra 10% savings with <b>WELCOME10</b>, and fast doorstep delivery in {city}.
                </p>
                <div className="hero-cta-row">
                  <button
                    className="primary-btn"
                    onClick={() => {
                      setOnlyDeals(true);
                      notify("Top Lightning Deals unlocked!");
                    }}
                  >
                    Grab Lightning Deals
                  </button>
                  <button
                    className="hero-outline-btn"
                    onClick={() => setPriceRange("under1000")}
                  >
                    Shop Under ₹999
                  </button>
                </div>
              </div>

              <div className="hero-metrics">
                <div className="metric-box">
                  <strong>UP TO 50%</strong>
                  <span>Festival Markdowns</span>
                </div>
                <div className="metric-box">
                  <strong>EXTRA 10%</strong>
                  <span>Code: WELCOME10</span>
                </div>
                <div className="metric-box">
                  <strong>FREE</strong>
                  <span>Delivery ₹1,999+</span>
                </div>
              </div>
            </section>

            {showCatalog && products.length > 0 && (
              <section className="collage-grid">
                {collageBoxes.map((box) => (
                  <div key={box.heading} className="collage-card">
                    <h3>{box.heading}</h3>
                    <div className="collage-2x2">
                      {box.items.map((item) => (
                        <div
                          key={item._id}
                          className="collage-tile"
                          onClick={() => setSelectedProduct(item)}
                        >
                          <img
                            src={item.image}
                            alt={item.title}
                            onError={(e) => handleImageError(e, item.category)}
                          />
                          <span>{item.title.split(" ").slice(0, 3).join(" ")}</span>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="collage-link"
                      onClick={() => selectCategoryAndShop(box.targetCat)}
                    >
                      {box.cta} →
                    </button>
                  </div>
                ))}
              </section>
            )}

            <section className="category-bar">
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`cat-pill ${category === cat ? "cat-pill-active" : ""}`}
                  onClick={() => {
                    setCategory(cat);
                    setSelectedProduct(null);
                  }}
                >
                  <span>{CATEGORY_ICONS[cat] || "📦"}</span> {cat}
                </button>
              ))}
            </section>

            <section className="filter-bar">
              <div className="filter-left">
                <span className="result-count">
                  Showing <b>{filteredProducts.length}</b> curated picks
                </span>
                {(category !== "All" ||
                  priceRange !== "all" ||
                  minRating !== "all" ||
                  onlyDeals ||
                  search) && (
                  <button
                    className="reset-link"
                    onClick={() => {
                      setCategory("All");
                      setPriceRange("all");
                      setMinRating("all");
                      setOnlyDeals(false);
                      setSearch("");
                      setSortBy("default");
                    }}
                  >
                    Reset all filters ✕
                  </button>
                )}
              </div>

              <div className="filter-controls">
                <select
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value)}
                  className="control-select"
                >
                  <option value="all">Price: All Ranges</option>
                  <option value="under1000">Under ₹1,000</option>
                  <option value="1000to2500">₹1,000 – ₹2,500</option>
                  <option value="above2500">Above ₹2,500</option>
                </select>

                <select
                  value={minRating}
                  onChange={(e) => setMinRating(e.target.value)}
                  className="control-select"
                >
                  <option value="all">Rating: All Stars</option>
                  <option value="4.5">4.5★ & Above</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="control-select"
                >
                  <option value="default">Sort: Featured</option>
                  <option value="discount">Biggest Discount</option>
                  <option value="low">Price: Low to High</option>
                  <option value="high">Price: High to Low</option>
                  <option value="rating">Customer Rating</option>
                </select>
              </div>
            </section>

            {filteredProducts.length === 0 ? (
              <div className="empty-box">
                <h3>Koi deal match nahi hui</h3>
                <p>Filter ya search keyword change karke dobara try karein.</p>
                <button
                  className="primary-btn"
                  onClick={() => {
                    setCategory("All");
                    setPriceRange("all");
                    setMinRating("all");
                    setOnlyDeals(false);
                    setSearch("");
                  }}
                >
                  View All Deals
                </button>
              </div>
            ) : (
              <section className="product-grid">
                {filteredProducts.map((p) => {
                  const isSaved = wishlist.includes(p._id);
                  return (
                    <article key={p._id} className="product-card">
                      <div className="img-wrap">
                        <img
                          src={p.image}
                          alt={p.title}
                          onError={(e) => handleImageError(e, p.category)}
                        />
                        <span className="deal-ribbon">{p.dealTag}</span>
                        <span className="rating-badge">
                          ★ {p.rating} ({p.reviewsCount})
                        </span>
                        <button
                          type="button"
                          className={`wish-btn ${isSaved ? "saved" : ""}`}
                          onClick={() => toggleWishlist(p._id)}
                          title="Save to Wishlist"
                        >
                          {isSaved ? "♥" : "♡"}
                        </button>
                      </div>

                      <div className="card-body">
                        <div className="card-top-meta">
                          <span className="cat-label">{p.category}</span>
                          <span className="offer-pill">-{p.discountPct}% OFF</span>
                        </div>
                        <h3>{p.title}</h3>
                        <p className="desc-short">{p.description}</p>
                        <div className="delivery-note">FREE Delivery by BuyVault • {city}</div>
                        <div className="card-footer-row">
                          <div>
                            <span className="price">₹{p.price.toLocaleString("en-IN")}</span>
                            <span className="mrp-cut">₹{p.mrp.toLocaleString("en-IN")}</span>
                          </div>
                          <div className="card-btns">
                            <button
                              className="ghost-btn sm"
                              onClick={() => setSelectedProduct(p)}
                            >
                              View
                            </button>
                            <button
                              className="primary-btn sm"
                              onClick={() => addToCart(p)}
                            >
                              Add +
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>
            )}

            {!user && (
              <section className="reco-strip">
                <h3>See personalized recommendations</h3>
                <button className="reco-signin-btn" onClick={() => setView("auth")}>
                  Sign in
                </button>
                <p>
                  New customer?{" "}
                  <button
                    type="button"
                    className="inline-link"
                    onClick={() => {
                      setIsRegister(true);
                      setView("auth");
                    }}
                  >
                    Start here.
                  </button>
                </p>
              </section>
            )}
          </>
        )}

        {view === "shop" && selectedProduct && (
          <section className="panel-card">
            <button className="ghost-btn" onClick={() => setSelectedProduct(null)}>
              ← Back to BuyVault Store
            </button>
            <div className="detail-grid">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.title}
                className="detail-img"
                onError={(e) => handleImageError(e, selectedProduct.category)}
              />
              <div className="detail-info">
                <span className="cat-label">{selectedProduct.category}</span>
                <h2>{selectedProduct.title}</h2>
                <div className="detail-rating">
                  ★ {selectedProduct.rating} • {selectedProduct.reviewsCount} Verified Ratings •{" "}
                  <b>{selectedProduct.discountPct}% OFF</b>
                </div>
                <div className="detail-price">
                  ₹{selectedProduct.price.toLocaleString("en-IN")}{" "}
                  <span className="mrp-cut big">
                    ₹{selectedProduct.mrp.toLocaleString("en-IN")}
                  </span>
                </div>
                <p className="detail-desc">{selectedProduct.description}</p>
                <ul className="perks-list">
                  <li>✔ Fast delivery available to {city}</li>
                  <li>✔ Extra 10% OFF with coupon WELCOME10</li>
                  <li>✔ 7-Day Easy Replacement & Free Delivery above ₹1,999</li>
                </ul>
                <div className="detail-actions">
                  <button
                    className="primary-btn"
                    onClick={() => addToCart(selectedProduct)}
                  >
                    Add to Cart
                  </button>
                  <button
                    className="ghost-btn"
                    onClick={() => toggleWishlist(selectedProduct._id)}
                  >
                    {wishlist.includes(selectedProduct._id)
                      ? "♥ Saved in Wishlist"
                      : "♡ Save to Wishlist"}
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {view === "wishlist" && (
          <section className="panel-card">
            <h2>My Wishlist ({wishlistedProducts.length})</h2>
            {wishlistedProducts.length === 0 ? (
              <div className="empty-box">
                <p>Abhi aapne koi product wishlist mein save nahi kiya hai.</p>
                <button className="primary-btn" onClick={() => setView("shop")}>
                  Explore BuyVault Deals
                </button>
              </div>
            ) : (
              <div className="product-grid" style={{ marginTop: "16px" }}>
                {wishlistedProducts.map((p) => (
                  <article key={p._id} className="product-card">
                    <div className="img-wrap">
                      <img
                        src={p.image}
                        alt={p.title}
                        onError={(e) => handleImageError(e, p.category)}
                      />
                    </div>
                    <div className="card-body">
                      <span className="cat-label">{p.category}</span>
                      <h3>{p.title}</h3>
                      <div className="card-footer-row">
                        <span className="price">₹{p.price.toLocaleString("en-IN")}</span>
                        <div className="card-btns">
                          <button
                            className="ghost-btn sm"
                            onClick={() => toggleWishlist(p._id)}
                          >
                            Remove
                          </button>
                          <button
                            className="primary-btn sm"
                            onClick={() => addToCart(p)}
                          >
                            Move to Cart
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {view === "cart" && (
          <section className="panel-card">
            <h2>Shopping Cart ({totalItems} items)</h2>
            {cart.length === 0 ? (
              <div className="empty-box">
                <p>Aapka cart abhi khali hai.</p>
                <button className="primary-btn" onClick={() => setView("shop")}>
                  Continue Shopping
                </button>
              </div>
            ) : (
              <div className="cart-layout">
                <div className="cart-list">
                  {cart.map((item) => (
                    <div key={item._id} className="cart-row">
                      <div className="cart-item-meta">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="cart-thumb"
                          onError={(e) => handleImageError(e, item.category)}
                        />
                        <div>
                          <h4>{item.title}</h4>
                          <span>
                            {item.category} • ₹{item.price.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>

                      <div className="qty-controls">
                        <button onClick={() => updateQty(item._id, -1)}>-</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateQty(item._id, 1)}>+</button>
                      </div>

                      <div className="cart-line-total">
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="summary-card">
                  <h3>Price Details</h3>

                  <div className="coupon-row">
                    <input
                      type="text"
                      placeholder="Apply code: WELCOME10"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                    />
                    <button type="button" className="ghost-btn" onClick={applyCoupon}>
                      Apply
                    </button>
                  </div>

                  <div className="bill-line">
                    <span>Total MRP</span>
                    <span>₹{mrpTotal.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="bill-line discount">
                    <span>Deal Savings</span>
                    <span>- ₹{catalogSavings.toLocaleString("en-IN")}</span>
                  </div>
                  {discountApplied && (
                    <div className="bill-line discount">
                      <span>Coupon (WELCOME10)</span>
                      <span>- ₹{discountAmount.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  <div className="bill-line">
                    <span>Delivery Charges ({city})</span>
                    <span>{deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}</span>
                  </div>
                  <div className="bill-total">
                    <span>Total Payable</span>
                    <strong>₹{finalTotal.toLocaleString("en-IN")}</strong>
                  </div>

                  <form onSubmit={handleOrder} className="checkout-form">
                    <select
                      value={paymentMode}
                      onChange={(e) => setPaymentMode(e.target.value)}
                      className="control-select"
                    >
                      <option value="Cash on Delivery">Payment: Cash on Delivery</option>
                      <option value="UPI / QR">Payment: UPI / QR</option>
                      <option value="Debit / Credit Card">Payment: Debit / Credit Card</option>
                    </select>
                    <input
                      type="text"
                      placeholder="House / Street / Landmark"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                    <button type="submit" className="primary-btn full-w">
                      Place Order • ₹{finalTotal.toLocaleString("en-IN")}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </section>
        )}

        {view === "orders" && (
          <section className="panel-card">
            <h2>My Orders & Receipts</h2>

            {latestReceipt && (
              <div className="receipt-card">
                <div className="receipt-top">
                  <span className="badge">LATEST ORDER CONFIRMED</span>
                  <strong>₹{latestReceipt.totalAmount?.toLocaleString("en-IN")}</strong>
                </div>
                <p><b>Order ID:</b> {latestReceipt._id}</p>
                <p><b>Status:</b> {latestReceipt.status}</p>
                <p><b>Address & Payment:</b> {latestReceipt.address}</p>
                <p>
                  <b>Items:</b>{" "}
                  {latestReceipt.items
                    ?.map((i) => `${i.title} × ${i.quantity}`)
                    .join(", ")}
                </p>
              </div>
            )}

            {!user ? (
              <p>Apne orders dekhne ke liye Sign In karein.</p>
            ) : orders.length === 0 ? (
              <p>Abhi tak koi order place nahi hua hai.</p>
            ) : (
              <div className="orders-list">
                {orders.map((o) => (
                  <div key={o._id} className="order-item">
                    <div className="order-head">
                      <span><b>Order ID:</b> {o._id}</span>
                      <span className="status-tag">{o.status}</span>
                    </div>
                    <p>
                      <b>Total:</b> ₹{o.totalAmount.toLocaleString("en-IN")} •{" "}
                      <b>Delivery:</b> {o.address}
                    </p>
                    <p className="muted">
                      {o.items.map((i) => `${i.title} (${i.quantity})`).join(", ")}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {view === "auth" && (
          <section className="auth-card">
            <h2>{isRegister ? "Create BuyVault Account" : "Sign In to BuyVault"}</h2>
            <p className="muted">
              {isRegister
                ? "Apna account banayein aur exclusive deals paayein."
                : "Apne saved cart aur order history access karein."}
            </p>
            <form onSubmit={handleAuth} className="auth-form">
              {isRegister && (
                <input
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              )}
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button type="submit" className="primary-btn">
                {isRegister ? "Register" : "Sign In"}
              </button>
            </form>
            <button
              type="button"
              className="link-btn"
              onClick={() => setIsRegister(!isRegister)}
            >
              {isRegister
                ? "Already have an account? Sign In"
                : "New to BuyVault? Create Account"}
            </button>
          </section>
        )}
      </main>

      <footer className="amazon-footer">
        <button type="button" className="back-to-top" onClick={scrollToTop}>
          Back to top
        </button>

        <div className="footer-cols">
          <div>
            <h4>Get to Know Us</h4>
            <button type="button" onClick={() => selectCategoryAndShop("All")}>
              About BuyVault
            </button>
            <button type="button" onClick={() => { setOnlyDeals(true); setView("shop"); }}>
              Lightning & Festival Deals
            </button>
            <button type="button" onClick={() => { setMinRating("4.5"); setView("shop"); }}>
              Top Rated Customer Picks
            </button>
            <button type="button" onClick={() => selectCategoryAndShop("Smart Gadgets")}>
              New Tech Arrivals
            </button>
          </div>

          <div>
            <h4>Connect with Us</h4>
            <button type="button" onClick={() => notify("BuyVault Official Updates")}>
              Instagram
            </button>
            <button type="button" onClick={() => notify("BuyVault Community")}>
              Facebook
            </button>
            <button type="button" onClick={() => notify("BuyVault Live Alerts")}>
              X / Twitter
            </button>
            <button type="button" onClick={() => notify("BuyVault Video Reviews")}>
              YouTube
            </button>
          </div>

          <div>
            <h4>Make Money with Us</h4>
            <button type="button" onClick={() => selectCategoryAndShop("All")}>
              Sell on BuyVault
            </button>
            <button type="button" onClick={() => { setOnlyDeals(true); setView("shop"); }}>
              BuyVault Deal Partner
            </button>
            <button type="button" onClick={() => notify("Coupon WELCOME10 active for shoppers")}>
              Refer & Earn Rewards
            </button>
            <button type="button" onClick={() => selectCategoryAndShop("Bags & Travel")}>
              Bulk & Corporate Orders
            </button>
          </div>

          <div>
            <h4>Let Us Help You</h4>
            <button type="button" onClick={() => setView(user ? "orders" : "auth")}>
              Your Account & Orders
            </button>
            <button type="button" onClick={() => setView("wishlist")}>
              Your Saved Wishlist
            </button>
            <button type="button" onClick={() => setView("cart")}>
              Shopping Cart & Checkout
            </button>
            <button type="button" onClick={() => notify("7-day easy replacement & free delivery ₹1,999+")}>
              Shipping, Returns & 100% Protection
            </button>
          </div>
        </div>

        <div className="footer-locale-bar">
          <div className="footer-brand-pill">BuyVault.in</div>
          <div className="locale-pills">
            <span>🌐 English</span>
            <span>🇮🇳 India • {city}</span>
            <span>₹ INR</span>
          </div>
        </div>

        <div className="footer-services-grid">
          <div onClick={() => selectCategoryAndShop("Smart Gadgets")}>
            <strong>BuyVault Gadgets</strong>
            <small>Smart tech & accessories</small>
          </div>
          <div onClick={() => setOnlyDeals(true)}>
            <strong>BuyVault Deals</strong>
            <small>Daily markdowns & coupons</small>
          </div>
          <div onClick={() => setView("orders")}>
            <strong>BuyVault Orders</strong>
            <small>Instant receipts & tracking</small>
          </div>
          <div onClick={() => setView("cart")}>
            <strong>BuyVault Pay</strong>
            <small>UPI, Cards & Cash on Delivery</small>
          </div>
        </div>

        <div className="footer-bottom">
          <span>Conditions of Use & Sale • Privacy Notice • Interest-Based Ads</span>
          <span>© 2026 BuyVault.in Retail. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}