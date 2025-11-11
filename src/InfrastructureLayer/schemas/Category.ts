import { Schema, model } from "mongoose";

const EmbeddedUserSchema = new Schema(
    {
        id: { type: String, required: true },
        username: { type: String, required: true },
        email: { type: String, required: true },
    },
    { _id: false }
);

export const CategorySchema = new Schema(
    {
        id: { type: String, required: true, unique: true },
        name: { type: String, required: true, maxlength: 128 },
        userId: { type: String, index: true },
        user: { type: EmbeddedUserSchema },
        __deleted: { type: Boolean, default: false },
    },
    { collection: "categories" }
);

export const CategoryModel = model("Category", CategorySchema);
