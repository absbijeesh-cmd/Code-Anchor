import mongoose, { Schema, Model } from "mongoose";
import { RopeProduct } from "@/types";

const ProductSchema = new Schema<RopeProduct>(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["Static", "Dynamic", "Marine", "Canyoneering", "Arborist", "Tactical"],
      required: true,
    },
    gauge: { type: Number, required: true },
    availableGauges: { type: [Number], default: [] },
    mrpPrice: { type: Number, required: true },
    offerPrice: { type: Number, required: true },
    discountPrice: { type: Number, default: 0 },
    discountPercent: { type: Number, default: 0 },
    baseLength: { type: Number, default: 60 },
    quality: { type: String, enum: ["A", "B", "C"], default: "A" },
    colors: { type: [String], default: [] },
    status: { type: String, enum: ["active", "archive", "upcoming"], default: "active" },
    breakingStrength: { type: String, default: "30.0 kN" },
    material: { type: String, default: "Polyamide 6.6 Kernmantle" },
    elongation: { type: String, default: "2.0% at 150 kg" },
    sheathProportion: { type: String, default: "38% Mantle" },
    weight: { type: String, default: "68 g/m" },
    certifications: { type: [String], default: [] },
    shortDescription: { type: String, default: "" },
    description: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    rating: { type: Number, default: 4.8 },
    reviewsCount: { type: Number, default: 0 },
    image: { type: String, required: true },
    recommendedFor: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const ProductModel: Model<RopeProduct> =
  mongoose.models.Product || mongoose.model<RopeProduct>("Product", ProductSchema);
