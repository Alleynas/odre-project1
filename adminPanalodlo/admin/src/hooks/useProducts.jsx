import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useGetProducts, useDeleteProduct } from "../api/internal";
import toast from "react-hot-toast";

const useProducts = () => {
    const navigate = useNavigate();
    const [allProducts, setAllProducts] = useState([]);

    // ✅ CHANGED: Now supports multiple categories
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedSubCategory, setSelectedSubCategory] = useState("");
    const [selectedThirdLevel, setSelectedThirdLevel] = useState("");
    const [globalFilter, setGlobalFilter] = useState("");
    const [rowSelection, setRowSelection] = useState({});
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const { getProducts, loading: getLoading } = useGetProducts();
    const { deleteProduct, loading: deleteLoading } = useDeleteProduct();

    // Fetch all products
    useEffect(() => {
        const fetchAllProducts = async () => {
            try {
                console.log("🔄 Fetching products...");
                const data = await getProducts();
                
                if (data && data.success && Array.isArray(data.products)) {
                    console.log("✅ Total Products Fetched:", data.products.length);
                    setAllProducts(data.products);
                    
                    // ✅ DEBUG: Show all categories in database
                    const dbCategories = data.products
                        .map(p => `"${p.category}"`)
                        .filter((v, i, a) => a.indexOf(v) === i);
                    console.log("📂 DB Categories:", dbCategories);
                    
                    // ✅ DEBUG: Show sample products
                    console.log("📋 Sample Products:", data.products.slice(0, 3).map(p => ({
                        name: p.name,
                        category: p.category,
                        subCategory: p.subCategory
                    })));
                } else {
                    console.error("❌ Invalid API response");
                    toast.error("Failed to fetch products.");
                }
            } catch (error) {
                console.error("❌ Fetch Error:", error);
                toast.error("Failed to fetch products.");
            }
        };
        fetchAllProducts();
    }, []);

    // Normalize strings for comparison
    const normalizeString = (str) => {
        return str ? str.trim().toLowerCase() : "";
    };

    // ✅ FIXED: Multi-category filtering
    const filteredData = useMemo(() => {
        if (!allProducts || allProducts.length === 0) {
            console.log("⚠️ No products available");
            return [];
        }

        console.log("\n🔍 === FILTERING START ===");
        console.log("📦 Total Products:", allProducts.length);
        console.log("🏷️ Selected Categories:", selectedCategories);
        console.log("📑 SubCategory:", selectedSubCategory || "NONE");
        console.log("📋 ThirdLevel:", selectedThirdLevel || "NONE");
        console.log("🔎 Search:", globalFilter || "NONE");

        let filtered = [...allProducts];

        // ✅ STEP 1: Multi-Category Filter
        if (selectedCategories && selectedCategories.length > 0) {
            const beforeCount = filtered.length;
            
            filtered = filtered.filter((product) => {
                return selectedCategories.some(selectedCat => {
                    const match = normalizeString(product.category) === normalizeString(selectedCat);
                    return match;
                });
            });
            
            console.log(`✅ Category Filter: ${beforeCount} → ${filtered.length}`);
            
            // ✅ DEBUG: If no results, show what's available
            if (filtered.length === 0) {
                console.warn("⚠️ NO PRODUCTS FOUND!");
                console.log("Selected (normalized):", selectedCategories.map(c => normalizeString(c)));
                console.log("Available in DB:", [...new Set(allProducts.map(p => normalizeString(p.category)))]);
            } else {
                console.log("✅ Products that matched:", filtered.slice(0, 3).map(p => p.name));
            }
        }

        // ✅ STEP 2: SubCategory Filter
        if (selectedSubCategory && selectedSubCategory !== "") {
            const beforeCount = filtered.length;
            
            filtered = filtered.filter((product) => {
                return normalizeString(product.subCategory) === normalizeString(selectedSubCategory);
            });
            
            console.log(`✅ SubCategory Filter: ${beforeCount} → ${filtered.length}`);
        }

        // ✅ STEP 3: ThirdLevel Filter
        if (selectedThirdLevel && selectedThirdLevel !== "") {
            const beforeCount = filtered.length;
            
            filtered = filtered.filter((product) => {
                return normalizeString(product.thirdLevelCategory) === normalizeString(selectedThirdLevel);
            });
            
            console.log(`✅ ThirdLevel Filter: ${beforeCount} → ${filtered.length}`);
        }

        // ✅ STEP 4: Global Search
        if (globalFilter && globalFilter.trim() !== "") {
            const beforeCount = filtered.length;
            const searchTerm = globalFilter.toLowerCase().trim();
            
            filtered = filtered.filter((product) => {
                return (
                    product.name?.toLowerCase().includes(searchTerm) ||
                    product.brand?.toLowerCase().includes(searchTerm) ||
                    product.sku?.toLowerCase().includes(searchTerm)
                );
            });
            
            console.log(`✅ Search Filter: ${beforeCount} → ${filtered.length}`);
        }

        console.log(`\n🎯 FINAL RESULT: ${filtered.length} products`);
        console.log("=== FILTERING END ===\n");
        
        return filtered;
    }, [
        selectedCategories,
        selectedSubCategory,
        selectedThirdLevel,
        globalFilter,
        allProducts,
    ]);

    // Pagination
    const paginatedData = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        return filteredData.slice(startIndex, endIndex);
    }, [filteredData, currentPage, itemsPerPage]);

    const totalPages = Math.ceil(filteredData.length / itemsPerPage);

    const handleEditProduct = (product) => {
        navigate(`/products/edit/${product._id}`);
    };

    const handleDeleteProduct = async (productId) => {
        if (window.confirm("Are you sure you want to delete this product?")) {
            try {
                const res = await deleteProduct(productId);
                if (res.success) {
                    setAllProducts((prev) =>
                        prev.filter((p) => p._id !== productId)
                    );
                    toast.success("Product deleted successfully.");
                }
            } catch (err) {
                console.error("❌ Delete Error:", err);
                toast.error("Failed to delete product.");
            }
        }
    };

    const handlePreviousPage = () => {
        setCurrentPage((prev) => Math.max(prev - 1, 1));
    };

    const handleNextPage = () => {
        setCurrentPage((prev) => Math.min(prev + 1, totalPages));
    };

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [selectedCategories, selectedSubCategory, selectedThirdLevel, globalFilter]);

    // Extract unique categories
    const categories = useMemo(() => {
        const unique = [...new Set(
            allProducts
                .map(p => p.category?.trim())
                .filter(Boolean)
        )];
        return unique.sort();
    }, [allProducts]);

    // ✅ Dynamic subcategories based on selected categories
    const subCategories = useMemo(() => {
        let products = allProducts;
        
        if (selectedCategories.length > 0) {
            products = products.filter(p => 
                selectedCategories.some(cat => 
                    normalizeString(p.category) === normalizeString(cat)
                )
            );
        }
        
        const unique = [...new Set(
            products
                .map(p => p.subCategory?.trim())
                .filter(Boolean)
        )];
        
        return unique.sort();
    }, [allProducts, selectedCategories]);

    // ✅ Dynamic third level categories
    const thirdLevelCategories = useMemo(() => {
        let products = allProducts;
        
        if (selectedCategories.length > 0) {
            products = products.filter(p => 
                selectedCategories.some(cat => 
                    normalizeString(p.category) === normalizeString(cat)
                )
            );
        }
        
        if (selectedSubCategory) {
            products = products.filter(p => 
                normalizeString(p.subCategory) === normalizeString(selectedSubCategory)
            );
        }
        
        const unique = [...new Set(
            products
                .map(p => p.thirdLevelCategory?.trim())
                .filter(Boolean)
        )];
        
        return unique.sort();
    }, [allProducts, selectedCategories, selectedSubCategory]);

    // ✅ NEW: Toggle category (for checkbox selection)
    const toggleCategory = (category) => {
        setSelectedCategories(prev => {
            const exists = prev.includes(category);
            if (exists) {
                console.log(`🔴 Removing category: ${category}`);
                return prev.filter(c => c !== category);
            } else {
                console.log(`🟢 Adding category: ${category}`);
                return [...prev, category];
            }
        });
        // Reset child filters when category changes
        setSelectedSubCategory("");
        setSelectedThirdLevel("");
    };

    // ✅ NEW: Clear all category selections
    const clearCategories = () => {
        setSelectedCategories([]);
        setSelectedSubCategory("");
        setSelectedThirdLevel("");
    };

    return {
        data: paginatedData,
        allProducts,
        loading: getLoading || deleteLoading,
        categories,
        subCategories,
        thirdLevelCategories,
        
        // ✅ CHANGED: Now array instead of single value
        selectedCategories,
        setSelectedCategories,
        toggleCategory, // ✅ NEW
        clearCategories, // ✅ NEW
        
        selectedSubCategory,
        setSelectedSubCategory,
        selectedThirdLevel,
        setSelectedThirdLevel,
        globalFilter,
        setGlobalFilter,
        rowSelection,
        setRowSelection,
        currentPage,
        totalPages,
        handlePreviousPage,
        handleNextPage,
        handleEditProduct,
        handleDeleteProduct,
        stats: {
            totalProducts: filteredData.length,
            displayedProducts: paginatedData.length,
            selectedCount: Object.keys(rowSelection).length,
        },
    };
};

export default useProducts;