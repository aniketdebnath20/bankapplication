const Account = require("../models/account");

const createAccount = async (req, res) => {
  try {
    const userId = req.user?._id; // from auth middleware
    // 🔹 check if user already has active account
    const existingAccount = await Account.findOne({
      user: userId,
      status: "ACTIVE",
    });

    if (existingAccount) {
      return res.status(400).json({
        success: false,
        message: "Active account already exists",
      });
    }

    // 🔹 create account
    const account = await Account.create({
      user: userId,
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      account,
    });
  } catch (error) {
    console.error("Create Account Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

async function getUserAccount(req, res) {
  const account = await Account.findOne({ user: req.user._id });

  res.status(200).json({
    success: true,
    account,
  });
}

async function getUserBalance(req, res) {
  const { accountId } = req.params;

  const account = await Account.findOne({ _id: accountId, user: req.user._id });

  if (!account) {
    return res.status(404).json({
      success: false,
      message: "Account not found",
    });
  }

  const balance = await account.getBalance();

  res.status(200).json({
    success: true,
    balance: balance,
  });
}

module.exports = {
  createAccount,
  getUserAccount,
  getUserBalance,
};
