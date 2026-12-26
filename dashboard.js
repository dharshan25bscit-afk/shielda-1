(() => {
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  };
  const write = (key, val) => {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  };
  const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const lessons = [
    { id: 'phishing', title: 'Phishing & scams', summary: 'Recognize deceptive emails, texts, and calls before they get you to click or pay.', points: ['Pause when a message creates urgency or fear', 'Verify through an official app or known number', 'Never share passwords or one-time codes'], flags: ['Mismatched sender address', 'Lookalike domains and shortened links', 'Threats of suspension or 2-hour deadlines'] },
    { id: 'passwords', title: 'Password safety', summary: 'Use long, unique passphrases so one breach never unlocks your other accounts.', points: ['Use 12+ characters or 4 random words', 'Keep a different password for every account', 'Use a password manager to generate and store them'], flags: ['Common words, names, or sequences', 'Reusing the same password everywhere', 'Passwords saved in plain-text notes'] },
    { id: 'mfa', title: 'Two-factor authentication', summary: 'Add a second lock so a stolen password alone cannot open your account.', points: ['Prefer passkeys or hardware keys', 'Use an authenticator app when passkeys are unavailable', 'Save recovery codes offline'], flags: ['Someone asking you to read out a one-time code', 'Unexpected login codes you did not trigger', 'Relying on SMS alone for critical accounts'] },
    { id: 'privacy', title: 'Online privacy', summary: 'Control what you share, who sees it, and how long it stays online.', points: ['Review app permissions regularly', 'Limit location, camera, and microphone access', 'Delete old accounts and unused data'], flags: ['Apps requesting unrelated permissions', 'Public posts revealing travel or home details', 'Photo metadata with GPS coordinates'] },
    { id: 'wifi', title: 'Public Wi-Fi', summary: 'Stay safe on open networks in cafés, airports, and hotels.', points: ['Confirm the exact network name with staff', 'Avoid sensitive logins or payments on open Wi-Fi', 'Use a trusted VPN when connecting'], flags: ['Lookalike "evil twin" hotspots', 'No password and no captive portal', 'Automatic connections to unknown networks'] },
    { id: 'malware', title: 'Malware prevention', summary: 'Keep harmful software off your devices and know the warning signs.', points: ['Keep your OS and apps updated', 'Install only from official stores and publishers', 'Keep offline backups of important files'], flags: ['Fake "virus detected" pop-ups', 'Unexpected attachments or archives', 'Unknown apps requesting broad permissions'] },
    { id: 'social', title: 'Social media safety', summary: 'Share with care and recognize fake accounts and manipulative DMs.', points: ['Set profiles private where possible', 'Verify unexpected messages through another channel', 'Delay posting location until after you leave'], flags: ['Sudden investment pitches from friends', 'Boarding passes or live location posts', 'Fake profiles with copied photos'] },
    { id: 'identity', title: 'Identity theft & response', summary: 'Spot misuse of your personal details early and act fast to contain it.', points: ['Shred sensitive paper and collect mail promptly', 'Enable 2FA and check account alerts', 'Freeze credit if you suspect misuse'], flags: ['Bills for accounts you never opened', 'Unfamiliar password reset alerts', 'Sudden unexplained credit-score changes'] }
  ];

  const habits = [
    { id: 'unique-passwords', title: 'Unique passwords on every important account', sub: 'Email, banking, and social accounts each have their own password.' },
    { id: 'mfa-on', title: 'Two-factor authentication enabled', sub: 'Passkey, authenticator app, or hardware key where supported.' },
    { id: 'password-manager', title: 'Using a password manager', sub: 'Generating and storing strong, unique credentials securely.' },
    { id: 'updates-on', title: 'Automatic updates turned on', sub: 'Operating system, browser, and apps stay patched.' },
    { id: 'privacy-reviewed', title: 'App permissions reviewed this month', sub: 'Location, camera, and microphone limited to what is needed.' },
    { id: 'backup', title: 'Offline or encrypted backup exists', sub: 'Important files are backed up and restores have been tested.' },
    { id: 'alerts-on', title: 'Login and transaction alerts enabled', sub: 'You get notified of suspicious sign-ins and payments.' },
    { id: 'public-wifi', title: 'Public Wi-Fi habits in place', sub: 'Avoid sensitive logins on open networks or use a trusted VPN.' }
  ];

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

  const guide = [
    { term: 'Phishing', category: 'Threats', def: 'A fake message or site impersonating a trusted organization to steal logins, codes, or money.', action: 'Pause, verify through an official app or known number, and never use the link in the message.' },
    { term: 'Smishing', category: 'Threats', def: 'Phishing delivered by SMS, often about parcels, unpaid fees, or bank alerts.', action: 'Check the claim in the official app rather than tapping the text link.' },
    { term: 'Ransomware', category: 'Threats', def: 'Malware that locks or encrypts files and demands payment.', action: 'Keep offline backups, do not pay, disconnect the device, and seek professional help.' },
    { term: 'Spyware & keyloggers', category: 'Threats', def: 'Software that quietly records activity, keystrokes, or screenshots without clear consent.', action: 'Install only trusted software, review permissions, and use reputable protection.' },
    { term: 'Typosquatting', category: 'Threats', def: 'A lookalike domain with a tiny spelling change, such as paypa1.com.', action: 'Compare the domain character by character and use bookmarks.' },
    { term: 'Passphrase', category: 'Defenses', def: 'A long password made of several random words, easy to remember and hard to crack.', action: 'Use 4+ random words, unique to every account, stored in a password manager.' },
    { term: 'Two-factor authentication', category: 'Defenses', def: 'A second check beyond your password, such as an app code or passkey.', action: 'Prefer a passkey or authenticator app over SMS on important accounts.' },
    { term: 'Passkey', category: 'Defenses', def: 'A phishing-resistant login credential tied to your device biometric or PIN.', action: 'Turn on passkeys where offered and lock your device with a strong PIN or biometrics.' },
    { term: 'VPN', category: 'Defenses', def: 'An encrypted tunnel between your device and a trusted server, useful on public Wi-Fi.', action: 'Use a reputable provider; a VPN does not make phishing links safe.' },
    { term: 'Credit freeze', category: 'Defenses', def: 'A restriction with credit bureaus stopping new accounts from opening in your name.', action: 'Request one if you suspect identity theft; lift it temporarily when needed.' },
    { term: 'One-time code (OTP)', category: 'Accounts', def: 'A short single-use code that acts as a temporary key to your account.', action: 'Never read it out or share it with anyone, including someone claiming to be support.' },
    { term: 'App permissions', category: 'Privacy', def: 'Access granted to an app to use device features like camera or location.', action: 'Grant the minimum needed and remove unused apps.' }
  ];

  const quiz = [
    { topic: 'Phishing', q: 'A "bank alert" text says your card is locked and links to a verification page. What is safest?', options: ['Tap the link and enter your details', 'Open your bank app or type the known address yourself', 'Call the number in the text', 'Forward it to contacts'], correct: 1, why: 'Text links can lead to convincing fake pages. Always verify through the official app or a number you already trust.' },
    { topic: 'Passwords', q: 'Which is the strongest password habit?', options: ['One complex short password reused everywhere', 'A unique 4-word passphrase per account in a manager', 'Your name with a number and symbol', 'Writing passwords in a plain note'], correct: 1, why: 'Long, unique passphrases stored in a password manager limit damage from breaches and resist guessing.' },
    { topic: '2FA', q: 'A "support agent" asks you to read out a 6-digit code that just arrived. You should:', options: ['Share it to finish the fix', 'Refuse and secure your account', 'Ignore it completely forever', 'Send it by email instead'], correct: 1, why: 'One-time codes are account keys. No legitimate support team ever asks for them.' },
    { topic: 'Fake websites', q: 'Which part of https://account.paypal.com.secure-check.net/login identifies the real owner?', options: ['paypal.com', 'https://', 'secure-check.net', 'account.paypal.com'], correct: 2, why: 'The registered domain immediately left of the first single slash is secure-check.net, not paypal.com.' },
    { topic: 'Identity theft', q: 'You see unfamiliar accounts and a sudden credit drop. Your first priority is to:', options: ['Wait a month', 'Lock affected accounts, change passwords, freeze credit, and file a report', 'Pay the unfamiliar bills', 'Close all your accounts permanently'], correct: 1, why: 'Fast containment limits damage: secure accounts, dispute fraud, freeze credit, and file an official report.' }
  ];

  const doneLessons = new Set(read('shielda.progress', []));
  const doneHabits = new Set(read('shielda.habits', []));
  const practicedTips = new Set(read('shielda.tips', []));
  const activity = read('shielda.activity', {});
  const session = window.ShieldaAuth?.getSession();

  const logActivity = () => {
    const day = new Date().toISOString().slice(0, 10);
    activity[day] = (activity[day] || 0) + 1;
    write('shielda.activity', activity);
  };

  const themeBtn = document.getElementById('themeBtn');
  const savedTheme = read('shielda.theme', 'light');
  document.documentElement.setAttribute('data-theme', savedTheme);
  themeBtn?.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    write('shielda.theme', next);
  });

  const sidebar = document.getElementById('sidebar');
  const scrim = document.getElementById('scrim');
  const menuBtn = document.getElementById('menuBtn');
  const closeDrawer = () => {
    sidebar?.classList.remove('open');
    scrim?.classList.remove('show');
    menuBtn?.setAttribute('aria-expanded', 'false');
  };
  menuBtn?.addEventListener('click', () => {
    const open = !sidebar.classList.contains('open');
    sidebar.classList.toggle('open', open);
    scrim.classList.toggle('show', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  scrim?.addEventListener('click', closeDrawer);

  const viewNames = { overview: 'Overview', lessons: 'Learning modules', quiz: 'Scenario quiz', habits: 'Safety habits', tips: 'Daily tips', guide: 'Quick guide' };
  document.querySelectorAll('[data-view]').forEach(btn => btn.addEventListener('click', () => {
    const target = btn.dataset.view;
    document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${target}`));
    const title = document.getElementById('viewTitle');
    if (title) title.textContent = viewNames[target] || 'Dashboard';
    closeDrawer();
  }));
  document.querySelectorAll('[data-jump]').forEach(btn => btn.addEventListener('click', () => {
    document.querySelector(`[data-view="${btn.dataset.jump}"]`)?.click();
  }));

  const displayName = session?.name || 'Guest learner';
  const firstName = displayName.split(' ')[0];
  document.getElementById('userName').textContent = displayName;
  document.getElementById('userEmail').textContent = session?.email || 'Local offline profile';
  document.getElementById('userAvatar').textContent = firstName.charAt(0).toUpperCase();
  document.getElementById('sessionPill').textContent = session?.email ? 'Local profile' : 'Guest mode';
  document.getElementById('greetingText').textContent = `Welcome back, ${firstName}`;
  document.getElementById('logoutBtn').addEventListener('click', () => {
    window.ShieldaAuth?.logout();
    window.location.href = 'login.html';
  });

  const quizBest = () => {
    try { return Math.min(100, Math.max(0, Number(localStorage.getItem('shielda.quizBest') || 0))); } catch { return 0; }
  };

  const renderOverview = () => {
    const lessonPct = Math.round((doneLessons.size / lessons.length) * 100);
    const habitPct = Math.round((doneHabits.size / habits.length) * 100);
    const tipPct = Math.round((practicedTips.size / tips.length) * 100);
    const qBest = quizBest();
    const total = Math.round(lessonPct * 0.4 + qBest * 0.25 + habitPct * 0.2 + tipPct * 0.15);
    const ring = document.getElementById('scoreRing');
    if (ring) ring.style.setProperty('--pct', String(total));
    document.getElementById('scorePct').textContent = `${total}%`;
    document.getElementById('scoreLevel').textContent = total >= 85 ? 'Cyber safety pro' : total >= 60 ? 'Building strong habits' : total >= 30 ? 'Making progress' : 'Getting started';
    document.getElementById('scoreBlurb').textContent = total >= 85 ? 'Excellent foundation — keep your daily habits sharp.' : 'Complete lessons, practice the quiz, and enable habits to raise your score.';

    document.getElementById('breakLessons').textContent = `${doneLessons.size} / ${lessons.length}`;
    document.getElementById('breakQuiz').textContent = `${qBest}%`;
    document.getElementById('breakHabits').textContent = `${doneHabits.size} / ${habits.length}`;
    document.getElementById('breakTips').textContent = `${practicedTips.size} / ${tips.length}`;
    document.getElementById('barLessons').style.width = `${lessonPct}%`;
    document.getElementById('barQuiz').style.width = `${qBest}%`;
    document.getElementById('barHabits').style.width = `${habitPct}%`;
    document.getElementById('barTips').style.width = `${tipPct}%`;
    document.getElementById('statLessons').textContent = `${doneLessons.size}/${lessons.length}`;
    document.getElementById('statQuiz').textContent = `${qBest}%`;
    document.getElementById('statHabits').textContent = `${doneHabits.size}/${habits.length}`;
    document.getElementById('statTips').textContent = `${practicedTips.size}/${tips.length}`;
    document.getElementById('navLessonCount').textContent = `${doneLessons.size}/${lessons.length}`;
    document.getElementById('navHabitCount').textContent = `${doneHabits.size}/${habits.length}`;

    const next = lessons.find(l => !doneLessons.has(l.id));
    document.getElementById('continueTitle').textContent = next ? next.title : 'All lessons complete!';
    document.getElementById('continueText').textContent = next ? next.summary : 'Review the quiz or try a few more daily safety habits to stay sharp.';
    document.getElementById('continueBtn').textContent = next ? 'Open lesson →' : 'Practice quiz →';
    document.getElementById('continueBtn').onclick = () => {
      if (next) { openLesson(next.id); } else { document.querySelector('[data-view="quiz"]').click(); }
    };

    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      days.push({ label: d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2), value: activity[key] || 0 });
    }
    const max = Math.max(1, ...days.map(d => d.value));
    document.getElementById('activityChart').innerHTML = days.map(d => `
      <div class="chart-col" title="${d.value} actions">
        <div class="chart-bar" style="height:${Math.max(6, Math.round((d.value / max) * 110))}px"></div>
        <small>${d.label}</small>
      </div>`).join('');
  };

  let activeLessonId = null;
  const panel = document.getElementById('lessonPanel');
  const openLesson = id => {
    const lesson = lessons.find(l => l.id === id);
    if (!lesson) return;
    activeLessonId = id;
    panel.hidden = false;
    document.getElementById('lessonPanelTitle').textContent = lesson.title;
    document.getElementById('lessonPanelSummary').textContent = lesson.summary;
    document.getElementById('lessonPoints').innerHTML = lesson.points.map(p => `<li>${escapeHtml(p)}</li>`).join('');
    document.getElementById('lessonFlags').innerHTML = lesson.flags.map(f => `<li>${escapeHtml(f)}</li>`).join('');
    document.getElementById('completeLesson').textContent = doneLessons.has(id) ? 'Completed ✓ (click to undo)' : 'Mark lesson complete ✓';
    document.querySelector('[data-view="lessons"]').click();
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  document.getElementById('closeLesson').addEventListener('click', () => { panel.hidden = true; activeLessonId = null; });
  document.getElementById('completeLesson').addEventListener('click', () => {
    if (!activeLessonId) return;
    if (doneLessons.has(activeLessonId)) doneLessons.delete(activeLessonId); else doneLessons.add(activeLessonId);
    write('shielda.progress', Array.from(doneLessons));
    logActivity();
    document.getElementById('completeLesson').textContent = doneLessons.has(activeLessonId) ? 'Completed ✓ (click to undo)' : 'Mark lesson complete ✓';
    renderLessons();
    renderOverview();
  });

  const renderLessons = () => {
    document.getElementById('lessonGrid').innerHTML = lessons.map((l, i) => `
      <article class="lesson-card ${doneLessons.has(l.id) ? 'done' : ''}">
        <div class="lesson-meta"><span class="lesson-num">MODULE ${String(i + 1).padStart(2, '0')}</span><span class="lesson-status">${doneLessons.has(l.id) ? '✓ Completed' : 'Not started'}</span></div>
        <h3>${escapeHtml(l.title)}</h3>
        <p>${escapeHtml(l.summary)}</p>
        <button type="button" class="btn ${doneLessons.has(l.id) ? 'btn-outline' : 'btn-blue'}" data-open="${l.id}">${doneLessons.has(l.id) ? 'Review lesson' : 'Start lesson →'}</button>
      </article>`).join('');
    document.querySelectorAll('[data-open]').forEach(btn => btn.addEventListener('click', () => openLesson(btn.dataset.open)));
  };

  const habitList = document.getElementById('habitList');
  const renderHabits = () => {
    document.getElementById('habitProgressText').textContent = `${doneHabits.size} of ${habits.length} done`;
    habitList.innerHTML = habits.map(h => `
      <label class="check-row ${doneHabits.has(h.id) ? 'checked' : ''}">
        <input type="checkbox" data-habit="${h.id}" ${doneHabits.has(h.id) ? 'checked' : ''}>
        <span><strong>${escapeHtml(h.title)}</strong><small>${escapeHtml(h.sub)}</small></span>
      </label>`).join('');
    habitList.querySelectorAll('[data-habit]').forEach(cb => cb.addEventListener('change', () => {
      if (cb.checked) doneHabits.add(cb.dataset.habit); else doneHabits.delete(cb.dataset.habit);
      write('shielda.habits', Array.from(doneHabits));
      logActivity();
      renderHabits();
      renderOverview();
    }));
  };

  let tipIndex = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000) % tips.length;
  const renderDashTips = () => {
    const t = tips[tipIndex];
    document.getElementById('dashTipCategory').textContent = t.category;
    document.getElementById('dashTipTitle').textContent = t.title;
    document.getElementById('dashTipText').textContent = t.text;
    document.getElementById('dashTipDone').textContent = practicedTips.has(tipIndex) ? 'Practiced ✓' : 'Mark as practiced ✓';
    document.getElementById('dashTipGrid').innerHTML = tips.map((item, i) => `
      <button type="button" class="tip-mini ${practicedTips.has(i) ? 'done' : ''}" data-dtip="${i}">
        <span>${practicedTips.has(i) ? '✓ ' : ''}${escapeHtml(item.category)}</span><strong>${escapeHtml(item.title)}</strong>
      </button>`).join('');
    document.querySelectorAll('[data-dtip]').forEach(btn => btn.addEventListener('click', () => {
      tipIndex = Number(btn.dataset.dtip);
      renderDashTips();
    }));
  };
  document.getElementById('dashTipDone').addEventListener('click', () => {
    if (practicedTips.has(tipIndex)) practicedTips.delete(tipIndex); else practicedTips.add(tipIndex);
    write('shielda.tips', Array.from(practicedTips));
    logActivity();
    renderDashTips();
    renderOverview();
  });
  document.getElementById('dashTipNext').addEventListener('click', () => { tipIndex = (tipIndex + 1) % tips.length; renderDashTips(); });

  let qIndex = 0, qScore = 0, qAnswers = [];
  const dashQuiz = document.getElementById('dashQuiz');
  const renderQuizResult = () => {
    const pct = Math.round((qScore / quiz.length) * 100);
    const best = quizBest();
    if (pct > best) { try { localStorage.setItem('shielda.quizBest', String(pct)); } catch {} }
    logActivity();
    dashQuiz.innerHTML = `
      <div style="text-align:center;padding:10px 0 18px">
        <div style="width:96px;height:96px;margin:0 auto 14px;border-radius:50%;display:grid;place-items:center;font-size:1.8rem;font-weight:850;color:#fff;background:linear-gradient(135deg,var(--blue-600),var(--red-500))">${pct}%</div>
        <h2>${pct >= 80 ? 'Great instincts!' : pct >= 60 ? 'Solid work' : 'Keep practicing'}</h2>
        <p style="color:var(--muted);margin:8px 0 16px">You scored ${qScore} of ${quiz.length}. Best saved score: ${Math.max(pct, best)}%.</p>
        <button type="button" class="btn btn-primary" id="dashRetry">Retake quiz</button>
      </div>
      ${quiz.map((item, i) => `<div class="review-item ${qAnswers[i] === item.correct ? 'review-right' : 'review-wrong'}">
        <strong>${qAnswers[i] === item.correct ? '✓ Correct' : '× Missed'} · Q${i + 1} ${escapeHtml(item.topic)}</strong>
        <p>${escapeHtml(item.q)}</p>
        ${qAnswers[i] === item.correct ? '' : `<p><strong>Your answer:</strong> ${escapeHtml(item.options[qAnswers[i]])}</p>`}
        <p><strong>Correct answer:</strong> ${escapeHtml(item.options[item.correct])}</p>
        <p><strong>Why:</strong> ${escapeHtml(item.why)}</p>
      </div>`).join('')}`;
    document.getElementById('dashRetry').addEventListener('click', () => { qIndex = 0; qScore = 0; qAnswers = []; renderQuizQuestion(); });
    renderOverview();
  };
  const renderQuizQuestion = () => {
    const item = quiz[qIndex];
    dashQuiz.innerHTML = `
      <div class="card-head"><h3>Question ${qIndex + 1} of ${quiz.length} · ${escapeHtml(item.topic)}</h3><small>Score: ${qScore}</small></div>
      <p class="quiz-question">${escapeHtml(item.q)}</p>
      <div class="quiz-options">${item.options.map((o, i) => `<button type="button" class="quiz-option" data-choice="${i}"><span class="opt-letter">${'ABCD'[i]}</span><span>${escapeHtml(o)}</span></button>`).join('')}</div>
      <div class="quiz-feedback" id="dashFeedback" hidden></div>`;
    dashQuiz.querySelectorAll('[data-choice]').forEach(btn => btn.addEventListener('click', () => {
      const choice = Number(btn.dataset.choice);
      qAnswers[qIndex] = choice;
      const right = choice === item.correct;
      if (right) qScore++;
      dashQuiz.querySelectorAll('[data-choice]').forEach((b, i) => {
        b.disabled = true;
        if (i === item.correct) b.classList.add('correct');
        if (i === choice && !right) b.classList.add('wrong');
      });
      const fb = document.getElementById('dashFeedback');
      fb.hidden = false;
      fb.innerHTML = `<strong>${right ? 'Correct.' : 'Not quite.'}</strong> ${escapeHtml(item.why)} <button type="button" class="btn btn-primary" id="dashNext" style="margin-left:10px">${qIndex === quiz.length - 1 ? 'See results →' : 'Next →'}</button>`;
      document.getElementById('dashNext').addEventListener('click', () => {
        qIndex++;
        if (qIndex < quiz.length) renderQuizQuestion(); else renderQuizResult();
      });
    }));
  };

  const guideInput = document.getElementById('dashGuideSearch');
  const guideList = document.getElementById('dashGuideList');
  const renderGuide = () => {
    const q = guideInput.value.trim().toLowerCase();
    const shown = guide.filter(g => !q || [g.term, g.category, g.def, g.action].join(' ').toLowerCase().includes(q));
    guideList.innerHTML = shown.length ? shown.map(g => `
      <div class="guide-item"><strong>${escapeHtml(g.term)}</strong><small>${escapeHtml(g.category)}</small>
        <p>${escapeHtml(g.def)}</p><p><strong>What to do:</strong> ${escapeHtml(g.action)}</p></div>`).join('') : '<p class="empty-note">No matching entries.</p>';
  };
  guideInput.addEventListener('input', renderGuide);
  renderGuide();

  renderOverview();
  renderLessons();
  renderHabits();
  renderDashTips();
  renderQuizQuestion();
})();
