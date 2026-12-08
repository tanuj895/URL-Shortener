const express = require("express");

const app = express();

const PORT = 3001;

app.get("/", (req, res) => {
    res.send("Linkly Server Working");
});

app.get("/api", (req, res) => {
    console.log("API route accessed");

    res.json({
        message: "Welcome to Linkly API",
        status: "Success"
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});