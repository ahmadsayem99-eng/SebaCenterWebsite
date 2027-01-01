const form = document.querySelector('#login-form');
let error = document.querySelector('#login-error');
const heading = document.querySelector('.login-card h1');
const subtitle = document.querySelector('.login-card > p');
let setupMode = false;
form.addEventListener('submit', async event => {
  event.preventDefault();
  const button = form.querySelector('button');
  button.disabled = true;
  error.hidden = true;
  try {
    const values = setupMode
      ? { email: form.elements.email.value, name: form.elements.name.value, password: form.elements.password.value, confirmPassword: form.elements.confirmPassword.value }
      : { email: form.elements.email.value, password: form.elements.password.value };
    const response = await fetch(setupMode ? '/admin/api/setup' : '/admin/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-SEBA-Request': '1' },
      body: JSON.stringify(values)
    });
    const body = await response.json();
    if (!response.ok) throw Error(body.error || 'লগইন সম্পন্ন হয়নি।');
    location.replace('/admin/');
  } catch (cause) {
    error.textContent = cause.message || 'সার্ভারের সঙ্গে সংযোগ হয়নি।';
    error.hidden = false;
  } finally { button.disabled = false; }
});

fetch('/admin/api/session').then(async response => {
  if (!response.ok) return;
  const body = await response.json();
  if (!body.setupRequired) return;
  setupMode = true;
  heading.textContent = 'প্রথম Admin অ্যাকাউন্ট তৈরি';
  subtitle.textContent = 'আপনার Admin প্রোফাইল তৈরি করুন।';
  form.innerHTML = '<label>Admin-এর নাম<input name="name" required maxlength="100" autocomplete="name"></label>' +
    '<label>কর্মী ইমেইল<input name="email" type="email" autocomplete="username" required maxlength="190"></label>' +
    '<label>পাসওয়ার্ড<input name="password" type="password" autocomplete="new-password" required minlength="12" maxlength="256"></label>' +
    '<label>পাসওয়ার্ড আবার লিখুন<input name="confirmPassword" type="password" autocomplete="new-password" required minlength="12" maxlength="256"></label>' +
    '<button class="primary" type="submit">Admin অ্যাকাউন্ট তৈরি</button><p id="login-error" class="form-error" role="alert" hidden></p>';
  error = document.querySelector('#login-error');
}).catch(() => {});
