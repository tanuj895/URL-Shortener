const tls = require("tls");

tls.DEFAULT_MIN_VERSION = "TLSv1.2";
tls.DEFAULT_MAX_VERSION = "TLSv1.2";
const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);
require("dotenv").config();
const connectDB = require("./config/db");
const express = require("express");
const crypto = require("crypto");
const Url = require("./models/Url");

connectDB();


const app = express();

const PORT = 3001;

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


app.post("/api/shorten", async (req, res) => {

    const { longUrl, expiresAt } = req.body;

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
        if (expiresAt && new Date(expiresAt) <= new Date()) {
            return res.status(400).json({
                error: "Expiry date must be in the future"
            });
        }

        // Check if URL already exists
        const existingUrl = await Url.findOne({
            originalUrl: parsedUrl.href
        });

        if (existingUrl) {
            return res.json({
                originalUrl: existingUrl.originalUrl,
                shortCode: existingUrl.shortCode,
                shortUrl: `http://localhost:${PORT}/${existingUrl.shortCode}`
            });
        }

        // Generate short code
        const shortCode = crypto.randomBytes(4).toString("hex");

        const shortUrl = `http://localhost:${PORT}/${shortCode}`;

        const newUrl = new Url({
            originalUrl: parsedUrl.href,
            shortCode: shortCode,
            expiresAt: expiresAt || null
        });

        await newUrl.save();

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



app.get("/:shortCode", async (req, res) => {
    try {
        const shortCode = req.params.shortCode;

        const url = await Url.findOne({ shortCode });

        if (!url) {
            return res.status(404).send("Short URL not found");
        }
        if (url.expiresAt && url.expiresAt <= new Date()) {
            return res.status(410).send("This short URL has expired");
        }

        url.clicks++;
        await url.save();

        res.redirect(url.originalUrl);

    } catch (error) {
        res.status(500).send("Server Error");
    }
});

app.get("/api/stats/:shortCode", async (req, res) => {
    try {
        const url = await Url.findOne({
            shortCode: req.params.shortCode
        });

        if (!url) {
            return res.status(404).json({
                error: "Short URL not found"
            });
        }

        res.json({
            originalUrl: url.originalUrl,
            shortCode: url.shortCode,
            shortUrl: `http://localhost:3001/${url.shortCode}`,
            clicks: url.clicks,
            createdAt: url.createdAt
        });

    } catch (error) {
        res.status(500).json({
            error: "Server Error"
        });
    }
});

app.get("/api/urls", async (req, res) => {
    try {
        const urls = await Url.find().sort({ createdAt: -1 });

        res.json(urls);

    } catch (error) {
        res.status(500).json({
            error: "Server Error"
        });
    }
});

app.delete("/api/urls/:shortCode", async (req, res) => {
    try {
        const url = await Url.findOneAndDelete({
            shortCode: req.params.shortCode
        });

        if (!url) {
            return res.status(404).json({
                error: "Short URL not found"
            });
        }

        res.json({
            message: "URL deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            error: "Server Error"
        });
    }
});

app.put("/api/urls/:shortCode", async (req, res) => {
    try {
        const { longUrl } = req.body;

        let parsedUrl;

        try {
            parsedUrl = new URL(longUrl);

            if (!["http:", "https:"].includes(parsedUrl.protocol)) {
                throw new Error("Invalid protocol");
            }
        } catch (error) {
            return res.status(400).json({
                error: "Please provide a valid HTTP or HTTPS URL"
            });
        }

        const url = await Url.findOneAndUpdate(
            { shortCode: req.params.shortCode },
            { originalUrl: parsedUrl.href },
            { new: true, runValidators: true }
        );

        if (!url) {
            return res.status(404).json({
                error: "Short URL not found"
            });
        }

        res.json({
            message: "URL updated successfully",
            url
        });

    } catch (error) {
        res.status(500).json({
            error: "Server Error"
        });
    }
});


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});