import crypto from "crypto"

const ALGORITHM = "aes-256-gcm"
const IV_LENGTH = 12 // 96-bit IV is recommended for GCM

// Retrieve key from environment variable. Should be a 32-byte hex string (64 characters).
// Fallback to a stable default key in development mode if missing.
function getEncryptionKey(): Buffer {
  const hexKey = process.env.ENCRYPTION_KEY
  if (!hexKey) {
    if (process.env.NODE_ENV === "development") {
      // Stable fallback key for local mock testing (32 bytes)
      return Buffer.from("0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef", "hex")
    }
    throw new Error("ENCRYPTION_KEY environment variable is not defined.")
  }
  
  try {
    return Buffer.from(hexKey, "hex")
  } catch (err) {
    // If not hex, try raw text buffer padded/sliced to 32 bytes
    const buf = Buffer.alloc(32)
    Buffer.from(hexKey).copy(buf)
    return buf
  }
}

export interface EncryptedData {
  encrypted: string
  iv: string
}

/**
 * Encrypt plain text using AES-256-GCM
 */
export function encrypt(text: string): EncryptedData {
  const iv = crypto.randomBytes(IV_LENGTH)
  const key = getEncryptionKey()
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv)
  
  let encrypted = cipher.update(text, "utf8", "hex")
  encrypted += cipher.final("hex")
  
  const authTag = cipher.getAuthTag().toString("hex")
  
  // Combine encrypted data and authTag for decryption later
  // IV and encrypted payload are stored as hex strings
  return {
    encrypted: `${encrypted}:${authTag}`,
    iv: iv.toString("hex"),
  }
}

/**
 * Decrypt encrypted data using AES-256-GCM
 */
export function decrypt(encryptedData: string, ivHex: string): string {
  const parts = encryptedData.split(":")
  const encryptedText = parts[0]
  const authTagHex = parts[1]
  
  if (!encryptedText || !authTagHex) {
    throw new Error("Invalid encrypted data format. Auth tag is missing.")
  }
  
  const key = getEncryptionKey()
  const iv = Buffer.from(ivHex, "hex")
  const authTag = Buffer.from(authTagHex, "hex")
  const encryptedBuffer = Buffer.from(encryptedText, "hex")
  
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv)
  decipher.setAuthTag(authTag)
  
  let decrypted = decipher.update(encryptedBuffer, undefined, "utf8")
  decrypted += decipher.final("utf8")
  
  return decrypted
}
