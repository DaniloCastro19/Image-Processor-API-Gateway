import { Schema, model } from "mongoose";

export const BatchSchema = new Schema(
    {
        _id: { type: String, required: true },
        project_id: { type: String, required: true, index: true },
        created_at: { type: Date, required: true },
        operation: { type: String, required: true },
        __deleted: { type: String, default: "false" },
    },
    { collection: "batches" }
);

export const BatchModel = model("Batch", BatchSchema);
