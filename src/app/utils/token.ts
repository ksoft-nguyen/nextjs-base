import CryptoJS from "crypto-js";
import { Staff } from "../models";

const SECRET_KEY = process.env.AUTH_SECRET!;

export interface ResetTokenPayload {
  user: Staff;
  type: "reset-password";
  timestamp: number; // dùng để xác thực thời hạn thủ công
}

/**
 * Mã hóa payload thành token (AES)
 */
export function generateToken(payload: ResetTokenPayload): string {
  const data = JSON.stringify(payload);
  return CryptoJS.AES.encrypt(data, SECRET_KEY).toString();
}

/**
 * Giải mã token
 */
export function decryptToken(token: string): ResetTokenPayload | null {
  try {
    const bytes = CryptoJS.AES.decrypt(token, SECRET_KEY);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);
    return JSON.parse(decrypted);
  } catch (error) {
    console.error("Decrypt token failed:", error);
    return null;
  }
}
