import "server-only"

import { argon2, randomBytes, timingSafeEqual } from "node:crypto"

const ARGON2_OPTIONS = {
  memory: 19_456, // KiB (19 MiB)
  passes: 2,
  parallelism: 1,
  tagLength: 32,
}

const derive = (password: string, salt: Buffer, options = ARGON2_OPTIONS) =>
  new Promise<Buffer>((resolve, reject) => {
    argon2(
      "argon2id",
      {
        message: Buffer.from(password, "utf8"),
        nonce: salt,
        ...options,
      },
      (error, derivedKey) => {
        if (error) reject(error)
        else resolve(derivedKey)
      },
    )
  })

export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(16)
  const hash = await derive(password, salt)
  return [
    "argon2id",
    "v=19",
    `m=${ARGON2_OPTIONS.memory},t=${ARGON2_OPTIONS.passes},p=${ARGON2_OPTIONS.parallelism}`,
    salt.toString("base64url"),
    hash.toString("base64url"),
  ]
    .join("$")
    .replace(/^/, "$")
}

export const verifyPassword = async (
  password: string,
  encodedHash: string,
): Promise<boolean> => {
  const match =
    /^\$argon2id\$v=19\$m=(\d+),t=(\d+),p=(\d+)\$([A-Za-z0-9_-]+)\$([A-Za-z0-9_-]+)$/.exec(
      encodedHash,
    )
  if (!match) return false

  const [, memoryText, passesText, parallelismText, saltText, hashText] = match
  const memory = Number(memoryText)
  const passes = Number(passesText)
  const parallelism = Number(parallelismText)
  const expected = Buffer.from(hashText, "base64url")
  const salt = Buffer.from(saltText, "base64url")

  // Bound parameters read from storage to avoid unexpectedly expensive verification.
  if (
    memory < 8 * parallelism ||
    memory > 131_072 ||
    passes < 1 ||
    passes > 10 ||
    parallelism < 1 ||
    parallelism > 4 ||
    salt.length < 16 ||
    expected.length !== 32
  ) {
    return false
  }

  const actual = await derive(password, salt, {
    memory,
    passes,
    parallelism,
    tagLength: expected.length,
  })

  return actual.length === expected.length && timingSafeEqual(actual, expected)
}
