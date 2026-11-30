import express from "express";
import Product from "../models/Product.js";

const router = express.Router();

const buyVaultCatalog = [
  // 1. Kitchen & Coffee
  {
    title: "Ceramic Pour-Over Coffee Maker",
    description: "Handcrafted matte ceramic dripper with borosilicate glass carafe for smooth morning brews.",
    price: 1699,
    image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=600",
    category: "Kitchen & Coffee"
  },
  {
    title: "Electric Milk Frother Wand",
    description: "Stainless steel high-speed frother for cappuccino, matcha, and hot chocolate in 15 seconds.",
    price: 649,
    image: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=600",
    category: "Kitchen & Coffee"
  },
  {
    title: "Insulated Bamboo Travel Tumbler",
    description: "Double-wall vacuum steel flask with natural bamboo exterior, keeps drinks hot for 12 hours.",
    price: 899,
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600",
    category: "Kitchen & Coffee"
  },

  // 2. Home & Living
  {
    title: "Minimalist Wooden Table Lamp",
    description: "Warm LED ambient bedside lamp with solid oak base and woven linen shade.",
    price: 1499,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600",
    category: "Home & Living"
  },
  {
    title: "Indoor Monstera Ceramic Planter",
    description: "Matte white ribbed ceramic pot with drainage tray for desk and living room plants.",
    price: 799,
    image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600",
    category: "Home & Living"
  },
  {
    title: "Aromatherapy Soy Wax Candle Set",
    description: "Pack of 3 hand-poured lavender, sandalwood, and vanilla soy candles with 40-hour burn time.",
    price: 999,
    image: "https://images.unsplash.com/photo-1603006905003-be475563bc59?w=600",
    category: "Home & Living"
  },

  // 3. Books & Stationery
  {
    title: "Dotted Hardcover Bullet Journal",
    description: "120 GSM thick fountain-pen friendly ivory paper with lay-flat binding and elastic band.",
    price: 499,
    image: "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600",
    category: "Books & Stationery"
  },
  {
    title: "Atomic Habits — Paperback Edition",
    description: "Bestselling practical guide on building good habits and breaking bad ones by James Clear.",
    price: 449,
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600",
    category: "Books & Stationery"
  },
  {
    title: "Aluminum Desk Organizer Tray",
    description: "Anodized metal catchall tray for pens, sticky notes, keys, and daily desk essentials.",
    price: 1199,
    image: "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=600",
    category: "Books & Stationery"
  },

  // 4. Fitness & Outdoors
  {
    title: "Non-Slip TPE Yoga & Workout Mat",
    description: "6mm high-density eco-friendly mat with alignment lines and carry strap.",
    price: 1299,
    image: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600",
    category: "Fitness & Outdoors"
  },
  {
    title: "Adjustable Steel Skipping Rope",
    description: "Tangle-free ball-bearing speed rope with weighted foam handles for cardio workouts.",
    price: 399,
    image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600",
    category: "Fitness & Outdoors"
  },
  {
    title: "2-Person Waterproof Camping Tent",
    description: "Lightweight pop-up dome tent with rainfly and ventilation mesh for weekend treks.",
    price: 3499,
    image: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=600",
    category: "Fitness & Outdoors"
  },

  // 5. Bags & Travel
  {
    title: "Canvas Weekend Duffle Bag",
    description: "Heavy-duty waxed canvas travel bag with vegan leather straps and separate shoe compartment.",
    price: 2599,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600",
    category: "Bags & Travel"
  },
  {
    title: "RFID Blocking Leather Passport Wallet",
    description: "Slim travel organizer for passport, boarding pass, SIM cards, and currency notes.",
    price: 849,
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600",
    category: "Bags & Travel"
  },
  {
    title: "Anti-Theft Laptop Commuter Backpack",
    description: "Water-repellent 16-inch laptop backpack with hidden back zipper and USB charging port.",
    price: 1899,
    image: "https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=600",
    category: "Bags & Travel"
  },

  // 6. Smart Gadgets
  {
    title: "Portable Mini Bluetooth Projector",
    description: "1080p supported pocket home-cinema projector with HDMI, USB, and built-in speaker.",
    price: 5499,
    image: "https://images.unsplash.com/photo-1535016120720-40c646be5580?w=600",
    category: "Smart Gadgets"
  },
  {
    title: "3-in-1 Foldable Magnetic Charging Stand",
    description: "Fast wireless charging dock for phone, earbuds, and smartwatch with night LED indicator.",
    price: 2199,
    image: "https://images.unsplash.com/photo-1586816879360-004f5b0c51e3?w=600",
    category: "Smart Gadgets"
  },
  {
    title: "RGB Mechanical TKL Keyboard",
    description: "Compact 87-key hot-swappable tactile mechanical keyboard with detachable Type-C cable.",
    price: 3299,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600",
    category: "Smart Gadgets"
  },

  // 7. Fashion & Apparel
  {
    title: "Oversized Heavyweight Cotton Hoodie",
    description: "380 GSM brushed fleece unisex hoodie in sage green for everyday comfort.",
    price: 1599,
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600",
    category: "Fashion & Apparel"
  },
  {
    title: "Classic Polarized Wayfarer Sunglasses",
    description: "UV400 protective polarized lenses with lightweight matte acetate frame.",
    price: 1199,
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600",
    category: "Fashion & Apparel"
  },
  {
    title: "Everyday Knit Running Sneakers",
    description: "Breathable mesh upper with memory-foam cushioned sole for all-day walking and runs.",
    price: 2399,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
    category: "Fashion & Apparel"
  },

  // 8. Personal Care
  {
    title: "Vitamin C & Hyaluronic Face Serum",
    description: "Lightweight daily brightening serum for hydration and even skin tone, dermatologically tested.",
    price: 599,
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600",
    category: "Personal Care"
  },
  {
    title: "Cordless Ceramic Hair & Beard Trimmer",
    description: "90-minute runtime USB-C rechargeable trimmer with 4 precision guide combs.",
    price: 1399,
    image: "https://images.unsplash.com/photo-1621607512214-68297480165e?w=600",
    category: "Personal Care"
  },
  {
    title: "Bamboo Charcoal Skincare Gift Box",
    description: "Complete 4-step daily grooming kit with cleanser, scrub, clay mask, and moisturizer.",
    price: 1099,
    image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600",
    category: "Personal Care"
  }
];

// Get all products (auto-seed if DB is empty)
router.get("/", async (req, res) => {
  try {
    let products = await Product.find();
    if (products.length === 0) {
      products = await Product.insertMany(buyVaultCatalog);
    }
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Replace old products with fresh 24-item BuyVault catalog
router.get("/seed-fresh", async (req, res) => {
  try {
    await Product.deleteMany({});
    const products = await Product.insertMany(buyVaultCatalog);
    res.json({
      message: "BuyVault 24-product catalog loaded successfully!",
      count: products.length
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Single product details
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;