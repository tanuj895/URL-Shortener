const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);
require("dotenv").config();
const connectDB = require("./config/db");
const express = require("express");
const crypto = require("crypto");

connectDB();


const app = express();

const PORT = 3001;
const urlDatabase = {};

app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("Linkly Server Working");
});

// API route
app.get("/api", (req, res) => {
    res.json({
        message: "Welcome to Linkly API",
        status: "Success"
    });
});

// URL Shortening API
app.post("/api/shorten", (req, res) => {

    const { longUrl } = req.body;

    if (!longUrl) {
        return res.status(400).json({
            error: "Please provide a URL"
        });
    }

    try {
        const parsedUrl = new URL(longUrl);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            throw new Error("Invalid protocol");
        }

        const shortCode = crypto.randomBytes(4).toString("hex");

        const shortUrl = `http://localhost:${PORT}/${shortCode}`;
        urlDatabase[shortCode] = parsedUrl.href;

        res.status(201).json({
            originalUrl: parsedUrl.href,
            shortCode: shortCode,
            shortUrl: shortUrl
        });

    } catch (error) {
        res.status(400).json({
            error: "Please provide a valid HTTP or HTTPS URL"
        });
    }
});

app.get("/:shortCode", (req, res) => {
    const shortCode = req.params.shortCode;

    const originalUrl = urlDatabase[shortCode];

    if (!originalUrl) {
        return res.status(404).send("Short URL not found");
    }

    res.redirect(originalUrl);
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});