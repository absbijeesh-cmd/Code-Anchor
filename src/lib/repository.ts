import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { ProductModel } from "@/models/Product";
import { ActivityModel } from "@/models/Activity";
import { UserModel } from "@/models/User";
import { seedActivities, seedRopes, seedUsers } from "@/lib/seedData";
import { calculateAgeFromDob } from "@/lib/pricing";
import {
  ActivityProduct,
  ItemStatus,
  RopeProduct,
  UserAccount,
  UserStatus,
} from "@/types";

interface StoredUser extends UserAccount {
  passwordHash: string;
}

interface MemoryStore {
  ropes: RopeProduct[];
  activities: ActivityProduct[];
  users: StoredUser[];
  initialized: boolean;
}

declare global {
  // eslint-disable-next-line no-var
  var __codeAnchorStore: MemoryStore | undefined;
}

function getMemoryStore(): MemoryStore {
  if (!global.__codeAnchorStore || !global.__codeAnchorStore.initialized) {
    const now = new Date().toISOString();
    global.__codeAnchorStore = {
      ropes: seedRopes.map((r) => ({ ...r, createdAt: now, updatedAt: now })),
      activities: seedActivities.map((a) => ({ ...a, createdAt: now, updatedAt: now })),
      users: seedUsers.map((u) => {
        const { passwordPlain, ...rest } = u;
        return {
          ...rest,
          age: calculateAgeFromDob(rest.dob),
          passwordHash: bcrypt.hashSync(passwordPlain || "User@123", 8),
          createdAt: now,
          updatedAt: now,
        };
      }),
      initialized: true,
    };
  }
  return global.__codeAnchorStore;
}

function sanitizeUser(u: StoredUser): UserAccount {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...safe } = u;
  return {
    ...safe,
    name: `${safe.firstName} ${safe.lastName}`.trim(),
    age: calculateAgeFromDob(safe.dob),
  };
}

function withDiscounts<T extends { mrpPrice: number; offerPrice: number; discountPrice: number; discountPercent: number }>(
  item: T
): T {
  const mrpPrice = Number(item.mrpPrice) || 0;
  const offerPrice = Math.min(Number(item.offerPrice) || 0, mrpPrice || Number(item.offerPrice) || 0);
  const discountPrice = Math.max(0, mrpPrice - offerPrice);
  const discountPercent = mrpPrice > 0 ? Math.round((discountPrice / mrpPrice) * 100) : 0;
  return { ...item, mrpPrice, offerPrice, discountPrice, discountPercent };
}

async function ensureMongoSeeded() {
  const db = await connectDB();
  if (!db) return null;

  const [ropeCount, actCount, userCount] = await Promise.all([
    ProductModel.estimatedDocumentCount(),
    ActivityModel.estimatedDocumentCount(),
    UserModel.estimatedDocumentCount(),
  ]);

  if (ropeCount === 0) {
    await ProductModel.insertMany(seedRopes);
  }
  if (actCount === 0) {
    await ActivityModel.insertMany(seedActivities);
  }
  if (userCount === 0) {
    const docs = seedUsers.map((u) => {
      const { passwordPlain, ...rest } = u;
      return {
        id: rest.id,
        firstName: rest.firstName,
        lastName: rest.lastName,
        email: rest.email,
        passwordHash: bcrypt.hashSync(passwordPlain || "User@123", 8),
        role: rest.role,
        dob: rest.dob,
        gender: rest.gender,
        description: rest.description,
        locations: rest.locations,
        company: rest.company || "",
        avatar: rest.avatar,
        status: rest.status,
      };
    });
    await UserModel.insertMany(docs);
  }

  return db;
}

// ---------------- ROPES ----------------

