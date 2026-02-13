import mongoose from "mongoose";

const userActivitySchema = new mongoose.Schema(
    {
        userId: {
            type: String,
            required: true,
            unique: true,
        },
        cart: {
            type: [String],
            default: [],
        },
    },
    {
        timestamps: true,
    }
);

const UserActivity = mongoose.model("UserActivity", userActivitySchema);
export default UserActivity;
