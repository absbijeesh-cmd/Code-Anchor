export type ItemStatus = "active" | "archive" | "upcoming";
export type UserStatus = "active" | "blocked";
export type UserRole = "user" | "admin";
export type QualityGrade = "A" | "B" | "C";
export type Gender = "male" | "female" | "other";

export interface RopeColorOption {
  name: string;
  hex: string;
}

export const ROPE_COLORS: RopeColorOption[] = [
  { name: "Arctic Blue", hex: "#9ECEE1" },
  { name: "Steel Navy", hex: "#5874A3" },
  { name: "Rescue Orange", hex: "#FF6B35" },
  { name: "Alpine Red", hex: "#EF4444" },
  { name: "Obsidian Black", hex: "#1E293B" },
  { name: "Volt Yellow", hex: "#EAB308" },
  { name: "Forest Green", hex: "#10B981" },
  { name: "Glacier White", hex: "#F1F5F9" },
];

export const ROPE_CATEGORIES = [
  "Static",
  "Dynamic",
  "Marine",
  "Canyoneering",
  "Tactical",
  "Arborist",
] as const;

export const ACTIVITY_CATEGORIES = [
  "Mountaineering",
  "Canyoneering",
  "Rescue",
  "Marine",
  "Arborist",
  "Tactical",
] as const;

export const ACTIVITY_AREAS = [
  { label: "Indoor / Training Gym", multiplier: 0.9 },
  { label: "Outdoor Crag / Cliff", multiplier: 1.0 },
  { label: "High-Altitude Alpine", multiplier: 1.25 },
  { label: "Swiftwater Canyon", multiplier: 1.15 },
  { label: "Offshore Marine Zone", multiplier: 1.2 },
  { label: "Industrial / Tower Site", multiplier: 1.3 },
] as const;

export interface RopeProduct {
  id: string;
  name: string;
  category: "Static" | "Dynamic" | "Marine" | "Canyoneering" | "Arborist" | "Tactical";
  gauge: number; // default mm
  availableGauges: number[];
  mrpPrice: number; // MRP for baseLength
  offerPrice: number; // Offer price for baseLength
  discountPrice: number; // mrpPrice - offerPrice
  discountPercent: number;
  baseLength: number; // meters, e.g. 60
  quality: QualityGrade;
  colors: string[]; // names from ROPE_COLORS
  status: ItemStatus;
  breakingStrength: string;
  material: string;
  elongation: string;
  sheathProportion: string;
  weight: string;
  certifications: string[];
  shortDescription: string;
  description: string;
  featured?: boolean;
  rating: number;
  reviewsCount: number;
  image: string;
  recommendedFor: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ActivityProduct {
  id: string;
  title: string;
  category: "Mountaineering" | "Canyoneering" | "Rescue" | "Marine" | "Arborist" | "Tactical";
  difficulty: "Beginner" | "Intermediate" | "Advanced" | "Expert Only";
  recommendedGauge: string;
  defaultGauge: number;
  availableGauges: number[];
  recommendedType: string;
  safetyFactor: string;
  mrpPrice: number;
  offerPrice: number;
  discountPrice: number;
  discountPercent: number;
  baseLength: number; // meters
  areas: string[];
  colors: string[];
  status: ItemStatus;
  shortDescription: string;
  description: string;
  keyTechniques: string[];
  essentialGear: string[];
  image: string;
  badge: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserAccount {
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  role: UserRole;
  dob: string; // YYYY-MM-DD
  age: number;
  gender: Gender;
  description: string;
  locations: string[];
  company?: string;
  avatar: string;
  status: UserStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  key: string; // unique composite key: type + id + gauge + length + color + area
  itemType: "rope" | "activity";
  id: string;
  name: string;
  image: string;
  color: string;
  gauge: number;
  length: number;
  area?: string;
  mrpPrice: number;
  offerPrice: number;
  quantity: number;
}
