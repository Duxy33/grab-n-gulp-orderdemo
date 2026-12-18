/* Grab n Gulp — demo catalog data. All products, prices and brands are sample data. */
(function () {
  "use strict";

  const categories = [
    { id: "vegetables", name: "Vegetables", short: "Veggies", emoji: "🥦", tint: "#e4f6e8", tint2: "#cdeed6", blurb: "Farm-fresh picks" },
    { id: "dairy-breakfast", name: "Dairy & Breakfast", short: "Dairy", emoji: "🥛", tint: "#e8f2ff", tint2: "#d3e6ff", blurb: "Milk, bread, eggs" },
    { id: "chicken-meat-fish", name: "Chicken, Meat & Fish", short: "Meat & Fish", emoji: "🍗", tint: "#fdebe8", tint2: "#f9d6cf", blurb: "Cut fresh daily" },
    { id: "snacks", name: "Snacks & Munchies", short: "Snacks", emoji: "🍿", tint: "#fff5d9", tint2: "#ffe9b5", blurb: "Chips, biscuits, more" },
    { id: "instant-food", name: "Instant Food", short: "Instant", emoji: "🍜", tint: "#fff0e0", tint2: "#ffdfc0", blurb: "Ready in minutes" },
    { id: "atta-rice-dal", name: "Atta, Rice & Dal", short: "Atta & Rice", emoji: "🌾", tint: "#f7f0e1", tint2: "#eddfc2", blurb: "Everyday staples" },
    { id: "tea-coffee", name: "Tea & Coffee", short: "Tea & Coffee", emoji: "☕", tint: "#f2ece6", tint2: "#e4d5c6", blurb: "Your daily brew" },
    { id: "beauty", name: "Beauty & Care", short: "Beauty", emoji: "🧴", tint: "#fdeaf4", tint2: "#f9d5e8", blurb: "Skin, hair, smile" },
    { id: "pharmacy", name: "Pharmacy", short: "Pharmacy", emoji: "💊", tint: "#e6f5fb", tint2: "#cdeaf5", blurb: "Health essentials" },
    { id: "flowers-gifts", name: "Flowers & Gifts", short: "Flowers", emoji: "💐", tint: "#fdebf0", tint2: "#f9d2dd", blurb: "Say it with a gift" },
    { id: "printing", name: "Printing", short: "Printing", emoji: "🖨️", tint: "#ececfb", tint2: "#dcdcf6", blurb: "Print in a flash" },
    { id: "kfc", name: "KFC", short: "KFC", emoji: "🍟", tint: "#fdeaea", tint2: "#f8d0d0", blurb: "Hot & crispy" },
    { id: "burger-king", name: "Burger King", short: "Burger King", emoji: "🍔", tint: "#fff0e4", tint2: "#ffdcbf", blurb: "Flame-grilled" }
  ];

  // cat, brand, name, pack, price, mrp, emoji, rating
  const raw = [
    // Vegetables
    ["vegetables", "Grab n Gulp Fresh", "Fresh Tomatoes", "500 g", 0.24, 0.33, "🍅", 4.4, "bestseller"],
    ["vegetables", "Grab n Gulp Fresh", "Onions", "1 kg", 0.37, 0.46, "🧅", 4.3],
    ["vegetables", "Grab n Gulp Fresh", "Potatoes", "1 kg", 0.35, 0.43, "🥔", 4.2],
    ["vegetables", "Grab n Gulp Fresh", "Green Capsicum", "250 g", 0.26, 0.35, "🫑", 4.1],
    ["vegetables", "Grab n Gulp Fresh", "Tender Coriander", "100 g", 0.11, 0.16, "🌿", 4.0],
    ["vegetables", "Grab n Gulp Fresh", "Baby Spinach", "250 g", 0.41, 0.52, "🥬", 4.3, "", false],

    // Dairy & Breakfast
    ["dairy-breakfast", "Amul", "Gold Full Cream Milk", "500 ml", 0.35, 0.36, "🥛", 4.6, "bestseller"],
    ["dairy-breakfast", "Amul", "Butter", "100 g", 0.65, 0.67, "🧈", 4.5],
    ["dairy-breakfast", "Britannia", "Brown Bread", "400 g", 0.6, 0.6, "🍞", 4.3],
    ["dairy-breakfast", "Grab n Gulp Fresh", "Farm Eggs", "6 pcs", 0.59, 0.65, "🥚", 4.4, "popular"],
    ["dairy-breakfast", "Nestlé A+", "Dahi (Curd)", "400 g", 0.49, 0.52, "🍶", 4.2],
    ["dairy-breakfast", "Kellogg's", "Corn Flakes", "475 g", 2.33, 2.6, "🥣", 4.4],

    // Chicken, Meat & Fish
    ["chicken-meat-fish", "Grab n Gulp Fresh", "Chicken Curry Cut", "500 g", 2.05, 2.38, "🍗", 4.5, "bestseller"],
    ["chicken-meat-fish", "Grab n Gulp Fresh", "Chicken Breast Boneless", "250 g", 1.79, 2, "🍖", 4.3],
    ["chicken-meat-fish", "Grab n Gulp Fresh", "Rohu Fish Steaks", "500 g", 2, 2.28, "🐟", 4.2],
    ["chicken-meat-fish", "Grab n Gulp Fresh", "Mutton Curry Cut", "500 g", 4.87, 5.41, "🥩", 4.4],
    ["chicken-meat-fish", "Grab n Gulp Fresh", "Prawns, Medium", "250 g", 2.48, 2.82, "🦐", 4.1, "", false],

    // Snacks
    ["snacks", "Lay's", "Classic Salted Potato Chips", "52 g", 0.22, 0.22, "🥔", 4.3],
    ["snacks", "Kurkure", "Masala Munch", "90 g", 0.22, 0.22, "🌽", 4.2],
    ["snacks", "Parle", "Parle-G Original Glucose Biscuits", "250 g", 0.33, 0.33, "🍪", 4.6, "bestseller"],
    ["snacks", "Haldiram's", "Aloo Bhujia", "200 g", 0.6, 0.65, "🥨", 4.4],
    ["snacks", "Cadbury", "Dairy Milk Silk", "60 g", 1.03, 1.08, "🍫", 4.5, "popular"],
    ["snacks", "Grab n Gulp Kitchen", "Roasted Almonds", "100 g", 1.3, 1.52, "🌰", 4.3],

    // Instant Food
    ["instant-food", "Maggi", "2-Minute Masala Noodles", "4 × 70 g", 0.61, 0.65, "🍜", 4.6, "bestseller"],
    ["instant-food", "Sunfeast Yippee", "Magic Masala Noodles", "4 × 70 g", 0.54, 0.56, "🍝", 4.2],
    ["instant-food", "MTR", "Rava Idli Mix", "500 g", 1.03, 1.14, "🥟", 4.3],
    ["instant-food", "Knorr", "Classic Hot & Sour Soup", "44 g", 0.65, 0.67, "🍲", 4.0],

    // Atta, Rice & Dal
    ["atta-rice-dal", "Aashirvaad", "Shudh Chakki Whole Wheat Atta", "5 kg", 2.87, 3.2, "🌾", 4.5, "bestseller"],
    ["atta-rice-dal", "India Gate", "Classic Basmati Rice", "1 kg", 1.79, 2, "🍚", 4.4],
    ["atta-rice-dal", "Grab n Gulp Pantry", "Toor Dal (Arhar)", "1 kg", 1.94, 2.16, "🫘", 4.2],
    ["atta-rice-dal", "Tata Sampann", "Fine Besan", "500 g", 0.92, 1.03, "🥞", 4.3],

    // Tea & Coffee
    ["tea-coffee", "Tata Tea", "Premium Leaf Tea", "500 g", 2.93, 3.14, "🫖", 4.5, "popular"],
    ["tea-coffee", "Nescafé", "Classic Instant Coffee", "100 g", 3.2, 3.41, "☕", 4.6, "bestseller"],
    ["tea-coffee", "Brooke Bond", "Red Label Natural Care Tea", "250 g", 1.52, 1.63, "🍃", 4.3],
    ["tea-coffee", "Bru", "Instant Coffee", "100 g", 2.44, 2.6, "🥤", 4.2],

    // Beauty
    ["beauty", "Dove", "Cream Beauty Bathing Bar", "3 × 100 g", 2.16, 2.44, "🧼", 4.5, "popular"],
    ["beauty", "Himalaya", "Neem Purifying Face Wash", "150 ml", 1.79, 1.95, "🧴", 4.4],
    ["beauty", "Colgate", "Strong Teeth Toothpaste", "200 g", 1.25, 1.3, "🪥", 4.4],
    ["beauty", "L'Oréal Paris", "Glycolic Bright Serum", "30 ml", 5.41, 6.49, "✨", 4.3, "", false],

    // Pharmacy
    ["pharmacy", "Micro Labs", "Dolo 650 Paracetamol", "15 tablets", 0.34, 0.36, "💊", 4.6, "bestseller"],
    ["pharmacy", "Cetaphil", "Moisturising Cream", "80 g", 4.87, 5.15, "💧", 4.5],
    ["pharmacy", "Grab n Gulp Wellness", "ORS Electrolyte Powder", "5 sachets", 1.19, 1.35, "🥤", 4.3],
    ["pharmacy", "Band-Aid", "Washproof Bandages", "20 strips", 0.7, 0.76, "🩹", 4.4],

    // Flowers & Gifts
    ["flowers-gifts", "Grab n Gulp Florist", "Red Rose Bouquet", "12 stems", 4.32, 5.41, "💐", 4.6, "bestseller"],
    ["flowers-gifts", "Grab n Gulp Florist", "Mixed Gerbera Bunch", "10 stems", 4.87, 5.63, "🌷", 4.4],
    ["flowers-gifts", "Grab n Gulp Gifts", "Chocolate Gift Hamper", "1 hamper", 5.95, 7.04, "🎁", 4.5, "popular"],
    ["flowers-gifts", "Grab n Gulp Gifts", "Birthday Greeting Card", "1 card", 0.53, 0.65, "💌", 4.2],

    // Printing
    ["printing", "Grab n Gulp Print", "Black & White Document Print", "per page", 0.03, 0, "🖨️", 4.4, "popular"],
    ["printing", "Grab n Gulp Print", "Colour Document Print", "per page", 0.11, 0, "📄", 4.3],
    ["printing", "Grab n Gulp Print", "Spiral Binding", "up to 100 pages", 0.43, 0, "📒", 4.2],
    ["printing", "Grab n Gulp Print", "Passport-size Photos", "sheet of 8", 0.65, 0, "🖼️", 4.3],

    // KFC
    ["kfc", "KFC", "Hot & Crispy Chicken", "2 pcs", 2.37, 2.7, "🍗", 4.5, "bestseller"],
    ["kfc", "KFC", "Zinger Burger", "1 pc", 1.94, 2.16, "🍔", 4.6, "popular"],
    ["kfc", "KFC", "Popcorn Chicken", "Medium", 2.7, 3.02, "🍿", 4.4],
    ["kfc", "KFC", "Peri Peri Fries", "Large", 1.4, 1.61, "🍟", 4.3],

    // Burger King
    ["burger-king", "Burger King", "Whopper Chicken", "1 pc", 2.16, 2.48, "🍔", 4.5, "bestseller"],
    ["burger-king", "Burger King", "Crispy Veg Burger", "1 pc", 1.07, 1.29, "🥬", 4.2],
    ["burger-king", "Burger King", "Chicken Royale", "1 pc", 1.83, 2.05, "🍗", 4.4],
    ["burger-king", "Burger King", "Classic Fries", "Medium", 0.96, 1.07, "🍟", 4.3]
  ];

  const products = raw.map(function (r, i) {
    const cat = categories.find(function (c) { return c.id === r[0]; });
    return {
      id: "p" + String(i + 1).padStart(2, "0"),
      cat: r[0],
      brand: r[1],
      name: r[2],
      pack: r[3],
      price: r[4],
      mrp: r[5],
      emoji: r[6],
      rating: r[7],
      tags: r[8] ? [r[8]] : [],
      inStock: r[9] !== false,
      tint: cat.tint,
      tint2: cat.tint2,
      tint3: cat.tint + "66"
    };
  });

  const promos = [
    {
      id: "free-delivery",
      kicker: "Everyday saving",
      title: "Free delivery over $5.41",
      text: "Add items worth $5.41 or more to your cart. The $1 delivery fee becomes $0.",
      emoji: "🛵",
      theme: "green"
    },
    {
      id: "fresh-picks",
      kicker: "Fresh picks",
      title: "Up to 25% off on veggies & fruit",
      text: "Hand-picked vegetables at friendly prices. While stocks last.",
      emoji: "🥬",
      theme: "lime",
      link: { label: "Shop vegetables", cat: "vegetables" }
    },
    {
      id: "weekend-combo",
      kicker: "Movie night",
      title: "Snacks that go with every show",
      text: "Chips, chocolate and roasted nuts. Add them to your next order in a tap.",
      emoji: "🍿",
      theme: "sun",
      link: { label: "Shop snacks", cat: "snacks" }
    }
  ];

  window.GNG_CATALOG = { categories: categories, products: products, promos: promos };
})();
