import ProductsHeader from "../components/Products/ProductsHeader.jsx";
import ProductsFilters from "../components/Products/ProductsFilters.jsx";
import ProductsTable from "../components/Products/ProductsTable.jsx";
import ProductsFooter from "../components/Products/ProductsFooter.jsx";
import useProducts from "../hooks/useProducts.jsx";
import { Loader } from "lucide-react";

const ProductsPage = () => {
    const {
        data,
        allProducts,
        loading,
        categories,
        subCategories,
        thirdLevelCategories, // ✅ NEW
        
        // ✅ CHANGED: These are now for multi-select
        selectedCategories, // Array now
        toggleCategory, // New method
        clearCategories, // New method
        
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
        stats,
    } = useProducts();

    return (
        <div className="bg-gray-100 min-h-screen flex flex-col">
            <ProductsHeader />
            
            <ProductsFilters
                allProducts={allProducts}
                categories={categories}
                subCategories={subCategories}
                thirdLevelCategories={thirdLevelCategories} // ✅ NEW
                
                // ✅ CHANGED: Pass new props for multi-select
                selectedCategories={selectedCategories}
                toggleCategory={toggleCategory}
                clearCategories={clearCategories}
                
                selectedSubCategory={selectedSubCategory}
                setSelectedSubCategory={setSelectedSubCategory}
                selectedThirdLevel={selectedThirdLevel}
                setSelectedThirdLevel={setSelectedThirdLevel}
                globalFilter={globalFilter}
                setGlobalFilter={setGlobalFilter}
            />
            
            {loading && data.length === 0 ? (
                <div className="flex-1 flex items-center justify-center bg-white">
                    <div className="text-center">
                        <Loader className="animate-spin text-blue-600 mx-auto mb-4" size={48} />
                        <p className="text-gray-600">Loading products...</p>
                    </div>
                </div>
            ) : data.length === 0 ? (
                <div className="flex-1 flex items-center justify-center bg-white">
                    <div className="text-center">
                        <p className="text-gray-600 text-lg mb-2">No products found</p>
                        <p className="text-gray-400 text-sm">
                            Try adjusting your filters or search query
                        </p>
                    </div>
                </div>
            ) : (
                <ProductsTable
                    data={data}
                    globalFilter={globalFilter}
                    setGlobalFilter={setGlobalFilter}
                    rowSelection={rowSelection}
                    setRowSelection={setRowSelection}
                    onEditProduct={handleEditProduct}
                    onDeleteProduct={handleDeleteProduct}
                />
            )}
            
            <ProductsFooter
                totalProducts={stats.totalProducts}
                displayedProducts={stats.displayedProducts}
                selectedCount={stats.selectedCount}
                currentPage={currentPage}
                totalPages={totalPages}
                onPreviousPage={handlePreviousPage}
                onNextPage={handleNextPage}
            />
        </div>
    );
};

export default ProductsPage;