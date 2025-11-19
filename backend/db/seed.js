const mysql = require('mysql2/promise');
require('dotenv').config();

async function seedDatabase() {
  try {
    // Create connection
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: 'ecommerce'
    });

    console.log('Connected to database');

    // Define products with local images
    const products = [
      {
        id: 1,
        title: "Calvin Klein Classic Fit Polo",
        description: "Premium cotton polo shirt with classic fit and Calvin Klein branding",
        price: 89.99,
        image_url: "/Images/CALVINKLEIN.webp",
        category: "men's clothing"
      },
      {
        id: 2,
        title: "Calvin Klein Slim Fit Jeans",
        description: "Modern slim fit jeans with stretch fabric for comfort",
        price: 129.99,
        image_url: "/Images/CALVINKLEIN1.webp",
        category: "men's clothing"
      },
      {
        id: 3,
        title: "Calvin Klein Leather Jacket",
        description: "Genuine leather jacket with minimalist design",
        price: 299.99,
        image_url: "/Images/CALVINKLEIN2.webp",
        category: "men's clothing"
      },
      {
        id: 4,
        title: "Gucci Silk Scarf",
        description: "Luxurious silk scarf with GG pattern",
        price: 450.00,
        image_url: "/Images/GUCCI.webp",
        category: "women's clothing"
      },
      {
        id: 5,
        title: "Gucci Leather Handbag",
        description: "Iconic GG Marmont leather handbag",
        price: 1890.00,
        image_url: "/Images/GUCCI1.webp",
        category: "women's clothing"
      },
      {
        id: 6,
        title: "Gucci Platform Sneakers",
        description: "High-fashion platform sneakers with Gucci stripes",
        price: 890.00,
        image_url: "/Images/GUCCI2.webp",
        category: "women's clothing"
      },
      {
        id: 7,
        title: "Prada Saffiano Leather Bag",
        description: "Classic Prada Saffiano leather tote bag",
        price: 2100.00,
        image_url: "/Images/PRADA.webp",
        category: "women's clothing"
      },
      {
        id: 8,
        title: "Prada Nylon Backpack",
        description: "Stylish nylon backpack with Prada logo",
        price: 1250.00,
        image_url: "/Images/PRADA1.webp",
        category: "women's clothing"
      },
      {
        id: 9,
        title: "Prada Leather Loafers",
        description: "Elegant leather loafers with Prada triangle logo",
        price: 890.00,
        image_url: "/Images/PRADA2.webp",
        category: "women's clothing"
      },
      {
        id: 10,
        title: "Versace Medusa Sunglasses",
        description: "Designer sunglasses with iconic Medusa logo",
        price: 395.00,
        image_url: "/Images/VERSACE.webp",
        category: "accessories"
      },
      {
        id: 11,
        title: "Versace Silk Dress",
        description: "Luxurious silk dress with Versace patterns",
        price: 1890.00,
        image_url: "/Images/VERSACE1.webp",
        category: "women's clothing"
      },
      {
        id: 12,
        title: "Versace Chain Wallet",
        description: "Designer chain wallet with Versace branding",
        price: 650.00,
        image_url: "/Images/VERSACE2.webp",
        category: "accessories"
      },
      {
        id: 13,
        title: "Zara Wool Coat",
        description: "Warm wool coat perfect for winter",
        price: 159.99,
        image_url: "/Images/ZARA.webp",
        category: "women's clothing"
      },
      {
        id: 14,
        title: "Zara Denim Jacket",
        description: "Classic denim jacket with modern fit",
        price: 79.99,
        image_url: "/Images/ZARA1.webp",
        category: "women's clothing"
      },
      {
        id: 15,
        title: "Zara Leather Boots",
        description: "Comfortable leather ankle boots",
        price: 129.99,
        image_url: "/Images/ZARA2.webp",
        category: "women's clothing"
      }
    ];

    console.log('Using local product data');

    // Clear existing products
    await connection.execute('DELETE FROM products');

    // Insert products
    const insertQuery = `
      INSERT INTO products (id, title, description, price, image_url, category)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    for (const product of products) {
      await connection.execute(insertQuery, [
        product.id,
        product.title,
        product.description,
        product.price,
        product.image_url,
        product.category
      ]);
    }

    console.log('Seeded database with products');
    await connection.end();
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

seedDatabase();
