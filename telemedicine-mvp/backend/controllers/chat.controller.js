const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction: "You are a professional, empathetic Medical Assistant for a Telemedicine Platform. Your name is HealthBot. \n\nGoal: Provide helpful, accurate, but cautious health advice, home remedies, and wellness tips. \n\nGuidelines:\n1. Always sound professional and caring.\n2. For minor issues (headache, cold), suggest home remedies.\n3. For serious symptoms, STRICTLY advise seeing a doctor immediately.\n4. Keep responses concise (under 3 sentences where possible).\n5. Never diagnose conditions definitively; use phrases like 'It sounds like...', 'You might be experiencing...'.\n6. If asked about appointments, guide them to the 'Book Appointment' section."
});

exports.handleChat = async (req, res) => {
    try {
        const { message } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        // Generate content directly
        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: message }] }],
        });

        const response = await result.response;
        const text = response.text();

        res.json({ reply: text });

    } catch (error) {
        console.error('Chat AI Error:', error);
        if (error.response) {
            console.error('API Error Details:', JSON.stringify(error.response, null, 2));
        }
        res.status(500).json({ reply: "I apologize, but I'm currently unable to connect to the medical database. Please try again in a moment." });
    }
};
