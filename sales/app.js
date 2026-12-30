globalThis.SEBA_CATALOG = [];
const app = document.querySelector('#app');
const path = new URLSearchParams(location.search).get('page') || '/';
const phone = '01734206585';
const wa = 'https://wa.me/8801734206585';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons = {
 laptop:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M2 20h20l-2-3H4z"/>',
 desktop:'<rect x="3" y="3" width="15" height="12" rx="2"/><path d="M10 15v5m-5 1h11M21 4v16"/>',
 accessories:'<rect x="3" y="7" width="18" height="11" rx="2"/><path d="M6 10h2m3 0h2m3 0h2M6 13h2m3 0h2m3 0h2m-9 3h8"/>',
 services:'<path d="M14 6a5 5 0 0 0-6 7L3 18l3 3 5-5a5 5 0 0 0 7-6l-3 3-4-4z"/>',
 custom:'<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 17h6"/>',
 search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
 cart:'<path d="M2 4h3l3 12h11l3-9H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
 phone:'<path d="M5 3l4 1 2 5-3 2a15 15 0 0 0 5 5l2-3 5 2 1 4c-1 4-6 3-11 0S1 7 5 3z"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
 chip:'<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v4m6-4v4m-6 12v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"/>',
 chat:'<path d="M21 11a9 9 0 0 1-9 9 10 10 0 0 1-4-1l-5 2 2-5a9 9 0 1 1 16-5z"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>'
};
const icon = name => '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||icons.chip)+'</svg>';
const nav = [['/','Home'],['/laptop','Laptop'],['/desktop','Desktop Computer'],['/accessories','Accessories'],['/services','Servicing & Repair'],['/custom-pc','Custom PC Build'],['/about','About Us'],['/contact','Contact Us']];
const categories = [['/laptop','Laptop','New, used & performance laptops','laptop'],['/desktop','Desktop Computer','Office, gaming & design PCs','desktop'],['/accessories','Accessories','Components & peripherals','accessories'],['/services','Servicing & Repair','Hardware & motherboard repair','services'],['/custom-pc','Custom PC Build','A configuration for your budget','custom']];
const services = ['Laptop Servicing','Desktop Computer Servicing','Laptop Motherboard Repair','Desktop Motherboard Repair','Chip-Level Repair','BIOS Programming','BIOS IC Flashing','No Display Problem','Power Problem','Short Circuit Repair','Windows Installation','Software Installation','Hardware Troubleshooting','Data Recovery Consultation','Computer Upgrade'];
const groups = {
 '/catalog':['All Products','chip',[]],
 '/laptop':['Laptop','laptop',['New Laptop','Used Laptop','Business Laptop','Gaming Laptop','Graphics & Design Laptop']],
 '/desktop':['Desktop Computer','desktop',['Office Desktop PC','Gaming Desktop PC','Graphics & Design PC','Budget Desktop PC','Custom Desktop PC']],
 '/accessories':['Computer Accessories','accessories',['Monitor','Keyboard','Mouse','RAM','SSD','HDD','Processor','Motherboard','Graphics Card','Power Supply','Casing','Cooling Fan','Laptop Accessories','Other Accessories']]
};
const getCart = () => {try {return JSON.parse(localStorage.getItem('seba-cart')||'[]')} catch {return []}};
const saveCart = cart => localStorage.setItem('seba-cart',JSON.stringify(cart));
const whatsapp = message => wa+'?text='+encodeURIComponent(message);
const button = (url,label,cls='primary') => '<a class="btn '+cls+'" href="'+esc(url)+'">'+label+'</a>';
function shell(content) {
 app.innerHTML = '<div class="top"><div class="wrap top-inner"><span>'+icon('pin')+' Chawkbazar, Dhaka-1211</span><a href="tel:+8801734206585">'+icon('phone')+' '+phone+'</a></div></div>'+
 '<header><div class="wrap head"><a class="brand" href="/"><span class="brand-mark">S</span><span><strong>SEBA</strong><small>SALES & SERVICING CENTER</small></span></a>'+
 '<div class="head-actions"><a class="cart-link" href="/cart" aria-label="Cart">'+icon('cart')+' <span id="cart-count">'+getCart().reduce((n,x)=>n+x.quantity,0)+'</span></a><button class="menu-toggle" aria-label="Menu" aria-expanded="false">'+icon('menu')+'</button></div></div>'+
 '<nav class="wrap nav">'+nav.map(([url,label])=>'<a '+(path===url?'class="active" aria-current="page" ':'')+'href="'+url+'">'+label+'</a>').join('')+'</nav></header>'+
 '<main>'+content+'</main><footer><div class="wrap foot"><div><strong>SEBA SALES & SERVICING CENTER</strong><p>53/3, Purba Islambag, Chawkbazar, Dhaka-1211, Bangladesh.</p><a href="tel:+8801734206585">'+phone+'</a></div><div><strong>Quick links</strong><p><a href="/services">Servicing & Repair</a> · <a href="/contact">Contact Us</a></p></div></div></footer>'+
 '<a class="float-wa" href="'+wa+'" target="_blank" rel="noreferrer">'+icon('chat')+' WhatsApp</a>';
 document.querySelector('.menu-toggle').onclick = e => {const open=document.querySelector('.nav').classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded',String(open));};
}
const title = (eyebrow,heading,sub='') => '<div class="page-title"><span class="eyebrow">'+eyebrow+'</span><h1>'+heading+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div>';
const catCards = () => '<div class="category-grid">'+categories.map(([url,name,desc,i])=>'<a class="category" href="'+url+'"><span class="icon-box">'+icon(i)+'</span><strong>'+name+'</strong><small>'+desc+'</small><span class="arrow">↗</span></a>').join('')+'</div>';
async function products() { return globalThis.SEBA_CATALOG; }
const money = n => '৳'+Number(n||0).toLocaleString('en-BD');
function productCard(p) {
 return '<article class="product"><a class="product-art" href="/product?id='+p.id+'">'+(p.image && /^https?:\/\//i.test(p.image)?'<img src="'+esc(p.image)+'" alt="'+esc(p.name)+'">':icon('chip'))+'</a><div class="product-body"><small>'+esc(p.category)+'</small><h3><a href="/product?id='+p.id+'">'+esc(p.name)+'</a></h3><strong>'+money(p.price)+'</strong><p>'+(p.stock>0?'Available':'Out of stock')+'</p>'+button('/product?id='+p.id,'Details','outline')+'</div></article>';
}
function productList(list) {return list.length?'<div class="products">'+list.map(productCard).join('')+'</div>':'<div class="empty"><span class="icon-box">'+icon('chip')+'</span><div><strong>এখনো কোনো পণ্য প্রকাশ করা হয়নি</strong><p>পণ্যের তথ্য যোগ হলে এখানে দেখা যাবে। জানতে WhatsApp-এ যোগাযোগ করুন।</p></div></div>';}
function home() {
 shell('<section class="hero"><div class="wrap hero-grid"><div class="hero-copy"><span class="hero-tag">COMPUTER SALES · SERVICE · REPAIR</span><h1>কম্পিউটার সেলস ও সার্ভিসিংয়ের বিশ্বস্ত ঠিকানা</h1><p>ল্যাপটপ, ডেস্কটপ, অ্যাক্সেসরিজ ও মাদারবোর্ড রিপেয়ার। আপনার প্রয়োজন অনুযায়ী কম্পিউটার সলিউশন।</p><div class="hero-actions">'+button('/services','Our Services','orange')+button('/custom-pc','Custom PC Build','light')+'</div><form class="hero-search" action="/catalog">'+icon('search')+'<input name="q" placeholder="Search products..." aria-label="Search products"><button>Search</button></form></div><div class="hero-art"><img src="./hero.svg" alt="ল্যাপটপ ও চিপের ইলাস্ট্রেশন"></div></div></section><section class="wrap section service-banner"><div class="section-head"><span class="eyebrow">SEBA SERVICE CENTER</span><h2>আমাদের সার্ভিস</h2></div><img src="./seba-service-banner.png" alt="SEBA Sales and Servicing Center-এর মাদারবোর্ড, ল্যাপটপ, ডেস্কটপ, প্রিন্টার ও মোবাইল সার্ভিস ব্যানার" loading="lazy"></section>'+
 '<section class="wrap section"><div class="section-head"><span class="eyebrow">EXPLORE SEBA</span><h2>Shop by Category</h2><p>আপনার প্রয়োজনীয় পণ্য ও সেবা বেছে নিন।</p></div>'+catCards()+'</section>'+
 '<section class="tinted"><div class="wrap section"><div class="section-head"><span class="eyebrow">CATALOG</span><h2>Featured Products</h2></div><div id="featured">লোড হচ্ছে…</div></div></section>'+
 '<section class="wrap section"><div class="section-head"><span class="eyebrow">OUR EXPERTISE</span><h2>Servicing & Repair</h2></div><div class="service-grid">'+services.slice(0,6).map(s=>'<a class="service-card" href="/booking?service='+encodeURIComponent(s)+'">'+icon('services')+'<strong>'+s+'</strong><span>Book service →</span></a>').join('')+'</div><p>'+button('/services','All services','outline')+'</p></section>'+
 '<section class="tinted"><div class="wrap section"><h2>Why Choose SEBA</h2><p>কম্পিউটার বিক্রয়, কাস্টম পিসি এবং হার্ডওয়্যার সার্ভিস একই ঠিকানায়। কাজের প্রয়োজন জানাতে সরাসরি যোগাযোগ করুন।</p>'+button('/contact','Contact Us')+'</div></section>');
 products().then(p=>{document.querySelector('#featured').innerHTML=productList(p.filter(x=>x.featured).slice(0,6));}).catch(()=>document.querySelector('#featured').textContent='পণ্য লোড করা যায়নি।');
}
async function catalog() {
 const [name,i,types]=groups[path];
 shell('<div class="wrap section">'+title('PRODUCT CATALOG',name,'ক্যাটাগরি অনুযায়ী পণ্য খুঁজুন।')+
 '<div class="filters"><input id="query" placeholder="Search products" aria-label="Search products"><select id="category" aria-label="Category"><option value="">All categories</option>'+types.map(t=>'<option>'+esc(t)+'</option>').join('')+'</select><select id="sort" aria-label="Sort"><option value="new">Latest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></div><div id="listing"></div></div>');
 const q=document.querySelector('#query'),cat=document.querySelector('#category'),sort=document.querySelector('#sort');
 q.value=new URLSearchParams(location.search).get('q')||'';
 try {const all=await products(); const render=()=>{let list=all.filter(p=>(path==='/catalog'||p.group===path.slice(1))&&(!cat.value||p.category===cat.value)&&[p.name,p.brand,p.model,p.category].join(' ').toLowerCase().includes(q.value.toLowerCase())); if(sort.value!=='new') list.sort((a,b)=>(a.price-b.price)*(sort.value==='low'?1:-1)); document.querySelector('#listing').innerHTML=productList(list);}; [q,cat,sort].forEach(el=>el.addEventListener('input',render));render();} catch {document.querySelector('#listing').textContent='পণ্য লোড করা যায়নি।';}
}
async function detail() {
 const id=Number(new URLSearchParams(location.search).get('id')); let p; try {p=(await products()).find(x=>x.id===id)} catch {}
 if(!p) return shell('<div class="wrap section">'+title('CATALOG','Product not found')+button('/','Home')+'</div>');
 shell('<div class="wrap section detail"><div class="product-art big">'+(p.image&&/^https?:\/\//i.test(p.image)?'<img src="'+esc(p.image)+'" alt="'+esc(p.name)+'">':icon('chip'))+'</div><div>'+title(esc(p.category),esc(p.name))+'<h2>'+money(p.price)+'</h2><p>'+esc(p.description||'')+'</p><dl>'+Object.entries(p.specs||{}).map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl><button class="btn primary" id="add" '+(p.stock>0?'':'disabled')+'>Add to cart</button> '+button(whatsapp('আমি '+p.name+' সম্পর্কে জানতে চাই।'),'WhatsApp','outline')+'<p id="added" role="status"></p></div></div>');
 document.querySelector('#add').onclick=()=>{const cart=getCart(),row=cart.find(x=>x.id===p.id); if(row) row.quantity=Math.min(row.quantity+1,p.stock); else cart.push({id:p.id,quantity:1}); saveCart(cart);document.querySelector('#cart-count').textContent=cart.reduce((n,x)=>n+x.quantity,0);document.querySelector('#added').innerHTML='Cart updated. <a href="/cart">View cart →</a>';};
}
const input = (name,label,type='text',required=false) => '<label>'+label+'<input name="'+name+'" type="'+type+'" '+(required?'required':'')+'></label>';
const area = (name,label,required=false) => '<label class="wide">'+label+'<textarea name="'+name+'" rows="4" '+(required?'required':'')+'></textarea></label>';
function form(kind,extra,heading,sub) {
 return '<div class="form-panel"><h2>'+heading+'</h2><p>'+sub+'</p><form class="data-form" data-kind="'+kind+'"><div class="form-grid">'+input('name','Customer Name','text',true)+input('phone','Mobile Number','tel',true)+extra+'</div><button class="btn primary" type="submit">Submit request</button><p class="result" role="status"></p></form></div>';
}
function bindForms() {
 document.querySelectorAll('.data-form').forEach(f=>f.onsubmit=e=>{
  e.preventDefault(); const data=Object.fromEntries(new FormData(f));const kind=f.dataset.kind;
  const lines=[ 'SEBA '+kind+' request', ...Object.entries(data).map(([k,v])=>k+': '+v) ];
  if(kind==='order') for(const item of getCart()){const p=globalThis.SEBA_CATALOG.find(x=>x.id===item.id);if(p)lines.push(p.name+' × '+item.quantity+' — '+money(p.price));}
  const result=f.querySelector('.result');result.textContent='WhatsApp-এ পাঠাতে নিচের লিংক খুলুন। ';
  const link=document.createElement('a');link.href=whatsapp(lines.join('\n'));link.textContent='Open WhatsApp →';link.target='_blank';link.rel='noreferrer';result.append(link);
 });
}
function servicePage() {
 shell('<div class="wrap section">'+title('SERVICE DESK','Servicing & Repair','আপনার ডিভাইসের সমস্যা অনুযায়ী সার্ভিস বেছে নিন।')+'<div class="service-grid">'+services.map(s=>'<article class="service-card">'+icon('services')+'<strong>'+s+'</strong>'+button('/booking?service='+encodeURIComponent(s),'Book service','outline')+'</article>').join('')+'</div></div>');
}
function booking() {
 const s=new URLSearchParams(location.search).get('service')||'';
 shell('<div class="wrap section">'+title('SERVICE BOOKING','Book a Service')+form('booking',input('whatsapp','WhatsApp Number','tel')+input('device','Device Type','text',true)+input('brand','Brand')+input('model','Model')+input('problem','Problem Category','text',true)+input('date','Preferred Service Date','date')+area('description','Problem Description')+area('additional','Additional Information'),'Service Request','আপনার ডিভাইসের তথ্য দিন।')+'</div>');
 document.querySelector('[name="problem"]').value=s;bindForms();
}
function custom() {
 shell('<div class="wrap section">'+title('CUSTOM PC','Custom PC Build','বাজেট ও কাজের ধরন জানিয়ে কনফিগারেশন অনুরোধ করুন।')+form('custom',input('budget','Budget (BDT)','number',true)+input('processor','Processor Preference')+input('motherboard','Motherboard Preference')+input('ram','RAM')+input('storage','SSD / HDD')+input('gpu','Graphics Card')+input('monitor','Monitor')+area('requirements','Other Requirements')+area('message','Additional Message'),'Build Request','পছন্দ না থাকলে ঐচ্ছিক ঘরগুলো খালি রাখুন।')+'</div>');bindForms();
}
function contact() {
 shell('<div class="wrap section">'+title('GET IN TOUCH','Contact Us')+'<div class="contact-info"><strong>SEBA SALES & SERVICING CENTER</strong><p>'+icon('pin')+' 53/3, Purba Islambag, Chawkbazar, Dhaka-1211, Bangladesh.</p><p>'+icon('phone')+' <a href="tel:+8801734206585">'+phone+'</a></p>'+button(wa,'WhatsApp','outline')+'</div>'+form('contact',area('message','Message',true),'Contact Form','আপনার বার্তা লিখুন।')+'</div>');bindForms();
}
async function cartPage() {
 const cart=getCart();let all=[];try{all=await products()}catch{}
 const rows=cart.map(c=>({...c,product:all.find(p=>p.id===c.id)})).filter(c=>c.product);
 shell('<div class="wrap section">'+title('ORDER REQUEST','Shopping Cart')+(rows.length?'<div class="cart-rows">'+rows.map(c=>'<div class="cart-row"><strong>'+esc(c.product.name)+'</strong><span>'+money(c.product.price)+'</span><label>Quantity <input type="number" min="1" max="'+c.product.stock+'" value="'+c.quantity+'" data-id="'+c.id+'"></label><button data-remove="'+c.id+'" class="btn outline">Remove</button></div>').join('')+'</div><h2>Total '+money(rows.reduce((n,c)=>n+c.quantity*c.product.price,0))+'</h2>'+form('order',area('address','Delivery Address',true),'Order Request','তথ্য জমা দিলে অর্ডার অনুরোধ সংরক্ষিত হবে।'):'<div class="empty">Cart খালি। '+button('/laptop','Browse products','outline')+'</div>')+'</div>');
 document.querySelectorAll('[data-id]').forEach(el=>el.onchange=()=>{const c=cart.find(x=>x.id===Number(el.dataset.id));c.quantity=Math.max(1,Math.min(Number(el.max),Math.floor(Number(el.value)||1)));saveCart(cart);cartPage();});
 document.querySelectorAll('[data-remove]').forEach(el=>el.onclick=()=>{saveCart(cart.filter(c=>c.id!==Number(el.dataset.remove)));cartPage();});bindForms();
}
if(path==='/') home();
else if(groups[path]) catalog();
else if(path==='/product') detail();
else if(path==='/services') servicePage();
else if(path==='/booking') booking();
else if(path==='/custom-pc') custom();
else if(path==='/contact') contact();
else if(path==='/cart') cartPage();
else if(path==='/about') shell('<div class="wrap section">'+title('ABOUT SEBA','About Us','SEBA SALES & SERVICING CENTER')+'<div class="contact-info"><p>সেবা সেল্স এন্ড সার্ভিসিং সেন্টার ল্যাপটপ ও ডেস্কটপ বিক্রয়, কম্পিউটার অ্যাক্সেসরিজ, মাদারবোর্ড রিপেয়ার এবং কাস্টম পিসি তৈরির সেবা প্রদান করে।</p><p>আমাদের লক্ষ্য গ্রাহকের প্রয়োজন বুঝে উপযুক্ত পণ্য ও সেবা প্রদান করা।</p>'+button('/contact','Contact Us')+'</div></div>');



function routeTo(raw) {
 const url=new URL(raw,location.origin);
 const params=new URLSearchParams(url.search);params.set('page',url.pathname);
 location.href=new URL('./index.html',location.href).pathname+'?'+params.toString();
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 const href=a.getAttribute('href');if(href && href.startsWith('/') && !href.startsWith('//')){e.preventDefault();routeTo(href);}
});
document.addEventListener('submit',e=>{
 const f=e.target;if(f.matches('form.hero-search')){e.preventDefault();const q=new URLSearchParams(new FormData(f));routeTo('/catalog?'+q);}
});

function normalizePageLinks() {
 document.querySelectorAll('a[href^="/"]').forEach(a=>{
  const raw=a.getAttribute('href'); if(raw.startsWith('//'))return;
  const source=new URL(raw,location.origin), destination=new URL('./index.html',location.href);
  destination.search=source.search;destination.searchParams.set('page',source.pathname);
  a.href=destination.href;
 });
}
normalizePageLinks();
new MutationObserver(normalizePageLinks).observe(document.querySelector('#app'),{childList:true,subtree:true});
