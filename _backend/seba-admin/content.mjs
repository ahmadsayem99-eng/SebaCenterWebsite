import { DatabaseSync } from 'node:sqlite';
import { existsSync } from 'node:fs';
import path from 'node:path';

export function migrateContent(db) {
  const columns = {
    products: { publication:"TEXT NOT NULL DEFAULT 'Draft' CHECK(publication IN ('Published','Draft','Archived'))" },
    categories: { description:'TEXT', image:'TEXT', visible:'INTEGER NOT NULL DEFAULT 1', sort_order:'INTEGER NOT NULL DEFAULT 0' },
    business_settings: { whatsapp:'TEXT', hours:'TEXT', social:'TEXT', introduction:'TEXT', about:'TEXT', banner:'TEXT' }
  };
  for (const [table,fields] of Object.entries(columns)) {
    const existing=new Set(db.prepare('PRAGMA table_info('+table+')').all().map(x=>x.name));
    for (const [name,type] of Object.entries(fields)) if (!existing.has(name)) {
      db.exec('ALTER TABLE '+table+' ADD COLUMN '+name+' '+type);
      if (table==='products' && name==='publication') db.exec("UPDATE products SET publication='Published' WHERE active=1");
    }
  }
  db.exec(`CREATE TABLE IF NOT EXISTS service_categories (
    id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, description TEXT, visible INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY, name TEXT NOT NULL, category_id INTEGER REFERENCES service_categories(id),
    description TEXT, image TEXT, charge_paisa INTEGER CHECK(charge_paisa >= 0),
    publication TEXT NOT NULL DEFAULT 'Draft' CHECK(publication IN ('Published','Draft','Archived'))
  );`);
}

export function publicContent(data) {
  const file=path.join(data,'admin.sqlite');
  if (!existsSync(file)) return null;
  const db=new DatabaseSync(file,{readOnly:true});
  try {
    const categories=db.prepare('SELECT id,name,description,image,sort_order FROM categories WHERE visible=1 ORDER BY sort_order,id').all();
    const serviceCategories=db.prepare('SELECT id,name,description,sort_order FROM service_categories WHERE visible=1 ORDER BY sort_order,id').all();
    const products=db.prepare(`SELECT p.id,p.name,p.brand,p.model,p.selling_paisa,p.stock,p.description,p.image,p.category_id,c.name AS category
      FROM products p LEFT JOIN categories c ON c.id=p.category_id
      WHERE p.active=1 AND p.publication='Published' AND (p.category_id IS NULL OR c.visible=1) ORDER BY p.id DESC`).all();
    const services=db.prepare(`SELECT s.id,s.name,s.category_id,s.description,s.image,s.charge_paisa
      FROM services s LEFT JOIN service_categories c ON c.id=s.category_id
      WHERE s.publication='Published' AND (s.category_id IS NULL OR c.visible=1) ORDER BY s.id DESC`).all();
    const settings=db.prepare('SELECT name,phone,address,whatsapp,hours,social,introduction,about,banner FROM business_settings WHERE id=1').get() || null;
    return {categories,serviceCategories,products,services,settings};
  } finally { db.close(); }
}
