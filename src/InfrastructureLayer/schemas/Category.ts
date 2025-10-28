import { Schema, model } from "mongoose";
export const CategorySchema = new Schema({
    id: { type: String, required: true, unique: true },
    userId: { type: String, required: true, index: true },
    name: { type: String, required: true, maxlength: 128 },
}, { collection: "categories" });
export const CategoryModel = model("Category", CategorySchema);
