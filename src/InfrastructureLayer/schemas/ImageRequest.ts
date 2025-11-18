import { Schema, model } from "mongoose";

export const ImageRequestSchema = new Schema(
  {
    _id: { type: String, required: true },
    signed_url: { type: String, required: true },
    user_id: { type: String, required: true, index: true },
    batch_id: { type: String, required: true, index: true },
    processing_metadata: { type: String },
    timestamp: { type: Date, required: true },
    __deleted: { type: Boolean, default: false }
  },
  { collection: "image_requests" }
);

export const ImageRequestModel = model("ImageRequest", ImageRequestSchema);
