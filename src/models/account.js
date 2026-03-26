const mongoose = require("mongoose");
const Ledger = require("./ledger");

const accountSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: ["ACTIVE", "CLOSED", "FROZEN"],
      default: "ACTIVE",
    },

    currency: {
      type: String,
      default: "INR",
    },
  },
  {
    timestamps: true,
  },
);

// ✅ Compound Index (user + status)
accountSchema.index({ user: 1, status: 1 });

accountSchema.methods.getBalance = async function () {
  const balance = await Ledger.aggregate([
    { $match: { account: this._id } },
    {
      $group: {
        _id: null,
        totalCredits: {
          $sum: {
            $cond: [{ $eq: ["$type", "CREDIT"] }, "$amount", 0],
          },
        },
        totalDebits: {
          $sum: {
            $cond: [{ $eq: ["$type", "DEBIT"] }, "$amount", 0],
          },
        },
      },
      $project: {
        _id: 0,
        balance: { $subtract: ["$totalCredits", "$totalDebits"] },
      },
    },
  ]);
};

const Account = mongoose.model("account", accountSchema);
module.exports = Account;