export async function listRopes(status?: ItemStatus | "all"): Promise<{ items: RopeProduct[]; source: "mongodb" | "memory" }> {
  const db = await ensureMongoSeeded();
  if (db) {
    const query = status && status !== "all" ? { status } : {};
    const docs = await ProductModel.find(query).lean();
    return { items: docs as unknown as RopeProduct[], source: "mongodb" };
  }
  const store = getMemoryStore();
  const items =
    status && status !== "all"
      ? store.ropes.filter((r) => r.status === status)
      : store.ropes;
  return { items, source: "memory" };
}

export async function getRopeById(id: string): Promise<RopeProduct | null> {
  const db = await ensureMongoSeeded();
  if (db) {
    const doc = await ProductModel.findOne({ id }).lean();
    return (doc as unknown as RopeProduct) || null;
  }
  return getMemoryStore().ropes.find((r) => r.id === id) || null;
}

export async function createRope(input: Partial<RopeProduct>): Promise<RopeProduct> {
  const id = input.id || `rope-${Date.now()}`;
  const now = new Date().toISOString();
  const rope = withDiscounts<RopeProduct>({
    id,
    name: input.name || "Untitled Technical Rope",
    category: input.category || "Static",
    gauge: Number(input.gauge) || 10.2,
    availableGauges:
      input.availableGauges && input.availableGauges.length > 0
        ? input.availableGauges
        : [Number(input.gauge) || 10.2, 10.5, 11.0],
    mrpPrice: Number(input.mrpPrice) || 200,
    offerPrice: Number(input.offerPrice) || 160,
    discountPrice: 0,
    discountPercent: 0,
    baseLength: Number(input.baseLength) || 60,
    quality: input.quality || "A",
    colors:
      input.colors && input.colors.length > 0
        ? input.colors
        : ["Arctic Blue", "Rescue Orange"],
    status: input.status || "active",
    breakingStrength: input.breakingStrength || "30.0 kN",
    material: input.material || "High-Tenacity Polyamide 6.6 Kernmantle",
    elongation: input.elongation || "2.0% at 150 kg",
    sheathProportion: input.sheathProportion || "38% Abrasion-Shield Mantle",
    weight: input.weight || "68 g/m",
    certifications: input.certifications || ["CE EN 1891 Type A", "UIAA 107"],
    shortDescription:
      input.shortDescription || input.description?.slice(0, 120) || "Engineered technical rope.",
    description: input.description || "Laboratory tested technical cordage.",
    featured: Boolean(input.featured),
    rating: Number(input.rating) || 4.8,
    reviewsCount: Number(input.reviewsCount) || 0,
    image:
      input.image ||
      "https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&w=1200&q=80",
    recommendedFor: input.recommendedFor || ["Alpine Ascents", "Rescue Rigging"],
    createdAt: now,
    updatedAt: now,
  });

  const db = await ensureMongoSeeded();
  if (db) {
    await ProductModel.create(rope);
    return rope;
  }
  getMemoryStore().ropes.unshift(rope);
  return rope;
}

export async function updateRope(id: string, patch: Partial<RopeProduct>): Promise<RopeProduct | null> {
  const existing = await getRopeById(id);
  if (!existing) return null;

  const updated = withDiscounts<RopeProduct>({
    ...existing,
    ...patch,
    id,
    mrpPrice: patch.mrpPrice !== undefined ? Number(patch.mrpPrice) : existing.mrpPrice,
    offerPrice: patch.offerPrice !== undefined ? Number(patch.offerPrice) : existing.offerPrice,
    gauge: patch.gauge !== undefined ? Number(patch.gauge) : existing.gauge,
    baseLength: patch.baseLength !== undefined ? Number(patch.baseLength) : existing.baseLength,
    updatedAt: new Date().toISOString(),
  });

  const db = await ensureMongoSeeded();
  if (db) {
    await ProductModel.findOneAndUpdate({ id }, updated, { new: true }).lean();
    return updated;
  }
  const store = getMemoryStore();
  const idx = store.ropes.findIndex((r) => r.id === id);
  if (idx >= 0) store.ropes[idx] = updated;
  return updated;
}

