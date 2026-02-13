import React from "react";
import { FiSearch, FiX } from "react-icons/fi";

const ProductsFilters = ({
    allProducts = [],
    categories,
    subCategories,
    thirdLevelCategories,
    selectedCategories, // ✅ CHANGED: Now array
    toggleCategory, // ✅ NEW: Function to toggle categories
    clearCategories, // ✅ NEW: Clear all categories
    selectedSubCategory,
    setSelectedSubCategory,
    selectedThirdLevel,
    setSelectedThirdLevel,
    globalFilter,
    setGlobalFilter,
}) => {
    
    const handleSubCategoryChange = (e) => {
        setSelectedSubCategory(e.target.value);
        setSelectedThirdLevel(""); // Reset third level
    };

    return (
        <div className="bg-white px-6 py-4 border-b border-gray-200">
            <div className="flex flex-col gap-4">
                
                {/* ✅ ROW 1: Categories as Checkboxes */}
                <div className="w-full">
                    <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium text-gray-700">
                            Categories
                        </label>
                        {selectedCategories.length > 0 && (
                            <button
                                onClick={clearCategories}
                                className="text-xs text-red-600 hover:text-red-800 flex items-center gap-1"
                            >
                                <FiX size={12} />
                                Clear All
                            </button>
                        )}
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                        {(categories || []).map((cat, index) => {
                            const isSelected = selectedCategories.includes(cat);
                            return (
                                <label
                                    key={`cat-${index}`}
                                    className={`
                                        flex items-center gap-2 px-3 py-2 rounded-lg border-2 cursor-pointer
                                        transition-all duration-200
                                        ${isSelected 
                                            ? 'border-blue-500 bg-blue-50 text-blue-700' 
                                            : 'border-gray-300 bg-white text-gray-700 hover:border-blue-300'
                                        }
                                    `}
                                >
                                    <input
                                        type="checkbox"
                                        checked={isSelected}
                                        onChange={() => toggleCategory(cat)}
                                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <span className="text-sm font-medium">{cat}</span>
                                </label>
                            );
                        })}
                    </div>
                </div>

                {/* ✅ ROW 2: Sub Category, Third Level, and Search */}
                <div className="flex flex-col md:flex-row items-end gap-4">
                    
                    {/* Sub Category Filter */}
                    <div className="flex-1 w-full md:w-auto">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Sub Category
                        </label>
                        <select
                            className={`
                                w-full px-3 py-2 border border-gray-300 rounded-lg 
                                focus:ring-2 focus:ring-blue-500 focus:border-transparent
                                ${selectedCategories.length === 0 ? 'bg-gray-100 cursor-not-allowed' : ''}
                            `}
                            value={selectedSubCategory}
                            onChange={handleSubCategoryChange}
                            disabled={selectedCategories.length === 0}
                        >
                            <option value="">
                                {selectedCategories.length === 0 
                                    ? "Select Category First" 
                                    : "All Sub Categories"
                                }
                            </option>
                            {(subCategories || []).map((subCat, index) => (
                                <option key={`sub-${index}`} value={subCat}>
                                    {subCat}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Third Level Filter */}
                    <div className="flex-1 w-full md:w-auto">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Third Level
                        </label>
                        <select
                            className={`
                                w-full px-3 py-2 border border-gray-300 rounded-lg 
                                focus:ring-2 focus:ring-blue-500 focus:border-transparent
                                ${!selectedSubCategory ? 'bg-gray-100 cursor-not-allowed' : ''}
                            `}
                            value={selectedThirdLevel}
                            onChange={(e) => setSelectedThirdLevel(e.target.value)}
                            disabled={!selectedSubCategory}
                        >
                            <option value="">
                                {!selectedSubCategory 
                                    ? "Select Sub Category First" 
                                    : "All Third Levels"
                                }
                            </option>
                            {(thirdLevelCategories || []).map((third, index) => (
                                <option key={`third-${index}`} value={third}>
                                    {third}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Search Filter */}
                    <div className="flex-1 w-full md:w-auto">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Search
                        </label>
                        <div className="relative">
                            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search products..."
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                value={globalFilter ?? ""}
                                onChange={(e) => setGlobalFilter(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                {/* ✅ Active Filters Display */}
                {(selectedCategories.length > 0 || selectedSubCategory || selectedThirdLevel || globalFilter) && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-200">
                        <span className="text-xs text-gray-500 mr-2 self-center">Active Filters:</span>
                        
                        {selectedCategories.map((cat, index) => (
                            <span
                                key={`active-cat-${index}`}
                                className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                            >
                                Category: {cat}
                                <button
                                    onClick={() => toggleCategory(cat)}
                                    className="hover:text-blue-900"
                                    aria-label={`Remove ${cat} filter`}
                                >
                                    ×
                                </button>
                            </span>
                        ))}
                        
                        {selectedSubCategory && (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                                Sub: {selectedSubCategory}
                                <button
                                    onClick={() => handleSubCategoryChange({ target: { value: "" } })}
                                    className="hover:text-green-900"
                                >
                                    ×
                                </button>
                            </span>
                        )}
                        
                        {selectedThirdLevel && (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                                Third: {selectedThirdLevel}
                                <button
                                    onClick={() => setSelectedThirdLevel("")}
                                    className="hover:text-purple-900"
                                >
                                    ×
                                </button>
                            </span>
                        )}
                        
                        {globalFilter && (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                                Search: "{globalFilter}"
                                <button
                                    onClick={() => setGlobalFilter("")}
                                    className="hover:text-gray-900"
                                >
                                    ×
                                </button>
                            </span>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductsFilters;