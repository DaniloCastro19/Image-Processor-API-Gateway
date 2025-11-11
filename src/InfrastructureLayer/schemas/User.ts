import { Schema, model } from "mongoose";

const UserSchema = new Schema(
    {
        id: { type: String, required: true, unique: true },
        username: { type: String, required: true, unique: true, maxlength: 64 },
        email: { type: String, required: true, unique: true, maxlength: 255 },
        password: { type: String, required: true, maxlength: 255 },
        createdAt: { type: Date, default: () => new Date() },
        __deleted: { type: Boolean, default: false },
    },
    { collection: "users" }
);


export const UserModel = model("User", UserSchema);
