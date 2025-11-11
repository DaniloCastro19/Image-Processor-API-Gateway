import { Schema, model } from "mongoose";

export const BatchSchema = new Schema(
    {
        id: { type: String, required: true, unique: true },
        categoryId: { type: String, required: true, index: true },
        createdAt: { type: Date, default: () => new Date() },
        operation: { type: String, required: true, maxlength: 64 },
        __deleted: { type: Boolean, default: false },
    },
    { collection: "batches" }
);


export const BatchModel = model("Batch", BatchSchema);
