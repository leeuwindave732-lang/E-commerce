const express = require('express');
const router = express.Router();

// Get all products
router.get('/', async (req, res) => {
  try {
    // Check if we have mock data (when DB connection fails)
    if (req.app.locals.mockProducts) {
      let products = req.app.locals.mockProducts;

      // Filter by category if provided
      if (req.query.category) {
        products = products.filter(product => product.category === req.query.category);
      }

      // Filter by search query
      if (req.query.q) {
        const query = req.query.q.toLowerCase();
        products = products.filter(product =>
          product.title.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query)
        );
      }

      res.json(products);
    } else {
      const [rows] = await req.app.locals.db.execute('SELECT * FROM products');
      res.json(rows);
    }
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Get single product by ID
router.get('/:id', async (req, res) => {
  try {
    // Check if we have mock data (when DB connection fails)
    if (req.app.locals.mockProducts) {
      const product = req.app.locals.mockProducts.find(p => p.id === parseInt(req.params.id));
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      res.json(product);
    } else {
      const [rows] = await req.app.locals.db.execute('SELECT * FROM products WHERE id = ?', [req.params.id]);
      if (rows.length === 0) {
        return res.status(404).json({ error: 'Product not found' });
      }
      res.json(rows[0]);
    }
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

module.exports = router;
