import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Box, Container, Drawer, IconButton, useMediaQuery, Grid, Button, Fab, CircularProgress, Pagination } from "@mui/material";
import { styled, useTheme } from "@mui/material/styles";
import { FilterList as FilterIcon, Close as CloseIcon, GridView as GridIcon, ViewList as ListIcon, Search as SearchIcon, ChevronLeft as ChevronLeftIcon, ChevronRight as ChevronRightIcon } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useToast } from '../../context/ToastContext';
import ProductFilter from "../../components/home/Products/productfilter/ProductFilter";
import ProductCard from "../../components/home/Products/productcard/ProductCard";
import { addToCart as addToCartAction, toggleWishlist as toggleWishlistAction } from "../../redux/orebiSlice";
import { useAddToCart, useAddToWishlist, useGetProducts } from "../../api/internal";
import { useCountry } from "../../context/CountryContext";

const Products = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("lg"));
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const { wishlist, userInfo } = useSelector((state) => state.orebiReducer);
  const { addToCart } = useAddToCart();
  const { toggleWishlist } = useAddToWishlist();
  const { getProducts, loading: productsLoading } = useGetProducts();
  const { currentCountry } = useCountry();
  const { success, error: showError } = useToast();

  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState({ category: '', minPrice: '', maxPrice: '', sort: '' });
  const [viewMode, setViewMode] = useState("grid");
  const [isFilterOpen, setIsFilterOpen] = useState(false); // Mobile ke liye
  const [isDesktopFilterOpen, setIsDesktopFilterOpen] = useState(true); // Desktop ke liye
  
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const productsPerPage = 12;

  const [hasInitialLoad, setHasInitialLoad] = useState(false);

  const getImageUrl = useCallback((imagePath) => {
    if (!imagePath) return '';
    // External URLs are returned as-is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;
    return `http://localhost:8080${imagePath}`;
  }, []);

  useEffect(() => {
    const categoryFromUrl = searchParams.get('catId');
    if (categoryFromUrl) {
      const formattedCategory = categoryFromUrl.charAt(0).toUpperCase() + categoryFromUrl.slice(1);
      setFilters(prev => ({ ...prev, category: formattedCategory }));
    }
  }, [searchParams]);

  useEffect(() => {
    let isMounted = true; 

    const fetchProductsData = async () => {
      try {
        const queryParams = {
          keyword: searchParams.get("q") || '',
          category: filters.category,
          minPrice: filters.minPrice,
          maxPrice: filters.maxPrice,
          sort: filters.sort,
          country: currentCountry?.code
        };
        
        const response = await getProducts(queryParams);
        
        if (isMounted && response.success) {
          const inStockProducts = response.products.filter(p => p.inStock === true);
          setProducts(inStockProducts);
          
          const pages = Math.ceil(inStockProducts.length / productsPerPage);
          setTotalPages(pages);
          
          if (!hasInitialLoad) {
            setHasInitialLoad(true);
          }
        }
      } catch (err) {
    if (isMounted) {
        showError("Failed to load products", "Please refresh the page");
        setHasInitialLoad(true);
    }
      }
    };

    fetchProductsData();

    return () => {
      isMounted = false;
    };
  }, [searchParams, filters, getProducts, currentCountry, hasInitialLoad]);

  const handleFilterChange = useCallback((newFilters) => {
    setFilters(prev => ({
      ...prev,
      category: newFilters.categories.join(','),  
      minPrice: newFilters.priceRange.min > 0 ? newFilters.priceRange.min : '',
      maxPrice: newFilters.priceRange.max < 60000 ? newFilters.priceRange.max : '',
    }));
    setCurrentPage(1);
  }, []);

  const handlePageChange = (event, value) => {
    setCurrentPage(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getCurrentPageProducts = () => {
    const startIndex = (currentPage - 1) * productsPerPage;
    const endIndex = startIndex + productsPerPage;
    return products.slice(startIndex, endIndex);
  };

  const toggleFilterDrawer = () => setIsFilterOpen(!isFilterOpen);
  const toggleDesktopFilter = () => setIsDesktopFilterOpen(!isDesktopFilterOpen);
  const isProductInWishlist = (productId) => wishlist.some((p) => p._id === productId);

  const handleAddToCart = async (product) => {
    try {
      const imageUrl = (product.images && product.images.length > 0) 
        ? getImageUrl(product.images[0]) 
        : product.image;
      
      // Always add to Redux cart (works for both logged-in and guest users)
      dispatch(addToCartAction({ 
        ...product, 
        _id: product._id, 
        quantity: 1, 
        image: imageUrl 
      }));
      
      // If user is logged in, also sync with backend
      if (userInfo) {
        try {
          await addToCart(product._id, 1, userInfo);
        } catch (error) {
          // If backend sync fails, item is still in local cart
          console.warn("Failed to sync cart with backend:", error);
        }
      }
      
      success("Added to cart!", "Item added successfully");
    } catch (err) {
      showError("Failed to add", err.response?.data?.message || "Failed to add item to cart");
    }
  };

  const handleToggleWishlist = async (product) => {
    try {
      const imageUrl = (product.images && product.images.length > 0) 
        ? getImageUrl(product.images[0]) 
        : product.image;
        
      await toggleWishlist(product._id, userInfo);
      dispatch(toggleWishlistAction({ 
        ...product, 
        _id: product._id, 
        image: imageUrl 
      }));
     success("Wishlist updated!", "Item added to favorites");
    } catch (err) {
    showError("Failed to update", err.response?.data?.message || "Please login to update wishlist");
}
  };

  // Grid columns based on filter state
  const gridViewCols = viewMode === 'grid' 
    ? (isDesktopFilterOpen 
        ? { xs: 12, sm: 6, md: 4, lg: 3 }  // Filter open: 4 cards
        : { xs: 12, sm: 6, md: 4, lg: 2.4 }) // Filter closed: 5 cards
    : { xs: 12 };
  
  const currentPageProducts = getCurrentPageProducts();

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f9fafb" }}>
      <Box sx={{ 
        background: 'linear-gradient(135deg, #663f80 0%, #8b5cb8 100%)', 
        color: 'white', 
        py: 2 
      }}>
        <Container maxWidth="xl">
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            {currentCountry && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <span style={{ fontSize: '1.5rem' }}>{currentCountry.flag}</span>
                <Box>
                  <div style={{ fontWeight: 600 }}>Shopping in {currentCountry.name}</div>
                  <div style={{ fontSize: '0.875rem', opacity: 0.9 }}>Prices in {currentCountry.currency.code}</div>
                </Box>
              </Box>
            )}
            <Box sx={{ textAlign: 'right', display: { xs: 'none', md: 'block' } }}>
              <div style={{ fontSize: '0.875rem', opacity: 0.9 }}>Free Shipping on orders over Rs 2,000</div>
            </Box>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ py: 3 }}>
        <Box sx={{ display: "flex", gap: 3, position: "relative" }}>
          {/* Desktop Filter Sidebar with Toggle */}
          {!isMobile && (
            <>
              {isDesktopFilterOpen && (
                <Box sx={{ 
                  width: 280, 
                  flexShrink: 0, 
                  position: "sticky", 
                  top: 100, 
                  alignSelf: "flex-start",
                  transition: 'all 0.3s ease'
                }}>
                  <ProductFilter
                    onFilterChange={handleFilterChange}
                    initialCategory={searchParams.get('catId')}
                  />
                </Box>
              )}
              
              {/* Desktop Toggle Button */}
              <IconButton
                onClick={toggleDesktopFilter}
                sx={{
                  position: 'fixed',
                  left: isDesktopFilterOpen ? 280 : 0,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  zIndex: 1000,
                  bgcolor: '#663f80',
                  color: 'white',
                  borderRadius: isDesktopFilterOpen ? '0 8px 8px 0' : '0 8px 8px 0',
                  padding: '12px 8px',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    bgcolor: '#4a2d5c',
                  },
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                  display: { xs: 'none', lg: 'flex' }
                }}
              >
                {isDesktopFilterOpen ? <ChevronLeftIcon /> : <ChevronRightIcon />}
              </IconButton>
            </>
          )}

          {/* Mobile Filter Drawer */}
          <Drawer 
            anchor="left" 
            open={isFilterOpen} 
            onClose={toggleFilterDrawer} 
            sx={{ 
              display: { lg: "none" }, 
              "& .MuiDrawer-paper": { 
                width: 320, 
                maxWidth: "90vw", 
                bgcolor: "white" 
              } 
            }}
          >
            <Box sx={{ 
              p: 2, 
              borderBottom: '1px solid #e5e7eb', 
              display: "flex", 
              justifyContent: "space-between", 
              alignItems: "center",
              bgcolor: '#663f80',
              color: 'white'
            }}>
              <div style={{ fontWeight: 'bold', fontSize: '1.125rem' }}>Filters</div>
              <IconButton onClick={toggleFilterDrawer} sx={{ color: 'white' }}>
                <CloseIcon />
              </IconButton>
            </Box>
            <Box sx={{ p: 2, overflow: "auto" }}>
              <ProductFilter
                onFilterChange={handleFilterChange}
                initialCategory={searchParams.get('catId')}
              />
            </Box>
          </Drawer>

          <Box sx={{ flex: 1, transition: 'all 0.3s ease' }}>
            <Box sx={{ 
              display: "flex", 
              justifyContent: "space-between", 
              alignItems: "center", 
              mb: 3, 
              p: 2, 
              bgcolor: "white", 
              borderRadius: 3, 
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{ 
                fontSize: '0.875rem', 
                color: '#6b7280',
                fontWeight: 500
              }}>
                <span style={{ color: '#663f80', fontWeight: 700 }}>{products.length}</span> products found
              </div>
              
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <select
                  value={filters.sort}
                  onChange={(e) => setFilters(prev => ({ ...prev, sort: e.target.value }))}
                  style={{
                    padding: '8px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value="">Default Sort</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>

                {/* View Mode Toggle */}
                <Box sx={{ 
                  display: 'flex', 
                  bgcolor: '#f3f4f6', 
                  borderRadius: 2, 
                  overflow: 'hidden' 
                }}>
                  <button
                    onClick={() => setViewMode("grid")}
                    style={{
                      padding: '8px 12px',
                      border: 'none',
                      background: viewMode === 'grid' ? '#663f80' : 'transparent',
                      color: viewMode === 'grid' ? 'white' : '#6b7280',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      transition: 'all 0.2s'
                    }}
                  >
                    <GridIcon />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    style={{
                      padding: '8px 12px',
                      border: 'none',
                      background: viewMode === 'list' ? '#663f80' : 'transparent',
                      color: viewMode === 'list' ? 'white' : '#6b7280',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      transition: 'all 0.2s'
                    }}
                  >
                    <ListIcon />
                  </button>
                </Box>

                {isMobile && (
                  <Button 
                    variant="contained" 
                    startIcon={<FilterIcon />} 
                    onClick={toggleFilterDrawer}
                    sx={{ 
                      borderRadius: 2,
                      bgcolor: '#663f80',
                      '&:hover': { bgcolor: '#4a2d5c' },
                      textTransform: 'none',
                      fontWeight: 600
                    }}
                  >
                    Filters
                  </Button>
                )}
              </Box>
            </Box>

            {productsLoading || !hasInitialLoad ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
                <CircularProgress sx={{ color: '#663f80' }} />
              </Box>
            ) : products.length === 0 ? (
              <Box sx={{ 
                textAlign: "center", 
                py: 10, 
                bgcolor: "white", 
                borderRadius: 3, 
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                border: '1px solid #e5e7eb'
              }}>
                <SearchIcon sx={{ fontSize: 64, color: '#d1d5db', mb: 2 }} />
                <div style={{ fontSize: '1.25rem', color: '#374151', fontWeight: 600, marginBottom: '8px' }}>
                  No products found
                </div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  Try adjusting your filters or search query
                </div>
              </Box>
            ) : (
              <>
                <Grid 
                  container 
                  spacing={2.5}
                  sx={{
                    mb: 4,
                    '& > .MuiGrid-item': {
                      display: 'flex !important',
                      flexDirection: 'column',
                      alignItems: 'stretch', 
                    }
                  }}
                >
                  {currentPageProducts.map((product) => (
                    <Grid 
                      item 
                      key={product._id} 
                      {...gridViewCols}
                      sx={{
                        display: 'flex !important',
                        flexDirection: 'column',
                        minHeight: 550, 
                      }}
                    >
                      <Box sx={{ 
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column'
                      }}>
                        <ProductCard 
                          product={product} 
                          onAddToCart={handleAddToCart} 
                          onToggleWishlist={handleToggleWishlist} 
                          isWishlisted={isProductInWishlist(product._id)} 
                        />
                      </Box>
                    </Grid>
                  ))}
                </Grid>

                {totalPages > 1 && (
                  <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'center', 
                    mt: 4,
                    mb: 4
                  }}>
                    <Pagination 
                      count={totalPages} 
                      page={currentPage} 
                      onChange={handlePageChange}
                      color="primary"
                      size={isMobile ? "medium" : "large"}
                      sx={{
                        '& .MuiPaginationItem-root': {
                          fontSize: '1rem',
                          fontWeight: 500,
                          '&.Mui-selected': {
                            bgcolor: '#663f80',
                            '&:hover': {
                              bgcolor: '#4a2d5c'
                            }
                          }
                        }
                      }}
                    />
                  </Box>
                )}
              </>
            )}
          </Box>
        </Box>
      </Container>

      {isMobile && (
        <Fab 
          sx={{ 
            position: "fixed", 
            bottom: 24, 
            right: 24, 
            zIndex: 1000,
            bgcolor: '#663f80',
            '&:hover': { bgcolor: '#4a2d5c' }
          }} 
          onClick={toggleFilterDrawer}
        >
          <FilterIcon />
        </Fab>
      )}
    </Box>
  );
};

export default Products;