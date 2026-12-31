export const categories = [
 ['desktop','Desktop Computer','ডেস্কটপ কম্পিউটার'],['laptop','Laptop','ল্যাপটপ'],
 ['cpu','Processor (CPU)','প্রসেসর'],['motherboard','Motherboard','মাদারবোর্ড'],
 ['ram','RAM','র‍্যাম'],['storage','SSD & HDD','স্টোরেজ'],
 ['graphics','Graphics Card','গ্রাফিক্স কার্ড'],['psu','Power Supply','পাওয়ার সাপ্লাই'],
 ['case','Casing','কম্পিউটার কেস'],['cooler','CPU Cooler','কুলার'],
 ['monitor','Monitor','মনিটর'],['keyboard','Keyboard & Mouse','কিবোর্ড ও মাউস'],
 ['audio','Headphone & Speaker','অডিও'],['network','Networking Products','নেটওয়ার্কিং'],
 ['printer','Printer & Scanner','প্রিন্টার ও স্ক্যানার'],['accessories','Computer Accessories','এক্সেসরিজ'],
 ['cables','Cables & Connectors','কেবল ও কানেক্টর']
];
const shapes={
 desktop:'<rect x="3" y="4" width="13" height="11" rx="2"/><path d="M9.5 15v4m-4 2h9"/><rect x="18" y="5" width="4" height="15" rx="1"/><path d="M20 16h.1"/>',
 laptop:'<rect x="4" y="4" width="16" height="12" rx="2"/><path d="M2 18h20l-2 3H4z"/>',
 cpu:'<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="8" y="8" width="8" height="8" rx="1"/><path d="M8 2v3m4-3v3m4-3v3M8 19v3m4-3v3m4-3v3M2 8h3m-3 4h3m-3 4h3m14-8h3m-3 4h3m-3 4h3"/>',
 motherboard:'<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="6" y="6" width="8" height="8" rx="1"/><path d="M17 6v10m2-10v10M6 17h8m-8 2h8"/>',
 ram:'<rect x="2" y="7" width="20" height="10" rx="2"/><path d="M5 10h3v4H5zm5 0h3v4h-3zm5 0h4v4h-4zM5 17v2m4-2v2m5-2v2m5-2v2"/>',
 storage:'<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="4"/><path d="M12 10l4 5m-9 3h3"/>',
 graphics:'<rect x="2" y="6" width="19" height="12" rx="2"/><circle cx="9" cy="12" r="4"/><path d="M9 8v8m-4-4h8m3-3h3m-3 3h3m-3 3h3M5 18v3m3-3v3"/>',
 psu:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="11" cy="12" r="5"/><path d="M11 7v10m-5-5h10m2-4h1m-1 4h1"/>',
 case:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M9 6h6m-6 3h6"/><circle cx="12" cy="16" r="2"/>',
 cooler:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M10 10C4 5 14 2 14 8m0 4c8-3 7 7 1 5m-4-3c-2 8-10 3-6-1"/>',
 monitor:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-5 1h10"/>',
 keyboard:'<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M5 10h.1m3 0h.1m3 0h.1m3 0h.1m3 0h.1M5 13h.1m3 0h.1m3 0h.1m3 0h.1m3 0h.1M8 16h8"/>',
 audio:'<path d="M3 13v-2a9 9 0 0 1 18 0v2"/><rect x="2" y="12" width="5" height="8" rx="2"/><rect x="17" y="12" width="5" height="8" rx="2"/>',
 network:'<path d="M3 10a14 14 0 0 1 18 0M6 13a9 9 0 0 1 12 0m-9 3a5 5 0 0 1 6 0"/><circle cx="12" cy="19" r="1"/>',
 printer:'<path d="M6 8V3h12v5M6 16H3V9h18v7h-3"/><rect x="6" y="13" width="12" height="8" rx="1"/><path d="M17 11h1"/>',
 accessories:'<path d="M4 8h16v12H4zM8 8V5h8v3m-8 5h8"/>',
 cables:'<path d="M6 3v5m4-5v5M4 8h8v3a4 4 0 0 1-8 0zm4 7v2a4 4 0 0 0 8 0v-5m-3 0h6V8h-6z"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 heart:'<path d="M12 21 3.8 12.8a5.5 5.5 0 0 1 7.8-7.8l.4.5.4-.5a5.5 5.5 0 0 1 7.8 7.8z"/>',
 cart:'<path d="M2 3h3l3 13h11l3-9H6"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 tool:'<path d="M14 4a6 6 0 0 0-7 8l-5 6 4 4 6-6a6 6 0 0 0 8-8l-5 5-4-4z"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 shield:'<path d="M12 2 3 6v6c0 5 5 8 9 10 4-2 9-5 9-10V6z"/><path d="m8 12 3 3 5-6"/>'
};
export function icon(name){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(shapes[name]||shapes.accessories)+'</svg>'}
export function categoryOf(p){
 const raw=String(p.category||'').toLowerCase();
 if(categories.some(([id])=>id===raw))return raw;
 const patterns=[['motherboard',/motherboard|mainboard/],['cooler',/cooler|heatsink/],['graphics',/graphics|gpu|video card/],['psu',/power supply|psu/],['storage',/ssd|hdd|storage|hard disk/],['cpu',/processor|\bcpu\b/],['ram',/\bram\b|memory/],['monitor',/monitor|display/],['keyboard',/keyboard|mouse/],['audio',/headphone|speaker|headset/],['network',/network|router|switch/],['printer',/printer|scanner/],['cables',/cable|connector/],['laptop',/laptop|notebook/],['desktop',/desktop|\bpc\b/],['case',/casing|case/]];
 for(const [id,re] of patterns)if(re.test(raw))return id;
 if(p.group==='laptop'||p.group==='desktop')return p.group;
 return 'accessories';
}
export const escapeHtml = v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const money = n=>'TK '+Number(n||0).toLocaleString('en-BD');
export const categoryName = id=>categories.find(c=>c[0]===id)?.[1]||'Computer Accessories';
