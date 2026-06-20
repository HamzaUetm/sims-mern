const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },
    minStockLevel: { type: Number, default: 5 },
    supplier: { type: String },
    lastUpdated: { type: Date, default: Date.now }
}, { bufferCommands: false });

module.exports = mongoose.model('Product', ProductSchema);