export async function deleteRope(id: string): Promise<boolean> {
  const db = await ensureMongoSeeded();
  if (db) {
    const res = await ProductModel.deleteOne({ id });
    return res.deletedCount > 0;
  }
  const store = getMemoryStore();
  const before = store.ropes.length;
  store.ropes = store.ropes.filter((r) => r.id !== id);
  return store.ropes.length < before;
}

// ---------------- ACTIVITIES ----------------

export async function listActivities(status?: ItemStatus | "all"): Promise<{ items: ActivityProduct[]; source: "mongodb" | "memory" }> {
  const db = await ensureMongoSeeded();
  if (db) {
    const query = status && status !== "all" ? { status } : {};
    const docs = await ActivityModel.find(query).lean();
    return { items: docs as unknown as ActivityProduct[], source: "mongodb" };
  }
  const store = getMemoryStore();
  const items =
    status && status !== "all"
      ? store.activities.filter((a) => a.status === status)
      : store.activities;
  return { items, source: "memory" };
}

export async function getActivityById(id: string): Promise<ActivityProduct | null> {
  const db = await ensureMongoSeeded();
  if (db) {
    const doc = await ActivityModel.findOne({ id }).lean();
    return (doc as unknown as ActivityProduct) || null;
  }
  return getMemoryStore().activities.find((a) => a.id === id) || null;
}

export async function createActivity(input: Partial<ActivityProduct>): Promise<ActivityProduct> {
  const id = input.id || `act-${Date.now()}`;
  const now = new Date().toISOString();
  const act = withDiscounts<ActivityProduct>({
    id,
    title: input.title || "Untitled Activity",
    category: input.category || "Mountaineering",
    difficulty: input.difficulty || "Intermediate",
    recommendedGauge: input.recommendedGauge || `${input.defaultGauge || 10.2} mm`,
    defaultGauge: Number(input.defaultGauge) || 10.2,
    availableGauges:
      input.availableGauges && input.availableGauges.length > 0
        ? input.availableGauges
        : [9.5, 10.2, 11.0],
    recommendedType: input.recommendedType || "Static Kernmantle",
    safetyFactor: input.safetyFactor || "10:1 Life Safety",
    mrpPrice: Number(input.mrpPrice) || 300,
    offerPrice: Number(input.offerPrice) || 240,
    discountPrice: 0,
    discountPercent: 0,
    baseLength: Number(input.baseLength) || 60,
    areas:
      input.areas && input.areas.length > 0
        ? input.areas
        : ["Outdoor Crag / Cliff", "High-Altitude Alpine"],
    colors:
      input.colors && input.colors.length > 0
        ? input.colors
        : ["Arctic Blue", "Rescue Orange"],
    status: input.status || "active",
    shortDescription:
      input.shortDescription || input.description?.slice(0, 120) || "Technical rigging package.",
    description: input.description || "Guided vertical rigging experience.",
    keyTechniques: input.keyTechniques || ["Anchor Equalization"],
    essentialGear: input.essentialGear || ["10.2mm Static Rope", "Climbing Harness"],
    image:
      input.image ||
      "https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&w=1200&q=80",
    badge: input.badge || "Featured",
    createdAt: now,
    updatedAt: now,
  });

  const db = await ensureMongoSeeded();
  if (db) {
    await ActivityModel.create(act);
    return act;
  }
  getMemoryStore().activities.unshift(act);
  return act;
}

export async function updateActivity(id: string, patch: Partial<ActivityProduct>): Promise<ActivityProduct | null> {
  const existing = await getActivityById(id);
  if (!existing) return null;

  const updated = withDiscounts<ActivityProduct>({
    ...existing,
    ...patch,
    id,
    mrpPrice: patch.mrpPrice !== undefined ? Number(patch.mrpPrice) : existing.mrpPrice,
    offerPrice: patch.offerPrice !== undefined ? Number(patch.offerPrice) : existing.offerPrice,
    defaultGauge: patch.defaultGauge !== undefined ? Number(patch.defaultGauge) : existing.defaultGauge,
    baseLength: patch.baseLength !== undefined ? Number(patch.baseLength) : existing.baseLength,
    updatedAt: new Date().toISOString(),
  });

  const db = await ensureMongoSeeded();
  if (db) {
    await ActivityModel.findOneAndUpdate({ id }, updated, { new: true }).lean();
    return updated;
  }
  const store = getMemoryStore();
  const idx = store.activities.findIndex((a) => a.id === id);
  if (idx >= 0) store.activities[idx] = updated;
  return updated;
}

