const express = require('express');
const app = express();

const PORT = 3000;

app.use(express.json());

// GET 
app.get('/api/hello', (req, res) => {
    setTimeout(() => {
        res.json({message: 'Hello World!'});
    }, Math.random() * 500);
});

// POST
app.post('/api/data', (req, res) => {
    const data = req.body;
    setTimeout(() => {
        res.status(201).json({recived: data});
    },Math.random() * 800);
});

// Inicilizar el servidor
app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});