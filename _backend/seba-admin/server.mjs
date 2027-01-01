import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { businessData, initialize, mutate } from './business.mjs';
import { initializeAuth, login, session, logout, createUser, listUsers, setUserActive, resetUserPassword, setAvatar, getAvatar, isOwner } from './auth.mjs';
import { publicContent } from './content.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const existingWorkData = path.resolve(here, '..', '..', '..', 'data');
const data = process.env.SEBA_DATA_DIR || (existsSync(existingWorkData) ? existingWorkData : path.join(here, '..', 'data'));
const adminFile = path.join(data, 'admin.sqlite');
const legacyFile = path.join(data, 'seba.sqlite');
const files = new Map([
  ['/admin/', ['index.html', 'text/html; charset=utf-8']],
  ['/admin/login', ['login.html', 'text/html; charset=utf-8']],
  ['/admin/login/', ['login.html', 'text/html; charset=utf-8']],
  ['/admin/login.js', ['login.js', 'text/javascript; charset=utf-8']],
  ['/admin/theme.js', ['theme.js', 'text/javascript; charset=utf-8']],
  ['/admin/language.js', ['language.js', 'text/javascript; charset=utf-8']],
  ['/admin/favicon.svg', ['favicon.svg', 'image/svg+xml']],
  ['/admin/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/admin/business-ui.js', ['business-ui.js', 'text/javascript; charset=utf-8']],
  ['/admin/style.css', ['style.css', 'text/css; charset=utf-8']]
]);
const cookieName = 'seba_admin_session';
const publicSiteOrigin = new URL(process.env.SEBA_PUBLIC_ORIGIN || 'https://ahmadsayem99-eng.github.io').origin;
const sessionHours = 8;
const attempts = new Map();
const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' });
function dateKey(value) {
  const d = new Date(value);
  if (!Number.isFinite(d.getTime())) return '';
  const p = Object.fromEntries(day.formatToParts(d).map(x => [x.type, x.value]));
  return p.year + '-' + p.month + '-' + p.day;
}
function snapshot() {
  if (existsSync(adminFile)) {
    const db = new DatabaseSync(adminFile, { readOnly: true });
    try {
      const products = db.prepare('SELECT p.*, c.name AS category FROM products p LEFT JOIN categories c ON c.id=p.category_id ORDER BY p.id DESC').all();
      const sales = db.prepare("SELECT * FROM sales WHERE status='confirmed' ORDER BY created_at DESC").all();
      const repairs = db.prepare('SELECT id, job_number, status, received_at, parts_cost_paisa, service_charge_paisa FROM repair_jobs ORDER BY received_at DESC').all();
      const payments = db.prepare('SELECT sale_id, repair_id, amount_paisa FROM payments').all();
      const customers = db.prepare('SELECT COUNT(*) AS n FROM customers').get().n;
      const paid = new Map();
      for (const p of payments) if (p.sale_id != null) paid.set(p.sale_id, (paid.get(p.sale_id) || 0) + p.amount_paisa);
      const today = dateKey(new Date());
      const monthly = new Map();
      for (const s of sales) {
        const month = dateKey(s.created_at).slice(0, 7);
        if (month) monthly.set(month, (monthly.get(month) || 0) + s.total_paisa);
      }
      const unknownCost = products.some(p => p.stock > 0 && p.purchase_paisa == null);
      const due = sales.reduce((n, s) => n + Math.max(0, s.total_paisa - (paid.get(s.id) || 0)), 0);
      const repairPaid = new Map();
      for (const p of payments) if (p.repair_id != null) repairPaid.set(p.repair_id,(repairPaid.get(p.repair_id)||0)+p.amount_paisa);
      const repairDue = repairs.filter(r=>r.status!=='Cancelled').reduce((n,r)=>n+Math.max(0,r.parts_cost_paisa+r.service_charge_paisa-(repairPaid.get(r.id)||0)),0);
      return {
        source: 'admin', products, customers, salesCount: sales.length,
        salesTotal: sales.reduce((n,s) => n+s.total_paisa,0),
        todaySales: sales.filter(s => dateKey(s.created_at) === today).reduce((n,s) => n+s.total_paisa,0),
        inventoryValue: unknownCost ? null : products.reduce((n,p) => n+p.stock*(p.purchase_paisa || 0),0),
        salesDue: due, pendingPayments:due+repairDue, activeRepairs: repairs.filter(r => !['Delivered','Cancelled'].includes(r.status)).length,
        completedRepairs: repairs.filter(r => r.status === 'Delivered').length,
        recentSales: sales.slice(0, 8), recentRepairs: repairs.slice(0, 8),
        monthly: [...monthly].sort(([a],[b]) => a.localeCompare(b))
      };
    } finally { db.close(); }
  }
  if (!existsSync(legacyFile)) return {
    source:'uninitialized', products:[], customers:0, salesCount:0, salesTotal:0,
    todaySales:0, inventoryValue:0, salesDue:0, pendingPayments:0,
    activeRepairs:0, completedRepairs:0, recentSales:[], recentRepairs:[], monthly:[]
  };
  const db = new DatabaseSync(legacyFile, { readOnly: true });
  try {
    const products = db.prepare('SELECT p.id, p.data FROM products p ORDER BY p.id DESC').all().map(r => {
      const p = JSON.parse(r.data);
      return { id:r.id, name:p.name, category:p.category, brand:p.brand, model:p.model, stock:p.stock,
        selling_paisa:Number.isFinite(p.price) ? Math.round(p.price*100) : null,
        purchase_paisa:Number.isFinite(p.purchasePrice) ? Math.round(p.purchasePrice*100) : null,
        minimum_stock:Number.isInteger(p.minimumStock) ? p.minimumStock : null };
    });
    return { source:'legacy', products, customers:null, salesCount:null, salesTotal:null,
      inventoryValue:null, salesDue:null, activeRepairs:null, completedRepairs:null,
      recentSales:[], recentRepairs:[], monthly:[] };
  } finally { db.close(); }
}
function json(res,status,body) {
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify(body));
}
function readBody(req, limit=100000) {
  return new Promise((resolve,reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (Buffer.byteLength(body) > limit) { reject(Object.assign(Error('অনুরোধ বড় হয়ে গেছে।'), {status:413})); req.destroy(); }
    });
    req.on('end', () => { try { resolve(JSON.parse(body || '{}')); } catch { reject(Object.assign(Error('অনুরোধের তথ্য সঠিক JSON নয়।'), {status:400})); } });
    req.on('error', reject);
  });
}
function getCookie(req) {
  const item = String(req.headers.cookie || '').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='));
  try { return item ? decodeURIComponent(item.slice(cookieName.length+1)) : ''; } catch { return ''; }
}
function setCookie(res, token, maxAge) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${cookieName}=${encodeURIComponent(token)}; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`);
}
function clearCookie(res) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${cookieName}=; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=0${secure}`);
}
function csrfAllowed(req) {
  if (req.headers['x-seba-request'] !== '1') return false;
  const origin = req.headers.origin;
  if (!origin) return true;
  try { return new URL(origin).host === req.headers.host; } catch { return false; }
}
function limited(req) {
  const key = String(req.socket.remoteAddress || 'unknown');
  const now = Date.now();
  const recent = (attempts.get(key) || []).filter(time => now - time < 15 * 60 * 1000);
  if (recent.length >= 10) { attempts.set(key, recent); return true; }
  recent.push(now); attempts.set(key, recent); return false;
}
function localOnly(req) {
  if (process.env.NODE_ENV === 'production') return false;
  const ip=String(req.socket.remoteAddress || '');
  return ip==='127.0.0.1' || ip==='::1' || ip==='::ffff:127.0.0.1';
}
function safeStaffData(body) {
  const omitCost = row => { if (row && typeof row === 'object') delete row.purchase_paisa; return row; };
  body.products = (body.products || []).map(omitCost);
  body.purchases = []; body.purchase_items = []; body.suppliers = []; body.staff = [];
  body.expenses = []; body.events = []; body.settings = null;
  body.payments = (body.payments || []).filter(row => row.purchase_id == null);
  body.repair_jobs = (body.repair_jobs || []).map(row => { delete row.parts_cost_paisa; return row; });
  body.sale_items = (body.sale_items || []).map(row => { delete row.unit_cost_paisa; return row; });
  return body;
}
const staffModules = new Set(['dashboard','products','customers','repairs','services','invoices','pos']);
const staffSaveEntities = new Set(['customers','repair_jobs']);
function staffOperationAllowed(request) {
  if (request.action === 'sale') return true;
  if (request.action === 'payment') return ['sale','repair'].includes(request.values?.kind);
  return request.action === 'save' && staffSaveEntities.has(request.entity);
}

