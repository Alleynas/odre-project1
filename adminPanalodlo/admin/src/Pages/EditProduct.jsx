import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { ArrowLeft, Loader } from "lucide-react";
import ImageUpload from "../components/common/ImageUpload";
import { useGetProduct, useUpdateProduct } from "../api/internal";
import { toast } from "react-hot-toast";

const EditProduct = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { getProduct, product, loading: fetchLoading } = useGetProduct();
    const { updateProduct, error, loading: updateLoading } = useUpdateProduct();

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm();

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                await getProduct(id);
            } catch (err) {
                toast.error("Failed to fetch product data.");
                navigate("/products");
            }
        };
        fetchProduct();
    }, [id]);

    useEffect(() => {
        if (product) {
            // Basic fields
            setValue('name', product.name);
            setValue('brand', product.brand);
            setValue('description', product.description);
            setValue('category', product.category);
            setValue('subCategory', product.subCategory || '');
            setValue('thirdLevelCategory', product.thirdLevelCategory || '');
            
            // Legacy pricing
            setValue('price', product.price);
            setValue('originalPrice', product.originalPrice);
            
            // Stock & details
            setValue('stockQuantity', product.stockQuantity);
            setValue('sku', product.sku || '');
            setValue('weight', product.weight || '');
            setValue('dimensions', product.dimensions || '');
            setValue('tags', Array.isArray(product.tags) ? product.tags.join(', ') : '');
            
            // ✅ Country-specific pricing
            if (product.pricing) {
                if (product.pricing.PKR) {
                    setValue('pricing.PKR.price', product.pricing.PKR.price);
                    setValue('pricing.PKR.originalPrice', product.pricing.PKR.originalPrice);
                }
                if (product.pricing.SAR) {
                    setValue('pricing.SAR.price', product.pricing.SAR.price);
                    setValue('pricing.SAR.originalPrice', product.pricing.SAR.originalPrice);
                }
            }
        }
    }, [product, setValue]);

    const handleImageUpload = (files) => {
        setValue("images", files, { shouldValidate: true });
    };

    const onSubmit = async (data) => {
        try {
            const cleanData = {};
            
            // ✅ Only send modified fields
            Object.keys(data).forEach(key => {
                if (data[key] !== undefined && data[key] !== null && data[key] !== '') {
                    cleanData[key] = data[key];
                }
            });
            
            // ✅ Remove images if empty
            if (!cleanData.images || cleanData.images.length === 0) {
                delete cleanData.images;
            }
            
            console.log("📤 Updating product:", cleanData);

            const res = await updateProduct(id, cleanData);

            if (res.success) {
                toast.success("Product updated successfully!");
                navigate(`/products/view/${id}`);
            }
        } catch (err) {
            console.error("❌ Update error:", err);
            toast.error(error || "Product update failed.");
        }
    };

    if (fetchLoading || !product) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Loader className="animate-spin text-blue-600" size={48} />
            </div>
        );
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center mb-6">
                <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-gray-100">
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <h1 className="text-xl font-bold text-gray-800 ml-2">Edit Product</h1>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Product Name *</label>
                        <input type="text" {...register("name", { required: "Product name is required" })} className="form-input mt-1" />
                        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Brand *</label>
                        <input type="text" {...register("brand", { required: "Brand is required" })} className="form-input mt-1" />
                        {errors.brand && <p className="text-red-500 text-xs mt-1">{errors.brand.message}</p>}
                    </div>
                </div>

                {/* Description */}
                <div>
                    <label className="block text-sm font-medium text-gray-700">Description *</label>
                    <textarea rows="4" {...register("description", { required: "Description is required" })} className="form-input mt-1"></textarea>
                    {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
                </div>

                {/* Categories */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Category *</label>
                        <input type="text" {...register("category", { required: "Category is required" })} className="form-input mt-1" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Sub Category</label>
                        <input type="text" {...register("subCategory")} className="form-input mt-1" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Third Level Category</label>
                        <input type="text" {...register("thirdLevelCategory")} className="form-input mt-1" />
                    </div>
                </div>

                {/* ✅ Country-Specific Pricing */}
                <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold mb-4">Pricing</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        {/* Pakistan Pricing */}
                        <div className="border rounded-lg p-4 bg-green-50">
                            <h4 className="font-semibold mb-3 text-green-800">🇵🇰 Pakistan (PKR)</h4>
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700">Original Price</label>
                                    <input type="number" step="0.01" {...register("pricing.PKR.originalPrice")} className="form-input mt-1 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700">Sale Price</label>
                                    <input type="number" step="0.01" {...register("pricing.PKR.price")} className="form-input mt-1 text-sm" />
                                </div>
                            </div>
                        </div>

                        {/* Saudi Arabia Pricing */}
                        <div className="border rounded-lg p-4 bg-blue-50">
                            <h4 className="font-semibold mb-3 text-blue-800">🇸🇦 Saudi Arabia (SAR)</h4>
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700">Original Price</label>
                                    <input type="number" step="0.01" {...register("pricing.SAR.originalPrice")} className="form-input mt-1 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700">Sale Price</label>
                                    <input type="number" step="0.01" {...register("pricing.SAR.price")} className="form-input mt-1 text-sm" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Legacy Pricing */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Legacy Original Price</label>
                            <input type="number" step="0.01" {...register("originalPrice")} className="form-input mt-1" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Legacy Sale Price</label>
                            <input type="number" step="0.01" {...register("price")} className="form-input mt-1" />
                        </div>
                    </div>
                </div>

                {/* Stock & Details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Stock Quantity *</label>
                        <input type="number" {...register("stockQuantity", { required: true, min: 0 })} className="form-input mt-1" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">SKU</label>
                        <input type="text" {...register("sku")} className="form-input mt-1" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Weight (kg)</label>
                        <input type="number" step="0.01" {...register("weight")} className="form-input mt-1" />
                    </div>
                </div>

                {/* Additional Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Dimensions</label>
                        <input type="text" {...register("dimensions")} placeholder="10 x 5 x 3 cm" className="form-input mt-1" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Tags (comma-separated)</label>
                        <input type="text" {...register("tags")} placeholder="electronics, phone, new" className="form-input mt-1" />
                    </div>
                </div>

                {/* Images */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Product Images</label>
                    <ImageUpload onUpload={handleImageUpload} existingImages={product.images || []} />
                    <p className="text-xs text-gray-500 mt-1">Uploading new images will replace existing ones</p>
                </div>

                {/* Submit */}
                <div className="flex justify-end pt-4 border-t">
                    <button type="submit" disabled={updateLoading} className="px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 flex items-center justify-center disabled:opacity-50">
                        {updateLoading ? <Loader size={20} className="animate-spin" /> : "SAVE CHANGES"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditProduct;