const key = 'seba-admin-language';
const translations = {
  'ড্যাশবোর্ড': 'Dashboard', 'পণ্য': 'Products', 'ক্যাটাগরি': 'Categories', 'ইনভেন্টরি': 'Inventory',
  'সেলস ও POS': 'Sales & POS', 'গ্রাহক': 'Customers', 'সরবরাহকারী': 'Suppliers', 'ক্রয়': 'Purchases',
  'রিপেয়ার ও সার্ভিস': 'Repairs & Service', 'ওয়েবসাইটের সেবা': 'Website Services', 'ইনভয়েস': 'Invoices',
  'হিসাব ও খরচ': 'Accounts & Expenses', 'রিপোর্ট': 'Reports', 'অ্যাকাউন্ট': 'Accounts', 'কার্যক্রমের ইতিহাস': 'Activity History', 'সেটিংস': 'Settings',
  'পণ্য যোগ': 'Add Product', 'গ্রাহক যোগ': 'Add Customer', 'রিপেয়ার জব': 'Repair Job', 'নতুন বিক্রি': 'New Sale', 'নতুন ক্রয়': 'New Purchase', 'খরচ যোগ': 'Add Expense',
  'মূল Website': 'Main Website', 'লগআউট': 'Log out', 'রিফ্রেশ': 'Refresh', 'ব্যবসার বর্তমান সারাংশ': 'Current business summary',
  'মোট পণ্য': 'Total Products', 'মোট গ্রাহক': 'Total Customers', 'মোট বিক্রি': 'Total Sales', 'আজকের বিক্রি': "Today's Sales",
  'স্টকের ক্রয়মূল্য': 'Inventory Cost', 'মোট বকেয়া': 'Total Due', 'সক্রিয় রিপেয়ার': 'Active Repairs', 'ডেলিভারি সম্পন্ন': 'Repairs Delivered',
  'মাসিক বিক্রি': 'Monthly Sales', 'আয়ের সারাংশ': 'Income Summary', 'সাম্প্রতিক বিক্রি': 'Recent Sales', 'সাম্প্রতিক রিপেয়ার': 'Recent Repairs',
  'কম স্টক': 'Low Stock', 'দ্রুত তথ্য যোগ': 'Quick Add', 'উপরের নীল বোতামগুলো চাপলে সংশ্লিষ্ট ফর্ম খুলবে।': 'Use the buttons above to open the matching form.',
  'এখনো বিক্রির রেকর্ড নেই।': 'No sales recorded yet.', 'বিক্রির রেকর্ড নেই।': 'No sales records found.', 'কোনো পণ্য পাওয়া যায়নি।': 'No products found.',
  'খুঁজুন': 'Search', 'সাজান': 'Sort by', 'নাম': 'Name', 'বিক্রয়মূল্য': 'Selling Price', 'স্টক': 'Stock', 'আগের': 'Previous', 'পরের': 'Next',
  'পণ্য': 'Product', 'ক্যাটাগরি': 'Category', 'মূল্য': 'Price', 'সীমা অনুযায়ী কম স্টকের রেকর্ড নেই।': 'No products are below their stock limit.',
  'অনুমোদিত অ্যাকাউন্ট': 'Authorized Accounts', 'অফিসের অনুমোদিত Admin ও Staff-এর লগইন পরিচালনা করুন।': 'Manage sign-ins for approved Admin and Staff.',
  'কর্মী ব্যবস্থাপনা': 'Staff Management', 'ভাষা নির্বাচন': 'Choose language',
  'নিশ্চিত বিক্রির মোট মূল্য।': 'Total value of confirmed sales.',
  'রিপেয়ার জবের রেকর্ড নেই।': 'No repair jobs recorded.',
  'কোনো রিপেয়ার জব পাওয়া যায়নি।': 'No repair jobs found.',
  'Gmail প্রোফাইল ছবি যোগ বা বদলান': 'Add or change Gmail profile photo',
  'প্রোফাইল ছবি যোগ বা বদলান': 'Add or change profile photo',
  'মেনু দেখান বা লুকান': 'Show or hide menu',
  'রঙের থিম বদলান': 'Change color theme',
  'কর্মী লগইন': 'Staff sign in', 'অনুমোদিত অ্যাকাউন্ট দিয়ে প্রবেশ করুন।': 'Sign in with an authorized account.',
  'কর্মী ইমেইল': 'Work email', 'পাসওয়ার্ড': 'Password', 'নিরাপদে লগইন': 'Sign in securely',
  'মূল Sales Website': 'Main Sales Website', 'প্রথম Admin অ্যাকাউন্ট তৈরি': 'Create the first Admin account',
  'আপনার Admin প্রোফাইল তৈরি করুন।': 'Create your Admin profile.', 'Admin-এর নাম': 'Admin name',
  'পাসওয়ার্ড আবার লিখুন': 'Confirm password',
  'Admin অ্যাকাউন্ট তৈরি': 'Create Admin account', 'দুইবার একই পাসওয়ার্ড লিখুন।': 'Enter the same password twice.',
  'লগইন সম্পন্ন হয়নি।': 'Sign in failed.', 'ডেটা লোড হচ্ছে…': 'Loading data…',
  'ক্যাটাগরির নাম': 'Category name', 'বিবরণ': 'Description', 'ছবির URL': 'Image URL',
  'দৃশ্যমানতা': 'Visibility', 'ক্রম': 'Order', 'সেবার ক্যাটাগরি': 'Service category',
  'সেবার নাম': 'Service name', 'পণ্যের নাম': 'Product name',
  'SKU / কোড': 'SKU / Code', 'ব্র্যান্ড': 'Brand', 'মডেল': 'Model', 'ক্রয়মূল্য (৳)': 'Purchase price (৳)',
  'বিক্রয়মূল্য (৳)': 'Selling price (৳)', 'কম স্টকের সীমা': 'Low stock threshold',
  'প্রকাশের অবস্থা': 'Publication status', 'গ্রাহকের নাম': 'Customer name', 'সরবরাহকারীর নাম': 'Supplier name',
  'ফোন': 'Phone', 'ঠিকানা': 'Address', 'কর্মীর নাম': 'Staff name', 'পদবি': 'Designation',
  'ডিভাইসের ধরন': 'Device type', 'সিরিয়াল': 'Serial number', 'সঙ্গে পাওয়া সামগ্রী': 'Included accessories',
  'সমস্যা': 'Reported issue', 'প্রাথমিক অবস্থা': 'Initial condition', 'টেকনিশিয়ান': 'Technician',
  'ডায়াগনসিস': 'Diagnosis', 'প্রয়োজনীয় পার্টস': 'Required parts', 'পার্টস খরচ (৳)': 'Parts cost (৳)',
  'সার্ভিস চার্জ (৳)': 'Service charge (৳)', 'গ্রহণের তারিখ': 'Received date',
  'সম্ভাব্য ডেলিভারি': 'Estimated delivery', 'ডেলিভারি তারিখ': 'Delivery date', 'ওয়ারেন্টি': 'Warranty',
  'খরচের বিবরণ': 'Expense description', 'পরিমাণ (৳)': 'Amount (৳)', 'হিসাব': 'Account',
  'ব্যবসার রেকর্ড': 'Business records', 'কর্মীর যোগাযোগের রেকর্ড': 'Staff contact records',
  'কর্মী অ্যাকাউন্ট': 'Staff accounts', 'অনুমোদিত লগইন': 'Authorized sign-ins', 'কর্মী যোগ': 'Add staff',
  'অস্থায়ী পাসওয়ার্ড': 'Temporary password', 'নতুন পাসওয়ার্ড': 'New password', 'পাসওয়ার্ড বদল': 'Change password',
  'পাসওয়ার্ড সংরক্ষণ': 'Save password', 'অ্যাকাউন্ট তৈরি': 'Create account', 'অ্যাকাউন্টের তথ্য পড়া যায়নি।': 'Could not load account information.',
  'কর্মীর অ্যাকাউন্ট শুধু মালিক পরিচালনা করতে পারবেন।': 'Only the owner can manage staff accounts.',
  'কর্মী বিক্রি, গ্রাহক ও রিপেয়ারের কাজে সীমাবদ্ধ। Admin-only হিসাব, ক্রয় এবং কর্মী ব্যবস্থাপনা সার্ভার থেকে সুরক্ষিত।': 'Staff access is limited to sales, customers, and repairs. Accounts, purchases, and staff management are protected by the server.',
  'নাম': 'Name', 'ইমেইল': 'Email', 'ভূমিকা': 'Role', 'সক্রিয়': 'Active', 'বন্ধ': 'Inactive',
  'চালু করুন': 'Activate', 'বেছে নিন': 'Select', 'এখনো কোনো রেকর্ড নেই।': 'No records yet.',
  'সংশোধন': 'Edit', 'সম্পাদনা': 'Edit', 'বিস্তারিত': 'Details', 'পেমেন্ট': 'Payment', 'রসিদ': 'Receipt',
  'নতুন যোগ করুন': 'Add new', 'সংরক্ষণ': 'Save', 'বাতিল': 'Cancel', 'বন্ধ করুন': 'Close',
  'রিপেয়ার জব': 'Repair job', 'অবস্থা': 'Status', 'গ্রহণ': 'Received', 'তারিখ': 'Date',
  'কর্মী অ্যাকাউন্ট যোগ': 'Add staff account', 'কমপক্ষে ১২ অক্ষরের পাসওয়ার্ড দিন; কর্মীকে নিরাপদে জানান।': 'Use at least 12 characters and share the password securely with the staff member.',
  'পাসওয়ার্ড বদল · ': 'Change password · ', 'মালিক': 'Owner', 'শুধু মালিক পরিচালনা করতে পারবেন।': 'Only the owner can manage this section.',
  'Business Admin': 'Business Admin', 'অফিস ব্যবস্থাপনা': 'Office Management',
  'ড্যাশবোর্ড সেটআপ': 'Dashboard setup', 'ব্যবসার ডেটাবেস এখনো তৈরি হয়নি': 'The business database has not been created yet',
  'প্রথমবার চালু করুন': 'Initial setup', 'আগের পণ্য ডেটাবেস থাকলে পণ্যগুলো আমদানি হবে। না থাকলে খালি ডেটাবেস তৈরি হবে।': 'Products will be imported from the previous database when available. Otherwise, an empty database will be created.',
  'আপনার পুরোনো ডেটাবেস অন্য ফোল্ডারে থাকলে আগে সেটি প্রকল্পের data ফোল্ডারে seba.sqlite নামে রাখুন।': 'If your existing database is elsewhere, place it in the project data folder as seba.sqlite first.',
  'ডেটাবেস চালু করুন': 'Initialize database', 'তৈরি হচ্ছে…': 'Creating…', 'আবার চেষ্টা করুন': 'Try again',
  'ডেটাবেস তৈরি হয়নি। ডেটা ফোল্ডার ও সার্ভারের ত্রুটি পরীক্ষা করুন।': 'The database was not created. Check the data folder and server errors.',
  'বিক্রির হিসাবের ডেটাবেস এখনো চালু হয়নি।': 'The sales database has not been initialized yet.',
  'রিপেয়ার জবের রেকর্ড নেই।': 'No repair jobs recorded.', 'কোনো রিপেয়ার জব পাওয়া যায়নি।': 'No repair jobs found.',
  'কম স্টকের রেকর্ড নেই।': 'No low stock records.', 'বিক্রির রেকর্ড নেই।': 'No sales records.',
  'বর্তমান SQLite পণ্য তালিকা দেখানো হচ্ছে। বিক্রি, গ্রাহক ও রিপেয়ারের নতুন হিসাব এখনো চালু হয়নি।': 'Showing the current SQLite product list. New sales, customer, and repair tracking has not been initialized.',
  'প্রকাশের অবস্থা': 'Publication status', 'সেবা চার্জ (৳)': 'Service charge (৳)', 'ছবির URL': 'Image URL',
  'খোলার সময়': 'Business hours', 'যোগাযোগের ফোন': 'Contact phone', 'WhatsApp লিংক': 'WhatsApp link',
  'সামাজিক মাধ্যমের লিংক': 'Social media link', 'হোমপেজ পরিচিতি': 'Homepage introduction', 'ব্যানারের ছবির URL': 'Banner image URL',
  'ব্যবসার নাম': 'Business name', 'About Us': 'About Us', 'তারিখ অনুযায়ী বিক্রি ও খরচ': 'Sales and expenses by date',
  'শুরু': 'From', 'শেষ': 'To', 'CSV ডাউনলোড': 'Download CSV', 'ধরন': 'Type', 'রেফারেন্স': 'Reference',
  'বিক্রি': 'Sale', 'খরচ': 'Expense', 'রেকর্ড': 'Record', 'মাধ্যম': 'Method', 'একক বিক্রয়মূল্য': 'Unit selling price',
  'একক ক্রয়মূল্য': 'Unit purchase cost', 'পরিবর্তন': 'Change', 'কারণ': 'Reason', 'অ্যাকাউন্ট': 'Account',
  'ডিভাইস': 'Device', 'জব নম্বর': 'Job number', 'প্রকাশিত': 'Published', 'খসড়া': 'Draft', 'আর্কাইভ': 'Archived',
  'সক্রিয়': 'Active', 'নিষ্ক্রিয়': 'Inactive', 'পণ্য যোগ': 'Add product', 'পেমেন্ট যোগ': 'Add payment',
  'স্টক পরিবর্তন': 'Adjust stock', 'নতুন সেবা': 'Add service', 'সেবার ক্যাটাগরি যোগ': 'Add service category',
  'নতুন ক্রয়': 'New purchase', 'নতুন বিক্রি': 'New sale', 'খরচ যোগ': 'Add expense', 'CSV রপ্তানি': 'Export CSV',
  'আলাদা ব্যবসার ডেটাবেস তৈরি করবেন?': 'Create a separate business database?',
  'কর্মীর লগইন ও অনুমতি পরিচালনা এখনো নেই।': 'Staff login and permissions are not managed here.',
  'পেমেন্ট যোগ': 'Add payment', 'রেকর্ড পরিবর্তনের ইতিহাস': 'Record change history',
  'ক্যাটাগরি': 'Category', 'ক্রয়': 'Purchase', 'সার্ভিস': 'Service', 'সম্পন্ন': 'Complete',
  'কোমল': 'Soft', 'গভীর': 'Deep',
  'কাজটি সম্পন্ন হয়নি।': 'The operation could not be completed.', 'ডেটা পড়া যায়নি।': 'Could not load the data.',
  'এখনো কোনো রেকর্ড নেই।': 'No records yet.', 'কাজ': 'Actions', 'মোট': 'Total', 'বিভাগ': 'Category',
  'গ্রহণের তারিখ': 'Received date', 'একক ক্রয়মূল্য (৳)': 'Unit purchase cost (৳)', 'লাইন যোগ করুন': 'Add line',
  'আরও পণ্য': 'Add another product', 'সাবটোটাল': 'Subtotal', 'বাদ দিন': 'Remove',
  'বিক্রি নিশ্চিত': 'Confirm sale', 'ক্রয় নিশ্চিত': 'Confirm purchase', 'পেমেন্ট নথিভুক্ত': 'Record payment',
  'প্রিন্ট / PDF': 'Print / PDF', 'বিক্রির ইনভয়েস': 'Sales invoice', 'ক্রয়ের বিবরণ': 'Purchase details',
  'তালিকায় খুঁজুন': 'Search this list', 'ইনভেন্টরি': 'Inventory', 'স্টক পরিবর্তন ও ইতিহাস': 'Stock adjustments and history',
  'পণ্য অনুযায়ী স্টক': 'Stock by product', 'স্টক ইতিহাস': 'Stock history', 'নিশ্চিত লেনদেনের তালিকা': 'Confirmed transactions',
  'হিসাব ও খরচ': 'Accounts and expenses', 'রিপোর্ট': 'Reports', 'ব্যবসায়িক রেকর্ড পরিবর্তনের ইতিহাস': 'Business record change history',
  'সেটিংস': 'Settings', 'ব্যবসার পরিচিতি': 'Business profile', 'পাবলিক Services পৃষ্ঠার বিষয়বস্তু': 'Public Services page content',
  'সেবার ক্যাটাগরি': 'Service category', 'প্রথমবার নতুন ব্যবসায়িক ডেটাবেস তৈরি করুন।': 'Create the business database for the first time.',
  'পুরোনো পণ্য কপি করে আলাদা admin.sqlite তৈরি হবে। আগে ব্যাকআপ রাখুন।': 'A separate admin.sqlite will be created from the old product list. Back up first.',
  'কম স্টকের রেকর্ড': 'Low stock records', 'কর্মীর অ্যাকাউন্ট শুধু মালিক পরিচালনা করতে পারবেন।': 'Only the owner can manage staff accounts.',
  'অ্যাকাউন্ট তৈরি হয়নি।': 'Account was not created.', 'অ্যাকাউন্টের অবস্থা বদলায়নি।': 'Account status was not changed.',
  'অ্যাকাউন্ট পাওয়া যায়নি।': 'Account was not found.', 'পাসওয়ার্ড বদলানো যায়নি।': 'Password was not changed.',
  'আলাদা ব্যবসার ডেটাবেস তৈরি করবেন?': 'Create a separate business database?', 'রেকর্ড': 'Record', 'মাধ্যম': 'Method',
  'পণ্য অনুযায়ী স্টক': 'Stock by product', 'পণ্য অনুসারে স্টক': 'Stock by product',
  'খসড়া': 'Draft', 'প্রকাশিত': 'Published', 'আর্কাইভ': 'Archived',
  'গ্রহণ করা হয়েছে': 'Received', 'পরীক্ষাধীন': 'Under Diagnosis', 'পার্টসের অপেক্ষায়': 'Waiting for Parts',
  'মেরামত চলছে': 'In Repair', 'পরীক্ষা চলছে': 'Testing', 'ডেলিভারির জন্য প্রস্তুত': 'Ready for Delivery',
  'ডেলিভারি সম্পন্ন': 'Delivered', 'বাতিল': 'Cancelled', 'নগদ': 'Cash', 'ব্যাংক': 'Bank', 'মোবাইল ব্যাংকিং': 'Mobile Banking',
  'নিষ্ক্রিয় করুন': 'Deactivate',
  'কোমল থিমে যান': 'Switch to soft theme', 'গভীর থিমে যান': 'Switch to deep theme'
};
const reverse = Object.fromEntries(Object.entries(translations).map(([bn, en]) => [en, bn]));
const picker = document.querySelector('#language-picker');
const summary = document.querySelector('#language-toggle');
let language = localStorage.getItem(key) === 'en' ? 'en' : 'bn';

