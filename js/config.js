const SHOP = {
  name: "Hangout Spot",
  tagline: "The Tapri & Safal Store: chai, sandwiches and daily needs, right next to the hostels",
  owner: "Gurudayal ji & family",
  since: 2015,
  location: "Near the hostel premises, University Campus",
  whatsapp: "",
  phone: "",
  mapEmbed: "https://www.google.com/maps?q=university+campus&output=embed",
  formspreeId: "",

  hours: {
    0: { open: "09:00", close: "22:00" },
    1: { open: "07:30", close: "23:00" },
    2: { open: "07:30", close: "23:00" },
    3: { open: "07:30", close: "23:00" },
    4: { open: "07:30", close: "23:00" },
    5: { open: "07:30", close: "23:00" },
    6: { open: "08:00", close: "23:00" }
  },

  rushHours: [
    { from: "08:00", to: "09:00", label: "Morning chai before the first lecture" },
    { from: "13:00", to: "14:00", label: "Lunch: sandwiches & wraps instead of the mess" },
    { from: "21:00", to: "23:00", label: "Night hot chocolate rush" }
  ]
};

const CATEGORIES = [
  { id: "chai",     label: "Chai & hot chocolate",       counter: "tapri" },
  { id: "snacks",   label: "Sandwiches & wraps",         counter: "tapri" },
  { id: "maggi",    label: "Maggi",                      counter: "tapri" },
  { id: "juice",    label: "Fresh juices (summer)",      counter: "tapri" },
  { id: "store",    label: "Dairy, fruit & vegetables",  counter: "safal" },
  { id: "cold",     label: "Ice cream & cold drinks",    counter: "safal" },
  { id: "munchies", label: "Chips & biscuits",           counter: "safal" }
];

const MENU = [
  { name: "Chai",                 price: 10,  category: "chai" },
  { name: "Adrak Chai",           price: 15,  category: "chai" },
  { name: "Hot Chocolate",        price: 40,  category: "chai",   tag: "bestseller" },
  { name: "Coffee",               price: 20,  category: "chai" },

  { name: "Veg Sandwich",         price: 40,  category: "snacks", tag: "bestseller" },
  { name: "Cheese Grilled Sandwich", price: 60, category: "snacks" },
  { name: "Paneer Wrap",          price: 70,  category: "snacks" },
  { name: "Veg Wrap",             price: 50,  category: "snacks" },

  { name: "Plain Maggi",          price: 30,  category: "maggi" },
  { name: "Masala Maggi",         price: 35,  category: "maggi" },
  { name: "Cheese Maggi",         price: 45,  category: "maggi" },

  { name: "Mosambi Juice",        price: 40,  category: "juice" },
  { name: "Watermelon Juice",     price: 40,  category: "juice" },

  { name: "Milk (500ml)",         price: 28,  category: "store" },
  { name: "Curd (400g)",          price: 35,  category: "store" },
  { name: "Paneer (200g)",        price: 90,  category: "store" },
  { name: "Bananas (dozen)",      price: 60,  category: "store" },
  { name: "Apples (1kg)",         price: 180, category: "store" },
  { name: "Seasonal Vegetables",  price: 40,  category: "store" },

  { name: "Ice Cream Cup",        price: 30,  category: "cold",   tag: "bestseller" },
  { name: "Ice Cream Cone",       price: 40,  category: "cold" },
  { name: "Cold Drink (250ml)",   price: 20,  category: "cold" },
  { name: "Cold Drink (750ml)",   price: 45,  category: "cold" },

  { name: "Chips Packet",         price: 20,  category: "munchies" },
  { name: "Biscuits",             price: 10,  category: "munchies" },
  { name: "Cookies Pack",         price: 30,  category: "munchies" }
];

const COMBOS = [
  { title: "Winter night special", items: ["Hot Chocolate", "Cheese Grilled Sandwich"], note: "The 10 PM hostel ritual" },
  { title: "Skip-the-mess meal",   items: ["Veg Sandwich", "Masala Maggi", "Chai"], note: "Dinner without the 700 m walk" },
  { title: "Late-night study kit", items: ["Chips Packet", "Biscuits", "Cold Drink (250ml)", "Chai"], note: "One stop at each counter" }
];

const TESTIMONIALS = [];

const GALLERY = [];
