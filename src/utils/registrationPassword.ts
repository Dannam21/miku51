export interface PasswordVerifier {
  salt: string
  digest: string
}

function toHex(bytes: Uint8Array) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
}

async function derivePassword(password: string, salt: Uint8Array<ArrayBuffer>) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600_000 }, key, 256)
  return toHex(new Uint8Array(bits))
}

export async function createPasswordVerifier(password: string): Promise<PasswordVerifier> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  return { salt: toHex(salt), digest: await derivePassword(password, salt) }
}

export async function verifyRegisteredPassword(password: string, verifier: PasswordVerifier) {
  const salt = Uint8Array.from(verifier.salt.match(/../g) ?? [], byte => Number.parseInt(byte, 16))
  return await derivePassword(password, salt) === verifier.digest
}
