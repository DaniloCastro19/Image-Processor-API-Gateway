import { Schema, model } from "mongoose";

export const ImageRequestSchema = new Schema(
    {
        id: { type: String, required: true, unique: true },
        userId: { type: String, required: true, index: true },
        batchId: { type: String, required: true, index: true },
        signedUrl: { type: String, required: true },
        processingMetadata: { type: String },
        timestamp: { type: Date, default: () => new Date() },
        __deleted: { type: Boolean, default: false },
    },
    { collection: "image_requests" }
);

export const ImageRequestModel = model("ImageRequest", ImageRequestSchema);
