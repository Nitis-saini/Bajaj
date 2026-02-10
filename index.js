require('dotenv').config();
const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();

// CORS middleware for Vercel
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

app.use(express.json());


const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);


function generateFibonacci(n) {
    const fib = [0, 1];
    for (let i = 2; i < n; i++) {
        fib.push(fib[i - 1] + fib[i - 2]);
    }
    return fib.slice(0, n);
}

function isPrime(num) {
    if (num <= 1) return false;
    if (num <= 3) return true;
    if (num % 2 === 0 || num % 3 === 0) return false;
    for (let i = 5; i * i <= num; i += 6) {
        if (num % i === 0 || num % (i + 2) === 0) return false;
    }
    return true;
}

function filterPrimes(arr) {
    return arr.filter(num => isPrime(num));
}

function gcd(a, b) {
    while (b !== 0) {
        let temp = b;
        b = a % b;
        a = temp;
    }
    return a;
}

function calculateHCF(arr) {
    return arr.reduce((acc, num) => gcd(acc, num));
}

function lcm(a, b) {
    return (a * b) / gcd(a, b);
}

function calculateLCM(arr) {
    return arr.reduce((acc, num) => lcm(acc, num));
}

async function getAIResponse(question) {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        
        const prompt = `Answer the following question in EXACTLY ONE WORD only. No explanations, no punctuation, just one word: ${question}`;
        
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text().trim();
        
        
        return text.split(/\s+/)[0].replace(/[^a-zA-Z]/g, '');
    } catch (error) {
        console.error('AI Error:', error);
        throw new Error('AI service unavailable');
    }
}


app.post('/bfhl', async (req, res) => {
    try {
        const officialEmail = "nitish2084.be23@chitkara.edu.in"; 
       
        if (req.body.fibonacci !== undefined) {
            const n = req.body.fibonacci;
            if (typeof n !== 'number' || n < 0) {
                return res.status(400).json({
                    is_success: false,
                    error: "Invalid input: fibonacci requires a non-negative integer"
                });
            }
            return res.json({
                is_success: true,
                official_email: officialEmail,
                data: generateFibonacci(n)
            });
        }
        
        if (req.body.prime !== undefined) {
            const arr = req.body.prime;
            if (!Array.isArray(arr) || !arr.every(n => typeof n === 'number')) {
                return res.status(400).json({
                    is_success: false,
                    error: "Invalid input: prime requires an array of numbers"
                });
            }
            return res.json({
                is_success: true,
                official_email: officialEmail,
                data: filterPrimes(arr)
            });
        }
        
        if (req.body.lcm !== undefined) {
            const arr = req.body.lcm;
            if (!Array.isArray(arr) || arr.length === 0 || !arr.every(n => typeof n === 'number' && n > 0)) {
                return res.status(400).json({
                    is_success: false,
                    error: "Invalid input: lcm requires an array of positive numbers"
                });
            }
            return res.json({
                is_success: true,
                official_email: officialEmail,
                data: calculateLCM(arr)
            });
        }
        
        if (req.body.hcf !== undefined) {
            const arr = req.body.hcf;
            if (!Array.isArray(arr) || arr.length === 0 || !arr.every(n => typeof n === 'number' && n > 0)) {
                return res.status(400).json({
                    is_success: false,
                    error: "Invalid input: hcf requires an array of positive numbers"
                });
            }
            return res.json({
                is_success: true,
                official_email: officialEmail,
                data: calculateHCF(arr)
            });
        }
        
        if (req.body.AI !== undefined) {
            const question = req.body.AI;
            if (typeof question !== 'string' || question.trim() === '') {
                return res.status(400).json({
                    is_success: false,
                    error: "Invalid input: AI requires a non-empty string question"
                });
            }
            const answer = await getAIResponse(question);
            return res.json({
                is_success: true,
                official_email: officialEmail,
                data: answer
            });
        }
        
        
        return res.status(400).json({
            is_success: false,
            error: "Invalid request: must contain one of: fibonacci, prime, lcm, hcf, AI"
        });
        
    } catch (error) {
        console.error('Error:', error);
        return res.status(500).json({
            is_success: false,
            error: error.message || "Internal server error"
        });
    }
});


app.get('/health', (req, res) => {
    res.json({
        is_success: true,
        official_email: "nitish2084.be23@chitkara.edu.in" 
    });
});


module.exports = app;


if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}
