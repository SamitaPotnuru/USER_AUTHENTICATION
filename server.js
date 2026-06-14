const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

// Middleware to parse form data and serve static files from the 'public' folder
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

const DB_FILE = path.join(__dirname, 'users.json');

// Initialize database
if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify([]));
}

const readDB = () => JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
const writeDB = (data) => fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));

// Route to handle Registration
app.post('/register', (req, res) => {
    const { username, password } = req.body;
    let users = readDB();
    
    if (users.find(u => u.username === username)) {
        return res.send('<h2>Error</h2><p>User already exists!</p><a href="/">Back</a>');
    }
    
    users.push({ username, password });
    writeDB(users);
    res.send('<h2>Success!</h2><p>Account created.</p><a href="/">Go to Login</a>');
});

// Route to handle Login
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    const users = readDB();
    
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        // Redirect to dashboard with username as query param
        res.redirect(`/dashboard.html?user=${encodeURIComponent(username)}`);
    } else {
        res.send('<h2>Login Failed</h2><p>Invalid credentials.</p><a href="/">Try again</a>');
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});