function translateText(value) {
  const text = value.trim();
  const translated = language === 'en' ? translations[text] : reverse[text];
  return translated ? value.replace(text, translated) : value;
}

function translateTree(root) {
  if (root.nodeType === Node.TEXT_NODE) {
    const translated = translateText(root.nodeValue);
    if (translated !== root.nodeValue) root.nodeValue = translated;
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE && root !== document) return;
  const elements = root === document ? [document.documentElement, ...document.body.querySelectorAll('*')] : [root, ...root.querySelectorAll('*')];
  for (const element of elements) {
    for (const attr of ['placeholder', 'title', 'aria-label']) {
      const value = element.getAttribute?.(attr);
      if (value) element.setAttribute(attr, translateText(value));
    }
    for (const child of element.childNodes) {
      if (child.nodeType !== Node.TEXT_NODE) continue;
      const translated = translateText(child.nodeValue);
      if (translated !== child.nodeValue) child.nodeValue = translated;
    }
  }
}

function applyLanguage(next) {
  language = next === 'en' ? 'en' : 'bn';
  try { localStorage.setItem(key, language); } catch {}
  document.documentElement.lang = language;
  document.dispatchEvent(new CustomEvent('seba-language-change', { detail: { language } }));
  if (summary) {
    summary.textContent = language === 'en' ? '🌐 English' : '🌐 বাংলা';
    summary.setAttribute('aria-label', language === 'en' ? 'Choose language' : 'ভাষা নির্বাচন');
  }
  picker?.querySelectorAll('[data-language]').forEach(button => button.setAttribute('aria-checked', String(button.dataset.language === language)));
  translateTree(document);
}

picker?.addEventListener('click', event => {
  const option = event.target.closest('[data-language]');
  if (!option) return;
  applyLanguage(option.dataset.language);
  picker.open = false;
});
applyLanguage(language);
new MutationObserver(records => {
  for (const record of records) {
    if (record.type === 'characterData') translateTree(record.target);
    else for (const node of record.addedNodes) translateTree(node);
  }
}).observe(document.body, { childList: true, subtree: true });
