const User = require("../models/user.model");
const generatePassword = require("../utils/passwordGenerator");

exports.forgotPassword = async (req, res) => {
  try {
    let { email, phone } = req.body;

    email = email?.trim();
    phone = phone?.trim();

    if (!email && !phone) {
      return res.status(400).json({
        message: "Provide email or phone",
      });
    }

    const query = email ? { email } : { phone };

    const user = await User.findOne(query);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const now = new Date();
    const lastRequest = user.forgotPasswordRequestedAt;

    if (lastRequest) {
      const diff = (now - lastRequest) / (1000 * 60 * 60 * 24);

      if (diff < 1) {
        return res.status(429).json({
          message: "You have already generated password today",
          previousPassword: user.lastGeneratedPassword,
        });
      }
    }

    const newPassword = generatePassword(8);

    user.password = newPassword;
    user.lastGeneratedPassword = newPassword;
    user.forgotPasswordRequestedAt = new Date();

    await user.save();

    console.log("Generated Password:", newPassword);

    return res.json({
      message: "New password generated successfully",
      newPassword,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: "Server error",
    });
  }
};
