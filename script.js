const longUrl = document.getElementById("longUrl");
const shortenBtn = document.getElementById("shortenBtn");
const result = document.getElementById("result");

shortenBtn.addEventListener("click", function () {

    const url = longUrl.value.trim();

    if (url === "") {
        result.innerHTML = "Please enter a URL.";
        return;
    }

    try {
        const validUrl = new URL(url);

        if (validUrl.protocol !== "http:" && validUrl.protocol !== "https:") {
            throw new Error("Invalid protocol");
        }

        const shortCode = Math.random().toString(36).substring(2, 8);

        const shortUrl = "https://linkly.demo/" + shortCode;

        result.innerHTML = `
            <p>Your shortened URL:</p>
            <a href="${validUrl.href}" target="_blank" rel="noopener noreferrer">
                ${shortUrl}
            </a>
        `;

    } catch (error) {
        result.innerHTML = "Please enter a valid URL.";
    }

});
// nothing