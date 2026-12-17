const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;
const todoRoutes = require("../routes/todoRoutes");

app.use(cors());
app.use(bodyParser.json());
app.use("/todos", todoRoutes);
app.use(express.static(path.join(__dirname, "../build")));
app.get("*", (_req, res) => {
    res.sendFile(path.join(__dirname, "../build", "index.html"));
});
app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);

    if (error.type === "entity.parse.failed") {
        return res.status(400).json({ message: "Request body must contain valid JSON." });
    }

    console.error("Request failed:", error);
    res.status(500).json({ message: "Internal server error." });
});

app.listen(PORT, () => console.log(`Server is running on port: ${PORT}`));
