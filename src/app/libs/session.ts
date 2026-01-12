import "server-only";
import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { cookies as getCookies } from "next/headers";

// Constants
const secretKey = process.env.AUTH_SECRET;
if (!secretKey) throw new Error("Missing AUTH_SECRET");

const encodedKey = new TextEncoder().encode(secretKey);

// Kiểu dữ liệu session
export interface SessionPayload extends JWTPayload {
  id: string;
  email: string;
  name?: string;
  [key: string]: unknown;
}

type CookiesInstance = ReturnType<typeof getCookies>;

// Mã hóa + set cookie
export async function encrypt(
  payload: SessionPayload,
  cookies: CookiesInstance = getCookies()
): Promise<string> {
  const jwt = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(encodedKey);

  (await cookies).set("session", jwt, {
    httpOnly: true,
    secure: true,
    expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    sameSite: "lax",
    path: "/",
  });

  return jwt;
}

// Giải mã
export async function decrypt(
  tokenOrSession: string | undefined
): Promise<SessionPayload | null> {
  if (!tokenOrSession) return null;

  try {
    const { payload } = await jwtVerify(
      tokenOrSession,
      encodedKey,
      {
        algorithms: ["HS256"],
      }
    );
    return payload as SessionPayload;
  } catch (error) {
    console.warn("Invalid session token:", error);
    return null;
  }
}

// Xoá session cookie
export async function logout(cookies: CookiesInstance = getCookies()): Promise<void> {
  (await cookies).set("session", "", {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });
}
