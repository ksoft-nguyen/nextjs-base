import { AES, enc } from "crypto-js";
import { PASSWORD_SECRET } from "../constants/auth";


export class JwtService {
  constructor() {}

  /**
   * Encrypts a password using CryptoJS AES encryption.
   *
   * @param {string} password - The password to be encrypted.
   * @returns {string} - The encrypted password.
   */
  encryptPassword = (password: string): string => {
    if (PASSWORD_SECRET) {
      try {
        // Use CryptoJS AES encryption to encrypt the password.
        const encryptPassword = AES.encrypt(
          password,
          PASSWORD_SECRET
        ).toString();
        return encryptPassword;
      } catch (error) {
        throw error;
      }
    }

    throw new Error("PASSWORD_SECRET is not defined");
  };

  /**
   * Decrypts an encrypted password using CryptoJS AES decryption.
   *
   * @param {string} password - The encrypted password to be decrypted.
   * @returns {string} - The decrypted password.
   * @throws {Error} - Throws an error if PASSWORD_SECRET is not defined.
   */
  decryptPassword = (password: string): string => {
    if (PASSWORD_SECRET) {
      try {
        // Use CryptoJS AES decryption to decrypt the password.
        const decryptPassword = AES.decrypt(password, PASSWORD_SECRET)?.toString(
          enc.Utf8
        );
        return decryptPassword;
      } catch (error) {
        throw error;
      }
    }
    throw new Error("PASSWORD_SECRET is not defined");
  };
}

const service = new JwtService();
export default service;
