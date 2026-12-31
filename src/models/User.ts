import mongoose, { Schema, Model } from "mongoose";

export interface IUserDoc {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  role: "user" | "admin";
  dob: string;
  gender: "male" | "female" | "other";
  description: string;
  locations: string[];
  company?: string;
  avatar: string;
  status: "active" | "blocked";
}

const UserSchema = new Schema<IUserDoc>(
  {
    id: { type: String, required: true, unique: true, index: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    dob: { type: String, default: "1995-01-01" },
    gender: { type: String, enum: ["male", "female", "other"], default: "other" },
    description: { type: String, default: "" },
    locations: { type: [String], default: [] },
    company: { type: String, default: "" },
    avatar: { type: String, default: "" },
    status: { type: String, enum: ["active", "blocked"], default: "active" },
  },
  { timestamps: true }
);

export const UserModel: Model<IUserDoc> =
  mongoose.models.User || mongoose.model<IUserDoc>("User", UserSchema);
