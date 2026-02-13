import React, { useState } from "react";
import { Menu, Rocket, X } from "lucide-react";
import Drawer from "@mui/material/Drawer";
import Box from "@mui/material/Box";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import Divider from "@mui/material/Divider";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import { Link } from "react-router-dom";

const Navigation = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const categories = [
    "Fashion",
    "Bags",
    "Watches",
    "Footwear",
    "Shades",
    "Accessories",
    "Homewear",
  ];

  const toggleDrawer = (open) => () => {
    setIsDrawerOpen(open);
  };

  return (
    <nav className="bg-white border-b border-gray-100">
      <div className="w-full py-3 px-4 max-w-[90rem] mx-auto flex items-center justify-between">
        
        {/* Left - Drawer Button */}
        <button
          className="flex items-center gap-2 text-gray-700 hover:text-[#663f80] transition-colors"
          onClick={toggleDrawer(true)}
        >
          <Menu className="w-5 h-5" />
          <span className="text-sm font-medium hidden sm:inline">Shop by Categories</span>
        </button>

        {/* Center - Categories (Desktop) */}
        <div className="hidden lg:flex items-center justify-center gap-6">
          {categories.map((cat, idx) => (
            <Link
              key={idx}
              to={`/products?catId=${cat.toLowerCase()}`}
              className="text-sm font-medium text-gray-700 hover:text-[#663f80] transition-colors"
            >
              {cat}
            </Link>
          ))}
        </div>

        {/* Right - Free Delivery */}
        <div className="flex items-center gap-2 text-gray-700">
          <Rocket className="w-5 h-5 text-[#663f80]" />
          <span className="text-sm font-medium hidden sm:inline">
            Free International Delivery
          </span>
        </div>
      </div>

      {/* Drawer */}
      <Drawer 
        anchor="left" 
        open={isDrawerOpen} 
        onClose={toggleDrawer(false)}
        PaperProps={{
          sx: {
            width: 280,
            backgroundColor: '#ffffff',
          }
        }}
      >
        <Box role="presentation">
          {/* Drawer Header with Logo */}
          <div className="p-4 flex items-center justify-between border-b border-gray-100">
            <img 
              src="/odre.png" 
              alt="Logo" 
              className="h-12 w-24 object-contain"
            />
            <button 
              onClick={toggleDrawer(false)}
              className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>

       

          {/* Categories List */}
          <List sx={{ padding: 0 }}>
            {categories.map((cat, index) => (
              <React.Fragment key={index}>
                <ListItem disablePadding>
                  <ListItemButton
                    component={Link}
                    to={`/products?catId=${cat.toLowerCase()}`}
                    onClick={toggleDrawer(false)}
                    sx={{
                      py: 1.5,
                      px: 3,
                      '&:hover': {
                        backgroundColor: '#663f80',
                        '& .MuiListItemText-primary': {
                          color: '#ffffff',
                        },
                      },
                      transition: 'all 0.2s',
                    }}
                  >
                    <ListItemText 
                      primary={cat}
                      primaryTypographyProps={{
                        fontSize: '0.9rem',
                        fontWeight: 500,
                        color: '#374151',
                      }}
                    />
                  </ListItemButton>
                </ListItem>
                {index < categories.length - 1 && (
                  <Divider sx={{ borderColor: '#f3f4f6' }} />
                )}
              </React.Fragment>
            ))}
          </List>

          {/* Drawer Footer */}
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-100 bg-gray-50">
            <div className="flex items-center gap-2 text-[#663f80]">
              <Rocket className="w-4 h-4" />
              <span className="text-xs font-medium">
                Free International Delivery
              </span>
            </div>
          </div>
        </Box>
      </Drawer>
    </nav>
  );
};

export default Navigation;