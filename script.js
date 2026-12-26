(() => {
  const header = document.querySelector('.site-header');
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('navLinks');

  const closeNav = () => {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    nav.classList.remove('open');
  };

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      nav.classList.toggle('open', open);
    });

    const closeDrops = except => document.querySelectorAll('.nav-drop[open]').forEach(d => { if (d !== except) d.open = false; });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { closeNav(); closeDrops(); }));
    document.querySelectorAll('.nav-drop > summary').forEach(summary => summary.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      const parent = summary.parentElement;
      const willOpen = !parent.open;
      closeDrops();
      parent.open = willOpen;
    }));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeNav(); closeDrops(); } });
    document.addEventListener('click', e => {
      if (!nav.contains(e.target) && !toggle.contains(e.target)) { closeNav(); closeDrops(); }
    });
    window.addEventListener('resize', () => { if (window.innerWidth > 860) closeNav(); });
  }

  const onScroll = () => header?.classList.toggle('scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(el => io.observe(el));
  } else {
    revealItems.forEach(el => el.classList.add('visible'));
  }

  const input = document.getElementById('passwordInput');
  const showBtn = document.getElementById('togglePassword');
  const meter = document.getElementById('strengthMeter');
  const label = document.getElementById('strengthLabel');
  const hint = document.getElementById('strengthHint');
  const signals = document.getElementById('signalList');

  if (showBtn && input) {
    showBtn.addEventListener('click', () => {
      const visible = input.type === 'text';
      input.type = visible ? 'password' : 'text';
      showBtn.textContent = visible ? 'Show' : 'Hide';
      showBtn.setAttribute('aria-label', visible ? 'Show password' : 'Hide password');
      showBtn.setAttribute('aria-pressed', String(!visible));
    });
  }

  const common = new Set(['password', '123456', '123456789', 'qwerty', 'letmein', 'admin', 'welcome', 'iloveyou', 'abc123', 'password1', 'monkey', '123123']);

  const analyze = value => {
    const checks = [
      { ok: value.length >= 12, text: 'At least 12 characters' },
      { ok: /[a-z]/.test(value) && /[A-Z]/.test(value), text: 'Upper and lowercase letters' },
      { ok: /\d/.test(value), text: 'At least one number' },
      { ok: /[^A-Za-z0-9]/.test(value), text: 'At least one symbol' },
      { ok: value.length >= 4 && !common.has(value.toLowerCase()) && !/(.)\1{2,}/.test(value) && !/(1234|abcd|qwerty)/i.test(value), text: 'No common words or obvious sequences' }
    ];
    let score = 0;
    if (value.length >= 8) score++;
    if (value.length >= 12 && checks[1].ok) score++;
    if (checks[3].ok && checks[4].ok) score++;
    if (value.length >= 16 && checks[0].ok && checks[2].ok) score++;
    if (common.has(value.toLowerCase()) || /(1234|qwerty|password)/i.test(value)) score = Math.min(score, 1);
    if (!value) score = 0;
    return { score, checks };
  };

  if (input && meter && label && hint && signals) {
    const names = ['Start typing', 'Weak', 'Fair', 'Strong', 'Excellent'];
    const tips = [
      'Use 12+ characters with a mix of words, symbols, and numbers.',
      'Easy to guess. Try a longer passphrase with unusual words.',
      'Getting there. Add length and avoid common words or sequences.',
      'Good foundation. A unique passphrase would make it even harder to crack.',
      'Strong choice — just make sure you never reuse it anywhere else.'
    ];
    const update = () => {
      const val = input.value;
      const { score, checks } = analyze(val);
      meter.setAttribute('data-level', String(score));
      meter.setAttribute('aria-valuenow', String(score));
      label.textContent = val ? names[score] : names[0];
      label.style.color = score <= 1 && val ? 'var(--red-600)' : 'var(--blue-900)';
      hint.textContent = tips[score];
      signals.innerHTML = checks.map(c => `<li class="${c.ok ? 'good' : ''}">${c.text}</li>`).join('');
    };
    input.addEventListener('input', update);
    update();
  }

  const targets = Array.from(document.querySelectorAll('.flag-target'));
  const countEl = document.getElementById('flagCount');
  const explainEl = document.getElementById('flagExplain');
  const resetBtn = document.getElementById('resetFlags');

  const explanations = {
    urgency: 'Red flag: urgency and threats are designed to make you act before you think. Real organizations rarely give a 2-hour ultimatum.',
    link: 'Red flag: "http://" is unencrypted and the misspelled domain "secur3-bank-verify.com" imitates a real bank. Always open your bank app or type the address yourself.',
    sender: 'Red flag: the sender domain does not match the real bank and uses a lookalike spelling. Check the full address, not just the display name.'
  };

  const found = new Set();

  const renderFlags = () => {
    countEl.textContent = `${found.size} of 3 red flags found`;
    if (found.size === 3) {
      countEl.textContent = 'All 3 red flags spotted — nicely done!';
      explainEl.textContent = 'When in doubt: pause, verify through an official app or number, and never share passwords or one-time codes.';
    }
  };

  targets.forEach(target => {
    target.addEventListener('click', () => {
      const key = target.dataset.flag;
      found.add(key);
      target.classList.add('found');
      explainEl.textContent = explanations[key];
      renderFlags();
    });
  });

  resetBtn?.addEventListener('click', () => {
    found.clear();
    targets.forEach(t => t.classList.remove('found'));
    countEl.textContent = '0 of 3 red flags found';
    explainEl.textContent = 'Tap a highlighted phrase to see the warning sign.';
  });

  const urlQuiz = document.getElementById('urlQuiz');
  if (urlQuiz) {
    const cases = [
      { url: 'https://login.yourbank.com/signin', legit: true, why: 'The registered domain is yourbank.com, immediately left of the first single slash. "login" is just a subdomain.' },
      { url: 'https://yourbank.com.security-verify.net/login', legit: false, why: 'The real domain is security-verify.net. "yourbank.com" is only a subdomain meant to look official.' },
      { url: 'https://paypa1.com/account', legit: false, why: 'Typosquatting: the number 1 replaces the letter l. Always compare the domain character by character.' }
    ];
    urlQuiz.innerHTML = cases.map((c, i) => `
      <div class="url-question" data-case="${i}">
        <div class="uq-url">${c.url}</div>
        <div class="uq-actions">
          <button type="button" data-answer="legit">Legit</button>
          <button type="button" data-answer="fake">Fake</button>
        </div>
        <p class="uq-feedback"></p>
      </div>`).join('');
    urlQuiz.querySelectorAll('.url-question').forEach(card => {
      const item = cases[Number(card.dataset.case)];
      const feedback = card.querySelector('.uq-feedback');
      card.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => {
        const chosen = btn.dataset.answer;
        const correct = chosen === (item.legit ? 'legit' : 'fake');
        card.querySelectorAll('button').forEach(b => {
          b.classList.remove('selected', 'correct');
          if (b === btn) b.classList.add('selected');
          if (correct && b === btn) b.classList.add('correct');
          b.disabled = true;
        });
        feedback.textContent = (correct ? 'Correct! ' : 'Not quite. ') + item.why;
        feedback.classList.add('show');
      }));
    });
  }

  const quizApp = document.getElementById('quizApp');
  if (quizApp) {
    const questions = [
      {
        topic: 'Phishing',
        q: 'You get an email saying your bank account will be locked in 2 hours, with a link to "verify" your password. What should you do?',
        options: [
          'Click the link and sign in quickly to avoid the lockout',
          'Ignore the deadline, open the bank app or type the known address yourself, and report the email',
          'Reply to the sender asking if the message is real',
          'Forward it to friends so they can check their accounts'
        ],
        correct: 1,
        why: 'Urgency plus a request for your password is a classic phishing pattern. Always verify independently through the official app or a known address — never through the link in the message.'
      },
      {
        topic: 'Passwords',
        q: 'Which password choice is safest for an important account?',
        options: [
          'A short complex one like P@ssw0rd! used on several sites',
          'Your name plus your birth year, with a symbol at the end',
          'A long unique passphrase like copper-lantern-river-42 stored in a password manager',
          'The same 12-character password everywhere so it is easy to remember'
        ],
        correct: 2,
        why: 'Length and uniqueness beat short, predictable complexity. A long random passphrase managed by a password manager is hard to crack and limits damage if another service is breached.'
      },
      {
        topic: 'Two-factor authentication',
        q: 'Someone texts you a 6-digit login code you did not request, and a "support agent" asks you to read it out. What is happening?',
        options: [
          'A normal verification — share the code so support can finish helping you',
          'Likely an account takeover attempt; never share one-time codes and secure your account',
          'A harmless wrong-number text; delete it and do nothing',
          'A sign that your phone battery is low'
        ],
        correct: 1,
        why: 'One-time codes are the final key to your account. No legitimate company will ask for them. If you did not trigger the code, someone may have your password — change it and enable stronger 2FA.'
      },
      {
        topic: 'Online scams',
        q: 'An online "coach" promises guaranteed 30% weekly returns and says you must invest more to unlock your profits. This is most likely:',
        options: [
          'A legitimate high-yield investment opportunity',
          'An investment scam designed to take more money before disappearing',
          'A government-backed savings plan',
          'A safe way to earn passive income quickly'
        ],
        correct: 1,
        why: 'Guaranteed high returns do not exist, and blocking withdrawals unless you pay more is a hallmark of investment fraud. Stop sending money and report the platform.'
      },
      {
        topic: 'Malware',
        q: 'A pop-up says your device is infected and urges you to download a "free cleaner" right now. What is the safest response?',
        options: [
          'Install the cleaner immediately before the virus spreads',
          'Call the phone number on the pop-up for help',
          'Close the pop-up without downloading anything and rely on trusted, official security tools',
          'Disable your browser so the alert stops appearing'
        ],
        correct: 2,
        why: 'Scareware pop-ups often deliver the very malware they claim to remove. Close the page, avoid fake "update" or "cleaner" downloads, and use software from official sources.'
      },
      {
        topic: 'Online privacy',
        q: 'Before posting a photo of your boarding pass or a new home, what should you consider?',
        options: [
          'It is fine if your profile is private',
          'Barcode/QR codes, names, and location details can expose travel or home information — post later or crop them out',
          'Only the photo quality matters',
          'Deleting it after one hour makes it completely safe'
        ],
        correct: 1,
        why: 'Boarding passes contain booking codes and personal details; timestamps and backgrounds reveal where and when you are. Screenshots can outlive deleted posts.'
      },
      {
        topic: 'Fake websites',
        q: 'Which part of https://account.paypal.com.secure-check.net/login shows who really owns the site?',
        options: [
          'paypal.com',
          'https://',
          'secure-check.net',
          'account.paypal.com'
        ],
        correct: 2,
        why: 'Read the domain immediately left of the first single slash, from right to left: secure-check.net. Everything before it is just a subdomain chosen by the site owner.'
      },
      {
        topic: 'Identity & safety',
        q: 'You notice bills for accounts you never opened and a sudden drop in your credit score. What should you do first?',
        options: [
          'Wait a few months to see if it resolves itself',
          'Contact the affected institutions, freeze or lock accounts, place a credit freeze, and file an official identity-theft report',
          'Ignore it because it does not affect your existing accounts',
          'Pay the unfamiliar bills to avoid collection calls'
        ],
        correct: 1,
        why: 'Fast action limits the damage: secure existing accounts, dispute fraudulent activity, place a credit freeze, and file a report while keeping records of everything.'
      }
    ];

    let index = 0;
    let score = 0;
    let answers = [];
    const stepEl = document.getElementById('quizStep');
    const scoreEl = document.getElementById('quizScore');
    const barEl = document.getElementById('quizBarFill');
    const bodyEl = document.getElementById('quizBody');

    const escapeHtml = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    const renderResults = () => {
      stepEl.textContent = 'Quiz complete';
      scoreEl.textContent = `Score: ${score} / ${questions.length}`;
      barEl.style.width = '100%';
      const pct = Math.round((score / questions.length) * 100);
      try {
        const best = Number(localStorage.getItem('shielda.quizBest') || 0);
        if (pct > best) localStorage.setItem('shielda.quizBest', String(pct));
      } catch {}
      const title = pct >= 88 ? 'Sharp instincts!' : pct >= 63 ? 'Solid awareness' : 'Keep practicing';
      const blurb = pct >= 88
        ? 'You spotted the red flags consistently. Keep your habits sharp with the privacy sweep and monthly checks.'
        : pct >= 63
          ? 'You have a good foundation. Review the explanations below to close the remaining gaps.'
          : 'Every one of these tricks is learnable. Review the explanations below, then try again — practice is what builds the reflex.';

      bodyEl.innerHTML = `
        <div class="quiz-result">
          <div class="result-score">${pct}%</div>
          <h3>${title}</h3>
          <p>You got <strong>${score} of ${questions.length}</strong> correct. ${blurb}</p>
          <button type="button" class="quiz-next" id="quizRetry">Retake quiz</button>
        </div>
        <div class="quiz-review">
          <h4 class="review-title">Your answers &amp; explanations</h4>
          ${questions.map((item, i) => {
            const chosen = answers[i];
            const right = chosen === item.correct;
            return `<div class="review-item ${right ? 'review-right' : 'review-wrong'}">
              <div class="review-head"><span>${right ? '✓ Correct' : '× Missed'}</span><b>Q${i + 1} · ${escapeHtml(item.topic)}</b></div>
              <p class="review-q">${escapeHtml(item.q)}</p>
              ${right ? '' : `<p class="review-pick"><strong>Your answer:</strong> ${escapeHtml(item.options[chosen])}</p>`}
              <p class="review-pick"><strong>Correct answer:</strong> ${escapeHtml(item.options[item.correct])}</p>
              <p class="review-why"><strong>Why:</strong> ${escapeHtml(item.why)}</p>
            </div>`;
          }).join('')}
        </div>`;
      document.getElementById('quizRetry').addEventListener('click', () => {
        index = 0; score = 0; answers = [];
        renderQuestion();
      });
    };

    const renderQuestion = () => {
      const item = questions[index];
      stepEl.textContent = `Question ${index + 1} of ${questions.length}`;
      scoreEl.textContent = `Score: ${score}`;
      barEl.style.width = `${(index / questions.length) * 100}%`;
      bodyEl.innerHTML = `
        <span class="quiz-topic">${escapeHtml(item.topic)}</span>
        <h3 class="quiz-question">${escapeHtml(item.q)}</h3>
        <div class="quiz-options">
          ${item.options.map((opt, i) => `<button type="button" class="quiz-option" data-choice="${i}"><span class="opt-letter">${'ABCD'[i]}</span><span>${escapeHtml(opt)}</span></button>`).join('')}
        </div>
        <div class="quiz-feedback" id="quizFeedback" aria-live="polite"></div>`;

      bodyEl.querySelectorAll('.quiz-option').forEach(btn => btn.addEventListener('click', () => {
        const choice = Number(btn.dataset.choice);
        answers[index] = choice;
        const right = choice === item.correct;
        if (right) score++;
        bodyEl.querySelectorAll('.quiz-option').forEach((b, i) => {
          b.disabled = true;
          if (i === item.correct) b.classList.add('correct');
          if (i === choice && !right) b.classList.add('wrong');
        });
        scoreEl.textContent = `Score: ${score}`;
        const fb = document.getElementById('quizFeedback');
        fb.innerHTML = `<strong>${right ? 'Correct.' : 'Not quite.'}</strong> ${escapeHtml(item.why)}`;
        fb.style.display = 'block';
        const next = document.createElement('button');
        next.type = 'button';
        next.className = 'quiz-next';
        next.textContent = index === questions.length - 1 ? 'See results & explanations' : 'Next question →';
        next.addEventListener('click', () => {
          index++;
          if (index < questions.length) renderQuestion(); else renderResults();
        });
        fb.appendChild(next);
      }));
    };
    renderQuestion();
  }

  document.querySelectorAll('.reveal-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const answer = btn.nextElementSibling;
      if (!answer) return;
      const show = answer.hidden;
      answer.hidden = !show;
      btn.textContent = show ? 'Hide response' : 'Reveal safer response';
    });
  });

  const readJson = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  };
  const saveJson = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  };

  const tips = [
    { category: 'Passwords', title: 'Use a four-word passphrase', text: 'Four random words are easier to remember and much harder to crack than a short password full of symbols.' },
    { category: 'Accounts', title: 'Turn on two-factor authentication', text: 'Enable an authenticator app or passkey on your email and banking accounts today — start with your email.' },
    { category: 'Phishing', title: 'Pause before you click', text: 'When a message demands immediate action, stop for ten seconds and verify through an official app or number.' },
    { category: 'Privacy', title: 'Review app permissions', text: 'Check which apps can see your location, camera, and microphone. Remove access they do not need.' },
    { category: 'Fake sites', title: 'Read the domain from right to left', text: 'The words immediately before the first single slash tell you who really owns the page.' },
    { category: 'Scams', title: 'Never pay with gift cards', text: 'No legitimate government, bank, or company asks for gift cards or crypto to release funds or fix an account.' },
    { category: 'Passwords', title: 'Stop reusing passwords', text: 'One breached site should never unlock your email or bank. Use a password manager to keep unique logins.' },
    { category: 'Malware', title: 'Ignore fake update pop-ups', text: 'Close browser alerts asking you to install a "security update" and get updates from official settings instead.' },
    { category: 'Social media', title: 'Delay posting your location', text: 'Share travel photos after you return, not while you are away, and turn off location tags on posts.' },
    { category: 'Identity', title: 'Shred sensitive paper', text: 'Destroy bank statements, medical paperwork, and pre-approved credit offers before discarding them.' },
    { category: 'Privacy', title: 'Clean up old accounts', text: 'Delete accounts you no longer use — forgotten accounts hold old data and weak passwords.' },
    { category: 'Safety habit', title: 'Check for active sessions', text: 'Once a month, sign out of devices and sessions you do not recognize in your important accounts.' }
  ];

  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  let tipIndex = dayOfYear % tips.length;
  let practiced = new Set(readJson('shielda.tips', []));
  const tipTitle = document.getElementById('tipTitle');
  const tipText = document.getElementById('tipText');
  const tipCategory = document.getElementById('tipCategory');
  const tipPracticed = document.getElementById('tipPracticed');
  const tipTotal = document.getElementById('tipTotal');
  const tipProgressFill = document.getElementById('tipProgressFill');
  const tipGrid = document.getElementById('tipGrid');

  const renderTips = () => {
    if (!tipTitle) return;
    const tip = tips[tipIndex];
    tipTitle.textContent = tip.title;
    tipText.textContent = tip.text;
    tipCategory.textContent = tip.category;
    tipPracticed.textContent = String(practiced.size);
    tipTotal.textContent = String(tips.length);
    tipProgressFill.style.width = `${(practiced.size / tips.length) * 100}%`;
    document.getElementById('tipDone').textContent = practiced.has(tipIndex) ? 'Practiced ✓' : 'Mark as practiced ✓';
    if (tipGrid) {
      tipGrid.innerHTML = tips.map((t, i) => `
        <button type="button" class="tip-mini ${i === tipIndex ? 'active' : ''} ${practiced.has(i) ? 'done' : ''}" data-tip="${i}">
          <span>${practiced.has(i) ? '✓ ' : ''}${escapeHtml(t.category)}</span>
          <strong>${escapeHtml(t.title)}</strong>
        </button>`).join('');
      tipGrid.querySelectorAll('[data-tip]').forEach(btn => btn.addEventListener('click', () => {
        tipIndex = Number(btn.dataset.tip);
        renderTips();
      }));
    }
  };

  document.getElementById('tipDone')?.addEventListener('click', () => {
    if (practiced.has(tipIndex)) practiced.delete(tipIndex); else practiced.add(tipIndex);
    saveJson('shielda.tips', Array.from(practiced));
    renderTips();
  });
  document.getElementById('tipNext')?.addEventListener('click', () => {
    tipIndex = (tipIndex + 1) % tips.length;
    renderTips();
  });
  renderTips();

  const topics = [
    { id: 'phishing', label: 'Phishing & scams' },
    { id: 'passwords', label: 'Password safety' },
    { id: 'mfa', label: 'Two-factor authentication' },
    { id: 'privacy', label: 'Online privacy' },
    { id: 'wifi', label: 'Public Wi-Fi' },
    { id: 'malware', label: 'Malware prevention' },
    { id: 'social', label: 'Social media safety' },
    { id: 'identity', label: 'Identity & response' }
  ];

  const trackerList = document.getElementById('trackerList');
  const doneTopics = new Set(readJson('shielda.progress', []));

  const renderTracker = () => {
    if (!trackerList) return;
    const pct = Math.round((doneTopics.size / topics.length) * 100);
    const ring = document.querySelector('.tracker-ring');
    if (ring) ring.style.setProperty('--pct', String(pct));
    document.getElementById('trackerPct').textContent = `${pct}%`;
    document.getElementById('trackerCount').textContent = `${doneTopics.size} of ${topics.length} topics studied`;
    document.getElementById('trackerLevel').textContent = pct === 100 ? 'Safety pro' : pct >= 50 ? 'Building strong habits' : pct > 0 ? 'Getting started' : 'Ready to begin';
    document.getElementById('trackerDetail').textContent = pct === 100 ? 'You have covered all core topics. Keep your daily habits sharp!' : 'Tick off each topic as you study it to build your safety score.';
    const badges = [
      { label: 'First step', earned: doneTopics.size >= 1 },
      { label: 'Halfway there', earned: pct >= 50 },
      { label: 'Safety pro', earned: pct === 100 }
    ];
    document.getElementById('trackerBadges').innerHTML = badges.map(b => `<span class="badge-pill ${b.earned ? 'earned' : ''}">${b.earned ? '✓ ' : ''}${b.label}</span>`).join('');
    trackerList.innerHTML = topics.map(t => `
      <div class="tracker-item ${doneTopics.has(t.id) ? 'done' : ''}">
        <button type="button" class="tracker-check" data-topic="${t.id}" aria-label="Toggle ${escapeHtml(t.label)}">✓</button>
        <label class="tracker-label" data-topic="${t.id}">${escapeHtml(t.label)}</label>
      </div>`).join('');
    trackerList.querySelectorAll('[data-topic]').forEach(el => el.addEventListener('click', () => {
      const id = el.dataset.topic;
      if (doneTopics.has(id)) doneTopics.delete(id); else doneTopics.add(id);
      saveJson('shielda.progress', Array.from(doneTopics));
      renderTracker();
    }));
  };

  document.getElementById('trackerReset')?.addEventListener('click', () => {
    doneTopics.clear();
    saveJson('shielda.progress', []);
    renderTracker();
  });
  renderTracker();

  const entries = [
    { term: 'Phishing', category: 'Threats', def: 'A fake message or site that impersonates a trusted organization to steal logins, codes, or money.', action: 'Pause, verify through an official app or known number, and never use the link in the message.', keywords: 'email scam lure verification' },
    { term: 'Smishing', category: 'Threats', def: 'Phishing delivered by SMS text message, often about parcels, unpaid fees, or bank alerts.', action: 'Check the claim in the official app rather than tapping the text link.', keywords: 'sms text mobile delivery' },
    { term: 'Vishing', category: 'Threats', def: 'Voice phishing — a phone call from someone posing as support, a bank, or a government official.', action: 'Hang up and call the organization on a number you already trust.', keywords: 'phone call voice support' },
    { term: 'Social engineering', category: 'Threats', def: 'Manipulating people through urgency, authority, fear, or friendliness into breaking normal security habits.', action: 'Treat unusual pressure as a signal to slow down and double-check.', keywords: 'manipulation urgency authority' },
    { term: 'Typosquatting', category: 'Threats', def: 'Registering a lookalike domain with a tiny spelling change, such as paypa1.com instead of paypal.com.', action: 'Compare the domain character by character and use bookmarks.', keywords: 'fake domain lookalike url' },
    { term: 'Subdomain spoofing', category: 'Threats', def: 'Hiding a fake registered domain after a trusted name, e.g. yourbank.com.verify.net — where verify.net is the real owner.', action: 'Look only at the domain immediately left of the first single slash.', keywords: 'url address bar domain' },
    { term: 'Ransomware', category: 'Threats', def: 'Malware that locks or encrypts your files and demands payment for their return.', action: 'Keep offline backups, do not pay, disconnect the device, and seek professional help.', keywords: 'encryption files backup' },
    { term: 'Spyware & keyloggers', category: 'Threats', def: 'Software that quietly records activity, keystrokes, or screenshots without clear consent.', action: 'Install only trusted software, review permissions, and use reputable protection.', keywords: 'tracking monitoring keystrokes surveillance' },
    { term: 'SIM swapping', category: 'Threats', def: 'An attacker convinces your carrier to move your phone number to their SIM, intercepting SMS codes.', action: 'Use an authenticator app or passkey instead of SMS 2FA and set a carrier PIN.', keywords: 'sms 2fa phone number' },
    { term: 'Doxxing', category: 'Threats', def: 'Publishing someone’s private details — address, phone, workplace — without permission.', action: 'Do not share or amplify it; report it and contact local authorities if threatened.', keywords: 'personal information exposure' },
    { term: 'Passphrase', category: 'Defenses', def: 'A long password made of several random words, easy to remember but hard for computers to guess.', action: 'Use 4+ random words, unique to every account, stored in a password manager.', keywords: 'password long strong' },
    { term: 'Password manager', category: 'Defenses', def: 'An encrypted vault that generates and stores unique passwords for each of your accounts.', action: 'Protect the vault with a strong master passphrase and 2FA; it also helps spot fake domains.', keywords: 'vault autofill unique' },
    { term: 'Two-factor authentication (2FA)', category: 'Defenses', def: 'A second check beyond your password — such as an app code, passkey, or hardware key — required to sign in.', action: 'Enable it on email, banking, and social accounts; prefer an authenticator app or passkey over SMS.', keywords: 'mfa otp code login' },
    { term: 'Passkey', category: 'Defenses', def: 'A phishing-resistant login credential tied to your device biometric or PIN, replacing passwords.', action: 'Turn on passkeys where offered and keep your device locked with a strong PIN or biometrics.', keywords: 'passwordless biometric fido' },
    { term: 'Authenticator app', category: 'Defenses', def: 'An app that generates short-lived offline one-time codes for 2FA without relying on SMS.', action: 'Save the backup codes offline when setting it up.', keywords: 'totp code mfa app' },
    { term: 'VPN', category: 'Defenses', def: 'A virtual private network that encrypts traffic between your device and a trusted server, useful on public Wi-Fi.', action: 'Choose a reputable provider; a VPN does not make phishing links safe.', keywords: 'wifi encryption public network' },
    { term: 'Encryption', category: 'Defenses', def: 'Scrambling data so only someone with the key can read it — used in HTTPS, backups, and messaging.', action: 'Look for HTTPS on sensitive sites and encrypt device backups.', keywords: 'https privacy data' },
    { term: 'Credit freeze', category: 'Defenses', def: 'A restriction with credit bureaus that stops new credit accounts from being opened in your name.', action: 'Request a freeze if you suspect identity theft; lift it temporarily when you need new credit.', keywords: 'identity theft bureau' },
    { term: 'Data breach', category: 'Accounts', def: 'An incident where a company’s stored customer data is accessed or stolen by attackers.', action: 'Change reused passwords immediately, enable 2FA, and watch for targeted phishing.', keywords: 'leak credentials exposed' },
    { term: 'One-time code (OTP)', category: 'Accounts', def: 'A short, single-use code sent to verify a login or action — effectively a temporary key to your account.', action: 'Never read it out or share it with anyone, including someone claiming to be support.', keywords: 'sms verification 2fa' },
    { term: 'Active sessions', category: 'Accounts', def: 'Devices currently signed in to an account, including old phones or browsers you forgot about.', action: 'Review and sign out of unfamiliar sessions in your account security settings.', keywords: 'devices logged in' },
    { term: 'App permissions', category: 'Privacy', def: 'Access you grant an app to device features like camera, microphone, contacts, or location.', action: 'Grant the minimum needed, prefer "while using", and delete apps with excessive requests.', keywords: 'location camera microphone' },
    { term: 'Metadata', category: 'Privacy', def: 'Hidden information attached to files and photos, such as GPS coordinates, timestamps, and device type.', action: 'Strip metadata or turn off location tagging before sharing images publicly.', keywords: 'photo exif location' },
    { term: 'Fraud alert', category: 'Privacy', def: 'A notice placed with credit bureaus asking lenders to verify your identity before granting credit.', action: 'Place one if you suspect your personal information is being misused.', keywords: 'identity credit' }
  ];

  const categories = ['All', ...new Set(entries.map(e => e.category))];
  const guideSearch = document.getElementById('guideSearch');
  const guideList = document.getElementById('guideList');
  const guideFilters = document.getElementById('guideFilters');
  const guideClear = document.getElementById('guideClear');
  let activeCategory = 'All';

  const highlight = (text, query) => {
    const safe = escapeHtml(text);
    if (!query) return safe;
    const q = escapeHtml(query).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(`(${q})`, 'gi'), '<mark>$1</mark>');
  };

  const renderGuide = () => {
    if (!guideList) return;
    const q = guideSearch.value.trim().toLowerCase();
    const shown = entries.filter(e => {
      if (activeCategory !== 'All' && e.category !== activeCategory) return false;
      if (!q) return true;
      return [e.term, e.category, e.def, e.action, e.keywords].join(' ').toLowerCase().includes(q);
    });
    document.getElementById('guideCount').textContent = `${shown.length} ${shown.length === 1 ? 'entry' : 'entries'}${q ? ` matching "${guideSearch.value.trim()}"` : ''}`;
    guideClear.hidden = !q;
    guideList.innerHTML = shown.length ? shown.map(e => `
      <details class="guide-entry">
        <summary><span class="guide-entry-title"><strong>${highlight(e.term, guideSearch.value.trim())}</strong><small>${escapeHtml(e.category)}</small></span></summary>
        <div class="guide-body"><p>${highlight(e.def, guideSearch.value.trim())}</p><div class="guide-action"><strong>What to do:</strong> ${escapeHtml(e.action)}</div></div>
      </details>`).join('') : '<div class="guide-empty">No matches found. Try a different keyword or choose "All" categories.</div>';
  };

  if (guideFilters && guideList) {
    guideFilters.innerHTML = categories.map(c => `<button type="button" class="filter-chip ${c === 'All' ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('');
    guideFilters.querySelectorAll('[data-cat]').forEach(btn => btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      guideFilters.querySelectorAll('[data-cat]').forEach(b => b.classList.toggle('active', b === btn));
      renderGuide();
    }));
    guideSearch.addEventListener('input', renderGuide);
    guideClear.addEventListener('click', () => { guideSearch.value = ''; renderGuide(); guideSearch.focus(); });
    renderGuide();
  }

  const faqSearch = document.getElementById('faqSearch');
  const faqList = document.getElementById('faqList');
  const faqFilters = document.getElementById('faqFilters');
  const faqEmpty = document.getElementById('faqEmpty');
  if (faqSearch && faqList && faqFilters) {
    const items = Array.from(faqList.querySelectorAll('details'));
    const cats = ['All', ...new Set(items.map(d => d.dataset.cat))];
    let faqCat = 'All';
    faqFilters.innerHTML = cats.map(c => `<button type="button" class="filter-chip ${c === 'All' ? 'active' : ''}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('');
    const applyFaq = () => {
      const q = faqSearch.value.trim().toLowerCase();
      let visible = 0;
      items.forEach(item => {
        const match = (faqCat === 'All' || item.dataset.cat === faqCat) &&
          (!q || (item.querySelector('summary').textContent + ' ' + item.querySelector('p').textContent).toLowerCase().includes(q));
        item.hidden = !match;
        if (match) visible++;
      });
      faqEmpty.hidden = visible > 0;
    };
    faqFilters.querySelectorAll('[data-cat]').forEach(btn => btn.addEventListener('click', () => {
      faqCat = btn.dataset.cat;
      faqFilters.querySelectorAll('[data-cat]').forEach(b => b.classList.toggle('active', b === btn));
      applyFaq();
    }));
    faqSearch.addEventListener('input', applyFaq);
    applyFaq();
  }
})();