await initializeAuth(data);
const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
  if (process.env.NODE_ENV === 'production') res.setHeader('Strict-Transport-Security','max-age=31536000; includeSubDomains');
  const pathname = new URL(req.url, 'http://localhost').pathname;
  if (pathname === '/api/content' && ['GET','OPTIONS'].includes(req.method)) {
    const origin = req.headers.origin;
    if (origin && origin !== publicSiteOrigin) return json(res,403,{error:'এই origin থেকে public content পড়া যাবে না।'});
    if (origin) { res.setHeader('Access-Control-Allow-Origin',publicSiteOrigin); res.setHeader('Vary','Origin'); }
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods','GET, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers','Content-Type');
      res.writeHead(204); return res.end();
    }
    try {
      const content = publicContent(data);
      if (!content) return json(res,503,{error:'প্রকাশিত website content এখনো প্রস্তুত নয়।'});
      return json(res,200,content);
    } catch { return json(res,500,{error:'Website content পড়া যায়নি।'}); }
  }
  const token = getCookie(req);
  let user = null;
  try { user = session(data, token); } catch {}

  if (pathname === '/admin/api/login' && req.method === 'POST') {
    if (!csrfAllowed(req)) return json(res,403,{error:'অনুরোধটি গ্রহণ করা হয়নি। পৃষ্ঠাটি রিফ্রেশ করে আবার চেষ্টা করুন।'});
    if (limited(req)) return json(res,429,{error:'অনেকবার চেষ্টা হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।'});
    try {
      const body = await readBody(req, 5000);
      const result = await login(data, body.email, body.password);
      if (!result) return json(res,401,{error:'ইমেইল বা পাসওয়ার্ড সঠিক নয়।'});
      setCookie(res,result.token,sessionHours*60*60);
      return json(res,200,{user:result.user});
    } catch (error) { return json(res,error.status || 400,{error:error.message || 'লগইন সম্পন্ন হয়নি।'}); }
  }
  if (pathname === '/admin/api/logout' && req.method === 'POST') {
    if (!csrfAllowed(req)) return json(res,403,{error:'অনুরোধটি গ্রহণ করা হয়নি।'});
    try { logout(data,token); } catch {}
    clearCookie(res); return json(res,200,{ok:true});
  }
  if (pathname === '/admin/api/session' && req.method === 'GET') {
    if (user) return json(res,200,{user});
    if (localOnly(req) && listUsers(data).length===0) return json(res,200,{setupRequired:true});
    return json(res,401,{error:'লগইন প্রয়োজন।'});
  }
  if (pathname === '/admin/api/setup' && req.method === 'POST') {
    if (!localOnly(req)) return json(res,404,{error:'পাওয়া যায়নি।'});
    if (!csrfAllowed(req)) return json(res,403,{error:'অনুরোধটি গ্রহণ করা হয়নি।'});
    try {
      if (listUsers(data).length) return json(res,409,{error:'Admin অ্যাকাউন্ট ইতিমধ্যে তৈরি হয়েছে।'});
      const body=await readBody(req,10000);
      if (body.password!==body.confirmPassword) return json(res,400,{error:'দুইবার একই পাসওয়ার্ড লিখুন।'});
      const account=await createUser(data,{email:body.email,name:body.name,role:'admin',password:body.password});
      const result=await login(data,account.email,body.password);
      setCookie(res,result.token,sessionHours*60*60);
      return json(res,201,{user:result.user});
    } catch (error) { return json(res,400,{error:error.message || 'Admin অ্যাকাউন্ট তৈরি হয়নি।'}); }
  }
  if (pathname.startsWith('/admin/api/')) {
    if (!user) return json(res,401,{error:'লগইন প্রয়োজন।'});
    if (req.method === 'POST' && !csrfAllowed(req)) return json(res,403,{error:'অনুরোধটি গ্রহণ করা হয়নি।'});
    if (pathname === '/admin/api/users') {
      if (!isOwner(user)) return json(res,403,{error:'কর্মী অ্যাকাউন্ট শুধু মালিক পরিচালনা করতে পারবেন।'});
      try {
        if (req.method === 'GET') return json(res,200,{users:listUsers(data)});
        if (req.method === 'POST') return json(res,201,{user:await createUser(data,await readBody(req,10000))});
        if (req.method === 'PATCH') {
          const body=await readBody(req,5000);
          if (Number(body.id)===user.id && !body.active) return json(res,400,{error:'নিজের অ্যাকাউন্ট বন্ধ করা যাবে না।'});
          setUserActive(data,body.id,Boolean(body.active)); return json(res,200,{ok:true});
        }
        return json(res,405,{error:'এই পদ্ধতি সমর্থিত নয়।'});
      } catch (error) { return json(res,400,{error:error.message || 'অ্যাকাউন্ট পরিবর্তন হয়নি।'}); }
    }
    if (pathname === '/admin/api/profile/avatar' && req.method==='GET') {
      try {
        const avatar=getAvatar(data,user.id);
        if (!avatar?.avatar_data || !['image/png','image/jpeg','image/webp'].includes(avatar.avatar_type)) return json(res,404,{error:'প্রোফাইল ছবি নেই।'});
        res.writeHead(200,{'Content-Type':avatar.avatar_type,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});
        return res.end(avatar.avatar_data);
      } catch { return json(res,500,{error:'প্রোফাইল ছবি পড়া যায়নি।'}); }
    }
    if (pathname === '/admin/api/profile/avatar' && req.method==='POST') {
      try {
        const body=await readBody(req,2600000);
        const match=String(body.image || '').match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
        if (!match) return json(res,400,{error:'PNG, JPEG বা WebP ছবি দিন।'});
        const bytes=Buffer.from(match[2],'base64'), type=match[1];
        if (!bytes.length || bytes.length>1800000) return json(res,413,{error:'ছবির আকার ১.৮ MB-এর মধ্যে রাখুন।'});
        const valid=type==='image/png' ? bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
          : type==='image/jpeg' ? bytes[0]===0xff && bytes[1]===0xd8 && bytes[2]===0xff
          : bytes.toString('ascii',0,4)==='RIFF' && bytes.toString('ascii',8,12)==='WEBP';
        if (!valid) return json(res,400,{error:'ছবির ফাইলটি যাচাই করা যায়নি।'});
        setAvatar(data,user.id,type,bytes);
        return json(res,200,{ok:true});
      } catch (error) { return json(res,error.status || 400,{error:error.message || 'ছবি সংরক্ষণ হয়নি।'}); }
    }
    const resetMatch=pathname.match(/^\/admin\/api\/users\/(\d+)\/password$/);
    if (resetMatch && req.method==='POST') {
      if (!isOwner(user)) return json(res,403,{error:'কর্মীর পাসওয়ার্ড শুধু মালিক বদলাতে পারবেন।'});
      try { const body=await readBody(req,5000); await resetUserPassword(data,resetMatch[1],body.password); return json(res,200,{ok:true}); }
      catch (error) { return json(res,400,{error:error.message || 'পাসওয়ার্ড বদলানো যায়নি।'}); }
    }
    if (pathname === '/admin/api/business' && req.method === 'GET') {
      try { const body=businessData(data); return json(res,200,user.role==='staff' ? safeStaffData(body) : body); }
      catch { return json(res,500,{error:'ব্যবসার ডেটা পড়া যায়নি।'}); }
    }
    if (pathname === '/admin/api/operation' && req.method === 'POST') {
      try {
        const request = await readBody(req);
        if (request.action === 'initialize' && user.role !== 'admin') return json(res,403,{error:'এই কাজটি শুধু Admin করতে পারবেন।'});
        if (user.role === 'staff' && !staffOperationAllowed(request)) return json(res,403,{error:'এই কাজের অনুমতি আপনার নেই।'});
        if (user.role === 'staff' && request.action === 'sale') request.values = {...request.values,discount:0};
        if (user.role === 'staff' && request.action === 'save' && request.entity === 'repair_jobs') {
          let previous=null;
          if (request.id && existsSync(adminFile)) {
            const db=new DatabaseSync(adminFile,{readOnly:true});
            try { previous=db.prepare('SELECT parts_cost_paisa,service_charge_paisa FROM repair_jobs WHERE id=?').get(Number(request.id)); }
            finally { db.close(); }
          }
          request.values = {...request.values,
            parts_cost_paisa: previous ? previous.parts_cost_paisa / 100 : 0,
            service_charge_paisa: previous ? previous.service_charge_paisa / 100 : 0};
        }
        const result = request.action === 'initialize' ? initialize(data) : mutate(data,request);
        return json(res,200,result);
      } catch (error) { return json(res,error.status || 400,{error:error.message || 'কাজটি সম্পন্ন হয়নি।'}); }
    }
    if (req.method !== 'GET') return json(res,405,{error:'এই পদ্ধতি সমর্থিত নয়।'});
    if (pathname === '/admin/api/overview') {
      try {
        const body = snapshot();
        if (user.role === 'staff') {
          for (const key of ['salesCount','salesTotal','todaySales','inventoryValue','salesDue','pendingPayments','monthly','recentSales']) delete body[key];
          body.products = body.products.map(p=>{ const {purchase_paisa,...rest}=p; return rest; });
          body.recentRepairs = body.recentRepairs.map(r=>{ delete r.parts_cost_paisa; delete r.service_charge_paisa; return r; });
        }
        return json(res,200,body);
      } catch { return json(res,500,{error:'ডেটাবেস পড়া যায়নি।'}); }
    }
    return json(res,404,{error:'পাওয়া যায়নি।'});
  }
  if (req.method !== 'GET') { res.writeHead(405); res.end(); return; }
  if (pathname === '/admin') { res.writeHead(302, { Location:'/admin/' }); res.end(); return; }
  if (pathname === '/admin/' && !user) { res.writeHead(302,{Location:'/admin/login'}); res.end(); return; }
  if (pathname === '/admin/login' && user) { res.writeHead(302,{Location:'/admin/'}); res.end(); return; }
  const file = files.get(pathname);
  if (!file) { res.writeHead(404); res.end(); return; }
  try {
    res.writeHead(200, { 'Content-Type':file[1], 'Cache-Control':'no-store' });
    res.end(readFileSync(path.join(here, file[0])));
  } catch { res.end(); }
});

const port = Number(process.env.PORT || process.env.SEBA_ADMIN_PORT || 3001);
const host = process.env.SEBA_ADMIN_HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');
server.listen(port, host, () => console.log('SEBA Admin listening on ' + host + ':' + port + ' (session login required)'));
