// frontend/src/components/CountrySwitcher.jsx
import React, { useState } from 'react';
import { Globe, ChevronDown } from 'lucide-react';
import { useCountry } from '../context/CountryContext';

const CountrySwitcher = () => {
    const { currentCountry, availableCountries, switchCountry } = useCountry();
    const [isOpen, setIsOpen] = useState(false);

    if (!currentCountry) return null;

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
                <span className="text-2xl">{currentCountry.flag}</span>
                <div className="text-left">
                    <div className="text-sm font-medium text-gray-900">
                        {currentCountry.name}
                    </div>
                    <div className="text-xs text-gray-500">
                        {currentCountry.currency.code}
                    </div>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-600 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <>
                    <div 
                        className="fixed inset-0 z-40" 
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                        <div className="p-3 border-b border-gray-200">
                            <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                <Globe className="w-4 h-4" />
                                Select Your Country
                            </div>
                        </div>
                        <div className="max-h-64 overflow-y-auto">
                            {availableCountries.map((country) => (
                                <button
                                    key={country.code}
                                    onClick={() => {
                                        switchCountry(country);
                                        setIsOpen(false);
                                    }}
                                    className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${
                                        currentCountry.code === country.code ? 'bg-blue-50' : ''
                                    }`}
                                >
                                    <span className="text-2xl">{country.flag}</span>
                                    <div className="flex-1 text-left">
                                        <div className="text-sm font-medium text-gray-900">
                                            {country.name}
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            {country.currency.symbol} {country.currency.code}
                                        </div>
                                    </div>
                                    {currentCountry.code === country.code && (
                                        <div className="w-2 h-2 bg-blue-600 rounded-full" />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default CountrySwitcher;