// backend/models/Country.js
import mongoose from 'mongoose';

const countrySchema = new mongoose.Schema({
    name: { type: String, required: true }, // Pakistan, Saudi Arabia
    code: { type: String, required: true, unique: true }, // PK, SA
    currency: {
        code: { type: String, required: true }, // PKR, SAR
        symbol: { type: String, required: true }, // Rs, ر.س
        exchangeRate: { type: Number, required: true, default: 1 }
    },
    language: {
        code: { type: String, default: 'en' }, // en, ar
        name: { type: String, default: 'English' }
    },
    flag: { type: String }, // Flag emoji or image URL
    isActive: { type: Boolean, default: true },
    shippingZones: [String], // Cities/regions
    taxRate: { type: Number, default: 0 }, // GST/VAT percentage
}, { timestamps: true });

export default mongoose.model('Country', countrySchema);