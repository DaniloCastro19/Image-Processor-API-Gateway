import { Schema, model } from "mongoose";

const EmbeddedUserSchema = new Schema(
  {
    _id: { type: String, required: true },
    username: { type: String, required: true },
    email: { type: String, required: true }
  },
  { _id: false }
);

export const ProjectSchema = new Schema(
  {
    _id: { type: String, required: true },
    name: { type: String, required: true },
    _populated_at: { type: Date },
    user: { type: EmbeddedUserSchema },
    __deleted: { type: Boolean, default: false }
  },
  { collection: "projects" }
);

export const ProjectModel = model("Project", ProjectSchema);
