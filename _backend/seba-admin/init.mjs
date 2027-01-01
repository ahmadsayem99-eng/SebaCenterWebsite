import { DatabaseSync } from 'node:sqlite';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const data = process.env.SEBA_DATA_DIR || path.join(root, 'data');
const target = path.join(data, 'admin.sqlite');
const source = path.join(data, 'seba.sqlite');
if (existsSync(target)) throw Error('admin.sqlite already exists. Initialization stopped.');
mkdirSync(data,{recursive:true});
let legacy, rows = [];
if (existsSync(source)) {
  legacy = new DatabaseSync(source, { readOnly: true });
  rows = legacy.prepare('SELECT id, data FROM products ORDER BY id').all();
}
const db = new DatabaseSync(target);
try {
  db.exec(readFileSync(path.join(here, 'schema.sql'), 'utf8'));
  db.exec('BEGIN IMMEDIATE');
  const category = db.prepare('INSERT OR IGNORE INTO categories(name) VALUES (?)');
  const categoryId = db.prepare('SELECT id FROM categories WHERE name=?');
  const product = db.prepare('INSERT INTO products(id, name, category_id, brand, model, purchase_paisa, selling_paisa, stock, minimum_stock, description, image) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
  const history = db.prepare("INSERT INTO inventory_transactions(product_id, quantity_delta, reason, reference_type, reference_id, created_at) VALUES (?,?,'Opening balance','legacy',?,?)");
  const now = new Date().toISOString();
  for (const row of rows) {
    const p = JSON.parse(row.data);
    if (typeof p.name !== 'string' || !p.name.trim() || !Number.isFinite(p.price) || p.price < 0 || !Number.isInteger(p.stock) || p.stock < 0) throw Error('Invalid legacy product ID ' + row.id);
    const name = typeof p.category === 'string' && p.category.trim() ? p.category.trim() : 'Uncategorized';
    category.run(name);
    const cost = Number.isFinite(p.purchasePrice) && p.purchasePrice >= 0 ? Math.round(p.purchasePrice * 100) : null;
    const minimum = Number.isInteger(p.minimumStock) && p.minimumStock >= 0 ? p.minimumStock : 0;
    product.run(row.id, p.name.trim(), categoryId.get(name).id, String(p.brand || ''), String(p.model || ''), cost, Math.round(p.price * 100), p.stock, minimum, String(p.description || ''), String(p.image || ''));
    if (p.stock) history.run(row.id, p.stock, row.id, now);
  }
  db.exec('COMMIT');
  console.log('Initialized admin.sqlite. Products imported:', rows.length);
} catch (error) {
  try { db.exec('ROLLBACK'); } catch {}
  console.error('Initialization failed. The new database may need manual inspection before retrying.');
  throw error;
} finally {
  db.close();
  legacy?.close();
}
