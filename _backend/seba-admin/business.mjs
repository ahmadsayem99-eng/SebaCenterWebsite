import { DatabaseSync } from 'node:sqlite';
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { migrateContent } from './content.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const schema = readFileSync(path.join(here,'schema.sql'),'utf8');
const statuses = ['Received','Under Diagnosis','Waiting for Parts','In Repair','Testing','Ready for Delivery','Delivered','Cancelled'];
const methods = ['Cash','Bank','Mobile Banking'];
const tables = {
  categories: ['name','description','image','visible','sort_order'],
  service_categories: ['name','description','visible','sort_order'],
  services: ['name','category_id','description','image','charge_paisa','publication'],
  products: ['name','sku','category_id','brand','model','purchase_paisa','selling_paisa','minimum_stock','description','image','active','publication'],
  customers: ['name','phone','address'],
  suppliers: ['name','phone','address'],
  staff: ['name','phone','designation'],
  repair_jobs: ['job_number','customer_id','device_type','brand','model','serial','accessories','reported_problem','initial_condition','technician','diagnosis','required_parts','parts_cost_paisa','service_charge_paisa','status','received_at','estimated_delivery','actual_delivery','warranty'],
  expenses: ['category','amount_paisa','account','created_at']
};
function required(value, label) {
  const s = String(value ?? '').trim();
  if (!s) throw Error(label + ' দিতে হবে।');
  return s;
}
function integer(value, label, min=0) {
  const n = Number(value);
  if (value === '' || value == null || !Number.isSafeInteger(n) || n < min) throw Error(label + ' সঠিক নয়।');
  return n;
}
function paisa(value, label, min=0) {
  const n = Number(value);
  if (value === '' || value == null || !Number.isFinite(n) || n < 0) throw Error(label + ' সঠিক নয়।');
  return integer(Math.round(n*100),label,min);
}
function choice(value, list, label) {
  if (!list.includes(value)) throw Error(label + ' সঠিক নয়।');
  return value;
}
function now() { return new Date().toISOString(); }
function open(data, readOnly=false) {
  const file = path.join(data,'admin.sqlite');
  if (!existsSync(file)) throw Error('প্রথমে ব্যবসার ডেটাবেস চালু করুন।');
  const db = new DatabaseSync(file,{readOnly});
  db.exec('PRAGMA foreign_keys=ON');
  return db;
}
export function initialize(data) {
  const result = spawnSync(process.execPath,[path.join(here,'init.mjs')],{
    env:{...process.env,SEBA_DATA_DIR:data},encoding:'utf8'
  });
  if (result.status !== 0) throw Error('ডেটাবেস চালু করা যায়নি। নির্দেশিকা দেখুন।');
  return { initialized:true };
}
export function businessData(data) {
  if (!existsSync(path.join(data,'admin.sqlite'))) return { initialized:false };
  const db = open(data,true);
  try {
    const has = name => !!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(name);
    const rows = name => has(name) ? db.prepare('SELECT * FROM '+name+' ORDER BY id DESC').all() : [];
    return {
      initialized:true, categories:rows('categories'), products:rows('products'),
      services:rows('services'), service_categories:rows('service_categories'),
      customers:rows('customers'), suppliers:rows('suppliers'), staff:rows('staff'),
      purchases:rows('purchases'), purchase_items:rows('purchase_items'),
      sales:rows('sales'), sale_items:rows('sale_items'), payments:rows('payments'),
      inventory_transactions:rows('inventory_transactions'), repair_jobs:rows('repair_jobs'),
      expenses:rows('expenses'), events:rows('business_events'), settings:rows('business_settings')[0] || null
    };
  } finally { db.close(); }
}
export function mutate(data, request) {
  const db = open(data);
  try {
    db.exec(schema);
    migrateContent(db);
    db.exec('BEGIN IMMEDIATE');
    const requestId = required(request.request_id,'অনুরোধ নম্বর');
    const previous = db.prepare('SELECT result FROM operation_results WHERE request_id=?').get(requestId);
    if (previous) { db.exec('COMMIT'); return JSON.parse(previous.result); }
    const event = (action,entity,id) => db.prepare('INSERT INTO business_events(action,entity,record_id,created_at) VALUES (?,?,?,?)').run(action,entity,id,now());
    const stock = (productId, delta, reason, refType, refId) => {
      const product = db.prepare('SELECT stock FROM products WHERE id=?').get(productId);
      if (!product) throw Error('পণ্য পাওয়া যায়নি।');
      if (product.stock + delta < 0) throw Error('পর্যাপ্ত স্টক নেই।');
      db.prepare('UPDATE products SET stock=stock+? WHERE id=?').run(delta,productId);
      db.prepare('INSERT INTO inventory_transactions(product_id,quantity_delta,reason,reference_type,reference_id,created_at) VALUES (?,?,?,?,?,?)').run(productId,delta,reason,refType,refId,now());
    };
    const action = request.action, entity = request.entity, input = request.values || {};
    let id;
    if (action === 'save' && Object.hasOwn(tables,entity)) {
      if (entity === 'repair_jobs' && input.status === 'Delivered' && !input.actual_delivery) throw Error('ডেলিভারির তারিখ দিন।');
      const fields = tables[entity];
      const values = fields.map(f => {
        const v = input[f];
        if (f.endsWith('_paisa')) {
          if (['purchase_paisa','charge_paisa'].includes(f) && (v === '' || v == null)) return null;
          if (['parts_cost_paisa','service_charge_paisa'].includes(f) && (v === '' || v == null)) return 0;
          return paisa(v,f, f === 'amount_paisa' ? 1 : 0);
        }
        if (f === 'category_id') return v ? integer(v,f,1) : null;
        if (f === 'customer_id') return integer(v,f,1);
        if (f === 'minimum_stock') return integer(v || 0,f);
        if (f === 'active' || f === 'visible') return v === false || v === '0' || v === 0 ? 0 : 1;
        if (f === 'sort_order') return integer(v || 0,f);
        if (f === 'publication') return choice(v || 'Draft',['Published','Draft','Archived'],f);
        if (f === 'status') return choice(v || 'Received',statuses,f);
        if (f === 'account') return choice(v || 'Cash',methods,f);
        if (['received_at','created_at'].includes(f)) return v || now();
        if (f === 'job_number') return v || 'JOB-' + Date.now() + '-' + Math.random().toString(36).slice(2,7).toUpperCase();
        if (['name','device_type','reported_problem','category'].includes(f)) return required(v,f);
        return String(v ?? '').trim() || null;
      });
      if (request.id) {
        id = integer(request.id,'ID',1);
        if (entity === 'repair_jobs') {
          const paid = db.prepare('SELECT COALESCE(SUM(amount_paisa),0) AS n FROM payments WHERE repair_id=?').get(id).n;
          const parts = values[fields.indexOf('parts_cost_paisa')], service = values[fields.indexOf('service_charge_paisa')];
          if (paid > parts+service) throw Error('মোট খরচ ইতোমধ্যে পরিশোধিত টাকার চেয়ে কম হতে পারে না।');
        }
        const result = db.prepare('UPDATE '+entity+' SET '+fields.map(f=>f+'=?').join(',')+' WHERE id=?').run(...values,id);
        if (!result.changes) throw Error('রেকর্ড পাওয়া যায়নি।');
      } else {
        id = Number(db.prepare('INSERT INTO '+entity+'('+fields.join(',')+') VALUES ('+fields.map(()=>'?').join(',')+')').run(...values).lastInsertRowid);
      }
      event(request.id ? 'Updated' : 'Created',entity,id);
    } else if (action === 'stock') {
      const productId = integer(input.product_id,'পণ্য',1);
      const mode = choice(input.mode,['in','out','adjust'],'ধরন');
      const quantity = integer(input.quantity,'পরিমাণ',mode === 'adjust' ? 0 : 1);
      const reason = required(input.reason,'কারণ');
      const p = db.prepare('SELECT stock FROM products WHERE id=?').get(productId);
      if (!p) throw Error('পণ্য পাওয়া যায়নি।');
      const delta = mode === 'in' ? quantity : mode === 'out' ? -quantity : quantity-p.stock;
      if (delta) stock(productId,delta,reason,'manual',null);
      id = productId; event('Stock updated','products',id);
    } else if (action === 'sale' || action === 'purchase') {
      if (!Array.isArray(input.items) || !input.items.length) throw Error('পণ্য যোগ করুন।');
      const lines = input.items.map(line => {
        const productId = integer(line.product_id,'পণ্য',1);
        const quantity = integer(line.quantity,'পরিমাণ',1);
        const product = db.prepare('SELECT * FROM products WHERE id=?').get(productId);
        if (!product) throw Error('পণ্য পাওয়া যায়নি।');
        return {productId,quantity,product, cost:action === 'purchase' ? paisa(line.unit_cost,'ক্রয়মূল্য') : product.purchase_paisa};
      });
      if (new Set(lines.map(l=>l.productId)).size !== lines.length) throw Error('একই পণ্য একবার যোগ করুন।');
      if (action === 'sale') {
        if (lines.some(l=>l.cost == null)) throw Error('বিক্রির আগে পণ্যের ক্রয়মূল্য লিখুন।');
        const subtotal = lines.reduce((n,l)=>n+l.quantity*l.product.selling_paisa,0);
        const discount = input.discount ? paisa(input.discount,'ছাড়') : 0;
        if (discount > subtotal) throw Error('ছাড় মোট মূল্যের বেশি।');
        const total = subtotal-discount;
        const customer = input.customer_id ? integer(input.customer_id,'গ্রাহক',1) : null;
        const paid = input.paid ? paisa(input.paid,'পরিশোধ') : 0;
        if (!customer && paid < total) throw Error('বাকি বিক্রির জন্য গ্রাহক বেছে নিন।');
        const invoice = 'INV-' + Date.now() + '-' + Math.random().toString(36).slice(2,7).toUpperCase();
        id = Number(db.prepare('INSERT INTO sales(invoice,customer_id,total_paisa,discount_paisa,created_at) VALUES (?,?,?,?,?)').run(invoice,customer,total,discount,now()).lastInsertRowid);
        for (const l of lines) {
          stock(l.productId,-l.quantity,'Sale','sale',id);
          db.prepare('INSERT INTO sale_items(sale_id,product_id,quantity,unit_price_paisa,unit_cost_paisa) VALUES (?,?,?,?,?)').run(id,l.productId,l.quantity,l.product.selling_paisa,l.cost);
        }
        addPayment(db,'sale',id,total,input.paid,input.method);
        event('Confirmed','sales',id);
      } else {
        const supplier = integer(input.supplier_id,'সরবরাহকারী',1);
        const total = lines.reduce((n,l)=>n+l.quantity*l.cost,0);
        id = Number(db.prepare('INSERT INTO purchases(supplier_id,reference,total_paisa,created_at) VALUES (?,?,?,?)').run(supplier,'PUR-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),total,now()).lastInsertRowid);
        for (const l of lines) {
          const old = l.product;
          const cost = old.stock === 0 ? l.cost : old.purchase_paisa == null ? null : Math.round((old.stock*old.purchase_paisa+l.quantity*l.cost)/(old.stock+l.quantity));
          db.prepare('UPDATE products SET purchase_paisa=? WHERE id=?').run(cost,l.productId);
          stock(l.productId,l.quantity,'Purchase','purchase',id);
          db.prepare('INSERT INTO purchase_items(purchase_id,product_id,quantity,unit_cost_paisa) VALUES (?,?,?,?)').run(id,l.productId,l.quantity,l.cost);
        }
        addPayment(db,'purchase',id,total,input.paid,input.method);
        event('Received','purchases',id);
      }
    } else if (action === 'payment') {
      const kind = choice(input.kind,['sale','repair','purchase'],'ধরন');
      id = integer(input.id,'রেকর্ড',1);
      const table = kind === 'sale' ? 'sales' : kind === 'repair' ? 'repair_jobs' : 'purchases';
      const row = db.prepare('SELECT * FROM '+table+' WHERE id=?').get(id);
      if (!row) throw Error('রেকর্ড পাওয়া যায়নি।');
      const total = kind === 'repair' ? row.parts_cost_paisa+row.service_charge_paisa : row.total_paisa;
      addPayment(db,kind,id,total,input.amount,input.method);
      event('Payment','payments',id);
    } else if (action === 'settings') {
      const name = required(input.name,'ব্যবসার নাম');
      const fields=['name','phone','address','whatsapp','hours','social','introduction','about','banner'];
      const values=fields.map(f=>String(input[f] || '').trim());
      db.prepare('INSERT INTO business_settings(id,'+fields.join(',')+') VALUES (1,'+fields.map(()=>'?').join(',')+') ON CONFLICT(id) DO UPDATE SET '+fields.map(f=>f+'=excluded.'+f).join(',')).run(...values);
      id=1; event('Updated','settings',id);
    } else throw Error('অপারেশন পাওয়া যায়নি।');
    const result = {id};
    db.prepare('INSERT INTO operation_results(request_id,result) VALUES (?,?)').run(requestId,JSON.stringify(result));
    db.exec('COMMIT');
    return result;
  } catch (error) {
    try { db.exec('ROLLBACK'); } catch {}
    throw error;
  } finally { db.close(); }
}
function addPayment(db,kind,id,total,value,method) {
  const amount = value ? paisa(value,'পরিশোধ') : 0;
  if (!amount) return;
  const column = kind+'_id';
  const paid = db.prepare('SELECT COALESCE(SUM(amount_paisa),0) AS n FROM payments WHERE '+column+'=?').get(id).n;
  if (paid+amount > total) throw Error('পরিশোধ বকেয়ার বেশি।');
  db.prepare('INSERT INTO payments('+column+',amount_paisa,method,created_at) VALUES (?,?,?,?)').run(id,amount,choice(method || 'Cash',methods,'মাধ্যম'),now());
}
