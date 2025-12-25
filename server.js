const express = require('express');
const axios = require('axios');
const path = require('path');
require('dotenv').config();

const app = express();

console.log("=== Environment Check ===");
console.log("EXCHANGERATE_API_KEY:", process.env.EXCHANGERATE_API_KEY ? "✅ Loaded" : "❌ MISSING");
console.log("NEWS_API_KEY:", process.env.NEWS_API_KEY ? "✅ Loaded" : "❌ MISSING");
console.log("=========================");

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/api/profile', async (req, res) => {
    console.log("\n>>> Processing new request...");
    
    const config = { timeout: 8000 }; 

    try {
        const userRes = await axios.get('https://randomuser.me/api/', config);
        const user = userRes.data.results[0];
        const countryName = user.location.country;
        console.log(`- Step 1: Found user from ${countryName}`);

        let countryData = { flags: {svg: ""}, capital: ["N/A"], currencies: {USD: {}} };
        try {
            const countryRes = await axios.get(`https://restcountries.com/v3.1/name/${encodeURIComponent(countryName)}`, config);
            countryData = countryRes.data[0];
            console.log("- Step 2: Country info loaded");
        } catch (e) { console.log("- Step 2: Country API failed, using fallback"); }

        const currencyCode = countryData.currencies ? Object.keys(countryData.currencies)[0] : 'USD';

        let rates = { toUSD: "N/A", toKZT: "N/A" };
        if (process.env.EXCHANGERATE_API_KEY) {
            try {
                const exchRes = await axios.get(`https://v6.exchangerate-api.com/v6/${process.env.EXCHANGERATE_API_KEY}/latest/${currencyCode}`, config);
                rates.toUSD = exchRes.data.conversion_rates.USD;
                rates.toKZT = exchRes.data.conversion_rates.KZT;
                console.log("- Step 3: Exchange rates loaded");
            } catch (e) { console.log("- Step 3: Exchange API error (Check your key/email)"); }
        }

        let news = [];
        if (process.env.NEWS_API_KEY) {
            try {
                const newsRes = await axios.get(`https://newsapi.org/v2/everything?q=${encodeURIComponent(countryName)}&pageSize=5&apiKey=${process.env.NEWS_API_KEY}`, config);
                news = newsRes.data.articles;
                console.log("- Step 4: News loaded");
            } catch (e) { console.log("- Step 4: News API error"); }
        }

        res.json({
            user: {
                fullName: `${user.name.first} ${user.name.last}`,
                photo: user.picture.large,
                age: user.dob.age,
                country: countryName,
                address: `${user.location.city}, ${user.location.street.name}`,
                gender: user.gender
            },
            country: {
                flag: countryData.flags?.svg || "",
                capital: countryData.capital ? countryData.capital[0] : "N/A",
                currency: currencyCode
            },
            rates,
            news
        });

    } catch (error) {
        console.error("Critical error in /api/profile:", error.message);
        res.status(500).json({ error: "Could not generate profile" });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(` Server started at http://localhost:${PORT}`);
});