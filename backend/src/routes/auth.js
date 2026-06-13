const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const authMiddleware =
  require("../middleware/authMiddleware");
const User = require("../models/User");
const Wallet = require("../models/Wallet");
const router = express.Router();
const Holding = require("../models/Holding");
const generateAccessToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: "15m",
    }
  );
};

const generateRefreshToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: "7d",
    }
  );
};


// REGISTER

router.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;

    const existingUser = await User.findOne({
      email,
    });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hashedPassword =
      await bcrypt.hash(password, 10);

    const user = await User.create({
      email,
      password: hashedPassword,
    });
     await Wallet.create({
  userId: user._id,
  balance: 100000,
});

await Holding.insertMany([
  {
    userId: user._id,
    symbol: "AAPL",
    quantity: 10,
    avgPrice: 180,
  },
  {
    userId: user._id,
    symbol: "TSLA",
    quantity: 5,
    avgPrice: 250,
  },
  {
    userId: user._id,
    symbol: "GOOGL",
    quantity: 3,
    avgPrice: 140,
  },
]);

    res.status(201).json({
      message: "User registered",
      userId: user._id,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});


// LOGIN

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email,
    });

    if (!user) {
      return res.status(400).json({
        message: "User not found",
      });
    }

    const isMatch =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid password",
      });
    }

    const accessToken =
      generateAccessToken(user._id);

    const refreshToken =
      generateRefreshToken(user._id);

    user.refreshToken =
      refreshToken;

    await user.save();

    res.cookie(
      "refreshToken",
      refreshToken,
      {
        httpOnly: true,
        sameSite: "strict",
      }
    );

    res.json({
      user: {
    id: user._id,
    email: user.email
  },
      accessToken,
    });

  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});


// REFRESH TOKEN

router.post("/refresh", async (req, res) => {
  try {

    const refreshToken =
      req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        message: "Refresh token missing",
      });
    }

    const decoded =
      jwt.verify(
        refreshToken,
        process.env.REFRESH_TOKEN_SECRET
      );

    const user =
      await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    if (
      user.refreshToken !==
      refreshToken
    ) {
      return res.status(401).json({
        message: "Invalid refresh token",
      });
    }

    const newAccessToken =
      generateAccessToken(user._id);

    res.json({
      accessToken:
        newAccessToken,
    });

  } catch (err) {
    res.status(401).json({
      message:
        "Refresh token expired",
    });
  }
});

router.get(
  "/me",
  authMiddleware,
  async (req, res) => {
    try {
      const user = await User.findById(
        req.user.id
      ).select("-password -refreshToken");

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      res.json({
        user,
      });

    } catch (err) {
      res.status(500).json({
        message: err.message,
      });
    }
  }
);

// LOGOUT

router.post("/logout", async (req, res) => {
  try {

    const refreshToken =
      req.cookies.refreshToken;

    if (refreshToken) {

      const user =
        await User.findOne({
          refreshToken,
        });

      if (user) {
        user.refreshToken =
          null;

        await user.save();
      }
    }

    res.clearCookie(
      "refreshToken"
    );

    res.json({
      message:
        "Logged out successfully",
    });

  } catch (err) {
    res.status(500).json({
      message:
        err.message,
    });
  }
});

module.exports = router;