// ---------------- USERS ----------------

export async function listUsers(): Promise<{ items: UserAccount[]; source: "mongodb" | "memory" }> {
  const db = await ensureMongoSeeded();
  if (db) {
    const docs = await UserModel.find({}).lean();
    return {
      items: docs.map((d) =>
        sanitizeUser({
          id: d.id,
          firstName: d.firstName,
          lastName: d.lastName,
          name: `${d.firstName} ${d.lastName}`.trim(),
          email: d.email,
          role: d.role,
          dob: d.dob,
          age: calculateAgeFromDob(d.dob),
          gender: d.gender,
          description: d.description,
          locations: d.locations || [],
          company: d.company || "",
          avatar: d.avatar,
          status: d.status,
          passwordHash: d.passwordHash,
        })
      ),
      source: "mongodb",
    };
  }
  return {
    items: getMemoryStore().users.map(sanitizeUser),
    source: "memory",
  };
}

export async function getUserById(id: string): Promise<UserAccount | null> {
  const db = await ensureMongoSeeded();
  if (db) {
    const d = await UserModel.findOne({ id }).lean();
    if (!d) return null;
    return sanitizeUser({
      id: d.id,
      firstName: d.firstName,
      lastName: d.lastName,
      name: `${d.firstName} ${d.lastName}`.trim(),
      email: d.email,
      role: d.role,
      dob: d.dob,
      age: calculateAgeFromDob(d.dob),
      gender: d.gender,
      description: d.description,
      locations: d.locations || [],
      company: d.company || "",
      avatar: d.avatar,
      status: d.status,
      passwordHash: d.passwordHash,
    });
  }
  const found = getMemoryStore().users.find((u) => u.id === id);
  return found ? sanitizeUser(found) : null;
}

export async function authenticateUser(email: string, password: string): Promise<UserAccount | null> {
  const normalized = email.trim().toLowerCase();
  const db = await ensureMongoSeeded();
  if (db) {
    const d = await UserModel.findOne({ email: normalized }).lean();
    if (!d) return null;
    const match = await bcrypt.compare(password, d.passwordHash);
    if (!match) return null;
    if (d.status === "blocked") {
      throw new Error("Account is blocked. Contact administrator.");
    }
    return sanitizeUser({
      id: d.id,
      firstName: d.firstName,
      lastName: d.lastName,
      name: `${d.firstName} ${d.lastName}`.trim(),
      email: d.email,
      role: d.role,
      dob: d.dob,
      age: calculateAgeFromDob(d.dob),
      gender: d.gender,
      description: d.description,
      locations: d.locations || [],
      company: d.company || "",
      avatar: d.avatar,
      status: d.status,
      passwordHash: d.passwordHash,
    });
  }
  const found = getMemoryStore().users.find((u) => u.email.toLowerCase() === normalized);
  if (!found) return null;
  const match = await bcrypt.compare(password, found.passwordHash);
  if (!match) return null;
  if (found.status === "blocked") {
    throw new Error("Account is blocked. Contact administrator.");
  }
  return sanitizeUser(found);
}

