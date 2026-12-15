import {
  createHash,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { VERIFICATION_TTL_MS } from "../config/env.js";

const scrypt = promisify(scryptCallback) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derived = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${derived.toString("hex")}`;
}

export async function verifyPassword(
  stored: string,
  supplied: string,
): Promise<boolean> {
  // Gli account creati prima dell'introduzione dell'hashing hanno ancora la password in chiaro: restano validi.
  if (!stored.startsWith("scrypt$")) return stored === supplied;
  const [, salt, hash] = stored.split("$");
  const expected = Buffer.from(hash, "hex");
  const actual = await scrypt(
    supplied,
    Buffer.from(salt, "hex"),
    expected.length,
  );
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export const hashToken = (token: string): string =>
  createHash("sha256").update(token).digest("hex");

export function newVerification() {
  const token = randomBytes(32).toString("hex");
  return {
    token,
    fields: {
      verificationTokenHash: hashToken(token),
      verificationExpires: new Date(Date.now() + VERIFICATION_TTL_MS),
      verificationSentAt: new Date(),
    },
  };
}
