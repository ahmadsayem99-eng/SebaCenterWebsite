const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = p => p == null ? '—' : '৳ ' + new Intl.NumberFormat('en-BD',{maximumFractionDigits:2}).format(p/100);
const date = s => s ? new Date(s).toLocaleDateString('en-GB',{timeZone:'Asia/Dhaka'}) : '—';
const statuses = ['Received','Under Diagnosis','Waiting for Parts','In Repair','Testing','Ready for Delivery','Delivered','Cancelled'];
const methods = ['Cash','Bank','Mobile Banking'];
const f = (key,label,type='text',extra={}) => ({key,label,type,...extra});
const forms = {
  categories:[f('name','ক্যাটাগরির নাম','text',{required:true}),f('description','বিবরণ','textarea'),f('image','ছবির URL'),f('visible','দৃশ্যমানতা','active'),f('sort_order','ক্রম','number')],
  service_categories:[f('name','সেবার ক্যাটাগরি','text',{required:true}),f('description','বিবরণ','textarea'),f('visible','দৃশ্যমানতা','active'),f('sort_order','ক্রম','number')],
  services:[f('name','সেবার নাম','text',{required:true}),f('category_id','ক্যাটাগরি','service_categories'),f('description','বিবরণ','textarea'),f('image','ছবির URL'),f('charge_paisa','সেবা চার্জ (৳)','money'),f('publication','প্রকাশের অবস্থা','publication')],
  products:[f('name','পণ্যের নাম','text',{required:true}),f('sku','SKU / কোড'),f('category_id','ক্যাটাগরি','categories'),
    f('brand','ব্র্যান্ড'),f('model','মডেল'),f('purchase_paisa','ক্রয়মূল্য (৳)','money'),f('selling_paisa','বিক্রয়মূল্য (৳)','money',{required:true}),
    f('minimum_stock','কম স্টকের সীমা','number'),f('description','বিবরণ','textarea'),f('image','ছবির URL'),f('active','অবস্থা','active'),f('publication','প্রকাশের অবস্থা','publication')],
  customers:[f('name','গ্রাহকের নাম','text',{required:true}),f('phone','ফোন'),f('address','ঠিকানা','textarea')],
  suppliers:[f('name','সরবরাহকারীর নাম','text',{required:true}),f('phone','ফোন'),f('address','ঠিকানা','textarea')],
  staff:[f('name','কর্মীর নাম','text',{required:true}),f('phone','ফোন'),f('designation','পদবি')],
  repair_jobs:[f('customer_id','গ্রাহক','customers',{required:true}),f('device_type','ডিভাইসের ধরন','text',{required:true}),
    f('brand','ব্র্যান্ড'),f('model','মডেল'),f('serial','সিরিয়াল'),f('accessories','সঙ্গে পাওয়া সামগ্রী'),
    f('reported_problem','সমস্যা','textarea',{required:true}),f('initial_condition','প্রাথমিক অবস্থা','textarea'),
    f('technician','টেকনিশিয়ান'),f('diagnosis','ডায়াগনসিস','textarea'),f('required_parts','প্রয়োজনীয় পার্টস'),
    f('parts_cost_paisa','পার্টস খরচ (৳)','money'),f('service_charge_paisa','সার্ভিস চার্জ (৳)','money'),
    f('status','অবস্থা','statuses'),f('received_at','গ্রহণের তারিখ','date'),f('estimated_delivery','সম্ভাব্য ডেলিভারি','date'),
    f('actual_delivery','ডেলিভারি তারিখ','date'),f('warranty','ওয়ারেন্টি')],
  expenses:[f('category','খরচের বিবরণ','text',{required:true}),f('amount_paisa','পরিমাণ (৳)','money',{required:true}),f('account','হিসাব','methods')]
};
const labels = {categories:'ক্যাটাগরি',service_categories:'সেবার ক্যাটাগরি',services:'সেবা',products:'পণ্য',customers:'গ্রাহক',suppliers:'সরবরাহকারী',staff:'কর্মী',repair_jobs:'রিপেয়ার জব',expenses:'খরচ'};
const config = {
  categories:['categories',['name','visible','sort_order']], products:['products',['name','sku','selling_paisa','stock','publication']],
  services:['services',['name','publication','charge_paisa']],
  customers:['customers',['name','phone','address']], suppliers:['suppliers',['name','phone','address']],
  repairs:['repair_jobs',['job_number','customer_id','device_type','status','received_at']],
  users:['staff',['name','phone','designation']]
};
let state, root, moduleName, refreshOverview, listPage = 1, search = '', pendingId, quickMode=false;
let managedUsers = [];
async function api(action,extra={}) {
  const r = await fetch('/admin/api/operation',{method:'POST',headers:{'Content-Type':'application/json','X-SEBA-Request':'1'},
    body:JSON.stringify({action,request_id:pendingId || crypto.randomUUID(),...extra})});
  const body = await r.json();
  if (!r.ok) throw Error(body.error || 'কাজটি সম্পন্ন হয়নি।');
  return body;
}
async function reload() {
  const r = await fetch('/admin/api/business');
  if (!r.ok) throw Error('ডেটা পড়া যায়নি।');
  state = await r.json();
}
const btn = (text,action,id='') => '<button type="button" class="primary" data-action="'+action+'" data-id="'+esc(id)+'">'+esc(text)+'</button>';
const title = (name,sub,actions='') => '<div class="heading"><div><h1>'+esc(name)+'</h1><p>'+esc(sub)+'</p></div><div class="actions">'+actions+'</div></div>';
const panel = body => '<section class="panel business-panel">'+body+'</section>';
const empty = text => '<p class="empty">'+esc(text)+'</p>';
function display(key,v) {
  if (key.endsWith('_paisa')) return money(v);
  if (key.endsWith('_at') || key.includes('delivery')) return date(v);
  if (key === 'customer_id') return esc(state.customers.find(x=>x.id===v)?.name || '—');
  if (key === 'supplier_id') return esc(state.suppliers.find(x=>x.id===v)?.name || '—');
  if (key === 'product_id') return esc(state.products.find(x=>x.id===v)?.name || '—');
  if (key === 'active') return v ? 'সক্রিয়' : 'বন্ধ';
  return esc(v ?? '—');
}
const columnNames = {name:'নাম',sku:'SKU',selling_paisa:'বিক্রয়মূল্য',stock:'স্টক',active:'অবস্থা',phone:'ফোন',
  address:'ঠিকানা',job_number:'জব নম্বর',customer_id:'গ্রাহক',device_type:'ডিভাইস',status:'অবস্থা',received_at:'গ্রহণ',
  designation:'পদবি',quantity_delta:'পরিবর্তন',product_id:'পণ্য',reason:'কারণ',created_at:'তারিখ',invoice:'ইনভয়েস',
  total_paisa:'মোট',supplier_id:'সরবরাহকারী',reference:'রেফারেন্স',category:'বিভাগ',amount_paisa:'পরিমাণ',
  account:'হিসাব',action:'কাজ',entity:'মডিউল',record_id:'রেকর্ড',quantity:'পরিমাণ',
  unit_price_paisa:'একক বিক্রয়মূল্য',unit_cost_paisa:'একক ক্রয়মূল্য',purchase_paisa:'ক্রয়মূল্য',
  parts_cost_paisa:'পার্টস খরচ',service_charge_paisa:'সার্ভিস চার্জ',minimum_stock:'কম স্টকের সীমা',
  device_type:'ডিভাইস',brand:'ব্র্যান্ড',model:'মডেল',serial:'সিরিয়াল',reported_problem:'সমস্যা',
  initial_condition:'প্রাথমিক অবস্থা',technician:'টেকনিশিয়ান',diagnosis:'ডায়াগনসিস',
  required_parts:'প্রয়োজনীয় পার্টস',accessories:'সঙ্গে পাওয়া সামগ্রী',warranty:'ওয়ারেন্টি'};