export async function createUser(input: {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  role?: "user" | "admin";
  dob?: string;
  gender?: "male" | "female" | "other";
  description?: string;
  locations?: string[];
  company?: string;
  avatar?: string;
  status?: UserStatus;
}): Promise<UserAccount> {
  const email = input.email.trim().toLowerCase();
  const id = `usr-${Date.now()}`;
  const passwordHash = await bcrypt.hash(input.password || "User@123", 8);
  const dob = input.dob || "1996-01-01";
  const now = new Date().toISOString();

  const stored: StoredUser = {
    id,
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    name: `${input.firstName} ${input.lastName}`.trim(),
    email,
    role: input.role || "user",
    dob,
    age: calculateAgeFromDob(dob),
    gender: input.gender || "other",
    description: input.description || "",
    locations: input.locations || [],
    company: input.company || "",
    avatar:
      input.avatar ||
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80",
    status: input.status || "active",
    passwordHash,
    createdAt: now,
    updatedAt: now,
  };

  const db = await ensureMongoSeeded();
  if (db) {
    const exists = await UserModel.findOne({ email }).lean();
    if (exists) throw new Error("An account with this email already exists.");
    await UserModel.create({
      id: stored.id,
      firstName: stored.firstName,
      lastName: stored.lastName,
      email: stored.email,
      passwordHash: stored.passwordHash,
      role: stored.role,
      dob: stored.dob,
      gender: stored.gender,
      description: stored.description,
      locations: stored.locations,
      company: stored.company,
      avatar: stored.avatar,
      status: stored.status,
    });
    return sanitizeUser(stored);
  }

  const store = getMemoryStore();
  if (store.users.some((u) => u.email.toLowerCase() === email)) {
    throw new Error("An account with this email already exists.");
  }
  store.users.unshift(stored);
  return sanitizeUser(stored);
}

export async function updateUser(
  id: string,
  patch: Partial<Omit<UserAccount, "email" | "id">>
): Promise<UserAccount | null> {
  // Email is explicitly NOT editable per spec!
  const db = await ensureMongoSeeded();
  if (db) {
    const existing = await UserModel.findOne({ id }).lean();
    if (!existing) return null;
    const updatedFields = {
      firstName: patch.firstName ?? existing.firstName,
      lastName: patch.lastName ?? existing.lastName,
      dob: patch.dob ?? existing.dob,
      gender: patch.gender ?? existing.gender,
      description: patch.description ?? existing.description,
      locations: patch.locations ?? existing.locations,
      company: patch.company ?? existing.company,
      avatar: patch.avatar ?? existing.avatar,
      status: patch.status ?? existing.status,
      role: patch.role ?? existing.role,
    };
    const d = await UserModel.findOneAndUpdate({ id }, updatedFields, { new: true }).lean();
    if (!d) return null;
    return sanitizeUser({
      id: d.id,
      firstName: d.firstName,
      lastName: d.lastName,
      name: `${d.firstName} ${d.lastName}`.trim(),
      email: d.email,
      role: d.role,
      dob: d.dob,
      age: calculateAgeFromDob(d.dob),
      gender: d.gender,
      description: d.description,
      locations: d.locations || [],
      company: d.company || "",
      avatar: d.avatar,
      status: d.status,
      passwordHash: d.passwordHash,
    });
  }

  const store = getMemoryStore();
  const idx = store.users.findIndex((u) => u.id === id);
  if (idx < 0) return null;
  const existing = store.users[idx];
  const merged: StoredUser = {
    ...existing,
    firstName: patch.firstName ?? existing.firstName,
    lastName: patch.lastName ?? existing.lastName,
    dob: patch.dob ?? existing.dob,
    gender: patch.gender ?? existing.gender,
    description: patch.description ?? existing.description,
    locations: patch.locations ?? existing.locations,
    company: patch.company ?? existing.company,
    avatar: patch.avatar ?? existing.avatar,
    status: patch.status ?? existing.status,
    role: patch.role ?? existing.role,
    email: existing.email, // strictly non-editable
    id: existing.id,
    updatedAt: new Date().toISOString(),
  };
  merged.name = `${merged.firstName} ${merged.lastName}`.trim();
  merged.age = calculateAgeFromDob(merged.dob);
  store.users[idx] = merged;
  return sanitizeUser(merged);
}
