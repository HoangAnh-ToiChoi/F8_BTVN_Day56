const express = require("express");
const taskRouter = require("./task.route");
const authRouter = require("./auth.route");

const router = express();

router.get("/", (_, res) => {
    res.json({
        status: "success",
        message: "F8 Day 56 Backend API is running!",
    });
});
router.use("/tasks", taskRouter);
router.use("/auth", authRouter);

module.exports = router;
