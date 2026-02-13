// src/components/home/Products/productfilter/ProductFilter.jsx
import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Slider from '@mui/material/Slider';
import Paper from '@mui/material/Paper';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Rating from '@mui/material/Rating';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import CircularProgress from '@mui/material/CircularProgress';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ClearIcon from '@mui/icons-material/Clear';
import { useGetCategories } from '../../../../api/internal';

const ProductFilter = ({ onFilterChange, initialCategory }) => {
  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [priceRange, setPriceRange] = useState([0, 60000]);
  const [selectedRatings, setSelectedRatings] = useState([]);

  const { getCategories, loading: categoriesLoading } = useGetCategories();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await getCategories();
        if (response.success) {
          setCategories(response.categories);

          // Initial category from URL
          if (initialCategory) {
            const matched = response.categories.find(
              c => c.name.toLowerCase() === initialCategory.toLowerCase()
            );
            if (matched) {
              setSelectedCategories([matched.name]);
            }
          }
        }
      } catch (error) {
        console.error("Failed to fetch categories");
      }
    };
    fetchCategories();
  }, [getCategories, initialCategory]);

  // Har baar jab filter change ho → parent ko batao
  useEffect(() => {
    onFilterChange({
      categories: selectedCategories,
      priceRange: { min: priceRange[0], max: priceRange[1] },
      ratings: selectedRatings
    });
  }, [selectedCategories, priceRange, selectedRatings, onFilterChange]);

  const handleCategoryChange = (categoryName) => {
    setSelectedCategories(prev =>
      prev.includes(categoryName)
        ? prev.filter(name => name !== categoryName)
        : [...prev, categoryName]
    );
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setPriceRange([0, 60000]);
    setSelectedRatings([]);
  };

  return (
    <Paper elevation={1} sx={{ p: 0, borderRadius: 2 }}>
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'grey.200', display: 'flex', justifyContent: 'space-between' }}>
        <Typography variant="h6" fontWeight="bold">Filters</Typography>
        {(selectedCategories.length > 0 || priceRange[0] > 0 || priceRange[1] < 60000 || selectedRatings.length > 0) && (
          <Button size="small" onClick={clearAllFilters} startIcon={<ClearIcon />} color="error">
            Clear All
          </Button>
        )}
      </Box>

      {/* Categories */}
      <Accordion defaultExpanded>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="subtitle1" fontWeight="medium">Categories</Typography>
        </AccordionSummary>
        <AccordionDetails>
          {categoriesLoading ? <CircularProgress size={24} sx={{ display: 'block', mx: 'auto' }} /> : (
            <FormGroup>
              {categories.map(category => (
                <FormControlLabel
                  key={category._id}
                  control={
                    <Checkbox
                      checked={selectedCategories.includes(category.name)}
                      onChange={() => handleCategoryChange(category.name)}
                      size="small"
                    />
                  }
                  label={category.name}
                />
              ))}
            </FormGroup>
          )}
        </AccordionDetails>
      </Accordion>

      <Divider />

      {/* Price & Rating same rahega */}
      <Accordion defaultExpanded>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="subtitle1" fontWeight="medium">Price Range</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Box sx={{ px: 2 }}>
            <Slider value={priceRange} onChange={(_, v) => setPriceRange(v)} valueLabelDisplay="auto" min={0} max={60000} step={1000} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
              <Typography variant="body2">From: <strong>Rs {priceRange[0].toLocaleString()}</strong></Typography>
              <Typography variant="body2">To: <strong>Rs {priceRange[1].toLocaleString()}</strong></Typography>
            </Box>
          </Box>
        </AccordionDetails>
      </Accordion>

      <Divider />

      <Accordion defaultExpanded>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="subtitle1" fontWeight="medium">Rating</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <FormGroup>
            {[5,4,3,2,1].map(r => (
              <FormControlLabel key={r} control={<Checkbox checked={selectedRatings.includes(r)} onChange={() => {
                setSelectedRatings(prev => prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r]);
              }} size="small" />} label={<Box sx={{display:'flex',alignItems:'center',gap:1}}><Rating value={r} readOnly size="small" /><Typography variant="body2">& up</Typography></Box>} />
            ))}
          </FormGroup>
        </AccordionDetails>
      </Accordion>
    </Paper>
  );
};

export default ProductFilter;