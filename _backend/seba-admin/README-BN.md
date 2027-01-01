# SEBA Admin — নিরাপদ ব্যবসা ব্যবস্থাপনা

## স্থানীয়ভাবে চালানো

Node.js 24 বা পরবর্তী সংস্করণ ব্যবহার করুন। রিপোজিটরির root থেকে চালান:

```powershell
node .\_backend\seba-admin\server.mjs
```

প্রথমবার স্থানীয় লগইন পৃষ্ঠায় Admin-এর নাম, `ahmadsayem99@gmail.com` ইমেইল এবং নিজের পাসওয়ার্ড সেট করুন। এই প্রথম-চালুর সেটআপ শুধু loopback/এই কম্পিউটারে কাজ করে; অনলাইন ভিজিটর Admin দাবি করতে পারবে না। Production host-এ প্রথম Admin তৈরির জন্য `SEBA_ADMIN_EMAIL` অবশ্যই `ahmadsayem99@gmail.com` হবে এবং শুরুতে `SEBA_ADMIN_PASSWORD` secret environment settings-এ দিতে হবে। এই workspace-এ server স্বয়ংক্রিয়ভাবে পাশের `work/data` ফোল্ডারের আগের ডেটা ব্যবহার করবে; production-এ `SEBA_DATA_DIR` দিয়ে private persistent volume নির্দিষ্ট করুন। স্থানীয় ঠিকানা `http://127.0.0.1:3001/admin/`। সার্ভার বন্ধ করতে `Ctrl+C` চাপুন।

## নিরাপত্তা

- লগইন ছাড়া কোনো ব্যবসায়িক API ব্যবহার করা যায় না। ব্রাউজারে Dashboard URL দিলে লগইন পৃষ্ঠায় পাঠায়।
- `ahmadsayem99@gmail.com` হলো Owner/Admin পরিচয়। শুধু Owner কর্মী লগইন অ্যাকাউন্ট তৈরি, বন্ধ/চালু ও পাসওয়ার্ড রিসেট করতে পারেন।
- Owner/Admin-এর ব্যবসায়িক নিয়ন্ত্রণ পূর্ণ; Staff-এর অনুমতি সীমিত এবং সার্ভারেও পরীক্ষা হয়।
- Staff বিক্রি, গ্রাহক ও রিপেয়ারের কাজে সীমাবদ্ধ; ক্রয়, লাভ/ক্রয়মূল্য, খরচ, সেটিংস ও অ্যাকাউন্ট দেখতে বা বদলাতে পারেন না। অনুমতি সার্ভারেও যাচাই হয়।
- পাসওয়ার্ড `scrypt` দিয়ে salt-সহ hash হয়। ৮ ঘণ্টার server-side session, `HttpOnly`, `SameSite=Strict` cookie, POST অনুরোধ যাচাই এবং লগইন প্রচেষ্টার সীমা আছে। Production-এ cookie `Secure` হয়।
- প্রথম Admin তৈরির জন্য শুধু শুরুতে `SEBA_ADMIN_EMAIL` এবং `SEBA_ADMIN_PASSWORD` সেট করুন। Hosting-এ secret/environment settings-এ দিন; source code, Git, website JavaScript বা URL-এ রাখবেন না। Bootstrap password deploy-এর পর host settings থেকে সরান.

## Admin Dashboard-এ কর্মী যোগ করা

Admin Dashboard → **অ্যাকাউন্ট** → কর্মীর নাম, ইমেইল, ভূমিকা ও একবারের পাসওয়ার্ড লিখে অ্যাকাউন্ট তৈরি করুন। Staff-কে লগইন URL, ইমেইল ও অস্থায়ী পাসওয়ার্ড ব্যক্তিগতভাবে দিন। Admin প্রয়োজন হলে অ্যাকাউন্ট বন্ধ বা পাসওয়ার্ড রিসেট করতে পারবেন। একাধিক Admin রাখুন, যাতে শেষ সক্রিয় Admin বন্ধ না হয়।

## অনলাইনে প্রকাশের শর্ত

বর্তমান Sales Website GitHub Pages-এ static ফাইল; সেখানে Node.js সার্ভার বা SQLite চলে না। এই Dashboard-কে production-এ প্রকাশ করতে Node.js 24+, HTTPS reverse proxy, secret environment variables এবং স্থায়ী private disk/volume-সহ Node host দরকার। `SEBA_DATA_DIR`-কে সেই private persistent volume-এ বসাতে হবে; এতে `admin.sqlite` ও `auth.sqlite` থাকবে। একটি temporary filesystem ব্যবহার করলে deploy/restart-এ ব্যবসা ও অ্যাকাউন্ট ডেটা হারাতে পারে।

এই ফোল্ডারে এখনো কোনো প্রস্তুত/অনুমোদিত remote backend project বা deployed API নেই। তাই production link এবং public website-এর কর্মী লগইন লিংক হোস্ট নির্ধারণ না হওয়া পর্যন্ত চালু করা যাবে না। GitHub Pages-এ `/admin/` লিখলে নিরাপদ Node backend তৈরি হয় না।

## পরীক্ষা ও ব্যাকআপ

```powershell
node --test .\_backend\seba-admin\test.mjs .\_backend\seba-admin\content.test.mjs
```

ব্যাকআপে ব্যবসার `admin.sqlite` এবং অ্যাকাউন্ট/সেশনের `auth.sqlite`—দুটিই অন্তর্ভুক্ত করুন। ব্যক্তিগত গ্রাহক তথ্য থাকলে ব্যাকআপ এনক্রিপ্টেড ও সীমিত প্রবেশাধিকারের স্থানে রাখুন।

## Public Sales Website content API

`GET /api/content` কেবল `Published` এবং দৃশ্যমান category-র public fields ফেরায়। ক্রয়মূল্য, গ্রাহক, বিক্রি, কর্মচারী বা অন্য private business record ফেরায় না। অনুরোধের `Origin` `SEBA_PUBLIC_ORIGIN`-এর সঙ্গে না মিললে browser request বন্ধ থাকে। এর default হলো `https://ahmadsayem99-eng.github.io`।

Backend HTTPS host-এ চালালে host-এর environment-এ `SEBA_DATA_DIR` হিসেবে স্থায়ী private volume, `SEBA_PUBLIC_ORIGIN` হিসেবে public website-এর origin, এবং `PORT` সেট করুন। Sales Website-এ API ব্যবহার সক্রিয় করতে `sales/runtime.js`-এর `publicApiBase`-এ backend-এর HTTPS origin দিতে হবে। খালি থাকলে website বর্তমান static `sales/data/catalog.json` fallback ব্যবহার করবে। কোনো secret `runtime.js`-এ রাখা যাবে না।

Backend source এবং test এই রিপোজিটরির `_backend/seba-admin/`-এ আছে। SQLite business data এখানে রাখা হয় না; root `.gitignore` `_backend/data/` বাদ দেয়।