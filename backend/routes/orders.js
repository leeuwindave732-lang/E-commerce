const express = require('express');
const router = express.Router();

// Create new order
router.post('/', async (req, res) => {
  try {
    const { user_name, address, total_price, payment_method, items } = req.body;

    // Insert order
    const [orderResult] = await req.app.locals.db.execute(
      'INSERT INTO orders (user_name, address, total_price, payment_method) VALUES (?, ?, ?, ?)',
      [user_name, address, total_price, payment_method]
    );

    const orderId = orderResult.insertId;

    // Insert order items
    for (const item of items) {
      await req.app.locals.db.execute(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.price]
      );
    }

    res.status(201).json({ message: 'Order created successfully', orderId });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// Get all orders (admin)
router.get('/', async (req, res) => {
  try {
    const [rows] = await req.app.locals.db.execute(`
      SELECT o.*, GROUP_CONCAT(CONCAT(oi.product_id, ':', oi.quantity, ':', oi.price)) as items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      GROUP BY o.id
      ORDER BY o.created_at DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

module.exports = router;
