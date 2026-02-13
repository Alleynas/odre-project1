import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    rating: { type: Number, required: true },
    comment: { type: String, required: true },
}, { timestamps: true });


const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Product name is required"],
            trim: true,
        },
        brand: {
            type: String,
            required: [true, "Brand is required"],
            trim: true,
        },
        description: {
            type: String,
            required: [true, "Description is required"],
            trim: true,
        },
        category: {
            type: String,
            required: [true, "Category is required"],
            trim: true,
        },
        subCategory: {
            type: String,
            trim: true,
        },
        thirdLevelCategory: {
            type: String,
            trim: true,
        },
      originalPrice: {
    type: Number,
    required: false,   // YE CHANGE KARO
    default: 0,
    min: 0,
},
price: {
    type: Number,
    required: false,   // YE BHI
    default: 0,
    min: 0,
},

        stockQuantity: {
            type: Number,
            required: true,
            default: 0,
            min: 0,
        },
        sku: {
            type: String,
            trim: true,
            unique: true,
            sparse: true,
        },
        weight: {
            type: Number,
            default: 0,
        },
        dimensions: {
            type: String,
            trim: true,
        },
        tryOnEnabled: {
    type: Boolean,
    default: false
},
        tags: {
            type: [String],
            default: [],
        },
        images: [
            {
                type: String,
                required: true,
            },
        ],
        images360: [{
    url: { type: String },
    public_id: { type: String }
}],
        reviews: [reviewSchema],
        averageRating: { type: Number, default: 0 },
        inStock: {
            type: Boolean,
            required: true,
            default: true,
        },
        nameArabic: {
        type: String,
        trim: true,
    },
    descriptionArabic: {
        type: String,
        trim: true,
    },
    
    // 🆕 COUNTRY VISIBILITY
    visibleIn: [{
        type: String, // ['PK', 'SA'] country codes
        default: ['PK', 'SA']
    }],
    
    // 🆕 MULTI-CURRENCY PRICING
    pricing: {
        PKR: {
            price: { type: Number },
            originalPrice: { type: Number },
            shipping: { type: Number, default: 0 },
            tax: { type: Number, default: 0 }
        },
        SAR: {
            price: { type: Number },
            originalPrice: { type: Number },
            shipping: { type: Number, default: 0 },
            tax: { type: Number, default: 0 }
        }
    },
    
    // 🆕 DISCOUNT SYSTEM
    discount: {
        percentage: { type: Number, default: 0 },
        countries: [{ type: String }], // ['PK'] or ['SA']
        startDate: { type: Date },
        endDate: { type: Date },
        isActive: { type: Boolean, default: false }
    },
    
    // 🆕 VENDOR COST (for profit calculation)
    vendorCost: {
        type: Number,
        default: 0
    }
    },
    {
        timestamps: true,
    }
);

// This pre-save hook is fine for handling stock status.
productSchema.pre('save', function (next) {
    if (this.isModified('stockQuantity')) {
        this.inStock = this.stockQuantity > 0;
    }
    next();
});

// REMOVED faulty updateAverageRating method.

const Product = mongoose.model("Product", productSchema);
export default Product;