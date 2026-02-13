import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { ArrowLeft, Loader, Globe, DollarSign } from "lucide-react";
import ImageUpload from "../components/common/ImageUpload";
import { useCreateProduct } from "../api/internal";
import { toast } from "react-hot-toast";

const AddProduct = () => {
    const navigate = useNavigate();
    const { createProduct, error, loading } = useCreateProduct();
    
    const [selectedCountries, setSelectedCountries] = useState([]);

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        getValues,
        formState: { errors },
    } = useForm({
        defaultValues: {
            visibleIn: [],
            'pricing.PKR.tax': '10',
            'pricing.SAR.tax': '15',
        }
    });

    const handleImageUpload = (files) => {
        setValue("images", files, { shouldValidate: true });
    };

    const handleCountryToggle = (countryCode) => {
        let updated = selectedCountries.includes(countryCode)
            ? selectedCountries.filter(c => c !== countryCode)
            : [...selectedCountries, countryCode];

        setSelectedCountries(updated);
        setValue('visibleIn', updated);
    };

 const onSubmit = async (data) => {
    console.log("🔍 RAW FORM DATA:", data);
    console.log("🔍 tryOnEnabled VALUE:", data.tryOnEnabled);
    console.log("🔍 tryOnEnabled TYPE:", typeof data.tryOnEnabled);
    
    // ✅ SAFE ACCESS with optional chaining
    const getPKRValue = (field) => {
        const value = data?.[`pricing.PKR.${field}`] || data?.pricing?.PKR?.[field];
        console.log(`Getting PKR ${field}:`, value);
        return value ? Number(value) : 0;
    };
    
    const getSARValue = (field) => {
        const value = data?.[`pricing.SAR.${field}`] || data?.pricing?.SAR?.[field];
        console.log(`Getting SAR ${field}:`, value);
        return value ? Number(value) : 0;
    };
    
    const pricing = {
        PKR: {
            price: getPKRValue('price'),
            originalPrice: getPKRValue('originalPrice'),
            shipping: getPKRValue('shipping'),
            tax: getPKRValue('tax') || 10,
        },
        SAR: {
            price: getSARValue('price'),
            originalPrice: getSARValue('originalPrice'),
            shipping: getSARValue('shipping'),
            tax: getSARValue('tax') || 15,
        }
    };

    console.log("💰 FINAL PRICING OBJECT:", pricing);

    const defaultCountry = selectedCountries.includes('PK') ? 'PKR' : 'SAR';
    const price = pricing[defaultCountry]?.price || 0;
    const originalPrice = pricing[defaultCountry]?.originalPrice || 0;

    const payload = {
        name: data.name,
        brand: data.brand,
        nameArabic: data.nameArabic,
        description: data.description,
        descriptionArabic: data.descriptionArabic,
        category: data.category,
        subCategory: data.subCategory,
        thirdLevelCategory: data.thirdLevelCategory,
        stockQuantity: Number(data.stockQuantity) || 0,
        vendorCost: Number(data.vendorCost) || 0,
        sku: data.sku,
        weight: Number(data.weight) || 0,
        dimensions: data.dimensions,
        tags: data.tags,
        images: data.images,
        price: price,
        originalPrice: originalPrice,
        pricing: pricing,
        visibleIn: selectedCountries,
         tryOnEnabled: data.tryOnEnabled === true
    };

    console.log("📤 FINAL PAYLOAD:", payload);
    await createProduct(payload);
};
    const getCountryName = (code) => {
        return code === 'PK' ? 'Pakistan' : 'Saudi Arabia';
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center mb-6">
                <button
                    onClick={() => navigate(-1)}
                    className="p-2 rounded-full hover:bg-gray-100"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <h1 className="text-xl font-bold text-gray-800 ml-2">
                    Add New Product (Any Category!)
                </h1>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

                {/* SECTION 1: Basic Info */}
                <div className="border-b pb-4">
                    <h2 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                        <Globe className="w-5 h-5" />
                        Basic Information
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                Product Name (English) *
                            </label>
                            <input
                                type="text"
                                {...register("name", { required: "English name is required" })}
                                placeholder="Cotton Kurti, iPhone Case, Luxury Oud..."
                                className="form-input mt-1"
                            />
                            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                Product Name (Arabic) - اسم المنتج
                            </label>
                            <input
                                type="text"
                                {...register("nameArabic")}
                                placeholder="كورتي قطن, غطاء آيفون..."
                                className="form-input mt-1"
                                dir="rtl"
                            />
                        </div>
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700">
                            Brand *
                        </label>
                        <input
                            type="text"
                            {...register("brand", { required: "Brand is required" })}
                            placeholder="OZLEM, Apple, H&M..."
                            className="form-input mt-1"
                        />
                        {errors.brand && <p className="text-red-500 text-xs mt-1">{errors.brand.message}</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                Description (English) *
                            </label>
                            <textarea
                                rows="4"
                                {...register("description", { required: "Description is required" })}
                                placeholder="Premium cotton kurti with embroidery..."
                                className="form-input mt-1"
                            ></textarea>
                            {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                Description (Arabic) - الوصف
                            </label>
                            <textarea
                                rows="4"
                                {...register("descriptionArabic")}
                                placeholder="كورتي قطن فاخرة مع تطريز..."
                                className="form-input mt-1"
                                dir="rtl"
                            ></textarea>
                        </div>
                    </div>
                </div>

                {/* SECTION 2: Country Visibility */}
                <div className="border-b pb-4">
                    <h2 className="text-lg font-semibold text-gray-700 mb-4">
                        Country Visibility
                    </h2>
                    <p className="text-sm text-gray-600 mb-4">
                        Select where this product will appear
                    </p>

                    <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer bg-gray-50 p-4 rounded-lg border-2 hover:bg-green-50 transition">
                            <input
                                type="checkbox"
                                checked={selectedCountries.includes('PK')}
                                onChange={() => handleCountryToggle('PK')}
                                className="w-5 h-5"
                            />
                            <span className="text-2xl">🇵🇰</span>
                            <span className="font-medium">Pakistan</span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer bg-gray-50 p-4 rounded-lg border-2 hover:bg-blue-50 transition">
                            <input
                                type="checkbox"
                                checked={selectedCountries.includes('SA')}
                                onChange={() => handleCountryToggle('SA')}
                                className="w-5 h-5"
                            />
                            <span className="text-2xl">🇸🇦</span>
                            <span className="font-medium">Saudi Arabia</span>
                        </label>
                    </div>

                    {errors.visibleIn && (
                        <p className="text-red-500 text-xs mt-2">{errors.visibleIn.message}</p>
                    )}

                    <input
                        type="hidden"
                        {...register("visibleIn", {
                            required: "Select at least one country",
                            validate: (value) => value.length > 0 || "Choose where to show product"
                        })}
                    />
                </div>

                {/* SECTION 3: Pricing */}
                <div className="border-b pb-4">
                    <h2 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                        <DollarSign className="w-5 h-5" />
                        Pricing (Country-Specific)
                    </h2>

                    {/* Pakistan */}
                    {selectedCountries.includes('PK') && (
                        <div className="bg-green-50 p-4 rounded-lg mb-4">
                            <h3 className="font-bold text-green-800 mb-3">Pakistan Pricing (PKR)</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div>
                                    <label className="text-xs font-semibold">Original Price *</label>
                                    <input 
                                        type="number" 
                                        step="0.01" 
                                        {...register("pricing.PKR.originalPrice", { 
                                            required: selectedCountries.includes('PK') ? "PKR original price required" : false 
                                        })} 
                                        placeholder="5000" 
                                        className="form-input mt-1 text-sm" 
                                    />
                                    {errors['pricing.PKR.originalPrice'] && (
                                        <p className="text-red-500 text-xs mt-1">{errors['pricing.PKR.originalPrice'].message}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-xs font-semibold">Sale Price *</label>
                                    <input 
                                        type="number" 
                                        step="0.01" 
                                        {...register("pricing.PKR.price", { 
                                            required: selectedCountries.includes('PK') ? "PKR price required" : false 
                                        })} 
                                        placeholder="4500" 
                                        className="form-input mt-1 text-sm" 
                                    />
                                    {errors['pricing.PKR.price'] && (
                                        <p className="text-red-500 text-xs mt-1">{errors['pricing.PKR.price'].message}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-xs">Shipping</label>
                                    <input 
                                        type="number" 
                                        step="0.01" 
                                        {...register("pricing.PKR.shipping")} 
                                        placeholder="200" 
                                        className="form-input mt-1 text-sm" 
                                    />
                                </div>
                                <div>
                                    <label className="text-xs">Tax (%)</label>
                                    <input 
                                        type="number" 
                                        step="0.01" 
                                        {...register("pricing.PKR.tax")} 
                                        defaultValue="10"
                                        placeholder="10" 
                                        className="form-input mt-1 text-sm" 
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Saudi Arabia */}
                    {selectedCountries.includes('SA') && (
                        <div className="bg-blue-50 p-4 rounded-lg">
                            <h3 className="font-bold text-blue-800 mb-3">Saudi Arabia Pricing (SAR)</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div>
                                    <label className="text-xs font-semibold">Original Price *</label>
                                    <input 
                                        type="number" 
                                        step="0.01" 
                                        {...register("pricing.SAR.originalPrice", { 
                                            required: selectedCountries.includes('SA') ? "SAR original price required" : false 
                                        })} 
                                        placeholder="100" 
                                        className="form-input mt-1 text-sm" 
                                    />
                                    {errors['pricing.SAR.originalPrice'] && (
                                        <p className="text-red-500 text-xs mt-1">{errors['pricing.SAR.originalPrice'].message}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-xs font-semibold">Sale Price *</label>
                                    <input 
                                        type="number" 
                                        step="0.01" 
                                        {...register("pricing.SAR.price", { 
                                            required: selectedCountries.includes('SA') ? "SAR price required" : false 
                                        })} 
                                        placeholder="95" 
                                        className="form-input mt-1 text-sm" 
                                    />
                                    {errors['pricing.SAR.price'] && (
                                        <p className="text-red-500 text-xs mt-1">{errors['pricing.SAR.price'].message}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-xs">Shipping</label>
                                    <input 
                                        type="number" 
                                        step="0.01" 
                                        {...register("pricing.SAR.shipping")} 
                                        placeholder="15" 
                                        className="form-input mt-1 text-sm" 
                                    />
                                </div>
                                <div>
                                    <label className="text-xs">Tax (%)</label>
                                    <input 
                                        type="number" 
                                        step="0.01" 
                                        {...register("pricing.SAR.tax")} 
                                        defaultValue="15"
                                        placeholder="15" 
                                        className="form-input mt-1 text-sm" 
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {selectedCountries.length === 0 && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                            <p className="text-yellow-800 font-medium">
                                Please select at least one country to show pricing fields
                            </p>
                        </div>
                    )}
                </div>

                {/* SECTION 4: Categories & Stock */}
                <div className="border-b pb-4">
                    <h2 className="text-lg font-semibold text-gray-700 mb-4">
                        Category & Inventory
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Category *</label>
                            <input type="text" {...register("category", { required: "Category is required" })} placeholder="Clothes, Electronics, Perfumes..." className="form-input mt-1" />
                            {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Sub Category</label>
                            <input type="text" {...register("subCategory")} placeholder="Kurti, Cases, Oud..." className="form-input mt-1" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Third Level</label>
                            <input type="text" {...register("thirdLevelCategory")} placeholder="Cotton, Premium..." className="form-input mt-1" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Stock *</label>
                            <input type="number" {...register("stockQuantity", { required: "Stock is required", min: 0 })} placeholder="100" className="form-input mt-1" />
                            {errors.stockQuantity && <p className="text-red-500 text-xs mt-1">{errors.stockQuantity.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Vendor Cost</label>
                            <input type="number" step="0.01" {...register("vendorCost")} placeholder="2000" className="form-input mt-1" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">SKU</label>
                            <input type="text" {...register("sku")} placeholder="OZLEM-KURTI-001" className="form-input mt-1" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Weight (kg)</label>
                            <input type="number" step="0.01" {...register("weight")} placeholder="0.5" className="form-input mt-1" />
                        </div>
                    </div>
                </div>

                {/* Additional */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Dimensions</label>
                        <input type="text" {...register("dimensions")} placeholder="10 x 5 x 15 cm" className="form-input mt-1" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Tags</label>
                        <input type="text" {...register("tags")} placeholder="kurti, cotton, summer" className="form-input mt-1" />
                    </div>
                </div>

                {/* Images */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Product Images *</label>
                    <ImageUpload onUpload={handleImageUpload} />
                    <input type="hidden" {...register("images", { required: "Upload at least one image" })} />
                    {errors.images && <p className="text-red-500 text-xs mt-1">{errors.images.message}</p>}
                </div>

       {/* TRY ON FEATURE */}
<div className="border-t pt-6 mt-8">
    <h3 className="text-lg font-bold text-gray-800 mb-4">
        🎭 Try On Feature
    </h3>
    
    <label className="flex items-center gap-4 cursor-pointer bg-purple-50 p-6 rounded-xl border-2 border-purple-200 hover:border-purple-400 transition-all">
        <input
            type="checkbox"
            {...register("tryOnEnabled")}
            className="w-6 h-6 text-purple-600 rounded focus:ring-purple-500"
        />
        <div>
            <span className="text-xl font-bold text-purple-700">
                Enable "Try On" Button
            </span>
            <p className="text-sm text-gray-600 mt-1">
                Customer ko product page pe purple "Try On" button dikhega
            </p>
        </div>
    </label>
    
    {/* DEBUG INFO (Remove after testing) */}
    <div className="mt-2 text-xs text-gray-500">
        Current value: {watch("tryOnEnabled") ? "✅ Enabled" : "❌ Disabled"}
    </div>
</div>

                {/* Submit */}
                <div className="flex justify-end pt-4 border-t">
                    <button
                        type="submit"
                        disabled={loading || selectedCountries.length === 0}
                        className="w-full md:w-auto px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <Loader className="animate-spin" size={20} />
                        ) : (
                            <>
                                PUBLISH TO{' '}
                                {selectedCountries.length === 0
                                    ? 'No Country'
                                    : selectedCountries.map(getCountryName).join(' & ')}
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddProduct;