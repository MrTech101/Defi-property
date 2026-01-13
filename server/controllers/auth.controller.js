const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userM = require("../models/users");
const { secretKey } = require("../config/config");

module.exports = {
  // User login
  userLogin: async (req, res) => {
    try {
      const { emailPhone, password } = req.body;
      if (!emailPhone || !password) {
        return res.status(400).json({ message: "Provide all credentials" });
      }

      const loginType = isNaN(emailPhone) ? "email" : "phoneNo";
      const user = await userM.findOne({ [loginType]: emailPhone });

      if (!user)
        return res.status(401).json({ message: "Invalid credentials" });

      const passMatch = await bcrypt.compare(password, user.password);
      if (!passMatch)
        return res.status(401).json({ message: "Invalid credentials" });

      const jwtData = {
        _id: user._id,
        fname: user.fname,
        lname: user.lname,
        email: user.email,
        isAdmin: user.isAdmin,
      };

      const token = jwt.sign({ user: jwtData }, secretKey, { expiresIn: "1h" });

      return res.status(200).json({ message: "Login successful", token });
    } catch (err) {
      console.error("Login error:", err);
      return res.status(500).json({ message: "Internal server error" });
    }
  },

  // User registration
  userRegistration: async (req, res) => {
    try {
      const {
        fname,
        lname,
        email,
        phoneNo,
        state,
        city,
        pincode,
        user_type,
        password,
      } = req.body;

      const existingUser = await userM.findOne({ email });
      if (!email || !password || !phoneNo) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = new userM({
        fname,
        lname,
        email,
        phoneNo,
        state,
        city,
        pincode,
        userType: user_type,
        password: hashedPassword,
        createdOn: new Date(),
      });

      const data = await user.save();

      return res
        .status(201)
        .json({ message: "User added successfully", id: data._id });
    } catch (err) {
      console.error("Registration error:", err);
      return res.status(500).json({ message: "Internal server error" });
    }
  },

  // Get all users
  userList: async (req, res) => {
    try {
      const users = await userM.find();
      return res.status(200).json({ message: "Success", data: users });
    } catch (err) {
      console.error("User list error:", err);
      return res.status(500).json({ message: "Something went wrong" });
    }
  },

  // Change password
  changePass: async (req, res) => {
    try {
      const { _id, password } = req.body;
      const hashedPassword = await bcrypt.hash(password, 10);

      const updated = await userM.findByIdAndUpdate(_id, {
        password: hashedPassword,
      });

      if (!updated) return res.status(404).json({ message: "User not found" });

      return res.status(200).json({ message: "Password changed successfully" });
    } catch (err) {
      console.error("Change password error:", err);
      return res.status(500).json({ message: "Internal server error" });
    }
  },
};
