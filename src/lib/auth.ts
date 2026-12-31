import { SignJWT, jwtVerify } from "jose";

export const AUTH_COOKIE_NAME = "ca_token";

const secretRaw =
  process.env.JWT_SECRET || "codeanchor-dev-secret-key-change-in-production-2026";
const secretKey = new TextEncoder().encode(secretRaw);

export interface TokenPayload {
  sub: string;
  email: string;
  role: "user" | "admin";
  name: string;
}

export async function signAuthToken(payload: TokenPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey);
}

export async function verifyAuthToken(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey);
    if (!payload.sub || !payload.email || !payload.role) return null;
    return {
      sub: String(payload.sub),
      email: String(payload.email),
      role: payload.role === "admin" ? "admin" : "user",
      name: String(payload.name || ""),
    };
  } catch {
    return null;
  }
}
