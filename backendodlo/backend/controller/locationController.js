// backend/controller/locationController.js
import axios from 'axios';
import Country from '../models/CountryModel.js';

// Detect user location using IP
export const detectLocation = async (req, res) => {
    try {
        // Get user IP
        const userIP = req.headers['x-forwarded-for'] || 
                       req.connection.remoteAddress || 
                       req.socket.remoteAddress ||
                       req.ip;

        console.log('User IP:', userIP);

        // Get location from ipapi.co (FREE, no API key needed)
        const response = await axios.get(`https://ipapi.co/${userIP}/json/`);
        
        const locationData = response.data;
        
        // Find matching country in database
        const country = await Country.findOne({ 
            code: locationData.country_code 
        });

        if (!country) {
            // Default to Pakistan if country not found
            const defaultCountry = await Country.findOne({ code: 'PK' });
            return res.json({
                success: true,
                detected: false,
                country: defaultCountry,
                message: 'Country not supported, showing default'
            });
        }

        res.json({
            success: true,
            detected: true,
            country,
            locationInfo: {
                ip: locationData.ip,
                city: locationData.city,
                region: locationData.region,
                country: locationData.country_name
            }
        });

    } catch (error) {
        console.error('Location detection error:', error);
        
        // Fallback to default country
        const defaultCountry = await Country.findOne({ code: 'PK' });
        res.json({
            success: true,
            detected: false,
            country: defaultCountry,
            message: 'Could not detect location, showing default'
        });
    }
};

// Get all available countries
export const getCountries = async (req, res) => {
    try {
        const countries = await Country.find({ isActive: true });
        res.json({
            success: true,
            countries
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get specific country by code
export const getCountryByCode = async (req, res) => {
    try {
        const { code } = req.params;
        const country = await Country.findOne({ code: code.toUpperCase() });
        
        if (!country) {
            return res.status(404).json({
                success: false,
                message: 'Country not found'
            });
        }

        res.json({
            success: true,
            country
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};