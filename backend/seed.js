require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./src/models/User");
const connectDB = require("./src/config/db");

const seed = async () => {
  await connectDB();

  const adminEmail = "admin@primetrade.com";
  const existing = await User.findOne({ email: adminEmail });

  if (existing) {
    console.log(`Admin already exists: ${adminEmail}`);
    process.exit(0);
  }

  await User.create({
    name: "Admin",
    email: adminEmail,
    password: "admin123",
    role: "admin",
  });

  console.log("Admin user created:");
  console.log(`  Email   : ${adminEmail}`);
  console.log(`  Password: admin123`);
  console.log("Login at http://localhost:5173/login");
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
