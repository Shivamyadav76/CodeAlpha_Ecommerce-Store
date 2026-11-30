import express from "express";
import Order from "../models/Order.js";

const router = express.Router();

// Create Order
router.post("/", async (req, res) => {
  try {
    const { userId, items, totalAmount, address } = req.body;
    const order = await Order.create({ userId, items, totalAmount, address });
    res.status(201).json({ message: "Order placed successfully!", order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Orders of a specific user
router.get("/:userId", async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;