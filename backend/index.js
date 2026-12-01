import express from "express";
import cors from "cors";
import { simplifyDebts } from "./simplifyDebts.js";

const app = express();
app.use(cors());
app.use(express.json());

// In-memory store (can be swapped with MongoDB/PostgreSQL later)
let expenses = [];

app.get("/api/expenses", (req, res) => {
  res.json(expenses);
});

app.post("/api/expenses", (req, res) => {
  const { title, paidBy, amount, splitBetween } = req.body;
  if (!title || !paidBy || !amount || !splitBetween?.length) {
    return res.status(400).json({ error: "All fields are required" });
  }
  const newExpense = {
    id: Date.now(),
    title,
    paidBy,
    amount: Number(amount),
    splitBetween,
  };
  expenses.push(newExpense);
  res.status(201).json(newExpense);
});

app.get("/api/settle", (req, res) => {
  res.json(simplifyDebts(expenses));
});

app.delete("/api/reset", (req, res) => {
  expenses = [];
  res.json({ message: "Cleared" });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
