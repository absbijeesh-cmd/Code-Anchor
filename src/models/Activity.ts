import mongoose, { Schema, Model } from "mongoose";
import { ActivityProduct } from "@/types";

const ActivitySchema = new Schema<ActivityProduct>(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["Mountaineering", "Canyoneering", "Rescue", "Marine", "Arborist", "Tactical"],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced", "Expert Only"],
      default: "Intermediate",
    },
    recommendedGauge: { type: String, default: "10.2 mm" },
    defaultGauge: { type: Number, default: 10.2 },
    availableGauges: { type: [Number], default: [9.5, 10.2, 11.0] },
    recommendedType: { type: String, default: "Static Kernmantle" },
    safetyFactor: { type: String, default: "10:1 Life Safety" },
    mrpPrice: { type: Number, required: true },
    offerPrice: { type: Number, required: true },
    discountPrice: { type: Number, default: 0 },
    discountPercent: { type: Number, default: 0 },
    baseLength: { type: Number, default: 60 },
    areas: { type: [String], default: [] },
    colors: { type: [String], default: [] },
    status: { type: String, enum: ["active", "archive", "upcoming"], default: "active" },
    shortDescription: { type: String, default: "" },
    description: { type: String, default: "" },
    keyTechniques: { type: [String], default: [] },
    essentialGear: { type: [String], default: [] },
    image: { type: String, required: true },
    badge: { type: String, default: "Featured" },
  },
  { timestamps: true }
);

export const ActivityModel: Model<ActivityProduct> =
  mongoose.models.Activity || mongoose.model<ActivityProduct>("Activity", ActivitySchema);
