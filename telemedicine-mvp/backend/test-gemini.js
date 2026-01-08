require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function testGemini() {
    console.log("Testing Gemini API...");
    console.log("Key present:", !!process.env.GEMINI_API_KEY);
    console.log("Key length:", process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.length : 0);
    console.log("Key (first 5 chars):", process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.substring(0, 5) : "N/A");

    try {
        // Direct REST API call to list models using native fetch

        console.log("Listing models via REST API...");
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);

        if (!response.ok) {
            console.error(`List Models Failed: ${response.status} ${response.statusText}`);
            const errText = await response.text();
            console.error(errText);
            return;
        }

        const data = await response.json();
        console.log("Available Models:");
        if (data.models) {
            data.models.forEach(m => {
                if (m.supportedGenerationMethods && m.supportedGenerationMethods.includes("generateContent")) {
                    console.log(`- ${m.name}`);
                }
            });
        } else {
            console.log("No models found in response.");
        }

    } catch (error) {
        console.error("FAILED.");
        console.error("Error name:", error.name);
        console.error("Error message:", error.message);
        if (error.response) {
            console.error("API Error Response:", JSON.stringify(error.response, null, 2));
        }
    }
}

testGemini();
