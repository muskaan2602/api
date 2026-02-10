const { GoogleGenerativeAI } = require("@google/generative-ai");

// Helper: Calculate Fibonacci series up to n terms
// Requirement says: "fibonacci -> integer -> return Fibonacci series"
// Assuming this means return the first 'n' numbers of the sequence.
// If n is negative or 0, return empty array (or handle as error, but empty is safe).
const getFibonacci = (n) => {
    const num = parseInt(n);
    if (isNaN(num) || num <= 0) return [];
    if (num === 1) return [0];
    
    const sequence = [0, 1];
    while (sequence.length < num) {
        const next = sequence[sequence.length - 1] + sequence[sequence.length - 2];
        sequence.push(next);
    }
    return sequence;
};

// Helper: Check if a number is Prime
const isPrime = (num) => {
    if (num <= 1) return false;
    if (num <= 3) return true;
    if (num % 2 === 0 || num % 3 === 0) return false;
    for (let i = 5; i * i <= num; i += 6) {
        if (num % i === 0 || num % (i + 2) === 0) return false;
    }
    return true;
};

// Filter prime numbers from array
const getPrimes = (arr) => {
    if (!Array.isArray(arr)) return [];
    // Ensure all elements are integers
    const integers = arr.map(Number).filter(n => Number.isInteger(n));
    return integers.filter(isPrime);
};

// Helper: GCD (HCF) of two numbers
const gcd = (a, b) => {
    return b === 0 ? a : gcd(b, a % b);
};

// Calculate HCF of an array
const getHCF = (arr) => {
    if (!Array.isArray(arr) || arr.length === 0) return null; // Or 0/1 based on spec
    const integers = arr.map(Number).filter(n => Number.isInteger(n) && n > 0); // HCF usually for positive integers
    if (integers.length === 0) return null;
    
    let result = integers[0];
    for (let i = 1; i < integers.length; i++) {
        result = gcd(result, integers[i]);
    }
    return result;
};

// Helper: LCM of two numbers
const lcm = (a, b) => {
    if (a === 0 || b === 0) return 0;
    return Math.abs((a * b) / gcd(a, b));
};

// Calculate LCM of an array
const getLCM = (arr) => {
    if (!Array.isArray(arr) || arr.length === 0) return null;
    const integers = arr.map(Number).filter(n => Number.isInteger(n) && n > 0);
    if (integers.length === 0) return null;

    let result = integers[0];
    for (let i = 1; i < integers.length; i++) {
        result = lcm(result, integers[i]);
    }
    return result;
};

// Helper: AI Integration
const getAIAnswer = async (question) => {
    try {
        if (!process.env.GEMINI_API_KEY) {
            return "API_KEY_MISSING";
        }
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-pro" }); // Using gemini-pro or gemini-2.0-flash if needed

        const prompt = `Question: ${question}\n\nInstructions: Provide a STRICTLY ONE-WORD answer. No punctuation, no explanation.`;
        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text();
        
        // Clean up response to ensure it's one word
        text = text.trim().split(/\s+/)[0].replace(/[^a-zA-Z0-9]/g, '');
        return text;
    } catch (error) {
        console.error("AI API Error:", error);
        return "ERROR";
    }
};

module.exports = {
    getFibonacci,
    getPrimes,
    getHCF,
    getLCM,
    getAIAnswer
};
