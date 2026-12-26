(() => {
  const ACCOUNT_KEY = 'shielda.account';
  const SESSION_KEY = 'shielda.session';

  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  };
  const write = (key, val) => {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  };

  const toHex = buffer => Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2, '0')).join('');

  const simpleHash = (text, salt) => {
    let h = 2166136261;
    const s = `${salt}:${text}`;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(8, '0') + ':' + s.length.toString(16);
  };

  const deriveHash = async (password, salt) => {
    if (window.crypto?.subtle) {
      const enc = new TextEncoder();
      const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
      const bits = await crypto.subtle.deriveBits(
        { name: 'PBKDF2', salt: enc.encode(salt), iterations: 100000, hash: 'SHA-256' },
        key, 256
      );
      return { algo: 'pbkdf2-sha256', value: toHex(bits) };
    }
    return { algo: 'local-demo', value: simpleHash(password, salt) };
  };

  const verify = async (password, account) => {
    const result = await deriveHash(password, account.salt);
    return result.algo === account.algo && result.value === account.hash;
  };

  window.ShieldaAuth = {
    getSession: () => read(SESSION_KEY, null),
    logout: () => {
      try { localStorage.removeItem(SESSION_KEY); } catch {}
    }
  };

  document.querySelectorAll('[data-toggle-password]').forEach(btn => {
    btn.addEventListener('click', () => {
      const field = document.getElementById(btn.dataset.togglePassword);
      if (!field) return;
      const show = field.type === 'password';
      field.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Hide' : 'Show';
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      btn.setAttribute('aria-pressed', String(show));
    });
  });

  const showNotice = (el, message, ok = false) => {
    if (!el) return;
    el.textContent = message;
    el.classList.toggle('ok', ok);
    el.classList.add('show');
  };

  const setError = (input, message) => {
    const err = document.getElementById(`${input.id}Error`);
    if (err) {
      err.textContent = message;
      err.classList.toggle('show', Boolean(message));
    }
    input.setAttribute('aria-invalid', String(Boolean(message)));
  };

  const sessionBanner = document.getElementById('sessionBanner');
  const session = window.ShieldaAuth.getSession();
  if (sessionBanner && session) {
    const nameEl = document.getElementById('sessionName');
    if (nameEl) nameEl.textContent = session.name || session.email || 'guest';
    sessionBanner.classList.add('show');
    document.getElementById('sessionLogout')?.addEventListener('click', () => {
      window.ShieldaAuth.logout();
      sessionBanner.classList.remove('show');
    });
  }

  const emailOk = value => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
  const common = new Set(['password', '123456', '12345678', 'qwerty', 'letmein', 'admin', 'welcome', 'iloveyou', 'abc123']);

  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    const name = document.getElementById('regName');
    const email = document.getElementById('regEmail');
    const pass = document.getElementById('regPassword');
    const confirm = document.getElementById('regConfirm');
    const terms = document.getElementById('regTerms');
    const notice = document.getElementById('regNotice');
    const bars = document.getElementById('regStrength');
    const strengthText = document.getElementById('regStrengthText');

    const scorePass = v => {
      if (!v) return 0;
      let s = 0;
      if (v.length >= 8) s++;
      if (v.length >= 12 && /[a-z]/.test(v) && /[A-Z]/.test(v)) s++;
      if (/\d/.test(v) && /[^A-Za-z0-9]/.test(v)) s++;
      if (v.length >= 16) s++;
      if (common.has(v.toLowerCase()) || /(.)\1{2,}/.test(v)) s = Math.min(s, 1);
      return s;
    };

    pass?.addEventListener('input', () => {
      const s = scorePass(pass.value);
      if (bars) bars.setAttribute('data-level', String(s));
      if (strengthText) strengthText.textContent = ['Too short', 'Weak', 'Fair', 'Strong', 'Excellent'][s];
      setError(pass, '');
    });
    [name, email, confirm].forEach(el => el?.addEventListener('input', () => setError(el, '')));

    registerForm.addEventListener('submit', async e => {
      e.preventDefault();
      let valid = true;
      if (name.value.trim().length < 2) { setError(name, 'Enter your name (at least 2 characters).'); valid = false; }
      if (!emailOk(email.value)) { setError(email, 'Enter a valid email address.'); valid = false; }
      if (pass.value.length < 8 || !/[a-zA-Z]/.test(pass.value) || !/\d/.test(pass.value)) {
        setError(pass, 'Use at least 8 characters with a letter and a number.'); valid = false;
      }
      if (confirm.value !== pass.value) { setError(confirm, 'Passwords do not match.'); valid = false; }
      if (!terms.checked) { showNotice(notice, 'Please confirm the local-demo notice to continue.'); valid = false; }
      if (!valid) return;

      const existing = read(ACCOUNT_KEY, null);
      if (existing && existing.email.toLowerCase() === email.value.trim().toLowerCase()) {
        setError(email, 'An account with this email already exists on this device. Try logging in.');
        return;
      }
      const salt = window.crypto?.getRandomValues
        ? Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2, '0')).join('')
        : Array.from({ length: 16 }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0')).join('');
      const derived = await deriveHash(pass.value, salt);
      write(ACCOUNT_KEY, {
        name: name.value.trim(), email: email.value.trim(), salt,
        hash: derived.value, algo: derived.algo, created: new Date().toISOString()
      });
      write(SESSION_KEY, { name: name.value.trim(), email: email.value.trim(), guest: false, since: Date.now() });
      window.location.href = 'dashboard.html';
    });
  }

  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    const email = document.getElementById('loginEmail');
    const pass = document.getElementById('loginPassword');
    const remember = document.getElementById('loginRemember');
    const notice = document.getElementById('loginNotice');
    [email, pass].forEach(el => el?.addEventListener('input', () => setError(el, '')));

    loginForm.addEventListener('submit', async e => {
      e.preventDefault();
      let valid = true;
      if (!emailOk(email.value)) { setError(email, 'Enter a valid email address.'); valid = false; }
      if (!pass.value) { setError(pass, 'Enter your password.'); valid = false; }
      if (!valid) return;

      const account = read(ACCOUNT_KEY, null);
      if (!account || account.email.toLowerCase() !== email.value.trim().toLowerCase() || !(await verify(pass.value, account))) {
        showNotice(notice, 'No matching local account found. Check your details, or create a free profile on this device.');
        return;
      }
      write(SESSION_KEY, {
        name: account.name, email: account.email, guest: false,
        remember: Boolean(remember?.checked), since: Date.now()
      });
      window.location.href = 'dashboard.html';
    });
  }
})();
