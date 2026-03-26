const Account = require("../models/account");
const mongoose = require("mongoose");
const Transaction = require("../models/transaction");
const Ledger = require("../models/ledger");

async function createTransaction(req, res) {
  const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

  if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const fromUserAccount = await Account.findOne({ _id: fromAccount });
  const toUserAccount = await Account.findOne({ _id: toAccount });

  if (!fromUserAccount || !toUserAccount) {
    return res.status(404).json({ error: "Account not found" });
  }

  const transactionAlereadyExists = await Transaction.findOne({
    idempotencyKey: idempotencyKey,
  });

  if (transactionAlereadyExists) {
    if (transactionAlereadyExists.status === "COMPLETED") {
      return res.status(200).json({
        message: "Transaction already processed",
        transaction: transactionAlereadyExists,
      });
    }

    if (transactionAlereadyExists.status === "PENDING") {
      return res.status(200).json({
        message: "Transaction is porcessing",
      });
    }

    if (transactionAlereadyExists.status === "FAILED") {
      return res.status(200).json({
        message: "Transaction already failed",
      });
    }

    if (transactionAlereadyExists.status === "REVERSED") {
      return res.status(200).json({
        message: "Transaction already reversed",
      });
    }
  }

  const balance = await fromUserAccount.getBalance();

  if (balance < amount) {
    return res.status(400).json({
      error: `Insufficient funds your balance is ${balance} the required amount is ${amount}`,
    });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  const transaction = await Transaction.create(
    {
      fromAccount,
      toAccount,
      amount,
      idempotencyKey,
      status: "PENDING",
    },
    { session },
  );

  const debitLedgerEntry = Ledger.create(
    {
      account: fromAccount,
      amount: amount,
      transaction: transaction._id,
      type: "DEBIT",
    },
    { session },
  );

  const creditLedgerEntry = Ledger.create(
    {
      account: toAccount,
      amount: amount,
      transaction: transaction._id,
      type: "CREDIT",
    },
    { session },
  );

  transaction.status = "COMPLETED";
  await transaction.save({ session });

  await session.commitTransaction();
  session.endSession();

  res.status(201).json({
    message: "Transaction completed successfully",
    transaction,
  });
}

async function createInitialFundsTransaction(req, res) {
  const { toAccount, amount, idempotencyKey } = req.body;

  if (!toAccount || !amount || !idempotencyKey) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const toUserAccount = await Account.findOne({ _id: toAccount });

  if (!toUserAccount) {
    return res.status(404).json({ error: "Account not found" });
  }

  const fromUserAccount = await Account.findOne({ user: req.user._id });

  if (!fromUserAccount) {
    return res.status(404).json({ error: "User account not found" });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  const transaction = new Transaction({
    fromAccount: fromUserAccount._id,
    toAccount,
    amount,
    idempotencyKey,
    status: "PENDING",
  });

  const creditLedgerEntry = await Ledger.create(
    [
      {
        account: toAccount,
        amount: amount,
        transaction: transaction._id,
        type: "CREDIT",
      },
    ],
    { session },
  );

  const debitLedgerEntry = await Ledger.create(
    [
      {
        account: fromUserAccount._id,
        amount: amount,
        transaction: transaction._id,
        type: "DEBIT",
      },
    ],
    { session },
  );

  transaction.status = "COMPLETED";
  await transaction.save({ session });

  await session.commitTransaction();
  session.endSession();

  res.status(201).json({
    message: "Initial funds transaction completed successfully",
    transaction,
  });
}

module.exports = {
  createTransaction,
  createInitialFundsTransaction,
};