function table(rows,keys,actions='') {
  if (!rows.length) return empty('এখনো কোনো রেকর্ড নেই।');
  return '<div class="table-wrap"><table><thead><tr>'+keys.map(k=>'<th>'+esc(columnNames[k] || k)+'</th>').join('')+
    (actions?'<th>কাজ</th>':'')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+keys.map(k=>'<td>'+display(k,r[k])+'</td>').join('')+
    (actions?'<td class="actions">'+actions.split(' ').map(a=>'<button type="button" class="minor" data-action="'+a+'" data-id="'+r.id+'">'+
      ({edit:'সম্পাদনা',view:'বিস্তারিত',pay:'পেমেন্ট',print:'রসিদ'}[a] || a)+'</button>').join('')+'</td>':'')+'</tr>').join('')+'</tbody></table></div>';
}
function field(spec,row={}) {
  const {key,label,type,required} = spec;
  let v = row[key] ?? '';
  if (type === 'money' && v !== '') v = v/100;
  if (type === 'date') v = v ? String(v).slice(0,10) : '';
  let control;
  if (['categories','service_categories','customers','suppliers','products','statuses','methods','active','publication'].includes(type)) {
    let options = type === 'statuses' ? statuses.map(x=>[x,x]) : type === 'methods' ? methods.map(x=>[x,x]) :
      type === 'active' ? [[1,'সক্রিয়'],[0,'বন্ধ']] : type === 'publication' ? ['Draft','Published','Archived'].map(x=>[x,x]) : (state[type] || []).map(x=>[x.id,x.name]);
    control = '<select name="'+key+'" '+(required?'required':'')+'>'+(['categories','service_categories','customers','suppliers','products'].includes(type)?'<option value="">বেছে নিন</option>':'')+
      options.map(([id,name])=>'<option value="'+esc(id)+'" '+(String(v)===String(id)?'selected':'')+'>'+esc(name)+'</option>').join('')+'</select>';
  } else if (type === 'textarea') control = '<textarea name="'+key+'" '+(required?'required':'')+'>'+esc(v)+'</textarea>';
  else control = '<input name="'+key+'" type="'+(type==='money'?'number':type)+'" value="'+esc(v)+'" '+
    (type==='money'?'min="0" step="0.01"':type==='number'?'min="0" step="1"':'')+' '+(required?'required':'')+'>';
  return '<label>'+esc(label)+control+'</label>';
}
function modal(name,body,onSubmit,submitText='সংরক্ষণ') {
  const requestId=crypto.randomUUID();
  const fromOverview=quickMode;
  const dialog = document.createElement('dialog');
  dialog.className = 'editor';
  const profile=window.sebaAdminProfile || {name:'SEBA',initials:'S'};
  dialog.innerHTML = '<form><div class="modal-heading"><h2>'+esc(name)+'</h2><div class="profile-avatar modal-profile" title="'+esc(profile.name)+'"><span class="modal-profile-fallback">'+esc(profile.initials || 'S')+'</span><img class="modal-profile-image" alt="'+esc(profile.name)+'-এর প্রোফাইল ছবি" src="/admin/api/profile/avatar?v='+Date.now()+'" hidden></div><button type="button" class="close icon-close" aria-label="বন্ধ করুন" title="বন্ধ করুন">×</button></div>'+ 
    body+'<p class="form-error" role="alert"></p><div class="actions"><button class="primary" type="submit">'+esc(submitText)+'</button></div></form>';
  document.body.append(dialog);
  const profileImage=dialog.querySelector('.modal-profile-image'), profileFallback=dialog.querySelector('.modal-profile-fallback');
  profileImage.onload=()=>{profileImage.hidden=false;profileFallback.hidden=true;};
  profileImage.onerror=()=>{profileImage.hidden=true;profileFallback.hidden=false;};
  dialog.querySelector('.close').onclick = ()=>dialog.close();
  dialog.onclose = ()=>{dialog.remove();if (fromOverview) quickMode=false;};
  dialog.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    const submit = dialog.querySelector('[type=submit]');
    submit.disabled = true;
    pendingId=requestId;
    try {
      await onSubmit(new FormData(e.currentTarget),dialog);
      dialog.close();
      await reload();
      if (fromOverview) await refreshOverview();
      else draw();
    } catch (error) { dialog.querySelector('.form-error').textContent = error.message; }
    finally { pendingId=null; submit.disabled = false; }
  };
  dialog.showModal();
  return dialog;
}
async function drawAccounts() {
  if (!window.sebaAdminProfile?.isOwner) {
    root.innerHTML='<div class="heading"><div><h1>কর্মী অ্যাকাউন্ট</h1></div></div><p class="notice">এই অংশ শুধু মালিক পরিচালনা করতে পারবেন।</p>';
    return;
  }
  const response=await fetch('/admin/api/users');
  const body=await response.json();
  if (!response.ok) throw Error(body.error || 'অ্যাকাউন্টের তথ্য পড়া যায়নি।');
  managedUsers=body.users || [];
  const rows=managedUsers.map(user=>'<tr><td>'+esc(user.name)+'</td><td>'+esc(user.email)+'</td><td>'+esc(user.isOwner?'Owner/Admin':user.role==='admin'?'Admin':'Staff')+'</td><td>'+esc(user.active?'সক্রিয়':'বন্ধ')+'</td><td class="actions">'+
    (user.isOwner ? '<span>মালিক</span>' : '<button class="minor" type="button" data-action="account-toggle" data-id="'+user.id+'" data-active="'+(user.active?'0':'1')+'">'+(user.active?'নিষ্ক্রিয় করুন':'চালু করুন')+'</button> '+
      '<button class="minor" type="button" data-action="account-password" data-id="'+user.id+'">পাসওয়ার্ড বদল</button>')+'</td></tr>').join('');
  root.innerHTML='<div class="heading"><div><h1>কর্মী অ্যাকাউন্ট</h1><p>মালিক: '+esc(window.sebaAdminProfile.email)+' · লগইন ও প্রবেশাধিকার</p></div><button type="button" class="primary" data-action="account-add">কর্মী যোগ</button></div>'+ 
    '<section class="panel"><h2>অনুমোদিত লগইন</h2><p>Staff বিক্রি, গ্রাহক ও রিপেয়ারের কাজে সীমাবদ্ধ। Admin-only হিসাব, ক্রয় এবং কর্মী ব্যবস্থাপনা সার্ভার থেকে সুরক্ষিত।</p>'+
    (rows?'<div class="table-wrap"><table><thead><tr><th>নাম</th><th>ইমেইল</th><th>ভূমিকা</th><th>অবস্থা</th><th>কাজ</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<p class="empty">এখনো কোনো account নেই।</p>')+'</section>'+
    '<section class="panel"><h2>কর্মীর যোগাযোগের রেকর্ড</h2>'+table(state.staff || [],['name','phone','designation'],'edit view')+'</section>';
}
export async function quickAction(action,element,onRefresh) {
  root=element; refreshOverview=onRefresh; quickMode=true;
  try {
    await reload();
    if (!state.initialized) {
      quickMode=false;
      if (confirm('নতুন ব্যবসার ডেটাবেস তৈরি করবেন?')) {
        await api('initialize');
        await onRefresh();
      }
      return;
    }
    if (action==='products' || action==='customers' || action==='repair_jobs') edit(action);
    else if (action==='sale') lineForm('sale');
    else if (action==='expense') edit('expenses');
    else if (action==='purchase') lineForm('purchase');
    else quickMode=false;
  } catch(error) { quickMode=false; alert(error.message); }
}
function edit(entity,id) {
  const row = id ? state[entity].find(x=>x.id===Number(id)) : {};
  if (!row) return;
  const initial = {...row};
  if (!id && entity === 'products') { initial.active=1; initial.minimum_stock=0; }
  if (!id && ['products','services'].includes(entity)) initial.publication='Draft';
  if (!id && ['categories','service_categories'].includes(entity)) {initial.visible=1;initial.sort_order=0;}
  if (!id && entity === 'repair_jobs') { initial.status='Received'; initial.received_at=new Date().toISOString(); }
  modal((id?'সম্পাদনা · ':'নতুন · ')+labels[entity],'<div class="fields">'+forms[entity].map(s=>field(s,initial)).join('')+'</div>',
    fd=>api('save',{entity,id:id?Number(id):undefined,values:{...initial,...Object.fromEntries(fd)}}));
}
function stockForm() {
  const fields = [f('product_id','পণ্য','products',{required:true}),f('mode','ধরন','stockmode'),f('quantity','পরিমাণ','number',{required:true}),f('reason','কারণ','text',{required:true})];
  const body = '<div class="fields">'+fields.map(s=>s.type==='stockmode'?
    '<label>ধরন<select name="mode"><option value="in">স্টক ইন</option><option value="out">স্টক আউট</option><option value="adjust">নতুন মোট স্টক</option></select></label>':field(s)).join('')+'</div>';
  modal('স্টক পরিবর্তন',body,fd=>api('stock',{values:Object.fromEntries(fd)}));
}
function lineForm(kind) {
  const purchase = kind === 'purchase';
  const header = (purchase ? field(f('supplier_id','সরবরাহকারী','suppliers',{required:true})) :
    field(f('customer_id','গ্রাহক','customers'))+field(f('discount','ছাড় (৳)','money'))) +
    field(f('paid','এখন পরিশোধ (৳)','money'))+field(f('method','মাধ্যম','methods'));
  const dialog = modal(purchase?'নতুন ক্রয়':'নতুন বিক্রি','<div class="fields">'+header+'</div><h3>পণ্যের তালিকা</h3><div class="line-items"></div>'+
    '<button type="button" class="minor add-line">আরও পণ্য</button><p class="line-total"></p>',
    fd=>{
      const values = Object.fromEntries(fd);
      values.items = [...dialog.querySelectorAll('.line-item')].map(el=>({
        product_id:el.querySelector('[name=line_product]').value, quantity:el.querySelector('[name=line_quantity]').value,
        unit_cost:el.querySelector('[name=line_cost]')?.value
      }));
      return api(kind,{values});
    },purchase?'ক্রয় নিশ্চিত':'বিক্রি নিশ্চিত');
  const preview = ()=>{
    const subtotal=[...dialog.querySelectorAll('.line-item')].reduce((sum,el)=>{
      const product=state.products.find(p=>p.id===Number(el.querySelector('[name=line_product]').value));
      const qty=Number(el.querySelector('[name=line_quantity]').value)||0;
      const unit=purchase ? (Number(el.querySelector('[name=line_cost]').value)||0)*100 : (product?.selling_paisa||0);
      return sum+qty*unit;
    },0);
    const discount=Number(dialog.querySelector('[name=discount]')?.value||0)*100;
    dialog.querySelector('.line-total').textContent='সাবটোটাল '+money(subtotal)+' · মোট '+money(Math.max(0,subtotal-discount));
  };
  const add = ()=>{
    const el = document.createElement('div'); el.className='line-item fields';
    el.innerHTML = field(f('line_product','পণ্য','products',{required:true}))+field(f('line_quantity','পরিমাণ','number',{required:true}),{line_quantity:1})+
      (purchase?field(f('line_cost','একক ক্রয়মূল্য (৳)','money',{required:true})):'')+'<button type="button" class="minor remove-line">বাদ দিন</button>';
    el.querySelector('.remove-line').onclick=()=>{el.remove();preview();};
    dialog.querySelector('.line-items').append(el);
    preview();
  };
  dialog.addEventListener('input',preview);
  dialog.addEventListener('change',preview);
  dialog.querySelector('.add-line').onclick=add; add();
}
function payment(kind,id) {
  modal('পেমেন্ট নথিভুক্ত','<div class="fields">'+field(f('amount','পরিমাণ (৳)','money',{required:true}))+field(f('method','মাধ্যম','methods'))+'</div>',
    fd=>api('payment',{values:{kind,id,...Object.fromEntries(fd)}}));
}
function details(entity,id,print=false) {
  const row = state[entity]?.find(x=>x.id===Number(id));
  if (!row) return;
  let body = '<div class="detail-grid">'+Object.entries(row).map(([k,v])=>'<div><b>'+esc(columnNames[k]||k)+'</b><span>'+display(k,v)+'</span></div>').join('')+'</div>';
  if (entity === 'sales' || entity === 'purchases') {
    const items = state[entity==='sales'?'sale_items':'purchase_items'].filter(x=>x[entity==='sales'?'sale_id':'purchase_id']===row.id);
    body += '<h3>পণ্য</h3>'+table(items,entity==='sales'?['product_id','quantity','unit_price_paisa']:['product_id','quantity','unit_cost_paisa']);
  }
  const dialog = document.createElement('dialog'); dialog.className='editor receipt';
  dialog.innerHTML='<div class="heading"><h2>'+esc(labels[entity] || (entity==='sales'?'বিক্রির ইনভয়েস':'ক্রয়ের বিবরণ'))+'</h2>'+
    '<div class="actions"><button class="minor print-button">প্রিন্ট / PDF</button><button class="close icon-close" aria-label="বন্ধ করুন" title="বন্ধ করুন">×</button></div></div>'+body;
  document.body.append(dialog); dialog.onclose=()=>dialog.remove();
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.querySelector('.print-button').onclick=()=>window.print();
  dialog.showModal();
  if (print) window.print();
}
function listConfig(entity,keys) {
  const rows = state[entity] || [];
  const filtered = rows.filter(r=>keys.some(k=>String(r[k]??'').toLowerCase().includes(search.toLowerCase())));
  const pages = Math.max(1,Math.ceil(filtered.length/20)); listPage=Math.min(listPage,pages);
  return '<div class="filters"><label>খুঁজুন<input id="business-search" value="'+esc(search)+'" placeholder="তালিকায় খুঁজুন"></label></div>'+
    '<div id="business-table">'+table(filtered.slice((listPage-1)*20,listPage*20),keys,entity==='expenses'?'view':'edit view')+
    pager(pages)+'</div>';
}
function pager(pages) {
  return pages>1?'<div class="pager"><button class="minor" data-action="prev" '+(listPage===1?'disabled':'')+'>আগের</button><span>'+listPage+' / '+pages+
    '</span><button class="minor" data-action="next" '+(listPage===pages?'disabled':'')+'>পরের</button></div>':'';
}
function draw() {
  if (moduleName==='users') { drawAccounts().catch(error=>{root.innerHTML='<p class="notice">'+esc(error.message)+'</p>';}); return; }
  if (!state?.initialized) {
    root.innerHTML=title('ব্যবসার ডেটাবেস','প্রথমবার নতুন ব্যবসায়িক ডেটাবেস তৈরি করুন।')+
      panel('<p>পুরোনো পণ্য কপি করে আলাদা admin.sqlite তৈরি হবে। আগে ব্যাকআপ রাখুন।</p>'+btn('ডেটাবেস চালু করুন','initialize'));
    return;
  }
  if (moduleName==='services') {
    root.innerHTML=title('ওয়েবসাইটের সেবা','পাবলিক Services পৃষ্ঠার বিষয়বস্তু',btn('নতুন সেবা','add')+btn('সেবার ক্যাটাগরি যোগ','add-service-category'))+
      panel(table(state.services,['name','publication','charge_paisa'],'edit view'))+
      panel('<h2>সেবার ক্যাটাগরি</h2>'+state.service_categories.map(c=>'<p>'+esc(c.name)+' '+btn('সম্পাদনা','edit-service-category',c.id)+'</p>').join(''));
    return;
  }
  if (config[moduleName]) {
    const [entity,keys]=config[moduleName];
    const note=moduleName==='users'?'কর্মীর যোগাযোগের রেকর্ড':'ব্যবসার রেকর্ড';
    root.innerHTML=title(labels[entity],note,btn('নতুন যোগ করুন','add'))+panel(listConfig(entity,keys));
    return;
  }
  if (moduleName==='inventory') {
    root.innerHTML=title('ইনভেন্টরি','স্টক পরিবর্তন ও ইতিহাস',btn('স্টক পরিবর্তন','stock'))+
      panel('<h2>পণ্য অনুযায়ী স্টক</h2>'+table(state.products,['name','stock','selling_paisa']))+
      panel('<h2>স্টক ইতিহাস</h2>'+table(state.inventory_transactions,['product_id','quantity_delta','reason','created_at']));
  } else if (moduleName==='pos' || moduleName==='purchases' || moduleName==='invoices') {
    const purchase=moduleName==='purchases', entity=purchase?'purchases':'sales';
    root.innerHTML=title(purchase?'ক্রয়':moduleName==='invoices'?'ইনভয়েস':'সেলস ও POS','নিশ্চিত লেনদেনের তালিকা',
      moduleName==='invoices'?'':btn(purchase?'নতুন ক্রয়':'নতুন বিক্রি',purchase?'purchase':'sale'))+
      panel(table(state[entity],purchase?['reference','supplier_id','total_paisa','created_at']:['invoice','customer_id','total_paisa','created_at'],'view pay'));
  } else if (moduleName==='accounts') {
    root.innerHTML=title('হিসাব ও খরচ','পেমেন্ট ও খরচের তালিকা',btn('খরচ যোগ','expense')+btn('পেমেন্ট যোগ','payment'))+
      panel('<h2>খরচ</h2>'+table(state.expenses,['category','amount_paisa','account','created_at'],'view'))+
      panel('<h2>পেমেন্ট</h2>'+table(state.payments,['sale_id','repair_id','purchase_id','amount_paisa','method','created_at']));
  } else if (moduleName==='reports') {
    root.innerHTML=title('রিপোর্ট','তারিখ অনুযায়ী বিক্রি ও খরচ',btn('CSV ডাউনলোড','csv'))+
      panel('<div class="filters"><label>শুরু<input id="from" type="date"></label><label>শেষ<input id="to" type="date"></label></div><div id="report-body"></div>');
    root.querySelector('#from').onchange=report; root.querySelector('#to').onchange=report; report();
  } else if (moduleName==='logs') {
    root.innerHTML=title('কার্যক্রমের ইতিহাস','ব্যবসায়িক রেকর্ড পরিবর্তনের ইতিহাস')+panel(table(state.events,['action','entity','record_id','created_at']));
  } else if (moduleName==='settings') {
    root.innerHTML=title('সেটিংস','ব্যবসার পরিচিতি')+panel('<form id="settings-form"><div class="fields">'+
      [f('name','ব্যবসার নাম','text',{required:true}),f('phone','যোগাযোগের ফোন'),f('whatsapp','WhatsApp লিংক'),f('address','ঠিকানা','textarea'),
        f('hours','খোলার সময়'),f('social','সামাজিক মাধ্যমের লিংক'),f('introduction','হোমপেজ পরিচিতি','textarea'),
        f('about','About Us','textarea'),f('banner','ব্যানারের ছবির URL')].map(s=>field(s,state.settings || {})).join('')+
      '</div><p class="form-error"></p><button class="primary">সংরক্ষণ</button></form>');
    root.querySelector('form').onsubmit=async e=>{
      e.preventDefault(); try { await api('settings',{values:Object.fromEntries(new FormData(e.target))}); await reload(); draw(); }
      catch(error){root.querySelector('.form-error').textContent=error.message;}
    };
  }
  const input=root.querySelector('#business-search');
  if (input) input.oninput=()=>{
    search=input.value; listPage=1;
    const [entity,keys]=config[moduleName];
    const rows=state[entity].filter(r=>keys.some(k=>String(r[k]??'').toLowerCase().includes(search.toLowerCase())));
    root.querySelector('#business-table').innerHTML=table(rows.slice(0,20),keys,entity==='expenses'?'view':'edit view')+pager(Math.max(1,Math.ceil(rows.length/20)));
  };
}
let reportRows = [];
function report() {
  const from=root.querySelector('#from').value,to=root.querySelector('#to').value;
  const inRange=r=>{const d=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Dhaka',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(r.created_at));return (!from||d>=from)&&(!to||d<=to);};
  const sales=state.sales.filter(inRange), expenses=state.expenses.filter(inRange);
  const total=sales.reduce((n,r)=>n+r.total_paisa,0), costs=expenses.reduce((n,r)=>n+r.amount_paisa,0);
  reportRows=[['ধরন','রেফারেন্স','পরিমাণ (৳)','তারিখ'],...sales.map(r=>['বিক্রি',r.invoice,r.total_paisa/100,r.created_at]),...expenses.map(r=>['খরচ',r.category,r.amount_paisa/100,r.created_at])];
  root.querySelector('#report-body').innerHTML='<p>বিক্রি '+money(total)+' · খরচ '+money(costs)+'</p><h2>বিক্রি</h2>'+table(sales,['invoice','total_paisa','created_at'])+
    '<h2>খরচ</h2>'+table(expenses,['category','amount_paisa','created_at']);
}
function exportCsv() {
  const csv=reportRows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='seba-report.csv';a.click();URL.revokeObjectURL(url);
}
export async function showBusiness(name,element,label,onRefresh) {
  root=element; moduleName=name; refreshOverview=onRefresh; listPage=1; search='';
  root.dataset.business=name;
  root.innerHTML='<p>ডেটা লোড হচ্ছে…</p>';
  try {
    await reload();
    if (root.dataset.business!==name || !root.isConnected) return;
    root.onclick=async e=>{
      const b=e.target.closest('[data-action]'); if (!b) return;
      const a=b.dataset.action,id=b.dataset.id;
      const entity=config[moduleName]?.[0];
      const financial=moduleName==='purchases'?'purchases':'sales';
      try {
        if (a==='account-add') {
          modal('কর্মী অ্যাকাউন্ট যোগ','<div class="fields">'+field(f('name','কর্মীর নাম','text',{required:true}))+field(f('email','কর্মী ইমেইল','email',{required:true}))+field(f('password','অস্থায়ী পাসওয়ার্ড','password',{required:true}))+'</div><p>কমপক্ষে ১২ অক্ষরের পাসওয়ার্ড দিন; কর্মীকে নিরাপদে জানান।</p>',async fd=>{
            const response=await fetch('/admin/api/users',{method:'POST',headers:{'Content-Type':'application/json','X-SEBA-Request':'1'},body:JSON.stringify({name:fd.get('name'),email:fd.get('email'),role:'staff',password:fd.get('password')})});
            const result=await response.json();if(!response.ok)throw Error(result.error || 'অ্যাকাউন্ট তৈরি হয়নি।');
          },'অ্যাকাউন্ট তৈরি');
          return;
        }
        if (a==='account-toggle') {
          const response=await fetch('/admin/api/users',{method:'PATCH',headers:{'Content-Type':'application/json','X-SEBA-Request':'1'},body:JSON.stringify({id:Number(id),active:b.dataset.active==='1'})});
          const result=await response.json();if(!response.ok)throw Error(result.error || 'অ্যাকাউন্টের অবস্থা বদলায়নি।');await drawAccounts();return;
        }
        if (a==='account-password') {
          const target=managedUsers.find(user=>String(user.id)===String(id));if(!target)throw Error('অ্যাকাউন্ট পাওয়া যায়নি।');
          modal('পাসওয়ার্ড বদল · '+target.name,'<div class="fields">'+field(f('password','নতুন পাসওয়ার্ড','password',{required:true}))+'</div>',async fd=>{
            const response=await fetch('/admin/api/users/'+encodeURIComponent(id)+'/password',{method:'POST',headers:{'Content-Type':'application/json','X-SEBA-Request':'1'},body:JSON.stringify({password:fd.get('password')})});
            const result=await response.json();if(!response.ok)throw Error(result.error || 'পাসওয়ার্ড বদলানো যায়নি।');
          },'পাসওয়ার্ড সংরক্ষণ');
          return;
        }
        if (a==='initialize') {
          if (!confirm('আলাদা ব্যবসার ডেটাবেস তৈরি করবেন?')) return;
          await api('initialize'); await reload(); draw();
        } else if (a==='add') edit(entity);
        else if (a==='add-service-category') edit('service_categories');
        else if (a==='edit-service-category') edit('service_categories',id);
        else if (a==='edit') edit(entity,id);
        else if (a==='view') details(entity || (moduleName==='accounts'?'expenses':financial),id);
        else if (a==='stock') stockForm();
        else if (a==='sale'||a==='purchase') lineForm(a);
        else if (a==='pay') payment(financial==='sales'?'sale':'purchase',Number(id));
        else if (a==='expense') edit('expenses');
        else if (a==='payment') {
          const options=[...state.sales.map(x=>['sale:'+x.id,'বিক্রি '+x.invoice]),...state.repair_jobs.map(x=>['repair:'+x.id,'রিপেয়ার '+x.job_number]),...state.purchases.map(x=>['purchase:'+x.id,'ক্রয় '+x.reference])];
          modal('পেমেন্ট যোগ','<div class="fields"><label>রেকর্ড<select name="target" required><option value="">বেছে নিন</option>'+options.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join('')+'</select></label>'+
            field(f('amount','পরিমাণ (৳)','money',{required:true}))+field(f('method','মাধ্যম','methods'))+'</div>',fd=>{
              const [kind,id]=String(fd.get('target')).split(':');return api('payment',{values:{kind,id:Number(id),amount:fd.get('amount'),method:fd.get('method')}});
            });
        } else if (a==='prev'||a==='next') {listPage+=a==='next'?1:-1;draw();}
        else if (a==='csv') exportCsv();
      } catch(error) { alert(error.message); }
    };
    draw();
  } catch(error) { root.innerHTML='<p class="notice">'+esc(error.message)+'</p>'; }
}
