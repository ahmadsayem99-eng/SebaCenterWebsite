import { DatabaseSync } from 'node:sqlite';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { migrateContent } from './content.mjs';
import { categories } from '../public/ui.js';
import { services, business } from '../seo-content.mjs';
const here=path.dirname(fileURLToPath(import.meta.url));
const data=process.env.SEBA_DATA_DIR || path.join(here,'..','data');
const file=path.join(data,'admin.sqlite');
if (!existsSync(file)) throw Error('Initialize admin.sqlite first.');
const db=new DatabaseSync(file);
try {
  const hadServices=!!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='services'").get();
  const emptyCategories=db.prepare('SELECT COUNT(*) AS n FROM categories').get().n===0;
  db.exec('BEGIN IMMEDIATE');
  migrateContent(db);
  if (emptyCategories) {
    const add=db.prepare('INSERT INTO categories(name,sort_order) VALUES (?,?)');
    categories.forEach(([,name,bn],i)=>add.run(name+' · '+bn,i));
  }
  if (!hadServices) {
    const category=Number(db.prepare('INSERT INTO service_categories(name) VALUES (?)').run('Servicing & Repair').lastInsertRowid);
    const add=db.prepare("INSERT INTO services(name,category_id,description,publication) VALUES (?,?,?,'Published')");
    for (const [,name,,description] of services) add.run(name,category,description);
  }
  db.prepare('INSERT OR IGNORE INTO business_settings(id,name,phone,address) VALUES (1,?,?,?)')
    .run(business.name,business.phone,business.street+', '+business.city+'-'+business.postal+', Bangladesh.');
  db.prepare('UPDATE business_settings SET social=COALESCE(social,?) WHERE id=1').run('https://www.facebook.com/sayemmb/');
  if (!hadServices) db.prepare('UPDATE business_settings SET whatsapp=COALESCE(whatsapp,?), introduction=COALESCE(introduction,?), about=COALESCE(about,?) WHERE id=1')
    .run(business.whatsapp,'ল্যাপটপ, ডেস্কটপ, হার্ডওয়্যার ও কম্পিউটার সার্ভিসিং।','কম্পিউটার বিক্রয়, অ্যাক্সেসরিজ, মাদারবোর্ড রিপেয়ার এবং কাস্টম পিসি তৈরির সেবা প্রদান করা হয়।');
  db.exec('COMMIT');
  console.log('Website content tables and columns are ready.');
} catch(error) { try {db.exec('ROLLBACK');} catch {} throw error; }
finally { db.close(); }
