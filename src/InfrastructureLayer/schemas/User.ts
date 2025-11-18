import { Schema, model } from "mongoose";

export const UserSchema = new Schema(
  {
    _id: { type: String, required: true },
    username: { type: String, required: true },
    email: { type: String, required: true },
    password: { type: String, required: true },
    created_at: { type: Date, required: true },
    __deleted: { type: Boolean, default: false }
  },
  { collection: "users" }
);

export const UserModel = model("User", UserSchema);
