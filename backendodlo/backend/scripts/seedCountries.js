import mongoose from 'mongoose';
import Country from '../models/CountryModel.js';
import dotenv from 'dotenv';

dotenv.config();

const countries = [
    {
        name: 'Pakistan',
        code: 'PK',
        currency: {
            code: 'PKR',
            symbol: 'Rs',
            exchangeRate: 1 
        },
        language: {
            code: 'en',
            name: 'English'
        },
        flag: '🇵🇰',
        isActive: true,
        shippingZones: ['Karachi', 'Lahore', 'Islamabad', 'Faisalabad'],
        taxRate: 17
    },
    {
        name: 'Saudi Arabia',
        code: 'SA',
        currency: {
            code: 'SAR',
            symbol: 'ر.س',
            exchangeRate: 0.097
        },
        language: {
            code: 'ar',
            name: 'العربية'
        },
        flag: '🇸🇦',
        isActive: true,
        shippingZones: ['Riyadh', 'Jeddah', 'Mecca', 'Medina'],
        taxRate: 15
    },
    {
        name: 'United Arab Emirates',
        code: 'AE',
        currency: {
            code: 'AED',
            symbol: 'د.إ',
            exchangeRate: 0.013
        },
        language: {
            code: 'ar',
            name: 'العربية'
        },
        flag: '🇦🇪',
        isActive: true,
        shippingZones: ['Dubai', 'Abu Dhabi', 'Sharjah'],
        taxRate: 5
    }
];

const seedCountries = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        await Country.deleteMany({});
        console.log('🗑️ Cleared existing countries');

        await Country.insertMany(countries);
        console.log('✅ Countries seeded successfully');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding countries:', error);
        process.exit(1);
    }
};

seedCountries();