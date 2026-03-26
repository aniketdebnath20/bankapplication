const express = require("express");
const { createAccount, getUserAccount, getUserBalance } = require("../controllers/account");
const { isAuth } = require("../middleware/auth");

const router = express.Router();

// POST /api/account/create
router.post("/create", isAuth, createAccount);
router.get("/getUser", isAuth, getUserAccount);
router.get("/balance/:accountId", isAuth, getUserBalance);

module.exports = router;


// eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5YzRkOGNkYTczN2Q3YjJiY2RmM2ZjYyIsImlhdCI6MTc3NDUwODI5OCwiZXhwIjoxNzc1MTEzMDk4fQ.Yp7wj4wgaOML3Cw60cRo9mlHquIumbbfvM8nhRq4reQ