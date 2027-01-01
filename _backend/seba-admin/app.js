const modules = [
  ['dashboard','ড্যাশবোর্ড','◫'], ['products','পণ্য','▣'], ['categories','ক্যাটাগরি','▦'],
  ['inventory','ইনভেন্টরি','▤'], ['pos','সেলস ও POS','▥'], ['customers','গ্রাহক','♙'],
  ['suppliers','সরবরাহকারী','♧'], ['purchases','ক্রয়','↓'], ['repairs','রিপেয়ার ও সার্ভিস','⚒'],
  ['services','ওয়েবসাইটের সেবা','▤'],
  ['invoices','ইনভয়েস','▧'], ['accounts','হিসাব ও খরচ','৳'], ['reports','রিপোর্ট','▥'],
  ['users','অ্যাকাউন্ট','♙'], ['logs','কার্যক্রমের ইতিহাস','≡'], ['settings','সেটিংস','⚙']
];
const content = document.querySelector('#content');
const navigation = document.querySelector('#navigation');
const layout = document.querySelector('.layout');
let data, current = 'dashboard', page = 1, query = '', sort = 'name', actor;
const allowedStaff = new Set(['dashboard','products','customers','repairs','services','invoices','pos']);
const visibleModules = () => actor?.role === 'admin'
  ? modules.filter(([id]) => id !== 'users' || actor.isOwner)
  : modules.filter(([id]) => allowedStaff.has(id));
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = value => value == null ? '—' : '৳ ' + new Intl.NumberFormat('en-BD',{maximumFractionDigits:2}).format(value/100);
const number = value => value == null ? '—' : new Intl.NumberFormat('en-BD').format(value);
const empty = text => '<p class="empty">' + escape(text) + '</p>';
function nav() {
  navigation.innerHTML = visibleModules().map(([id,label,icon]) => '<button data-module="' + id + '" class="' + (id === current ? 'selected' : '') + '" ' + (id === current ? 'aria-current="page"' : '') + '><span class="nav-icon" aria-hidden="true">' + icon + '</span><span class="nav-label">' + label + '</span></button>').join('');
}
function card(label, value) {
  return '<article class="stat"><span>' + label + '</span><strong>' + value + '</strong></article>';
}
function panel(title, body) { return '<section class="panel"><h2>' + title + '</h2>' + body + '</section>'; }
function dashboard() {
  if (data.source === 'uninitialized') {
    content.innerHTML = '<div class="heading"><div><h1>ড্যাশবোর্ড সেটআপ</h1><p>ব্যবসার ডেটাবেস এখনো তৈরি হয়নি</p></div></div>' +
      '<section class="panel"><h2>প্রথমবার চালু করুন</h2><p>আগের পণ্য ডেটাবেস থাকলে পণ্যগুলো আমদানি হবে। না থাকলে খালি ডেটাবেস তৈরি হবে।</p>' +
      '<p class="notice">আপনার পুরোনো ডেটাবেস অন্য ফোল্ডারে থাকলে আগে সেটি প্রকল্পের data ফোল্ডারে seba.sqlite নামে রাখুন।</p>' +
      '<button class="primary" id="initialize">ডেটাবেস চালু করুন</button></section>';
    document.querySelector('#initialize').onclick = async e => {
      const button = e.currentTarget;
      button.disabled = true;
      button.textContent = 'তৈরি হচ্ছে…';
      try {
        const response = await fetch('/admin/api/operation', {method:'POST',headers:{'Content-Type':'application/json','X-SEBA-Request':'1'},
          body:JSON.stringify({action:'initialize',request_id:crypto.randomUUID()})});
        if (!response.ok) throw Error();
        await load();
      } catch {
        button.disabled = false;
        button.textContent = 'আবার চেষ্টা করুন';
        const notice = document.createElement('p');
        notice.className = 'notice';
        notice.textContent = 'ডেটাবেস তৈরি হয়নি। ডেটা ফোল্ডার ও সার্ভারের ত্রুটি পরীক্ষা করুন।';
        button.after(notice);
      }
    };
    return;
  }
  const low = data.products.filter(p => p.minimum_stock != null && p.stock <= p.minimum_stock);
  const chart = data.monthly.length ? data.monthly.map(([month,amount]) => {
    const max = Math.max(...data.monthly.map(x => x[1]), 1);
    return '<div class="bar-row"><span>' + escape(month) + '</span><div class="track"><i style="width:' + (amount/max*100) + '%"></i></div><b>' + money(amount) + '</b></div>';
  }).join('') : empty(data.source === 'legacy' ? 'বিক্রির হিসাবের ডেটাবেস এখনো চালু হয়নি।' : 'এখনো বিক্রির রেকর্ড নেই।');
  const productRows = low.length ? '<ul class="rows">' + low.map(p => '<li>' + escape(p.name) + '<b>' + number(p.stock) + '</b></li>').join('') + '</ul>' : empty('সীমা অনুযায়ী কম স্টকের রেকর্ড নেই।');
  const sales = data.recentSales.length ? '<ul class="rows">' + data.recentSales.map(s => '<li>' + escape(s.invoice) + '<b>' + money(s.total_paisa) + '</b></li>').join('') + '</ul>' : empty('বিক্রির রেকর্ড নেই।');
  const repairs = data.recentRepairs.length ? '<ul class="rows">' + data.recentRepairs.map(r => '<li>' + escape(r.job_number) + '<b>' + escape(r.status) + '</b></li>').join('') + '</ul>' : empty('রিপেয়ার জবের রেকর্ড নেই।');
  content.innerHTML = '<div class="heading"><div><h1>ড্যাশবোর্ড</h1><p>ব্যবসার বর্তমান সারাংশ</p></div><button class="primary" id="refresh">রিফ্রেশ</button></div>' +
    (data.source === 'legacy' ? '<p class="notice">বর্তমান SQLite পণ্য তালিকা দেখানো হচ্ছে। বিক্রি, গ্রাহক ও রিপেয়ারের নতুন হিসাব এখনো চালু হয়নি।</p>' : '') +
    '<div class="stats">' + card('মোট পণ্য',number(data.products.length)) + card('মোট গ্রাহক',number(data.customers)) +
    card('মোট বিক্রি',money(data.salesTotal)) + card('আজকের বিক্রি',money(data.todaySales)) +
    card('স্টকের ক্রয়মূল্য',money(data.inventoryValue)) + card('মোট বকেয়া',money(data.pendingPayments ?? data.salesDue)) +
    card('সক্রিয় রিপেয়ার',number(data.activeRepairs)) + card('ডেলিভারি সম্পন্ন',number(data.completedRepairs)) + '</div>' +
    '<div class="panels">' + panel('মাসিক বিক্রি',chart) + panel('আয়ের সারাংশ','<p class="summary">' + money(data.salesTotal) + '</p><p>নিশ্চিত বিক্রির মোট মূল্য।</p>') +
    panel('সাম্প্রতিক বিক্রি',sales) + panel('সাম্প্রতিক রিপেয়ার',repairs) + panel('কম স্টক',productRows) +
    panel('দ্রুত তথ্য যোগ','<p>উপরের নীল বোতামগুলো চাপলে সংশ্লিষ্ট ফর্ম খুলবে।</p>') + '</div>';
  document.querySelector('#refresh').onclick = load;
}
function products() {
  content.innerHTML = '<div class="heading"><div><h1>পণ্য</h1><p>বর্তমান পণ্য তালিকা · শুধু দেখার সুবিধা</p></div></div>' +
    '<section class="panel"><div class="filters"><label>খুঁজুন<input id="search" placeholder="নাম বা ক্যাটাগরি" value="' + escape(query) + '"></label>' +
    '<label>সাজান<select id="sort"><option value="name">নাম</option><option value="price">বিক্রয়মূল্য</option><option value="stock">স্টক</option></select></label></div><div id="product-table"></div></section>';
  const search = document.querySelector('#search'), order = document.querySelector('#sort');
  order.value = sort;
  search.oninput = () => { query = search.value; page = 1; table(); };
  order.onchange = () => { sort = order.value; page = 1; table(); };
  table();
}
function table() {
  const rows = data.products.filter(p => [p.name,p.category,p.brand,p.model].some(x => String(x || '').toLowerCase().includes(query.toLowerCase())));
  rows.sort((a,b) => sort === 'name' ? String(a.name).localeCompare(String(b.name)) : sort === 'price' ? (a.selling_paisa ?? 0)-(b.selling_paisa ?? 0) : a.stock-b.stock);
  const pages = Math.max(1,Math.ceil(rows.length/20));
  page = Math.min(page,pages);
  const body = rows.slice((page-1)*20,page*20).map(p => '<tr><td>' + escape(p.name) + '</td><td>' + escape(p.category) + '</td><td>' + money(p.selling_paisa) + '</td><td>' + number(p.stock) + '</td></tr>').join('');
  document.querySelector('#product-table').innerHTML = rows.length ? '<div class="table-wrap"><table><thead><tr><th>পণ্য</th><th>ক্যাটাগরি</th><th>মূল্য</th><th>স্টক</th></tr></thead><tbody>' + body + '</tbody></table></div><div class="pager"><button data-page="prev" ' + (page === 1 ? 'disabled' : '') + '>আগের</button><span>' + page + ' / ' + pages + '</span><button data-page="next" ' + (page === pages ? 'disabled' : '') + '>পরের</button></div>' : empty('কোনো পণ্য পাওয়া যায়নি।');
}
function render() {
  if (actor?.role === 'staff' && !allowedStaff.has(current)) current = 'dashboard';
  document.querySelector('#session-label').textContent = actor.name + ' · ' + (actor.role === 'admin' ? 'Admin' : 'Staff');
  document.querySelectorAll('[data-quick]').forEach(button => { button.hidden = actor.role === 'staff' && !['sale','repair_jobs'].includes(button.dataset.quick); });
  nav();
  if (!data) return;
  if (current === 'dashboard') { delete content.dataset.business; content.onclick=null; dashboard(); }
  else if (current === 'users') accounts();
  else showBusiness(current,content,modules.find(x=>x[0]===current)?.[1] || '',load);
}
async function accounts() {
  content.innerHTML = '<div class="heading"><div><h1>অনুমোদিত অ্যাকাউন্ট</h1><p>অফিসের অনুমোদিত Admin ও Staff-এর লগইন পরিচালনা করুন।</p></div></div>' +
    '<section class="panel"><h2>নতুন কর্মীকে প্রবেশাধিকার দিন</h2><form id="account-form" class="account-form"><label>নাম<input name="name" required maxlength="100"></label><label>ইমেইল<input name="email" type="email" required maxlength="190"></label><label>ভূমিকা<select name="role"><option value="staff">Staff — বিক্রি ও রিপেয়ার</option><option value="admin">Admin — পূর্ণ ব্যবস্থাপনা</option></select></label><label>অস্থায়ী পাসওয়ার্ড<input name="password" type="password" minlength="12" maxlength="256" autocomplete="new-password" required></label><button class="primary" type="submit">অ্যাকাউন্ট তৈরি</button><p id="account-message" role="status"></p></form></section>' +
    '<section class="panel account-list"><h2>অ্যাকাউন্ট তালিকা</h2><div id="accounts-table">লোড হচ্ছে…</div></section>';
  const form = document.querySelector('#account-form'), message = document.querySelector('#account-message');
  async function refreshAccounts() {
    const response = await fetch('/admin/api/users');
    if (!response.ok) throw Error('অ্যাকাউন্ট তালিকা পড়া যায়নি।');
    const body = await response.json();
    document.querySelector('#accounts-table').innerHTML = '<div class="table-wrap"><table><thead><tr><th>নাম</th><th>ইমেইল</th><th>ভূমিকা</th><th>অবস্থা</th><th>কাজ</th></tr></thead><tbody>' + body.users.map(u => '<tr><td>'+escape(u.name)+'</td><td>'+escape(u.email)+'</td><td>'+ (u.role==='admin'?'Admin':'Staff') +'</td><td>'+ (u.active?'সক্রিয়':'বন্ধ') +'</td><td><button class="minor" data-account-reset="'+u.id+'">পাসওয়ার্ড বদল</button> <button class="minor" data-account-toggle="'+u.id+'" data-active="'+(u.active?'0':'1')+'">'+(u.active?'প্রবেশ বন্ধ':'আবার চালু')+'</button></td></tr>').join('') + '</tbody></table></div>';
  }
  try { await refreshAccounts(); } catch (error) { message.textContent=error.message; }
  form.onsubmit = async event => {
    event.preventDefault();
    const button=form.querySelector('button'); button.disabled=true;
    try {
      const values=Object.fromEntries(new FormData(form));
      const response=await fetch('/admin/api/users',{method:'POST',headers:{'Content-Type':'application/json','X-SEBA-Request':'1'},body:JSON.stringify(values)});
      const result=await response.json(); if (!response.ok) throw Error(result.error);
      form.reset(); message.textContent='অ্যাকাউন্ট তৈরি হয়েছে। কর্মীকে ইমেইল ও অস্থায়ী পাসওয়ার্ড নিরাপদে দিন।';
      await refreshAccounts();
    } catch(error) { message.textContent=error.message || 'অ্যাকাউন্ট তৈরি হয়নি।'; }
    finally { button.disabled=false; }
  };
}
async function load() {
  content.innerHTML = '<p>ডেটা লোড হচ্ছে…</p>';
  try {
    const response = await fetch('/admin/api/overview');
    if (!response.ok) throw Error();
    data = await response.json();
    render();
  } catch {
    data = null;
    content.innerHTML = '<p class="notice">ডেটা লোড করা যায়নি।</p><button class="primary" id="retry">আবার চেষ্টা করুন</button>';
    document.querySelector('#retry').onclick = load;
  }
}
document.addEventListener('click', e => {
  const button = e.target.closest('button');
  if (!button) return;
  if (button.dataset.quick) { quickAction(button.dataset.quick,content,load); return; }
  if (button.dataset.module || button.dataset.go) {
    current = button.dataset.module || button.dataset.go;
    page = 1; query = ''; render();
    if (current === 'dashboard') load();
    if (matchMedia('(max-width: 760px)').matches) layout.classList.remove('open');
  }
  if (button.dataset.page) { page += button.dataset.page === 'next' ? 1 : -1; table(); }
  if (button.dataset.accountToggle) {
    fetch('/admin/api/users',{method:'PATCH',headers:{'Content-Type':'application/json','X-SEBA-Request':'1'},body:JSON.stringify({id:Number(button.dataset.accountToggle),active:button.dataset.active==='1'})})
      .then(async response=>{const result=await response.json();if(!response.ok)throw Error(result.error);return result;})
      .then(()=>accounts()).catch(error=>alert(error.message));
  }
  if (button.dataset.accountReset) {
    const password=prompt('নতুন কমপক্ষে ১২ অক্ষরের পাসওয়ার্ড লিখুন।');
    if (password !== null) fetch('/admin/api/users/'+button.dataset.accountReset+'/password',{method:'POST',headers:{'Content-Type':'application/json','X-SEBA-Request':'1'},body:JSON.stringify({password})})
      .then(async response=>{const result=await response.json();if(!response.ok)throw Error(result.error);alert('পাসওয়ার্ড বদলেছে। পুরোনো সেশন বন্ধ হয়েছে।');return result;})
      .catch(error=>alert(error.message));
  }
});
document.querySelector('#toggle').onclick = e => {
  const mobile = matchMedia('(max-width: 760px)').matches;
  layout.classList.toggle(mobile ? 'open' : 'collapsed');
  e.currentTarget.setAttribute('aria-expanded', String(mobile ? layout.classList.contains('open') : !layout.classList.contains('collapsed')));
};
async function start() {
  try {
    const response=await fetch('/admin/api/session');
    if (!response.ok) { location.replace('/admin/login'); return; }
    actor=(await response.json()).user;
    actor.initials=actor.name.split(/\s+/).filter(Boolean).slice(0,2).map(part=>part[0]).join('').toUpperCase() || 'S';
    window.sebaAdminProfile=actor;
    document.querySelectorAll('[data-quick]').forEach(button=>{
      if(actor.role==='staff' && !['customers','repair_jobs','sale'].includes(button.dataset.quick)) button.hidden=true;
    });
    const profileButton=document.querySelector('#profile-photo'), profileFile=document.querySelector('#profile-file');
    const profileImage=document.querySelector('#profile-image'), profileInitials=document.querySelector('#profile-initials');
    profileInitials.textContent=actor.initials;
    const refreshProfileImage=()=>{
      profileImage.hidden=false;
      profileImage.src='/admin/api/profile/avatar?v='+Date.now();
    };
    profileImage.onload=()=>{profileImage.hidden=false;profileInitials.hidden=true;};
    profileImage.onerror=()=>{profileImage.hidden=true;profileInitials.hidden=false;};
    refreshProfileImage();
    profileButton.onclick=()=>profileFile.click();
    profileFile.onchange=async()=>{
      const file=profileFile.files?.[0]; if(!file)return;
      if(file.size>1800000){alert('ছবির আকার ১.৮ MB-এর মধ্যে রাখুন।');profileFile.value='';return;}
      const reader=new FileReader();
      reader.onload=async()=>{
        try {
          const upload=await fetch('/admin/api/profile/avatar',{method:'POST',headers:{'Content-Type':'application/json','X-SEBA-Request':'1'},body:JSON.stringify({image:reader.result})});
          const result=await upload.json();if(!upload.ok)throw Error(result.error);
          refreshProfileImage();document.querySelectorAll('.modal-profile-image').forEach(image=>{image.src='/admin/api/profile/avatar?v='+Date.now();});
        } catch(error) { alert(error.message || 'ছবি আপলোড হয়নি।'); }
        finally { profileFile.value=''; }
      };
      reader.readAsDataURL(file);
    };
    document.querySelector('#logout').onclick=async()=>{
      await fetch('/admin/api/logout',{method:'POST',headers:{'X-SEBA-Request':'1'}});
      location.replace('/admin/login');
    };
    nav(); load();
  } catch { location.replace('/admin/login'); }
}
start();
import { showBusiness, quickAction } from './business-ui.js';
