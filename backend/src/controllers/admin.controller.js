const User = require("../models/User");
const Task = require("../models/Task");

const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ total: users.length, users });
  } catch (err) {
    next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "Cannot delete your own account" });
    }

    await Task.deleteMany({ owner: user._id });
    await user.deleteOne();

    res.json({ message: "User and associated tasks deleted" });
  } catch (err) {
    next(err);
  }
};

const getAllTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find()
      .populate("owner", "name email")
      .sort({ createdAt: -1 });
    res.json({ total: tasks.length, tasks });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllUsers, deleteUser, getAllTasks };
