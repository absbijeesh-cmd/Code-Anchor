import { ACTIVITY_AREAS, ROPE_COLORS, UserAccount } from "@/types";

export function getColorHex(colorName: string): string {
  const found = ROPE_COLORS.find(
    (c) => c.name.toLowerCase() === colorName.toLowerCase()
  );
  return found ? found.hex : "#9ECEE1";
}

export function calculateAgeFromDob(dob: string): number {
  if (!dob) return 0;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return 0;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return Math.max(0, age);
}

/**
 * Dynamic pricing calculator for Ropes based on custom length and gauge.
 */
export function calculateRopePrice(params: {
  baseMrp: number;
  baseOffer: number;
  baseLength: number;
  baseGauge: number;
  length: number;
  gauge: number;
}) {
  const safeBaseLength = params.baseLength > 0 ? params.baseLength : 60;
  const safeBaseGauge = params.baseGauge > 0 ? params.baseGauge : 10.2;

  const lengthFactor = params.length / safeBaseLength;
  // Slightly super-linear scaling with gauge cross-section feel
  const gaugeRatio = params.gauge / safeBaseGauge;
  const gaugeFactor = 0.6 + 0.4 * gaugeRatio * gaugeRatio;

  const mrpPrice = Math.round(params.baseMrp * lengthFactor * gaugeFactor);
  const offerPrice = Math.round(params.baseOffer * lengthFactor * gaugeFactor);
  const discountPrice = Math.max(0, mrpPrice - offerPrice);
  const discountPercent =
    mrpPrice > 0 ? Math.round((discountPrice / mrpPrice) * 100) : 0;

  return {
    mrpPrice,
    offerPrice,
    discountPrice,
    discountPercent,
    perMeterOffer: Number((offerPrice / Math.max(1, params.length)).toFixed(2)),
  };
}

/**
 * Dynamic pricing calculator for Activities based on length, gauge, and area.
 */
export function calculateActivityPrice(params: {
  baseMrp: number;
  baseOffer: number;
  baseLength: number;
  baseGauge: number;
  length: number;
  gauge: number;
  area: string;
}) {
  const safeBaseLength = params.baseLength > 0 ? params.baseLength : 50;
  const safeBaseGauge = params.baseGauge > 0 ? params.baseGauge : 10.2;

  const lengthFactor = 0.45 + 0.55 * (params.length / safeBaseLength);
  const gaugeFactor = 0.75 + 0.25 * (params.gauge / safeBaseGauge);
  const areaObj = ACTIVITY_AREAS.find(
    (a) => a.label.toLowerCase() === params.area.toLowerCase()
  );
  const areaFactor = areaObj ? areaObj.multiplier : 1.0;

  const mrpPrice = Math.round(
    params.baseMrp * lengthFactor * gaugeFactor * areaFactor
  );
  const offerPrice = Math.round(
    params.baseOffer * lengthFactor * gaugeFactor * areaFactor
  );
  const discountPrice = Math.max(0, mrpPrice - offerPrice);
  const discountPercent =
    mrpPrice > 0 ? Math.round((discountPrice / mrpPrice) * 100) : 0;

  return {
    mrpPrice,
    offerPrice,
    discountPrice,
    discountPercent,
  };
}

/**
 * Lightweight Elastic/Fuzzy Search scorer across multiple string fields.
 * Supports multi-token prefix, substring, and small edit-distance matching.
 */
export function elasticMatchScore(query: string, fields: (string | number | undefined | null)[]): number {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return 1;

  const tokens = trimmed.split(/\s+/).filter(Boolean);
  const haystack = fields
    .filter((f) => f !== undefined && f !== null)
    .map((f) => String(f).toLowerCase())
    .join(" ");

  if (!haystack) return 0;

  const words = haystack.split(/[^a-z0-9.]+/).filter(Boolean);
  let totalScore = 0;

  for (const token of tokens) {
    let tokenBest = 0;

    if (haystack.includes(token)) {
      tokenBest = 10;
      if (words.some((w) => w.startsWith(token))) tokenBest = 14;
      if (words.some((w) => w === token)) tokenBest = 18;
    } else if (token.length >= 3) {
      // Check simple fuzzy match (Levenshtein <= 1 for short, <= 2 for longer words)
      const maxDist = token.length >= 6 ? 2 : 1;
      for (const word of words) {
        if (Math.abs(word.length - token.length) > maxDist) continue;
        const dist = levenshtein(token, word);
        if (dist <= maxDist) {
          tokenBest = Math.max(tokenBest, 7 - dist * 2);
        }
      }
    }

    if (tokenBest === 0) return 0; // All query tokens should match (AND semantics)
    totalScore += tokenBest;
  }

  return totalScore;
}

function levenshtein(a: string, b: string): number {
  const matrix: number[][] = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      const cost = b[i - 1] === a[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[b.length][a.length];
}

/**
 * Computes profile completion percentage (0..100) for the ring around the profile icon.
 */
export function calculateProfileCompletion(user: Partial<UserAccount> | null | undefined): number {
  if (!user) return 0;
  const checks = [
    Boolean(user.firstName?.trim()),
    Boolean(user.lastName?.trim()),
    Boolean(user.email?.trim()),
    Boolean(user.dob?.trim()),
    Boolean(user.gender?.trim()),
    Boolean(user.description?.trim()),
    Boolean(user.locations && user.locations.filter(Boolean).length > 0),
    Boolean(user.company?.trim()),
    Boolean(user.avatar?.trim()),
  ];
  const completed = checks.filter(Boolean).length;
  return Math.round((completed / checks.length) * 100);
}
