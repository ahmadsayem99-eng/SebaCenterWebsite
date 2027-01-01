import { randomBytes, scrypt as scryptCallback, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const scrypt = promisify(scryptCallback);
const hashToken = token => createHash('sha256').update(token).digest('hex');
const emailValue = value => String(value || '').trim().toLowerCase();
const ownerEmail = 'ahmadsayem99@gmail.com';
export const isOwner = user => Boolean(user && emailValue(user.email) === ownerEmail);
const validEmail = value => /^[^\s@]{1,100}@[^\s@]{1,190}\.[^\s@]{2,}$/u.test(value);
const open = data => {
  mkdirSync(data,{recursive:true});
  return new DatabaseSync(path.join(data, 'auth.sqlite'));
};

export async function initializeAuth(data) {
  const db = open(data);
  try {
    db.exec(`CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      display_name TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('admin','staff')),
      password_salt TEXT NOT NULL, password_hash TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)), created_at TEXT NOT NULL,
      avatar_data BLOB, avatar_type TEXT
    );
    CREATE TABLE IF NOT EXISTS admin_sessions (
      token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL, created_at TEXT NOT NULL
    );`);
    const columns=db.prepare('PRAGMA table_info(admin_users)').all().map(row=>row.name);
    if (!columns.includes('avatar_data')) db.exec('ALTER TABLE admin_users ADD COLUMN avatar_data BLOB');
    if (!columns.includes('avatar_type')) db.exec('ALTER TABLE admin_users ADD COLUMN avatar_type TEXT');
    db.exec('DELETE FROM admin_sessions WHERE expires_at <= ' + Math.floor(Date.now() / 1000));
    const email = emailValue(process.env.SEBA_ADMIN_EMAIL || ownerEmail);
    const password = process.env.SEBA_ADMIN_PASSWORD || '';
    const hasOwner = db.prepare('SELECT 1 FROM admin_users WHERE email=?').get(ownerEmail);
    if (!hasOwner && email === ownerEmail && validEmail(email) && password.length >= 12) {
      const salt = randomBytes(16).toString('hex');
      const key = Buffer.from(await scrypt(password, salt, 64)).toString('hex');
      db.prepare("INSERT INTO admin_users(email,display_name,role,password_salt,password_hash,created_at) VALUES (?,?, 'admin',?,?,?)")
        .run(email, email.split('@')[0], salt, key, new Date().toISOString());
      console.log('SEBA owner account created from environment.');
    }
  } finally { db.close(); }
}

export async function login(data, email, password) {
  const db = open(data);
  try {
    const user = db.prepare('SELECT * FROM admin_users WHERE email=? AND active=1').get(emailValue(email));
    const salt = user?.password_salt || '00000000000000000000000000000000';
    const actual = Buffer.from(await scrypt(String(password || ''), salt, 64));
    const expected = Buffer.from(user?.password_hash || '00'.repeat(64), 'hex');
    if (!user || actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    const token = randomBytes(32).toString('base64url');
    const now = new Date();
    const expires = Math.floor(now.getTime() / 1000) + 8 * 60 * 60;
    db.prepare('INSERT INTO admin_sessions(token_hash,user_id,expires_at,created_at) VALUES (?,?,?,?)')
      .run(hashToken(token), user.id, expires, now.toISOString());
    return { token, expires, user: { id: user.id, email: user.email, name: user.display_name, role: user.role, isOwner: isOwner(user) } };
  } finally { db.close(); }
}

export function session(data, token) {
  if (!token) return null;
  const db = open(data);
  try {
    const row = db.prepare(`SELECT u.id,u.email,u.display_name AS name,u.role
      FROM admin_sessions s JOIN admin_users u ON u.id=s.user_id
      WHERE s.token_hash=? AND s.expires_at>? AND u.active=1`).get(hashToken(token), Math.floor(Date.now() / 1000));
    return row ? { ...row, isOwner: isOwner(row) } : null;
  } finally { db.close(); }
}

export function logout(data, token) {
  if (!token) return;
  const db = open(data);
  try { db.prepare('DELETE FROM admin_sessions WHERE token_hash=?').run(hashToken(token)); }
  finally { db.close(); }
}

export async function createUser(data, input) {
  const email = emailValue(input.email), name = String(input.name || '').trim(), password = String(input.password || '');
  const role = input.role;
  if (!validEmail(email)) throw Error('সঠিক ইমেইল দিন।');
  if (!name || name.length > 100) throw Error('নাম ১–১০০ অক্ষরের হতে হবে।');
  if (!['admin','staff'].includes(role)) throw Error('ভূমিকা সঠিক নয়।');
  if (role === 'admin' && email !== ownerEmail) throw Error('Owner/Admin হিসেবে শুধু নির্ধারিত মালিকের ইমেইল ব্যবহার করা যাবে।');
  if (password.length < 12 || password.length > 256) throw Error('পাসওয়ার্ড কমপক্ষে ১২ অক্ষরের হতে হবে।');
  const salt = randomBytes(16).toString('hex');
  const key = Buffer.from(await scrypt(password, salt, 64)).toString('hex');
  const db = open(data);
  try {
    db.prepare('INSERT INTO admin_users(email,display_name,role,password_salt,password_hash,created_at) VALUES (?,?,?,?,?,?)')
      .run(email, name, role, salt, key, new Date().toISOString());
    return { email, name, role, active: 1 };
  } catch (error) {
    if (String(error.message).includes('UNIQUE')) throw Error('এই ইমেইলে অ্যাকাউন্ট আগে থেকেই আছে।');
    throw error;
  } finally { db.close(); }
}

export function listUsers(data) {
  const db = open(data);
  try { return db.prepare('SELECT id,email,display_name AS name,role,active,created_at FROM admin_users ORDER BY id').all().map(user=>({...user,isOwner:isOwner(user)})); }
  finally { db.close(); }
}

export function setUserActive(data, id, active) {
  const db = open(data);
  try {
    const user = db.prepare('SELECT id,role,active FROM admin_users WHERE id=?').get(Number(id));
    if (!user) throw Error('অ্যাকাউন্ট পাওয়া যায়নি।');
    const identity=db.prepare('SELECT email FROM admin_users WHERE id=?').get(user.id);
    if (!active && isOwner(identity)) throw Error('Owner অ্যাকাউন্ট বন্ধ করা যাবে না।');
    if (!active && user.role === 'admin' && user.active && db.prepare("SELECT COUNT(*) AS n FROM admin_users WHERE role='admin' AND active=1").get().n < 2)
      throw Error('শেষ সক্রিয় Admin অ্যাকাউন্ট বন্ধ করা যাবে না।');
    db.prepare('UPDATE admin_users SET active=? WHERE id=?').run(active ? 1 : 0, user.id);
    if (!active) db.prepare('DELETE FROM admin_sessions WHERE user_id=?').run(user.id);
  } finally { db.close(); }
}

export function setAvatar(data, id, type, bytes) {
  const db=open(data);
  try { db.prepare('UPDATE admin_users SET avatar_data=?,avatar_type=? WHERE id=? AND active=1').run(bytes,type,Number(id)); }
  finally { db.close(); }
}

export function getAvatar(data, id) {
  const db=open(data);
  try { return db.prepare('SELECT avatar_data,avatar_type FROM admin_users WHERE id=? AND active=1').get(Number(id)) || null; }
  finally { db.close(); }
}

export async function resetUserPassword(data, id, password) {
  password = String(password || '');
  if (password.length < 12 || password.length > 256) throw Error('পাসওয়ার্ড কমপক্ষে ১২ অক্ষরের হতে হবে।');
  const salt = randomBytes(16).toString('hex');
  const key = Buffer.from(await scrypt(password, salt, 64)).toString('hex');
  const db = open(data);
  try {
    const result = db.prepare('UPDATE admin_users SET password_salt=?,password_hash=? WHERE id=?').run(salt,key,Number(id));
    if (!result.changes) throw Error('অ্যাকাউন্ট পাওয়া যায়নি।');
    db.prepare('DELETE FROM admin_sessions WHERE user_id=?').run(Number(id));
  } finally { db.close(); }
}

