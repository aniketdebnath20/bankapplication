const express = require("express");
const { isAuth, authSystemMiddleware } = require("../middleware/auth");
const { createTransaction, createInitialFundsTransaction } = require("../controllers/transaction");

const transactionRoutes = express.Router();

transactionRoutes.post("/create", isAuth, createTransaction);
transactionRoutes.get(
  "/system/initial-funds",
  authSystemMiddleware,
  createInitialFundsTransaction,
);
module.exports = transactionRoutes;
