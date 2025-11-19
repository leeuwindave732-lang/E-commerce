const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('../frontend'));
app.use('/Images', express.static('../Images'));

// Mock data for demonstration with local brand images
const mockProducts = [
  {
    id: 1,
    title: "Calvin Klein Classic Fit Polo",
    price: 89.99,
    description: "Premium cotton polo shirt with classic fit and Calvin Klein branding",
    category: "men's clothing",
    image: "/Images/CALVINKLEIN.webp",
    rating: { rate: 4.8, count: 120 }
  },
  {
    id: 2,
    title: "Calvin Klein Slim Fit Jeans",
    price: 129.99,
    description: "Modern slim fit jeans with stretch fabric for comfort",
    category: "men's clothing",
    image: "/Images/CALVINKLEIN1.webp",
    rating: { rate: 4.6, count: 85 }
  },
  {
    id: 3,
    title: "Calvin Klein Leather Jacket",
    price: 299.99,
    description: "Genuine leather jacket with minimalist design",
    category: "men's clothing",
    image: "/Images/CALVINKLEIN2.webp",
    rating: { rate: 4.7, count: 95 }
  },
  {
    id: 4,
    title: "Gucci Silk Scarf",
    price: 450.00,
    description: "Luxurious silk scarf with GG pattern",
    category: "women's clothing",
    image: "/Images/GUCCI.webp",
    rating: { rate: 4.5, count: 150 }
  },
  {
    id: 5,
    title: "Gucci Leather Handbag",
    price: 1890.00,
    description: "Iconic GG Marmont leather handbag",
    category: "women's clothing",
    image: "/Images/GUCCI1.webp",
    rating: { rate: 4.8, count: 120 }
  },
  {
    id: 6,
    title: "Gucci Platform Sneakers",
    price: 890.00,
    description: "High-fashion platform sneakers with Gucci stripes",
    category: "women's clothing",
    image: "/Images/GUCCI2.webp",
    rating: { rate: 4.6, count: 85 }
  },
  {
    id: 7,
    title: "Prada Saffiano Leather Bag",
    price: 2100.00,
    description: "Classic Prada Saffiano leather tote bag",
    category: "women's clothing",
    image: "/Images/PRADA.webp",
    rating: { rate: 4.7, count: 95 }
  },
  {
    id: 8,
    title: "Prada Nylon Backpack",
    price: 1250.00,
    description: "Stylish nylon backpack with Prada logo",
    category: "women's clothing",
    image: "/Images/PRADA1.webp",
    rating: { rate: 4.5, count: 150 }
  },
  {
    id: 9,
    title: "Prada Leather Loafers",
    price: 890.00,
    description: "Elegant leather loafers with Prada triangle logo",
    category: "women's clothing",
    image: "/Images/PRADA2.webp",
    rating: { rate: 4.8, count: 120 }
  },
  {
    id: 10,
    title: "Versace Medusa Sunglasses",
    price: 395.00,
    description: "Designer sunglasses with iconic Medusa logo",
    category: "accessories",
    image: "/Images/VERSACE.webp",
    rating: { rate: 4.6, count: 85 }
  },
  {
    id: 11,
    title: "Versace Silk Dress",
    price: 1890.00,
    description: "Luxurious silk dress with Versace patterns",
    category: "women's clothing",
    image: "/Images/VERSACE1.webp",
    rating: { rate: 4.7, count: 95 }
  },
  {
    id: 12,
    title: "Versace Chain Wallet",
    price: 650.00,
    description: "Designer chain wallet with Versace branding",
    category: "accessories",
    image: "/Images/VERSACE2.webp",
    rating: { rate: 4.5, count: 150 }
  },
  {
    id: 13,
    title: "Zara Wool Coat",
    price: 159.99,
    description: "Warm wool coat perfect for winter",
    category: "women's clothing",
    image: "/Images/ZARA.webp",
    rating: { rate: 4.8, count: 120 }
  },
  {
    id: 14,
    title: "Zara Denim Jacket",
    price: 79.99,
    description: "Classic denim jacket with modern fit",
    category: "women's clothing",
    image: "/Images/ZARA1.webp",
    rating: { rate: 4.6, count: 85 }
  },
  {
    id: 15,
    title: "Zara Leather Boots",
    price: 129.99,
    description: "Comfortable leather ankle boots",
    category: "women's clothing",
    image: "/Images/ZARA2.webp",
    rating: { rate: 4.7, count: 95 }
  }
];

// Database connection
let db;
async function connectDB() {
  try {
    db = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ecommerce'
    });
    console.log('Connected to MySQL database');
    // Make db available to routes
    app.locals.db = db;
  } catch (error) {
    console.error('Database connection failed, using mock data:', error.message);
    // Make mock data available to routes
    app.locals.mockProducts = mockProducts;
  }
}

// Routes
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/auth', require('./routes/auth'));

// Start server
async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
