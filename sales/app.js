import {categories,icon,categoryOf,escapeHtml as esc,money,categoryName} from './ui.js';
const runtime=globalThis.SEBA_RUNTIME||{mode:'local'}, pages=runtime.mode==='pages';
const params=new URLSearchParams(location.search);
const path=pages?(params.get('page')||document.documentElement.dataset.route||'/'):location.pathname.replace(/\/$/,'')||'/';
if(pages && params.has('page') && path!=='/'){
 const robots=document.createElement('meta');robots.name='robots';robots.content='noindex,follow';document.head.append(robots);
 document.querySelector('link[rel="canonical"]')?.remove();
 document.querySelectorAll('script[type="application/ld+json"],meta[property^="og:"],meta[name^="twitter:"]').forEach(el=>el.remove());
}
const app=document.querySelector('#app'), wa='https://wa.me/8801734206585';
const siteRoot=new URL('./',import.meta.url);
const asset=name=>new URL(name,siteRoot).pathname;
function href(route){
 const u=new URL(route,'https://local.invalid'); if(!pages)return u.pathname+u.search+u.hash;
 if(/^\/categories\/[a-z-]+\/$/.test(u.pathname))return new URL('.'+u.pathname,siteRoot).pathname;
 if(u.pathname==='/product'&&u.searchParams.get('id')){const dest=new URL(siteRoot);dest.search=u.search;dest.searchParams.set('page','/product');return dest.pathname+dest.search+u.hash;}
 if(!u.search && !u.hash && ['/contact','/catalog','/custom-pc','/booking','/cart','/wishlist','/account','/about'].includes(u.pathname)) return new URL(u.pathname.slice(1)+'/',siteRoot).pathname;
 const dest=new URL(siteRoot);dest.search=u.search;
 if(u.pathname!=='/')dest.searchParams.set('page',u.pathname);
 return dest.pathname+dest.search+u.hash;
}
const link=(route,label,cls='')=>'<a class="'+cls+'" href="'+esc(href(route))+'">'+label+'</a>';
const external=(url,label,cls='')=>'<a class="'+cls+'" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+label+'</a>';
const catRoute=id=>'/catalog?category='+encodeURIComponent(id);
const whatsapp=s=>wa+'?text='+encodeURIComponent(s);
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function save(key,v){localStorage.setItem(key,JSON.stringify(v))}
const cart=()=>read('seba-cart',[]), wishes=()=>read('seba-wishlist',[]);
const cartCount=()=>cart().reduce((n,x)=>n+x.quantity,0);
let catalog=[];
async function load(){
 if(pages){
  const valid=products=>Array.isArray(products)?products.filter(p=>p&&Number.isInteger(Number(p.id))&&String(p.name||'').trim()&&Number.isFinite(Number(p.price))&&Number.isFinite(Number(p.stock))):[];
  const apiBase=String(runtime.publicApiBase||'').trim();
  if(apiBase){
   try{
    const api=new URL(apiBase);if(api.protocol!=='https:')throw Error('Public product API must use HTTPS');
    const response=await fetch(new URL('/api/content',api),{cache:'no-store',mode:'cors'});if(!response.ok)throw Error('Public product API returned '+response.status);
    const data=await response.json();if(!Array.isArray(data.products))throw Error('Public product API response is invalid');
    catalog=valid(data.products.map(p=>({...p,id:Number(p.id),price:Number(p.selling_paisa)/100,stock:Number(p.stock)})));return;
   }catch(err){console.warn('SEBA public product API unavailable; using the static catalog fallback.',err)}
  }
  try{const r=await fetch(new URL('data/catalog.json',siteRoot),{cache:'no-store'});if(!r.ok)throw Error('Catalog JSON unavailable');const data=await r.json();catalog=valid(data.products)}catch(err){console.warn('SEBA product data could not be loaded; showing an empty catalog.',err);catalog=[]}return
 }
 const r=await fetch('/api/products');if(!r.ok)throw Error('Catalog unavailable');catalog=await r.json()
}
const nav=[['/','Home'],['/catalog','All Products'],[catRoute('laptop'),'Laptops'],[catRoute('desktop'),'Desktops'],[catRoute('accessories'),'Accessories'],['/services','Service & Repair'],['/custom-pc','Custom PC'],['/contact','Contact']];
function navActive(route){
 const u=new URL(route,'https://local.invalid');
 const category=params.get('category')||({'/laptop':'laptop','/desktop':'desktop','/accessories':'accessories'})[path]||'';
 if(u.pathname==='/catalog')return ['/catalog','/laptop','/desktop','/accessories'].includes(path)&&(!u.searchParams.has('category')||u.searchParams.get('category')===category)&&(!category||u.searchParams.has('category'));
 return u.pathname===path;
}
function shell(content,title='SEBA Sales & Servicing Center'){
 if(!pages||(path!=='/' && !document.documentElement.dataset.route))document.title=title==='SEBA Sales & Servicing Center'?title:title+' | SEBA';
 app.innerHTML='<a class="skip" href="#main">মূল কনটেন্টে যান</a><div class="utility"><div class="wrap"><span>Chawkbazar, Dhaka · Computer Sales & Service</span><a href="tel:+8801734206585">Call: 01734206585</a></div></div>'+
 '<header class="site-header"><div class="wrap header-row">'+link('/','<img class="brand-logo" src="' + asset('seba-logo.svg') + '" alt="SEBA Sales & Servicing Center" width="310" height="64">','brand')+
 '<form class="search" id="global-search">'+icon('search')+'<input name="q" aria-label="পণ্য খুঁজুন" placeholder="Search products, brands, components…" value="'+esc(path==='/catalog'?(params.get('q')||''):'')+'"><button>Search</button></form>'+
 '<div class="header-actions">'+[['/account','user','Account'],['/wishlist','heart','Wishlist'],['/cart','cart','Cart']].map(([r,i,t])=>link(r,icon(i)+'<span>'+t+'</span>'+(i==='cart'?'<b class="count">'+cartCount()+'</b>':''),'action')).join('')+'</div>'+
 '<button class="menu-toggle" aria-label="Navigation menu" aria-expanded="false">'+icon('menu')+'</button></div>'+
 '<nav class="nav"><div class="wrap nav-inner">'+nav.map(([r,t])=>link(r,t,(navActive(r)?'active':''))).join('')+'</div></nav></header>'+
 '<main id="main" class="'+(['/services','/custom-pc','/about','/booking'].includes(path)?'page-watermark':'')+'">'+content+'</main><footer><div class="wrap footer-grid"><div><h3>SEBA SALES & SERVICING CENTER</h3><p>53/3, Purba Islambag, Chawkbazar, Dhaka-1211, Bangladesh.</p><a href="tel:+8801734206585">01734206585</a></div><div><h3>Explore</h3>'+link('/catalog','All products')+link('/services','Service & Repair')+link('/custom-pc','Custom PC Build')+'</div><div><h3>Contact</h3>'+link('/contact','Contact details')+external(wa,'WhatsApp')+external('https://www.facebook.com/sayemmb/','Facebook')+'</div></div><div class="wrap copyright">© '+new Date().getFullYear()+' SEBA Sales & Servicing Center</div></footer><div id="notice" role="status" aria-live="polite"></div>';
 if(pages&&path==='/'){const t=document.querySelector('#seo-directory');if(t)document.querySelector('main').append(t.content.cloneNode(true));}
 document.querySelectorAll('.action').forEach((a,i)=>a.setAttribute('aria-label',['Account','Wishlist','Cart'][i]));
 document.querySelector('#global-search').onsubmit=e=>{e.preventDefault();const q=new FormData(e.currentTarget).get('q').trim();location.href=href('/catalog'+(q?'?q='+encodeURIComponent(q):''))};
 document.querySelector('.menu-toggle').onclick=e=>{const open=document.querySelector('.nav').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',String(open))};
}
function notify(s){const n=document.querySelector('#notice');n.textContent=s;n.classList.add('visible');clearTimeout(notify.timer);notify.timer=setTimeout(()=>n.classList.remove('visible'),2800)}
const sectionHead=(tag,title,sub='',action='')=>'<div class="section-head"><div><span class="eyebrow">'+tag+'</span><h2>'+title+'</h2>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+action+'</div>';
const heading=(tag,title,sub='')=>'<div class="page-heading"><span class="eyebrow">'+tag+'</span><h1>'+title+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div>';
function categoryGrid(){return '<div class="category-grid">'+categories.map(([id,name,bn])=>link(pages?'/categories/'+id+'/':catRoute(id),'<span class="category-art">'+icon(id)+'</span><strong>'+esc(name)+'</strong><small>'+esc(bn)+'</small>','category')).join('')+'</div>'}
function image(p){const src=String(p.image||'').trim();try{const url=new URL(src,siteRoot);if(url.origin===siteRoot.origin&&url.pathname.startsWith(siteRoot.pathname))return '<img loading="lazy" src="'+esc(url.href)+'" alt="'+esc(p.name)+'">'}catch{}return icon(categoryOf(p))}
function card(p){
 const saved=wishes().includes(p.id), available=Number(p.stock)>0, prev=Number(p.previousPrice||p.oldPrice||0);
 return '<article class="product-card"><div class="product-visual">'+link('/product?id='+p.id,image(p)+'<span class="sr-only">'+esc(p.name)+'</span>','product-image')+
 '<button class="wish-button '+(saved?'saved':'')+'" data-wish="'+p.id+'" aria-label="Wishlist" aria-pressed="'+saved+'">'+icon('heart')+'</button></div>'+
 '<div class="product-body"><small>'+esc(categoryName(categoryOf(p)))+'</small><h3>'+link('/product?id='+p.id,esc(p.name))+'</h3><p class="model">'+esc([p.brand,p.model].filter(Boolean).join(' · '))+'</p>'+
 '<div class="price">'+money(p.price)+(prev>Number(p.price)?' <del>'+money(prev)+'</del>':'')+'</div><span class="stock '+(available?'':'out')+'">'+(available?'In stock':'Out of stock')+'</span>'+
 '<div class="card-actions"><button class="btn primary" data-add="'+p.id+'" '+(available?'':'disabled')+'>Add to Cart</button><button class="btn outline" data-buy="'+p.id+'" '+(available?'':'disabled')+'>Buy Now</button></div>'+
 link('/product?id='+p.id,'Product details →','detail-link')+'</div></article>';
}
function empty(message='এখনো কোনো পণ্য প্রকাশ করা হয়নি।'){return '<div class="empty"><span class="empty-icon">'+icon('accessories')+'</span><div><strong>'+message+'</strong><p>পণ্য সম্পর্কে জানতে '+external(wa,'WhatsApp-এ যোগাযোগ করুন')+'।</p></div></div>'}
function listing(list){return list.length?'<div class="product-grid">'+list.map(card).join('')+'</div>':empty()}
const serviceNames=['Laptop Servicing','Desktop Computer Servicing','Laptop Motherboard Repair','Desktop Motherboard Repair','Chip-Level Repair','BIOS Programming','BIOS IC Flashing','No Display Problem','Power Problem','Short Circuit Repair','Windows Installation','Software Installation','Hardware Troubleshooting','Data Recovery Consultation','Computer Upgrade'];
function emptyShelves(){
 return '<section class="band"><div class="wrap section">'+sectionHead('STORE DIRECTORY','Explore the Store')+'<div class="service-grid">'+
 [['Best Deals','ছাড়ের পণ্য প্রকাশ হলে এখানে দেখা যাবে।','/catalog'],['New Arrivals','নতুন পণ্য যোগ হলে ক্যাটালগে দেখুন।','/catalog'],['Popular Brands','ব্র্যান্ড অনুযায়ী ক্যাটালগ ফিল্টার করুন।','/catalog'],['Computer Accessories','কম্পিউটার এক্সেসরিজ ক্যাটাগরি দেখুন।',catRoute('accessories')]].map(([t,d,r])=>link(r,'<strong>'+t+'</strong><span>'+d+'</span>','service-card')).join('')+'</div></div></section>';
}
function home(){
 const featured=catalog.filter(p=>p.featured),deals=catalog.filter(p=>Number(p.previousPrice||p.oldPrice)>Number(p.price)),latest=[...catalog].sort((a,b)=>b.id-a.id);
 const brands=[...new Set(catalog.map(p=>p.brand).filter(Boolean))].sort();
 const accessories=catalog.filter(p=>!['desktop','laptop'].includes(categoryOf(p)));
 const shelf=(tag,title,list)=>'<section class="wrap section">'+sectionHead(tag,title,'',link('/catalog','View catalog →','text-link'))+listing(list.slice(0,4))+'</section>';
 shell('<section class="hero hero-carousel" aria-label="SEBA highlights" aria-roledescription="carousel">'+
 '<div class="hero-slides">'+
 '<div class="wrap hero-grid hero-slide"><div class="hero-copy"><span class="hero-label">SEBA COMPUTER STORE</span><h1>কম্পিউটার পণ্য ও সার্ভিসিংয়ের বিশ্বস্ত ঠিকানা</h1><p>ল্যাপটপ, ডেস্কটপ, হার্ডওয়্যার ও মাদারবোর্ড রিপেয়ার। আপনার প্রয়োজন অনুযায়ী সমাধান খুঁজে নিন।</p><div class="hero-actions">'+link('/catalog','Shop Products','btn orange')+link('/services','Explore Services','btn light')+'</div></div><div class="hero-art"><img src="'+asset('hero.svg')+'" alt="ল্যাপটপ ও কম্পিউটার হার্ডওয়্যার ইলাস্ট্রেশন"></div></div>'+
 '<div class="wrap hero-grid hero-slide" hidden><div class="hero-copy"><span class="hero-label">SEBA SERVICE DESK</span><h2>কম্পিউটার সার্ভিসিং ও রিপেয়ার</h2><p>ল্যাপটপ, ডেস্কটপ ও মাদারবোর্ডের সেবা সম্পর্কে জানুন।</p><div class="hero-actions">'+link('/services','Service & Repair','btn orange')+link('/booking','Request Service','btn light')+'</div></div><div class="hero-art"><img src="'+asset('seba-service-banner.jpg')+'" alt="SEBA সার্ভিসিং সেন্টারের ব্যানার"></div></div>'+
 '<div class="wrap hero-grid hero-slide" hidden><div class="hero-copy"><span class="hero-label">CUSTOM PC</span><h2>আপনার প্রয়োজনের কাস্টম পিসি</h2><p>বাজেট ও প্রয়োজন জানিয়ে কাস্টম পিসি তৈরির অনুরোধ করুন।</p><div class="hero-actions">'+link('/custom-pc','Custom PC Build','btn orange')+link('/contact','Contact Us','btn light')+'</div></div><div class="hero-art"><img src="'+asset('hero.svg')+'" alt="কম্পিউটার হার্ডওয়্যার ইলাস্ট্রেশন"></div></div>'+
 '</div><div class="wrap hero-controls" hidden><div class="hero-dots"></div><div class="hero-buttons"><button type="button" data-slide-prev aria-label="আগের স্লাইড">‹</button><button type="button" data-slide-next aria-label="পরের স্লাইড">›</button><button type="button" data-slide-pause>বিরতি</button></div><span class="sr-only hero-status" aria-live="polite"></span></div></section>'+
 '<section class="wrap section home-watermark">'+sectionHead('EXPLORE SEBA','Shop by Category','আপনার প্রয়োজনীয় ক্যাটাগরি বেছে নিন।')+categoryGrid()+'</section>'+
 shelf('CURATED FOR YOU','Featured Products',featured)+(!catalog.length?emptyShelves():'')+
 (deals.length?shelf('SPECIAL PRICES','Best Deals',deals):'')+
 (latest.length?shelf('JUST ADDED','New Arrivals',latest):'')+
 (brands.length?'<section class="band"><div class="wrap section">'+sectionHead('BRANDS','Popular Brands')+'<div class="brand-list">'+brands.map(b=>link('/catalog?brand='+encodeURIComponent(b),esc(b),'brand-chip')).join('')+'</div></div></section>':'')+
 (accessories.length?shelf('EVERYDAY ESSENTIALS','Computer Accessories',accessories):'')+
 '<section class="band"><div class="wrap section">'+sectionHead('SERVICE DESK','Repair & Servicing','ডিভাইসের সমস্যা অনুযায়ী সার্ভিস বেছে নিন।',link('/services','All services →','text-link'))+
 '<div class="service-grid">'+serviceNames.slice(0,4).map(s=>link('/booking?service='+encodeURIComponent(s),icon('tool')+'<strong>'+s+'</strong><span>Request service →</span>','service-card')).join('')+'</div></div></section>'+
 '<section class="wrap section banner-section"><img src="'+asset('seba-service-banner.jpg')+'" alt="SEBA Sales and Servicing Center service banner" loading="lazy"><div>'+sectionHead('SEBA SERVICE CENTER','Why Choose SEBA','কম্পিউটার বিক্রয়, কাস্টম পিসি এবং হার্ডওয়্যার সার্ভিস একই ঠিকানায়।')+link('/contact','Contact Us','btn primary')+'</div></section>');
}
function catalogPage(){
 const legacy={'/laptop':'laptop','/desktop':'desktop','/accessories':'accessories'};
 const selected=params.get('category')||legacy[path]||'',brand=params.get('brand')||'',q=params.get('q')||'';
 const brands=[...new Set(catalog.map(p=>p.brand).filter(Boolean))].sort();
 const options=(rows,current)=>rows.map(([v,t])=>'<option value="'+esc(v)+'" '+(v===current?'selected':'')+'>'+esc(t)+'</option>').join('');
 shell('<div class="wrap section catalog-watermark">'+heading('PRODUCT CATALOG','Shop Products','ক্যাটাগরি, ব্র্যান্ড ও দাম অনুযায়ী পণ্য খুঁজুন।')+
 '<form class="filters" id="filters"><label>Search<input name="q" value="'+esc(q)+'" placeholder="Product name"></label><label>Category<select name="category">'+options([['','All categories'],...categories.map(c=>[c[0],c[1]])],selected)+'</select></label>'+
 '<label>Brand<select name="brand">'+options([['','All brands'],...brands.map(b=>[b,b])],brand)+'</select></label>'+
 '<label>Min TK<input name="min" type="number" min="0" value="'+esc(params.get('min')||'')+'"></label><label>Max TK<input name="max" type="number" min="0" value="'+esc(params.get('max')||'')+'"></label>'+
 '<label>Sort<select name="sort">'+options([['new','Newest'],['low','Price: low to high'],['high','Price: high to low'],['name','Name']],params.get('sort')||'new')+'</select></label><button class="btn primary">Apply</button><button class="btn outline" type="reset">Clear</button></form><p id="result-count" role="status"></p><div id="listing"></div></div>','Shop Products');
 const f=document.querySelector('#filters');
 function render(update){
  const d=Object.fromEntries(new FormData(f)), term=d.q.trim().toLowerCase();
  let list=catalog.filter(p=>(!d.category||categoryOf(p)===d.category)&&(!d.brand||p.brand===d.brand)&&(!d.min||Number(p.price)>=Number(d.min))&&(!d.max||Number(p.price)<=Number(d.max))&&[p.name,p.brand,p.model,p.category].join(' ').toLowerCase().includes(term));
  list.sort((a,b)=>d.sort==='low'?a.price-b.price:d.sort==='high'?b.price-a.price:d.sort==='name'?String(a.name).localeCompare(b.name):b.id-a.id);
  document.querySelector('#result-count').textContent=list.length+' products found';
  document.querySelector('#listing').innerHTML=list.length?listing(list):empty('এই ফিল্টারে কোনো পণ্য পাওয়া যায়নি।');
  if(update){const query=new URLSearchParams();for(const [k,v] of Object.entries(d))if(v&&!(k==='sort'&&v==='new'))query.set(k,v);
   history.replaceState(null,'',href('/catalog'+(query.size?'?'+query:'')));}
 }
 f.onsubmit=e=>{e.preventDefault();render(true)};f.oninput=()=>render(true);f.onreset=()=>setTimeout(()=>{f.querySelectorAll('input').forEach(x=>x.value='');f.querySelectorAll('select').forEach(x=>x.selectedIndex=0);render(true)},0);render(false);
}
function add(id,buy=false){
 const p=catalog.find(x=>x.id===id);if(!p||p.stock<1)return;
 const c=cart(),row=c.find(x=>x.id===id);if(row){if(row.quantity>=p.stock){notify('স্টকের সর্বোচ্চ পরিমাণ কার্টে আছে।');return}row.quantity++}else c.push({id,quantity:1});
 save('seba-cart',c);if(buy){location.href=href('/cart');return}
 document.querySelector('.count').textContent=cartCount();notify('কার্টে যোগ হয়েছে।');
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.add)add(Number(b.dataset.add));
 if(b.dataset.buy)add(Number(b.dataset.buy),true);
 if(b.dataset.wish){const id=Number(b.dataset.wish),w=wishes(),has=w.includes(id);save('seba-wishlist',has?w.filter(x=>x!==id):[...w,id]);b.classList.toggle('saved',!has);b.setAttribute('aria-pressed',String(!has));notify(has?'Wishlist থেকে সরানো হয়েছে।':'Wishlist-এ রাখা হয়েছে।');if(path==='/wishlist')wishlistPage()}
});
function detail(){
 const p=catalog.find(x=>x.id===Number(params.get('id')));
 if(!p){shell('<div class="wrap section">'+heading('CATALOG','Product not found')+link('/catalog','Browse products','btn primary')+'</div>','Product not found');return}
 const stock=Number(p.stock)>0;
 shell('<div class="wrap section"><div class="breadcrumb">'+link('/catalog','Catalog')+' / '+esc(categoryName(categoryOf(p)))+'</div><div class="detail-layout"><div class="detail-image">'+image(p)+'</div><div>'+heading(esc(categoryName(categoryOf(p))),esc(p.name))+
 '<p>'+esc([p.brand,p.model].filter(Boolean).join(' · '))+'</p><div class="price large">'+money(p.price)+'</div><p class="stock">'+(stock?'In stock':'Out of stock')+'</p>'+(p.warranty?'<p>Warranty: '+esc(p.warranty)+'</p>':'')+'<p>'+esc(p.description||'')+'</p>'+
 '<div class="card-actions"><button class="btn primary" data-add="'+p.id+'" '+(stock?'':'disabled')+'>Add to Cart</button><button class="btn outline" data-buy="'+p.id+'" '+(stock?'':'disabled')+'>Buy Now</button><button class="wish-button inline '+(wishes().includes(p.id)?'saved':'')+'" data-wish="'+p.id+'" aria-label="Wishlist" aria-pressed="'+wishes().includes(p.id)+'">'+icon('heart')+'</button></div>'+
 external(whatsapp('আমি '+p.name+' সম্পর্কে জানতে চাই।'),'Ask on WhatsApp','text-link')+'</div></div><dl class="specs">'+Object.entries(p.specs||{}).map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl></div>',p.name);
}
function wishlistPage(){shell('<div class="wrap section">'+heading('SAVED ITEMS','Wishlist','এই ব্রাউজারে সংরক্ষিত পণ্য।')+(wishes().length?listing(catalog.filter(p=>wishes().includes(p.id))):empty('আপনার Wishlist খালি।'))+link('/catalog','Browse products','btn outline')+'</div>','Wishlist')}

const input=(name,label,type='text',required=false,value='')=>'<label>'+label+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+(required?'required':'')+'></label>';
const area=(name,label,required=false)=>'<label class="wide">'+label+'<textarea name="'+name+'" rows="4" '+(required?'required':'')+'></textarea></label>';
function form(kind,extra,title,sub){
 return '<section class="form-panel"><h2>'+title+'</h2><p>'+sub+'</p><form class="data-form" data-kind="'+kind+'"><div class="form-grid">'+input('name','নাম','text',true)+input('phone','মোবাইল নম্বর','tel',true)+extra+'</div><button class="btn primary">'+(pages?'WhatsApp অনুরোধ তৈরি করুন':'অনুরোধ জমা দিন')+'</button><p class="result" role="status"></p></form></section>';
}
function bindForms(){
 document.querySelectorAll('.data-form').forEach(f=>{
 const phone=f.elements.phone; if(phone){phone.setAttribute('inputmode','tel');phone.setAttribute('autocomplete','tel');phone.setAttribute('maxlength','20');phone.placeholder='01XXXXXXXXX';const check=()=>{const v=phone.value.replace(/\s/g,'');phone.setCustomValidity(v && !/^(?:\+?88)?01[3-9]\d{8}$/.test(v)?'সঠিক বাংলাদেশি মোবাইল নম্বর দিন।':'')};phone.addEventListener('input',check);check()}
 f.querySelectorAll('[required]').forEach(el=>{if(el.name==='name')el.maxLength=100;if(el.name==='message')el.maxLength=2000;if(el.name==='address')el.maxLength=500});
 f.onsubmit=async e=>{
  e.preventDefault();f.querySelectorAll('[required]').forEach(el=>el.value=el.value.trim());if(!f.reportValidity())return;
  const data=Object.fromEntries(new FormData(f)),kind=f.dataset.kind,result=f.querySelector('.result'),button=f.querySelector('button[type="submit"],button:not([type])');
  if(kind==='order')data.items=cart();
  button.disabled=true;
  if(pages){
   let lines=['SEBA '+kind+' request',...Object.entries(data).filter(([k])=>k!=='items').map(([k,v])=>k+': '+v)];
   if(kind==='order'){let total=0;for(const row of cart()){const p=catalog.find(x=>x.id===row.id);if(p){total+=p.price*row.quantity;lines.push(p.name+' × '+row.quantity+' — '+money(p.price*row.quantity))}}lines.push('পণ্যের মোট মূল্য: '+money(total),'ডেলিভারি খরচ: নিশ্চিত করা হবে')}
    const open=document.createElement('a');open.href=whatsapp(lines.join('\n'));open.target='_blank';open.rel='noopener noreferrer';open.className='text-link';open.textContent='WhatsApp খুলুন →';
    result.replaceChildren(document.createTextNode('বার্তাটি WhatsApp-এ প্রস্তুত। পাঠাতে '),open,document.createTextNode(' চাপুন।'));button.disabled=false;return;
  }
  const oldLabel=button.textContent;button.textContent='জমা হচ্ছে…';
  try{const r=await fetch('/api/requests/'+kind,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const body=await r.json();if(!r.ok)throw Error(body.error);result.textContent='অনুরোধ জমা হয়েছে। Reference #'+body.id;if(kind==='order'){save('seba-cart',[]);document.querySelector('.count').textContent='0'}f.reset()}
  catch(err){result.textContent='অনুরোধ জমা দেওয়া যায়নি: '+err.message}finally{button.disabled=false;button.textContent=oldLabel}
 };});
}
function cartPage(){
 const rows=cart().map(c=>({...c,p:catalog.find(p=>p.id===c.id)})).filter(c=>c.p);
 shell('<div class="wrap section">'+heading('ORDER REQUEST','Shopping Cart')+(rows.length?
 '<div class="cart-rows">'+rows.map(c=>'<div class="cart-row"><strong>'+link('/product?id='+c.id,esc(c.p.name))+'</strong><span>'+money(c.p.price)+'</span><label>Quantity <input type="number" min="1" max="'+Math.max(1,c.p.stock)+'" value="'+c.quantity+'" data-quantity="'+c.id+'"></label><button class="btn outline" data-remove="'+c.id+'">Remove</button></div>').join('')+'</div><h2>পণ্যের মোট মূল্য '+money(rows.reduce((n,c)=>n+c.quantity*c.p.price,0))+'</h2>'+
 form('order',area('address','ডেলিভারি ঠিকানা',true)+'<label class="wide">পেমেন্ট পদ্ধতি<select name="payment"><option value="COD">Cash on Delivery (COD)</option></select></label><p class="wide">অনলাইন পেমেন্ট বর্তমানে উপলব্ধ নেই। ডেলিভারি খরচ ও স্টক নিশ্চিত করতে যোগাযোগ করা হবে।</p>','Checkout','অর্ডারের তথ্য পূরণ করুন। WhatsApp-এ অনুরোধ পাঠানোর আগে সারাংশ মিলিয়ে নিন।'):
 empty('আপনার কার্ট খালি।')+link('/catalog','Browse products','btn primary'))+'</div>','Shopping Cart');
 document.querySelectorAll('[data-quantity]').forEach(el=>el.onchange=()=>{const c=cart(),row=c.find(x=>x.id===Number(el.dataset.quantity));if(row){row.quantity=Math.max(1,Math.min(Number(el.max),Math.floor(Number(el.value)||1)));save('seba-cart',c);cartPage()}});
 document.querySelectorAll('[data-remove]').forEach(el=>el.onclick=()=>{save('seba-cart',cart().filter(c=>c.id!==Number(el.dataset.remove)));cartPage()});bindForms();
}
function serviceGuides(){
 if(!pages || !runtime.serviceGuides?.length)return '';
 return '<section class="section"><h2>সেবার বিস্তারিত</h2><div class="service-grid">'+runtime.serviceGuides.map(g=>'<a class="service-card" href="'+new URL('services/'+g.id+'/',siteRoot).pathname+'"><strong>'+esc(g.title)+'</strong><span>বিস্তারিত দেখুন →</span></a>').join('')+'</div></section>';
}
function services(){
 shell('<div class="wrap section">'+heading('SERVICE DESK','Servicing & Repair','আপনার ডিভাইসের সমস্যা অনুযায়ী সার্ভিস বেছে নিন।')+'<div class="service-grid">'+serviceNames.map(s=>link('/booking?service='+encodeURIComponent(s),icon('tool')+'<strong>'+s+'</strong><span>Request service →</span>','service-card')).join('')+'</div>'+serviceGuides()+'</div>','Servicing & Repair');
}
function booking(){
 shell('<div class="wrap section">'+heading('SERVICE BOOKING','Book a Service')+form('booking',input('device','ডিভাইসের ধরন','text',true)+input('brand','Brand')+input('model','Model')+input('problem','সমস্যা বা সার্ভিস','text',true,params.get('service')||'')+input('date','পছন্দের তারিখ','date')+area('description','সমস্যার বিবরণ'),'Service Request','ডিভাইসের তথ্য দিন।')+'</div>','Book a Service');bindForms();
}
function custom(){
 shell('<div class="wrap section">'+heading('CUSTOM PC','Custom PC Build')+form('custom',input('budget','Budget (BDT)','number',true)+input('processor','Processor')+input('motherboard','Motherboard')+input('ram','RAM')+input('storage','SSD / HDD')+input('gpu','Graphics Card')+input('monitor','Monitor')+area('requirements','অন্যান্য প্রয়োজন'),'Build Request','বাজেট ও প্রয়োজন জানিয়ে কনফিগারেশন অনুরোধ করুন।')+'</div>','Custom PC Build');bindForms();
}
function contact(){
 const address='53/3, Purba Islambag, Chawkbazar, Dhaka-1211, Bangladesh.';
 const maps='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address);
 const prefill='আসসালামু আলাইকুম, SEBA SALES & SERVICING CENTER। আমি যোগাযোগ করতে চাই।';
 const phoneIcon='<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 4h3l2 5-2 1.5a15 15 0 0 0 5.5 5.5L17 17l2-2 2 1v3a2 2 0 0 1-2.2 2A17.8 17.8 0 0 1 3 6.2 2 2 0 0 1 5 4Z" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 const pinIcon='<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/></svg>';
 const waIcon='<svg class="icon brand-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.5 11.8a8.4 8.4 0 0 1-12.4 7.4l-4.4 1.2 1.2-4.3a8.4 8.4 0 1 1 15.6-4.3Z"/><path fill="#fff" d="M9.1 7.9c-.3-.7-.7-.7-1-.7h-.7c-.3 0-.7.2-.9.6-.3.4-1 1-1 2.3s1 2.6 1.2 2.8c.2.2 1.9 3 4.7 4.1 2.3.9 2.8.7 3.3.7.5-.1 1.6-.7 1.8-1.3.2-.6.2-1.1.1-1.3-.1-.2-.3-.2-.7-.4l-1.7-.8c-.4-.1-.6-.2-.8.2-.2.3-.7.8-.8 1-.2.2-.4.2-.7.1-.4-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.7-1.7-2-.2-.4 0-.5.2-.7.2-.2.4-.4.5-.6.2-.2.2-.4.3-.6.1-.2 0-.4 0-.6z"/></svg>';
 const mapIcon='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="#34a853" d="M12 22s8-7.3 8-13A8 8 0 0 0 4 9c0 5.7 8 13 8 13Z"/><path fill="#4285f4" d="M4.4 11.5A8 8 0 0 1 17 3.2l-5 7.1-3.5 5.1c-2.1-1.5-3.7-2.8-4.1-3.9Z"/><path fill="#ea4335" d="M12 1a8 8 0 0 1 5 1.8l-5 7.5-4.3-2.9A8 8 0 0 1 12 1Z"/><path fill="#fbbc04" d="m7.7 7.4 4.3 2.9-3.5 5.1c-1.4-1.1-3.1-2.4-4.1-3.9Z"/><circle cx="12" cy="9" r="2.4" fill="#fff"/></svg>';
 const details='<section class="contact-info contact-card" aria-labelledby="contact-details-title"><h2 id="contact-details-title">যোগাযোগের তথ্য</h2><p class="contact-tagline">Chawkbazar, Dhaka · Computer Sales &amp; Service</p><div class="contact-detail">'+pinIcon+'<p>'+address+'</p></div><div class="contact-detail">'+phoneIcon+'<a href="tel:+8801734206585">01734206585</a></div><div class="contact-actions"><a class="contact-link whatsapp-link" href="'+esc(whatsapp(prefill))+'" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp-এ SEBA-র সঙ্গে যোগাযোগ করুন">'+waIcon+'<span>WhatsApp</span></a><a class="contact-link maps-link" href="'+esc(maps)+'" target="_blank" rel="noopener noreferrer" aria-label="Google Maps-এ দোকানের ঠিকানা দেখুন">'+mapIcon+'<span>Google Maps</span></a></div></section>';
 const inquiry=form('contact',area('message','বার্তা',true),'Contact Form','আপনার বার্তা লিখুন।');
 shell('<div class="wrap section"><div class="contact-heading">'+heading('GET IN TOUCH','Contact Us')+'</div><div class="contact-grid">'+details+inquiry+'</div></div>','Contact Us');bindForms();
}
function account(){
 shell('<div class="wrap section">'+heading('YOUR SPACE','Guest Account','এই ব্রাউজারে আপনার কার্ট ও পছন্দের পণ্য সংরক্ষিত থাকে।')+'<div class="card-actions">'+link('/wishlist','View Wishlist','btn primary')+link('/cart','View Cart','btn outline')+'</div><p>অনলাইন অ্যাকাউন্ট বা লগইন বর্তমানে উপলব্ধ নেই।</p></div>','Guest Account');
}
function about(){
 shell('<div class="wrap section">'+heading('ABOUT SEBA','About Us','SEBA SALES & SERVICING CENTER')+'<div class="contact-info"><p>কম্পিউটার বিক্রয়, অ্যাক্সেসরিজ, মাদারবোর্ড রিপেয়ার এবং কাস্টম পিসি তৈরির সেবা প্রদান করা হয়।</p>'+link('/contact','Contact Us','btn primary')+'</div></div>','About Us');
}
try{
 await load();
 if(path==='/')home();
 else if(['/catalog','/laptop','/desktop','/accessories'].includes(path))catalogPage();
 else if(path==='/product')detail();
 else if(path==='/wishlist')wishlistPage();
 else if(path==='/cart')cartPage();
 else if(path==='/services')services();
 else if(path==='/booking')booking();
 else if(path==='/custom-pc')custom();
 else if(path==='/contact')contact();
 else if(path==='/account')account();
 else if(path==='/about')about();
 else shell('<div class="wrap section">'+heading('SEBA','Page not found')+link('/','Home','btn primary')+'</div>','Page not found');
}catch(err){console.error(err);app.innerHTML='<main class="wrap section"><h1>ক্যাটালগ লোড করা যায়নি</h1><p>অনুগ্রহ করে আবার চেষ্টা করুন।</p><a href="">Reload</a></main>'}

document.addEventListener('error',e=>{
 if(e.target instanceof HTMLImageElement&&e.target.closest('.product-image,.detail-image')){
  e.target.outerHTML=icon('accessories');
 }
},true);
