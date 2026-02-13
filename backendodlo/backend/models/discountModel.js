// backend/models/discountModel.js (MISSING)
import mongoose from 'mongoose';

const discountSchema = new mongoose.Schema({
    name: { type: String, required: true }, // "Eid Sale"
    percentage: { type: Number, required: true }, // 15
    country: { type: String, enum: ['PK', 'SA', 'ALL'] },
    category: { type: String }, // "Perfumes", "Clothing"
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Discount', discountSchema);