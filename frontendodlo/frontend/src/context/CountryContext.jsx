import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const CountryContext = createContext();

export const useCountry = () => {
    const context = useContext(CountryContext);
    if (!context) {
        throw new Error('useCountry must be used within CountryProvider');
    }
    return context;
};

export const CountryProvider = ({ children }) => {
    const [currentCountry, setCurrentCountry] = useState(null);
    const [availableCountries, setAvailableCountries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isManuallySet, setIsManuallySet] = useState(false);
    const [currentLanguage, setCurrentLanguage] = useState('en');

    const applyLanguageSettings = (language) => {
        if (!language) return;
        
        const html = document.documentElement;
        html.setAttribute('lang', language.code);
        html.setAttribute('dir', language.direction || 'ltr');
        
        console.log(`🌐 Language: ${language.name} (${language.code}), Direction: ${language.direction || 'ltr'}`);
    };

    useEffect(() => {
        const detectUserLocation = async () => {
            try {
                console.log('🔍 Starting location detection...');
                
                const savedCountry = localStorage.getItem('selectedCountry');
                
                if (savedCountry) {
                    console.log('⚠️ Found saved country in localStorage');
                    console.log('❌ Skipping auto-detection (user preference saved)');
                    
                    const country = JSON.parse(savedCountry);
                    setCurrentCountry(country);
                    setCurrentLanguage(country.language?.code || 'en');
                    applyLanguageSettings(country.language);
                    setIsManuallySet(true);
                    setLoading(false);
                    return;
                }

                console.log('✅ No saved country, proceeding with auto-detection...');
                console.log('📡 Calling API: http://localhost:8080/api/location/detect');

                // Auto-detect location
                const response = await axios.get('http://localhost:8080/api/location/detect', {
                    timeout: 10000 
                });
                
                console.log('📥 API Response:', response.data);

                if (response.data.success) {
                    const detectedCountry = response.data.country;
                    
                    setCurrentCountry(detectedCountry);
                    setCurrentLanguage(detectedCountry.language?.code || 'en');
                    applyLanguageSettings(detectedCountry.language);
                    
                    console.log('✅ Location detected:', detectedCountry.name);
                    console.log('💰 Currency:', detectedCountry.currency?.code);
                    console.log('🗣️ Language:', detectedCountry.language?.name);
                    
                    if (response.data.locationInfo) {
                        console.log('📍 Location Info:', response.data.locationInfo);
                    }
                    
                    if (!response.data.detected) {
                        console.log('⚠️ Using default country (could not detect location)');
                    }
                } else {
                    throw new Error('API returned success: false');
                }
            } catch (error) {
                console.error('❌ Location detection failed:', error.message);
                console.error('Error details:', error.response?.data || error);
                
                console.log('🔄 Falling back to default country (Pakistan)');
                const defaultCountry = {
                    name: 'Pakistan',
                    code: 'PK',
                    currency: { 
                        code: 'PKR', 
                        symbol: 'Rs', 
                        exchangeRate: 1 
                    },
                    language: { 
                        code: 'en', 
                        name: 'English',
                        direction: 'ltr'
                    },
                    flag: '🇵🇰'
                };
                setCurrentCountry(defaultCountry);
                setCurrentLanguage('en');
                applyLanguageSettings(defaultCountry.language);
            } finally {
                setLoading(false);
                console.log('✅ Location detection process completed');
            }
        };

        const fetchCountries = async () => {
            try {
                console.log('📡 Fetching available countries...');
                const response = await axios.get('http://localhost:8080/api/location/countries');
                
                if (response.data.success) {
                    setAvailableCountries(response.data.countries);
                    console.log(`✅ Loaded ${response.data.countries.length} countries`);
                }
            } catch (error) {
                console.error('❌ Failed to fetch countries:', error);
            }
        };

        detectUserLocation();
        fetchCountries();
    }, []);

    const switchCountry = (country) => {
        console.log('🔄 User switching to:', country.name);
        
        setCurrentCountry(country);
        setCurrentLanguage(country.language?.code || 'en');
        applyLanguageSettings(country.language);
        setIsManuallySet(true);
        
        localStorage.setItem('selectedCountry', JSON.stringify(country));
        
        console.log('✅ Country switched successfully');
        console.log('💰 New currency:', country.currency?.code);
        console.log('🗣️ New language:', country.language?.name);
    };

    const convertPrice = (priceInPKR) => {
        if (!currentCountry || !currentCountry.currency) return priceInPKR;
        
        const convertedPrice = priceInPKR * (currentCountry.currency.exchangeRate || 1);
        return Math.round(convertedPrice * 100) / 100; 
    };

    const formatPrice = (priceInPKR) => {
        const converted = convertPrice(priceInPKR);
        const symbol = currentCountry?.currency?.symbol || 'Rs';
        return `${symbol} ${converted.toLocaleString()}`;
    };

    const value = {
        currentCountry,
        availableCountries,
        loading,
        isManuallySet,
        currentLanguage,
        switchCountry,
        convertPrice,
        formatPrice,
        applyLanguageSettings
    };

    return (
        <CountryContext.Provider value={value}>
            {children}
        </CountryContext.Provider>
    );
};