// controller/discountController.js
import AsyncHandler from "express-async-handler";
import Discount from "../models/discountModel.js";

export const createDiscount = AsyncHandler(async (req, res) => {
    const { name, percentage, country, category, startDate, endDate } = req.body;

    const discount = await Discount.create({
        name, percentage, country, category,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        isActive: true
    });

    res.status(201).json({ success: true, discount });
});

export const getActiveDiscounts = AsyncHandler(async (req, res) => {
    const now = new Date();
    const discounts = await Discount.find({
        startDate: { $lte: now },
        endDate: { $gte: now },
        isActive: true
    });

    res.json({ success: true, discounts });
});