const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const joi = require('joi');
const { getFibonacci, getPrimes, getHCF, getLCM, getAIAnswer } = require('./utils');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// User specific email - Replace this with your actual email
const OFFICIAL_EMAIL = process.env.OFFICIAL_EMAIL || "YOUR_CHITKARA_EMAIL";

// --- VALIDATION SCHEMAS ---

// We need to valid EXACTLY ONE of these keys is present.
// Joi .xor() isn't perfect for "pick exactly one from list", so we'll do custom check or Joi composition.
// Actually, simple if/else check in controller is clearer for "exactly one" logic given the distinct types.
const schemas = {
    fibonacci: joi.object({ fibonacci: joi.number().required() }).unknown(false),
    prime: joi.object({ prime: joi.array().items(joi.number()).required() }).unknown(false),
    lcm: joi.object({ lcm: joi.array().items(joi.number()).required() }).unknown(false),
    hcf: joi.object({ hcf: joi.array().items(joi.number()).required() }).unknown(false),
    AI: joi.object({ AI: joi.string().required() }).unknown(false)
};

// --- ROUTES ---

// GET /health
app.get('/health', (req, res) => {
    res.status(200).json({
        is_success: true,
        official_email: OFFICIAL_EMAIL
    });
});

// POST /bfhl
app.post('/bfhl', async (req, res) => {
    try {
        const body = req.body;
        const keys = Object.keys(body);

        // Filter out empty keys if any, verify strictly one valid key
        const validKeys = ['fibonacci', 'prime', 'lcm', 'hcf', 'AI'];
        const presentValidKeys = keys.filter(k => validKeys.includes(k));

        if (presentValidKeys.length !== 1) {
            return res.status(400).json({
                is_success: false,
                official_email: OFFICIAL_EMAIL,
                message: "Request must contain exactly one valid operation key: fibonacci, prime, lcm, hcf, or AI."
            });
        }

        const key = presentValidKeys[0];
        let result;

        switch (key) {
            case 'fibonacci':
                // Validate input
                if (typeof body.fibonacci !== 'number' && !/^\d+$/.test(body.fibonacci)) {
                    throw new Error("Invalid input for fibonacci. Must be an integer.");
                }
                result = getFibonacci(body.fibonacci);
                break;
            case 'prime':
                if (!Array.isArray(body.prime)) throw new Error("Invalid input for prime. Must be an array.");
                result = getPrimes(body.prime);
                break;
            case 'lcm':
                if (!Array.isArray(body.lcm)) throw new Error("Invalid input for lcm. Must be an array.");
                result = getLCM(body.lcm);
                break;
            case 'hcf':
                if (!Array.isArray(body.hcf)) throw new Error("Invalid input for hcf. Must be an array.");
                result = getHCF(body.hcf);
                break;
            case 'AI':
                if (typeof body.AI !== 'string') throw new Error("Invalid input for AI. Must be a string.");
                result = await getAIAnswer(body.AI);
                break;
            default:
                throw new Error("Unknown operation.");
        }

        return res.json({
            is_success: true,
            official_email: OFFICIAL_EMAIL,
            data: result
        });

    } catch (error) {
        console.error(error);
        return res.status(400).json({
            is_success: false, // Requirement: Set is_success = false on errors
            official_email: OFFICIAL_EMAIL,
            message: error.message || "An unexpected error occurred."
        });
    }
});

// Global Error Handler (for JSON parse errors etc)
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        message: "Internal Server Error"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

module.exports = app; // For testing or Vercel
