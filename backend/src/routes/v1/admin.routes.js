const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  deleteUser,
  getAllTasks,
} = require("../../controllers/admin.controller");
const { protect, authorizeRoles } = require("../../middleware/auth");

router.use(protect, authorizeRoles("admin"));

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin-only endpoints
 */

/**
 * @swagger
 * /api/v1/admin/users:
 *   get:
 *     summary: List all users (admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All users
 *       403:
 *         description: Access denied
 */
router.get("/users", getAllUsers);

/**
 * @swagger
 * /api/v1/admin/users/{id}:
 *   delete:
 *     summary: Delete a user and their tasks (admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User deleted
 *       400:
 *         description: Cannot delete yourself
 *       404:
 *         description: User not found
 */
router.delete("/users/:id", deleteUser);

/**
 * @swagger
 * /api/v1/admin/tasks:
 *   get:
 *     summary: List all tasks across all users (admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All tasks with owner info
 *       403:
 *         description: Access denied
 */
router.get("/tasks", getAllTasks);

module.exports = router;
