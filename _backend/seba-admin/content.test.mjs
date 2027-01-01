import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync,rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { initialize,mutate } from './business.mjs';
import { migrateContent,publicContent } from './content.mjs';

test('published website content follows admin changes',()=>{
  const dir=mkdtempSync(path.join(os.tmpdir(),'seba-content-test-'));
  try {
    const legacy=new DatabaseSync(path.join(dir,'seba.sqlite'));
    legacy.exec('CREATE TABLE products(id INTEGER PRIMARY KEY,data TEXT NOT NULL)');
    legacy.close();
    initialize(dir);
    const db=new DatabaseSync(path.join(dir,'admin.sqlite'));
    migrateContent(db); db.close();
    let n=0;
    const save=(entity,values,id)=>mutate(dir,{action:'save',entity,values,id,request_id:'op-'+(++n)}).id;
    const category=save('categories',{name:'Laptop',visible:1,sort_order:1});
    const product=save('products',{name:'Laptop A',category_id:category,selling_paisa:1000,active:1,publication:'Published'});
    assert.equal(publicContent(dir).products[0].name,'Laptop A');
    save('products',{name:'Laptop B',category_id:category,selling_paisa:1200,active:1,publication:'Published'},product);
    assert.equal(publicContent(dir).products[0].selling_paisa,120000);
    save('products',{name:'Laptop B',category_id:category,selling_paisa:1200,active:1,publication:'Draft'},product);
    assert.equal(publicContent(dir).products.length,0);
    const sc=save('service_categories',{name:'Repair',visible:1});
    save('services',{name:'Laptop repair',category_id:sc,publication:'Published'});
    assert.equal(publicContent(dir).services[0].name,'Laptop repair');
    save('categories',{name:'Laptop',visible:0,sort_order:1},category);
    assert.equal(publicContent(dir).categories.length,0);
  } finally { rmSync(dir,{recursive:true,force:true}); }
});
