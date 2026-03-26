const jwt = require("jsonwebtoken");
const User = require("../models/user");

const isAuth = async (req, res, next) => {
  try {
    let token;

    // 🔹 1. Get token from cookies
    if (req.cookies?.token) {
      token = req.cookies.token;
    }

    // 🔹 2. Get token from Authorization header
    if (!token && req.headers.authorization) {
      // Format: Bearer TOKEN
      const parts = req.headers.authorization.split(" ");
      if (parts.length === 2 && parts[0] === "Bearer") {
        token = parts[1];
      }
    }

    // 🔴 No token found
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: No token provided",
      });
    }

    // 🔹 3. Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 🔹 4. Find user
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: User not found",
      });
    }

    // 🔹 5. Attach user to request
    req.user = user;

    next();
  } catch (error) {
    console.error("Auth Middleware Error:", error);

    return res.status(401).json({
      success: false,
      message: "Unauthorized: Invalid token",
    });
  }
};

async function authSystemMiddleware(req, res, next) {
  let token;

  // 🔹 1. Get token from cookies
  if (req.cookies?.token) {
    token = req.cookies.token;
  }

  // 🔹 2. Get token from Authorization header
  if (!token && req.headers.authorization) {
    // Format: Bearer TOKEN
    const parts = req.headers.authorization.split(" ");
    if (parts.length === 2 && parts[0] === "Bearer") {
      token = parts[1];
    }
  }

  // 🔴 No token found
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized: No token provided",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("+systemUser");

    if (!user || !user.systemUser) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Not a system user",
      });
    }

    req.user = user;

   return next();
  } catch (error) {
    clg.error("Auth Middleware Error:", error);

    return res.status(401).json({
      success: false,
      message: "Unauthorized: Invalid token",
    });
  }
}

module.exports = {
  isAuth,
  authSystemMiddleware,
};
