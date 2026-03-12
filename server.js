const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = 3000;
const DB_PATH = path.join(__dirname, 'db.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const readDB = () => JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
const writeDB = (data) => fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));

// Get All Data
app.get('/api/data', (req, res) => {
    try { res.json(readDB()); } 
    catch (err) { res.status(500).json({ error: "DB Read Error" }); }
});

// Process Sale & Reduce Stock
app.post('/api/sale', (req, res) => {
    try {
        const data = readDB();
        const { items, total, payment } = req.body;
        
        // Record Sale
        data.sales.push({
            id: Date.now(),
            date: new Date().toISOString(),
            items, total, payment
        });

        // Reduce Product Stock
        items.forEach(cartItem => {
            const product = data.products.find(p => p.id === cartItem.id);
            if (product) product.stock -= cartItem.quantity;
        });

        writeDB(data);
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: "Sale Error" }); }
});

// Add New Product
app.post('/api/product', (req, res) => {
    try {
        const data = readDB();
        const newProduct = { ...req.body, id: Date.now() };
        data.products.push(newProduct);
        writeDB(data);
        res.json({ success: true, product: newProduct });
    } catch (err) { res.status(500).json({ error: "Add Product Error" }); }
});

// Restock Inventory
app.post('/api/inventory/restock', (req, res) => {
    try {
        const data = readDB();
        const { id, amount } = req.body;
        const item = data.inventory.find(i => i.id === id);
        if (item) {
            item.quantity += parseInt(amount);
            writeDB(data);
            res.json({ success: true });
        } else {
            res.status(404).json({ error: "Item not found" });
        }
    } catch (err) { res.status(500).json({ error: "Restock Error" }); }
});

// Reset Data (Admin)
app.post('/api/reset', (req, res) => {
    try {
        const defaultData = {
            settings: { cafeName: "Sakhi's Cafe", currency: "$", taxRate: 0.05, theme: "light" },
            products: [
                { "id": 1, "name": "Classic Latte", "price": 4.50, "category": "Hot Coffee", "color": "#6F4E37", "stock": 100, "cost": 1.20 }
            ],
            sales: [],
            inventory: [{ "id": 1, "item": "Coffee Beans", "quantity": 10, "unit": "kg", "minLevel": 2 }],
            logs: []
        };
        writeDB(defaultData);
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: "Reset Error" }); }
});

app.listen(PORT, () => {
    console.log(`\n🚀 ULTIMATE SERVER READY!`);
    console.log(`🌐 http://localhost:${PORT}`);
    console.log(`🎨 Developed by Sakhi\n`);
});