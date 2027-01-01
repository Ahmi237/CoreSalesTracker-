import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { getDb } from '../database/db';

const SESSION_KEY = 'coresalestracker_session_user_id';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function hashPassword(password, salt) {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}:${password}`
  );
}

export function validateEmail(email) {
  return EMAIL_REGEX.test((email || '').trim().toLowerCase());
}

export async function registerUser({ fullName, email, password }) {
  const cleanName = (fullName || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();

  if (!cleanName) {
    throw new Error('Full name is required.');
  }
  if (!validateEmail(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  const db = await getDb();
  const existing = await db.getFirstAsync(
    'SELECT id FROM users WHERE email = ?',
    [cleanEmail]
  );
  if (existing) {
    throw new Error('An account with this email already exists.');
  }

  const salt = Crypto.randomUUID();
  const digest = await hashPassword(password, salt);
  const passwordHash = `${salt}$${digest}`;
  const now = new Date().toISOString();

  const result = await db.runAsync(
    'INSERT INTO users (full_name, email, password_hash, created_at) VALUES (?, ?, ?, ?)',
    [cleanName, cleanEmail, passwordHash, now]
  );

  const user = {
    id: result.lastInsertRowId,
    fullName: cleanName,
    email: cleanEmail,
    createdAt: now,
  };

  await SecureStore.setItemAsync(SESSION_KEY, String(user.id));
  return user;
}

export async function loginUser({ email, password, rememberMe = true }) {
  const cleanEmail = (email || '').trim().toLowerCase();

  if (!validateEmail(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!password) {
    throw new Error('Password is required.');
  }

  const db = await getDb();
  const row = await db.getFirstAsync(
    'SELECT id, full_name, email, password_hash, created_at FROM users WHERE email = ?',
    [cleanEmail]
  );
  if (!row) {
    throw new Error('Invalid email or password.');
  }

  const [salt, storedDigest] = (row.password_hash || '').split('$');
  if (!salt || !storedDigest) {
    throw new Error('Invalid account credentials.');
  }

  const candidateDigest = await hashPassword(password, salt);
  if (candidateDigest !== storedDigest) {
    throw new Error('Invalid email or password.');
  }

  if (rememberMe) {
    await SecureStore.setItemAsync(SESSION_KEY, String(row.id));
  } else {
    await SecureStore.deleteItemAsync(SESSION_KEY);
  }

  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    createdAt: row.created_at,
  };
}

export async function restoreSession() {
  try {
    const userId = await SecureStore.getItemAsync(SESSION_KEY);
    if (!userId) return null;

    const db = await getDb();
    const row = await db.getFirstAsync(
      'SELECT id, full_name, email, created_at FROM users WHERE id = ?',
      [Number(userId)]
    );
    if (!row) {
      await SecureStore.deleteItemAsync(SESSION_KEY);
      return null;
    }
    return {
      id: row.id,
      fullName: row.full_name,
      email: row.email,
      createdAt: row.created_at,
    };
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  return restoreSession();
}

export async function logoutUser() {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}
