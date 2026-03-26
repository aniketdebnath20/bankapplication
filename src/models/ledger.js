const mongoose = require("mongoose");

const ledgerSchema = new mongoose.Schema({
  account: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "account",
    required: true,
    index: true,
    immutable: true,
  },

  amount: {
    type: Number,
    required: true,
    immutable: true,
  },

  transaction: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "transaction",
    required: true,
    index: true,
    immutable: true,
  },

  type: {
    type: String,
    enum: ["DEBIT", "CREDIT"],
    required: true,
    immutable: true,
  },
});

function preventLedgerModification() {
  throw new Error("Ledger entries cannot be modified or deleted.");
}

ledgerSchema.pre("findOneAndUpdate", preventLedgerModification);
ledgerSchema.pre("updateOne", preventLedgerModification);
ledgerSchema.pre("deleteOne", preventLedgerModification);
ledgerSchema.pre("deleteMany", preventLedgerModification);
ledgerSchema.pre("remove", preventLedgerModification);
ledgerSchema.pre("updateMany", preventLedgerModification);
ledgerSchema.pre("findOneAndDelete", preventLedgerModification);
ledgerSchema.pre("findOneAndRemove", preventLedgerModification);
ledgerSchema.pre("findOneAndUpdate", preventLedgerModification);
ledgerSchema.pre("update", preventLedgerModification);

const Ledger = mongoose.model("ledger", ledgerSchema);
module.exports = Ledger;
