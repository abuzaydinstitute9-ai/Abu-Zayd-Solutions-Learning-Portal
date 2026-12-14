// Email and password login (Firebase). Does nothing until CONFIG.firebase is filled in.
// Note: this hides pages in the browser; files in a public repository are still public.
(async () => {
  const open = ['index', 'admin'];
  if (!CONFIG.firebase || open.includes(document.body.dataset.page)) return;
  const main = document.querySelector('main');
  main.hidden = true;
  const box = document.createElement('div');
  box.className = 'login';
  box.textContent = 'Loading…';
  main.before(box);
  const add = src => new Promise((ok, no) => document.head.append(Object.assign(document.createElement('script'), { src, onload: ok, onerror: no })));
  try {
    const base = 'https://www.gstatic.com/firebasejs/10.12.2/';
    await add(base + 'firebase-app-compat.js');
    await add(base + 'firebase-auth-compat.js');
    firebase.initializeApp(CONFIG.firebase);
  } catch (e) {
    box.textContent = 'Login could not load. Check your connection and refresh.';
    return;
  }
  const auth = firebase.auth();
  auth.onAuthStateChanged(user => {
    main.hidden = !user;
    if (user) {
      box.innerHTML = '<p><span></span> <button id="out">Sign out</button></p>';
      box.querySelector('span').textContent = 'Signed in as ' + user.email;
      box.querySelector('#out').onclick = () => auth.signOut();
      document.querySelector('.demo')?.remove();
      return;
    }
    box.innerHTML = `<h1>Student login</h1><form><label>Email<input type="email" id="em" autocomplete="username" required></label>
      <label>Password<input type="password" id="pw" autocomplete="current-password" required></label>
      <p><button>Sign in</button> <button type="button" id="reset">Set or reset password</button></p></form><p role="status" id="msg"></p>`;
    const msg = box.querySelector('#msg'), email = () => box.querySelector('#em').value.trim();
    box.querySelector('form').onsubmit = e => {
      e.preventDefault();
      auth.signInWithEmailAndPassword(email(), box.querySelector('#pw').value)
        .catch(() => { msg.textContent = 'Sign-in failed. Check your email and password.'; });
    };
    box.querySelector('#reset').onclick = () => {
      if (!email()) { msg.textContent = 'Type your email first.'; return; }
      auth.sendPasswordResetEmail(email()).catch(() => {});
      msg.textContent = 'If that email is registered, a password link has been sent. Check spam too.';
    };
  });
})();
