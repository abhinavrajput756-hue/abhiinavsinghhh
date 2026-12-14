(() => {
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

      // 0. Live IST Clock in Hero
      const clockEl = document.getElementById('ist-clock');
      function updateClock() {
        if (!clockEl) return;
        try {
          const now = new Date().toLocaleTimeString('en-IN', {
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
          });
          clockEl.textContent = `Chandigarh, IN • ${now}`;
        } catch {
          clockEl.textContent = 'Chandigarh, IN';
        }
      }
      updateClock();
      setInterval(updateClock, 30000);

      // 0B. Keep the profile portrait fixed for every visitor.
      // Clear any older browser-only photo override from previous versions.
      try {
        localStorage.removeItem('abhinav_portrait_v1');
        localStorage.removeItem('abhinav_portrait_vid_v1');
      } catch {}

      // 1. Skills Data, Category Filters & Interactive Radial Modal
      const skills = [
        { n: 'Python', cat: 'languages', l: 45, t: 'My main language for data science. I use it to practise loops, functions and small programs.' },
        { n: 'C', cat: 'languages', l: 40, t: 'The language I learn in college. It shows me how programs and memory really work.' },
        { n: 'HTML & CSS', cat: 'web', l: 60, t: 'The structure and style of every page, including this one.' },
        { n: 'Git', cat: 'web', l: 30, t: 'Saves snapshots of my code and lets me share it on GitHub.' },
        { n: 'Data analysis', cat: 'data', l: 25, t: 'Turning raw numbers into answers people can act on.' },
        { n: 'AI workflow', cat: 'ai', l: 65, t: 'Using AI tools to break tasks into steps, support research and writing, and speed up repeatable work while checking the results.' },
        { n: 'Prompt engineering', cat: 'ai', l: 75, t: 'Writing clear, structured prompts with context and constraints to guide AI tools toward more useful and reliable outputs.' }
      ];

      const wrap = document.getElementById('chips');
      function renderSkills(filter = 'all') {
        if (!wrap) return;
        const filtered = filter === 'all' ? skills : skills.filter((s) => s.cat === filter);
        wrap.innerHTML = filtered.map((s) => {
          const idx = skills.indexOf(s);
          return `<button type="button" class="chip" data-i="${idx}" aria-haspopup="dialog"><span class="chip-dot"></span>${s.n}</button>`;
        }).join('');
      }
      renderSkills('all');

      document.querySelectorAll('.filter-btn:not(.proj-filter)').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.filter-btn:not(.proj-filter)').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          renderSkills(btn.dataset.cat);
        });
      });

      const modal = document.createElement('div');
      modal.className = 'modal';
      modal.innerHTML = `
        <div class="sheet glass" role="dialog" aria-modal="true" aria-labelledby="sk-name">
          <button type="button" class="x" aria-label="Close">×</button>
          <div class="ring">
            <svg viewBox="0 0 100 100">
              <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stop-color="#f5e5b8"/>
                  <stop offset="1" stop-color="#c28a58"/>
                </linearGradient>
              </defs>
              <circle class="bg" cx="50" cy="50" r="42"/>
              <circle class="fg" cx="50" cy="50" r="42"/>
            </svg>
            <b id="sk-pct">0%</b>
          </div>
          <h3 id="sk-name"></h3>
          <p id="sk-text"></p>
        </div>`;
      document.body.appendChild(modal);

      const circumference = 2 * Math.PI * 42;
      const fg = modal.querySelector('.fg');
      const pct = modal.querySelector('#sk-pct');
      fg.style.strokeDasharray = circumference;

      let lastBtn = null;
      let rafCounter = null;

      function openSkill(i, btn) {
        const s = skills[i];
        lastBtn = btn;
        modal.querySelector('#sk-name').textContent = s.n;
        modal.querySelector('#sk-text').textContent = s.t;

        fg.style.transition = 'none';
        fg.style.strokeDashoffset = circumference;
        pct.textContent = '0%';
        modal.classList.add('open');

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            fg.style.transition = '';
            fg.style.strokeDashoffset = circumference * (1 - s.l / 100);
          });
        });

        cancelAnimationFrame(rafCounter);
        if (calm) {
          pct.textContent = s.l + '%';
        } else {
          const duration = 1050;
          const start = performance.now();
          const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 4);
            pct.textContent = Math.round(eased * s.l) + '%';
            if (progress < 1) rafCounter = requestAnimationFrame(tick);
          };
          rafCounter = requestAnimationFrame(tick);
        }

        modal.querySelector('.x').focus();
      }

      function closeSkill() {
        modal.classList.remove('open');
        cancelAnimationFrame(rafCounter);
        if (lastBtn) lastBtn.focus();
      }

      if (wrap) {
        wrap.addEventListener('click', (e) => {
          const b = e.target.closest('.chip');
          if (b) openSkill(+b.dataset.i, b);
        });
      }

      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('.x')) closeSkill();
      });

      // 1B. Projects Showcase & Interactive Detail Modal
      const projects = [
        {
          id: 0,
          cat: 'data',
          stage: 'completed',
          statusTone: 'live',
          tag: '01 / Data & Python',
          status: '● Live',
          title: 'GradeLens (Student Grade Analyzer 2.0)',
          summary: 'Automated Python & Streamlit web app that cleans CSV/XLSX student records and generates attendance-performance statistics.',
          stack: ['Python', 'Streamlit', 'CSV/XLSX', 'Statistics'],
          repoUrl: 'https://sgrade-analyzer.streamlit.app',
          repoLabel: 'Open Live App ↗',
          demoAnchor: '#datalab',
          demoLabel: 'Try Data Sandbox →',
          points: [
            'Ingests and cleans raw CSV and XLSX academic sheets automatically with missing-value checks.',
            'Computes descriptive statistics and surfaces attendance-to-performance correlations visually.',
            'Deployed live on Streamlit Cloud at sgrade-analyzer.streamlit.app for instant browser analysis.'
          ]
        },
        {
          id: 1,
          cat: 'web',
          stage: 'completed',
          statusTone: 'live',
          tag: '02 / Web & AI Tool',
          status: '● Live',
          title: 'AI Prompt Architect',
          summary: 'Interactive HTML/CSS/JS module for structuring, refining, and optimizing reusable LLM prompts with clear roles, context, and constraints.',
          stack: ['HTML', 'CSS', 'JavaScript', 'Prompting'],
          repoUrl: 'ai-prompt-architect.html',
          repoLabel: 'Launch Module ↗',
          sameTab: true,
          points: [
            'Breaks complex tasks into structured Role, Objective, Context, Constraints, and Output Format blocks.',
            'Includes instant starter presets, live character/token estimation, and one-click clipboard export.',
            'Built in pure vanilla HTML, CSS, and JavaScript with zero external dependencies for GitHub Pages.'
          ]
        },
        {
          id: 2,
          cat: 'systems',
          stage: 'completed',
          statusTone: 'built',
          tag: '03 / Systems & Hardware',
          status: '✓ Built',
          title: 'Android PC Touch Control Deck',
          summary: 'Repurposed secondary Android phone turned into a low-latency Windows macro and control deck using ADB and the PhoneBox desktop agent.',
          stack: ['Android', 'ADB', 'PhoneBox', 'Windows'],
          repoUrl: 'https://github.com/abhinavrajput756-hue?tab=repositories',
          repoLabel: 'GitHub Profile ↗',
          points: [
            'Repurposes spare Android hardware into a dedicated touch macro pad over low-latency ADB bridge.',
            'Pairs with the PhoneBox desktop agent on Windows for fast shortcut execution and media/app control.',
            'Eliminates recurring software subscriptions by running a lightweight local workstation workflow.'
          ]
        },
        {
          id: 3,
          cat: 'systems',
          stage: 'completed',
          statusTone: 'built',
          tag: '04 / Simulation & Code',
          status: '✓ Built',
          title: 'Banking Simulation System',
          summary: 'Structured banking simulation modeling customer accounts, deposits, withdrawals, balance checks, and clean transaction workflows.',
          stack: ['Simulation', 'Accounts', 'Transactions', 'GitHub'],
          repoUrl: 'https://github.com/abhinavrajput756-hue/banking-simulation-system',
          repoLabel: 'GitHub Repo ↗',
          points: [
            'Models core banking operations including account creation, deposits, withdrawals, and balance validation.',
            'Tracks transaction workflows cleanly with structured state updates and edge-case checks for invalid amounts or insufficient funds.',
            'Organized as a version-controlled GitHub repository ready for ongoing testing, documentation, and feature iterations.'
          ]
        },
        {
          id: 4,
          cat: 'data',
          stage: 'queue',
          statusTone: 'queue-status',
          tag: 'Concept 01 / Local AI',
          status: '◇ Concept',
          eta: 'Concept only',
          title: 'Voice-Controlled Desktop Assistant',
          summary: 'Concept for a modular local assistant that would chain open-source STT, LLM function-calling, and neural TTS.',
          stack: ['Python', 'Local STT', 'LLM Tools', 'Neural TTS'],
          points: [
            'Early-stage concept—not built yet; currently outlining the architecture and module boundaries.',
            'Planned pipeline would connect open-source speech-to-text with local LLM tool-calling for desktop commands.',
            'Intended to return spoken responses through neural text-to-speech once development starts.'
          ]
        },
        {
          id: 5,
          cat: 'data',
          stage: 'queue',
          statusTone: 'queue-status',
          tag: 'Concept 02 / Aero Sim',
          status: '◇ Concept',
          eta: 'Concept only',
          title: 'Applied Aerodynamics & Downforce Sim',
          summary: 'Early concept for computational modeling and telemetry visualization exploring F1 downforce principles for hackathon prep.',
          stack: ['Python', 'Aero Modeling', 'Telemetry', 'Hackathon'],
          points: [
            'Early-stage concept—not built yet; planned as an exploration ahead of IIT Bombay hackathon prep.',
            'Idea centers on modeling downforce-to-drag trade-offs, ride-height sensitivity, and cornering grip curves.',
            'Would visualize simulated telemetry overlays and parameter sweeps once implemented in Python.'
          ]
        },
        {
          id: 6,
          cat: 'systems',
          stage: 'queue',
          statusTone: 'queue-status',
          tag: 'Concept 03 / Embedded IoT',
          status: '◇ Concept',
          eta: 'Concept only',
          title: 'ESP32 OLED & NFC Smart Node',
          summary: 'Early hardware concept for a microcontroller-driven desktop telemetry display paired with NFC trigger tags.',
          stack: ['ESP32', 'C/C++', 'OLED', 'NFC'],
          points: [
            'Early-stage hardware concept—not built or wired yet.',
            'Planned to use an ESP32 driving a compact desktop OLED panel for study timers and live system stats.',
            'Intended to pair with programmable NFC tags to trigger quick workspace shortcuts once components are assembled.'
          ]
        }
      ];

      const projectsSections = document.getElementById('projects-sections');
      const completedGroup = document.getElementById('completed-projects-group');
      const completedGrid = document.getElementById('projects-completed-grid');
      const completedCount = document.getElementById('completed-projects-count');
      const otherGroup = document.getElementById('other-projects-group');
      const otherGrid = document.getElementById('projects-other-grid');
      const otherCount = document.getElementById('other-projects-count');
      const projModal = document.getElementById('proj-modal');
      let lastProjCard = null;

      function bindCardTilt(container) {
        if (!container) return;
        container.querySelectorAll('.card').forEach((card) => {
          card.addEventListener('pointermove', (e) => {
            const r = card.getBoundingClientRect();
            const x = e.clientX - r.left;
            const y = e.clientY - r.top;
            card.style.setProperty('--mx', x + 'px');
            card.style.setProperty('--my', y + 'px');

            if (!calm && card.hasAttribute('data-tilt')) {
              const rx = (0.5 - y / r.height) * 7;
              const ry = (x / r.width - 0.5) * 7;
              card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
            }
          });
          card.addEventListener('pointerleave', () => {
            card.style.transform = '';
          });
        });
      }

      bindCardTilt(document);

      function renderProjectPreview(p) {
        if (p.id === 0) return `<div class="project-preview" aria-label="GradeLens preview"><div class="preview-top"><span class="preview-dots"><i></i><i></i><i></i></span> GRADELENS 2.0</div><div class="preview-metrics"><span><b>CSV/XLS</b>Auto-Clean</span><span><b>μ / σ</b>Stats</span><span><b>↗</b>Attendance</span></div><div class="preview-bars"><i style="height:42%"></i><i style="height:68%"></i><i style="height:56%"></i><i style="height:84%"></i><i style="height:74%"></i><i style="height:95%"></i></div></div>`;
        if (p.id === 1) return `<div class="project-preview" aria-label="AI Prompt Architect preview"><div class="preview-top"><span class="preview-dots"><i></i><i></i><i></i></span> prompt_architect.html</div><div class="preview-code"><em>ROLE</em>: Senior Data Analyst<br><em>CONTEXT</em>: Clean student marks CSV<br><em>FORMAT</em>: Table + 3 key insights</div></div>`;
        if (p.id === 2) return `<div class="project-preview" aria-label="Android PC Touch Control Deck preview"><div class="preview-top"><span class="preview-dots"><i></i><i></i><i></i></span> ADB + PHONEBOX DECK</div><div class="preview-metrics"><span><b>ADB</b>USB Bridge</span><span><b>&lt;15ms</b>Latency</span><span><b>WIN</b>Macros</span></div></div>`;
        if (p.id === 3) return `<div class="project-preview" aria-label="Banking Simulation System preview"><div class="preview-top"><span class="preview-dots"><i></i><i></i><i></i></span> BANKING SIM</div><div class="preview-metrics"><span><b>ACCT</b>Ledger</span><span><b>+₹</b>Deposit</span><span><b>-₹</b>Withdraw</span></div><div class="preview-code"><em>TXN</em> #1042 • status: <em>VERIFIED</em><br>balance = prev + deposit - withdraw;</div></div>`;
        if (p.id === 4) return `<div class="project-preview" aria-label="Voice Assistant concept diagram"><div class="preview-top"><span class="preview-dots"><i></i><i></i><i></i></span> CONCEPT · VOICE PIPELINE</div><div class="preview-metrics"><span><b>STT</b>Planned</span><span><b>LLM</b>Tools</span><span><b>TTS</b>Neural</span></div></div>`;
        if (p.id === 5) return `<div class="project-preview" aria-label="Aerodynamics simulation concept diagram"><div class="preview-top"><span class="preview-dots"><i></i><i></i><i></i></span> CONCEPT · F1 AERO SIM</div><div class="preview-metrics"><span><b>Cl/Cd</b>Model</span><span><b>Down</b>Force</span><span><b>IITB</b>Idea</span></div></div>`;
        return `<div class="project-preview" aria-label="ESP32 OLED and NFC concept diagram"><div class="preview-top"><span class="preview-dots"><i></i><i></i><i></i></span> CONCEPT · ESP32 NODE</div><div class="preview-metrics"><span><b>ESP32</b>MCU</span><span><b>OLED</b>Display</span><span><b>NFC</b>Tags</span></div></div>`;
      }

      function renderProjectCard(p) {
        const cardClass = p.stage === 'completed' ? 'glass card proj completed' : 'glass card proj queue';
        const statusClass = `proj-status ${p.statusTone || ''}`.trim();
        const directLinkHtml =
          p.stage === 'completed' && p.repoUrl && !p.repoUrl.includes('?tab=repositories')
            ? `<div class="proj-inline-links"><a class="proj-mini-link" href="${p.repoUrl}"${p.sameTab ? '' : ' target="_blank" rel="noopener noreferrer"'}>${p.repoLabel}</a></div>`
            : '';
        const rightMeta = p.eta
          ? `<span class="proj-eta">${p.eta}</span>`
          : `<span class="proj-cta">Details →</span>`;

        return `
          <article class="${cardClass}" data-tilt data-pid="${p.id}" tabindex="0" role="button" aria-label="Inspect ${p.title}">
            <div>
              <div class="proj-top">
                <span class="proj-tag">${p.tag}</span>
                <span class="${statusClass}">${p.status}</span>
              </div>
              ${renderProjectPreview(p)}
              <h3>${p.title}</h3>
              <p>${p.summary}</p>
              ${directLinkHtml}
            </div>
            <div class="proj-foot">
              <small>${p.stack.join(' • ')}</small>
              ${rightMeta}
            </div>
          </article>
        `;
      }

      function renderProjects(cat = 'all') {
        if (!projectsSections) return;
        const filtered =
          cat === 'all'
            ? projects
            : cat === 'completed'
              ? projects.filter((p) => p.stage === 'completed')
              : cat === 'queue'
                ? projects.filter((p) => p.stage === 'queue')
                : projects.filter((p) => p.cat === cat);

        const completedList = filtered.filter((p) => p.stage === 'completed');
        const queueList = filtered.filter((p) => p.stage === 'queue');

        if (completedGroup && completedGrid) {
          completedGroup.hidden = completedList.length === 0;
          completedGrid.innerHTML = completedList.map(renderProjectCard).join('');
          if (completedCount) {
            completedCount.textContent = `${completedList.length} ${completedList.length === 1 ? 'build' : 'builds'}`;
          }
          bindCardTilt(completedGrid);
        }

        if (otherGroup && otherGrid) {
          otherGroup.hidden = queueList.length === 0;
          otherGrid.innerHTML = queueList.map(renderProjectCard).join('');
          if (otherCount) {
            otherCount.textContent = `${queueList.length} ${queueList.length === 1 ? 'concept' : 'concepts'}`;
          }
          bindCardTilt(otherGrid);
        }
      }
      renderProjects('all');

      document.querySelectorAll('.proj-filter').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.proj-filter').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          renderProjects(btn.dataset.pcat);
        });
      });

      function openProjectModal(pid, triggerEl) {
        const p = projects.find((item) => item.id === pid);
        if (!p || !projModal) return;
        lastProjCard = triggerEl;
        projModal.dataset.currentTitle = p.title;
        document.getElementById('pm-tag').textContent = p.eta ? `${p.tag} · ${p.eta}` : p.tag;
        const pmStatus = document.getElementById('pm-status');
        pmStatus.textContent = p.status;
        pmStatus.className = `proj-status ${p.statusTone || ''}`.trim();
        document.getElementById('pm-title').textContent = p.title;
        document.getElementById('pm-desc').textContent = p.summary;
        document.getElementById('pm-points').innerHTML = p.points.map((pt) => `<li>${pt}</li>`).join('');
        document.getElementById('pm-stack').innerHTML = p.stack.map((st) => `<span>${st}</span>`).join('');
        const repoLink = document.getElementById('pm-repo');
        if (repoLink) {
          if (p.repoUrl) {
            repoLink.href = p.repoUrl;
            repoLink.textContent = p.repoLabel || 'GitHub Repo ↗';
            if (p.sameTab) {
              repoLink.removeAttribute('target');
              repoLink.removeAttribute('rel');
            } else {
              repoLink.target = '_blank';
              repoLink.rel = 'noopener noreferrer';
            }
            repoLink.hidden = false;
          } else {
            repoLink.removeAttribute('href');
            repoLink.hidden = true;
          }
        }
        const demoBtn = document.getElementById('pm-demo');
        if (demoBtn) {
          if (p.demoAnchor) {
            demoBtn.dataset.anchor = p.demoAnchor;
            demoBtn.textContent = p.demoLabel || 'Try Live Demo →';
            demoBtn.hidden = false;
          } else {
            delete demoBtn.dataset.anchor;
            demoBtn.hidden = true;
          }
        }
        projModal.classList.add('open');
        document.getElementById('pm-close').focus();
      }

      function closeProjectModal(restoreFocus = true) {
        if (!projModal) return;
        projModal.classList.remove('open');
        if (restoreFocus && lastProjCard) lastProjCard.focus();
      }

      if (projectsSections) {
        projectsSections.addEventListener('click', (e) => {
          if (e.target.closest('a')) return;
          const card = e.target.closest('.proj');
          if (card) openProjectModal(+card.dataset.pid, card);
        });

        projectsSections.addEventListener('keydown', (e) => {
          if (e.target.closest('a')) return;
          if (e.key === 'Enter' || e.key === ' ') {
            const card = e.target.closest('.proj');
            if (card) {
              e.preventDefault();
              openProjectModal(+card.dataset.pid, card);
            }
          }
        });
      }

      if (projModal) {
        projModal.addEventListener('click', (e) => {
          const demoTrigger = e.target.closest('#pm-demo');
          if (demoTrigger && demoTrigger.dataset.anchor) {
            e.preventDefault();
            const target = document.querySelector(demoTrigger.dataset.anchor);
            closeProjectModal(false);
            if (target) {
              target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
            }
            return;
          }

          const collabBtn = e.target.closest('#pm-collab');
          if (collabBtn) {
            e.preventDefault();
            const projectTitle = projModal.dataset.currentTitle || 'Project Build';
            closeProjectModal(false);

            const contactSection = document.getElementById('contact');
            const subjField = document.getElementById('f-subject');
            const msgField = document.getElementById('f-msg');

            if (subjField) subjField.value = `Discuss: ${projectTitle}`;
            if (contactSection) {
              contactSection.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
            }
            if (msgField) {
              setTimeout(() => msgField.focus({ preventScroll: true }), 450);
            }
            return;
          }

          if (e.target === projModal || e.target.closest('#pm-close')) {
            closeProjectModal(true);
          }
        });
      }

      // 1C. Interactive Data Sandbox & FAQ Accordion
      const labDatasets = [
        { name: 'Dataset: Weekly Study Hours', labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], values: [4.5, 6.0, 5.2, 7.5, 6.8, 8.2], max: 10 },
        { name: 'Dataset: Python Quiz Scores (%)', labels: ['Lab 1', 'Lab 2', 'Lab 3', 'Lab 4', 'Lab 5', 'Lab 6'], values: [72, 78, 84, 81, 90, 94], max: 100 }
      ];
      let labIdx = 0;

      function renderDataLab() {
        const barsEl = document.getElementById('lab-bars');
        const nameEl = document.getElementById('lab-dataset-name');
        if (!barsEl || !nameEl) return;

        const ds = labDatasets[labIdx];
        nameEl.textContent = ds.name;
        barsEl.innerHTML = ds.values.map((v, i) => {
          const pctH = Math.max(16, Math.round((v / ds.max) * 100));
          return `<div class="lab-col"><span class="lab-val">${v}</span><div class="lab-bar" style="height:${pctH}%"></div><span class="lab-lbl">${ds.labels[i]}</span></div>`;
        }).join('');

        const n = ds.values.length;
        const mean = ds.values.reduce((a, b) => a + b, 0) / n;
        const sorted = [...ds.values].sort((a, b) => a - b);
        const median = (sorted[2] + sorted[3]) / 2;
        const variance = ds.values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / n;
        const std = Math.sqrt(variance);
        const peak = Math.max(...ds.values);

        const setStat = (id, val) => {
          const el = document.getElementById(id);
          if (el) el.textContent = val;
        };
        setStat('stat-mean', mean.toFixed(1));
        setStat('stat-median', median.toFixed(1));
        setStat('stat-std', std.toFixed(2));
        setStat('stat-max', peak);
      }
      renderDataLab();

      const labModeBtn = document.getElementById('lab-mode-btn');
      const labShuffleBtn = document.getElementById('lab-shuffle-btn');
      if (labModeBtn) {
        labModeBtn.addEventListener('click', () => {
          labIdx = (labIdx + 1) % labDatasets.length;
          renderDataLab();
        });
      }
      if (labShuffleBtn) {
        labShuffleBtn.addEventListener('click', () => {
          const ds = labDatasets[labIdx];
          ds.values = ds.values.map(() =>
            ds.max === 10
              ? +(2.5 + Math.random() * 6.8).toFixed(1)
              : Math.round(62 + Math.random() * 36)
          );
          renderDataLab();
        });
      }

      document.querySelectorAll('.faq-q').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = btn.closest('.faq-item');
          const wasOpen = item.classList.contains('open');
          document.querySelectorAll('.faq-item').forEach((el) => el.classList.remove('open'));
          if (!wasOpen) item.classList.add('open');
        });
      });

      const msgArea = document.getElementById('f-msg');
      const charCount = document.getElementById('char-count');
      if (msgArea && charCount) {
        msgArea.addEventListener('input', () => {
          charCount.textContent = `${msgArea.value.length} / 600`;
        });
      }

      // 2. Typing Role in Hero
      (() => {
        const el = document.getElementById('role');
        if (!el) return;
        const words = ['Data Science student', 'web designer', 'problem solver', 'future AI builder'];
        if (calm) {
          el.textContent = words[0];
          return;
        }
        let i = 0, n = 0, del = false;
        function typeRole() {
          const word = words[i];
          n += del ? -1 : 1;
          el.textContent = word.slice(0, n);
          let delay = del ? 38 : 80;
          if (!del && n === word.length) {
            del = true;
            delay = 1600;
          } else if (del && n === 0) {
            del = false;
            i = (i + 1) % words.length;
            delay = 360;
          }
          setTimeout(typeRole, delay);
        }
        typeRole();
      })();

      // 3. Typing Code Card + Interactive Run Button
      (() => {
        const src =
          'class Abhinav:\n' +
          '    degree = "BCA (Data Science)"\n' +
          '    learning = ["Python", "C", "Web design"]\n' +
          '    goal = "Build AI and data products"\n\n' +
          '    def say_hi(self):\n' +
          '        return "Let\'s build something."';

        const pre = document.getElementById('code');
        const runBtn = document.getElementById('run-code');
        const termOut = document.getElementById('term-out');
        if (!pre) return;

        const highlight = (s) =>
          s
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/("[^"]*")|\b(class|def|return|self)\b/g, (m, str, kw) =>
              str ? `<span class="s">${str}</span>` : `<span class="k">${kw}</span>`
            );

        if (calm) {
          pre.innerHTML = highlight(src);
        } else {
          let k = 0;
          function typeCode() {
            k++;
            pre.innerHTML = highlight(src.slice(0, k)) + (k < src.length ? '<span class="caret"></span>' : '');
            if (k < src.length) setTimeout(typeCode, 24);
          }
          typeCode();
        }

        if (runBtn && termOut) {
          runBtn.addEventListener('click', () => {
            pre.innerHTML = highlight(src);
            termOut.textContent = '>>> Abhinav().say_hi()\n"Let\'s build something."';
            termOut.classList.add('show');
            runBtn.textContent = '✓ Executed';
            setTimeout(() => {
              runBtn.textContent = '▶ Run';
            }, 2200);
          });
        }
      })();

      // 4. Retina-Crisp Interactive Particle Network
      (() => {
        const cv = document.getElementById('net');
        if (!cv) return;
        const cx = cv.getContext('2d');
        const mouse = { x: -999, y: -999 };
        let W = 0, H = 0, dpr = 1, particles = [];

        function resize() {
          dpr = Math.min(window.devicePixelRatio || 1, 2);
          W = innerWidth;
          H = innerHeight;
          cv.width = W * dpr;
          cv.height = H * dpr;
          cv.style.width = W + 'px';
          cv.style.height = H + 'px';
          cx.setTransform(dpr, 0, 0, dpr, 0, 0);

          const count = Math.min(82, Math.floor((W * H) / 16500));
          particles = Array.from({ length: count }, () => ({
            x: Math.random() * W,
            y: Math.random() * H,
            vx: (Math.random() - 0.5) * 0.32,
            vy: (Math.random() - 0.5) * 0.32,
            r: 1.2 + Math.random() * 0.9
          }));
        }

        function draw() {
          cx.clearRect(0, 0, W, H);

          for (const p of particles) {
            if (!calm) {
              p.x += p.vx;
              p.y += p.vy;
              if (p.x < 0 || p.x > W) p.vx *= -1;
              if (p.y < 0 || p.y > H) p.vy *= -1;

              const dx = p.x - mouse.x;
              const dy = p.y - mouse.y;
              const dist = Math.hypot(dx, dy) || 1;
              if (dist < 135) {
                const force = (1 - dist / 135) * 1.4;
                p.x += (dx / dist) * force;
                p.y += (dy / dist) * force;
              }
            }

            cx.fillStyle = 'rgba(228, 201, 136, 0.65)';
            cx.beginPath();
            cx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            cx.fill();
          }

          for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
              const d = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
              if (d < 125) {
                cx.strokeStyle = `rgba(145, 162, 210, ${0.2 * (1 - d / 125)})`;
                cx.lineWidth = 0.8;
                cx.beginPath();
                cx.moveTo(particles[i].x, particles[i].y);
                cx.lineTo(particles[j].x, particles[j].y);
                cx.stroke();
              }
            }

            const md = Math.hypot(particles[i].x - mouse.x, particles[i].y - mouse.y);
            if (md < 175) {
              cx.strokeStyle = `rgba(228, 201, 136, ${0.46 * (1 - md / 175)})`;
              cx.lineWidth = 0.9;
              cx.beginPath();
              cx.moveTo(particles[i].x, particles[i].y);
              cx.lineTo(mouse.x, mouse.y);
              cx.stroke();
            }
          }

          if (!calm) requestAnimationFrame(draw);
        }

        addEventListener('pointermove', (e) => {
          mouse.x = e.clientX;
          mouse.y = e.clientY;
        }, { passive: true });

        addEventListener('pointerleave', () => {
          mouse.x = -999;
          mouse.y = -999;
        });

        addEventListener('resize', resize);
        resize();
        draw();
      })();

      // 5. Smooth Cursor Glow & Orb Parallax
      (() => {
        if (calm) return;
        const glow = document.querySelector('.glow');
        const orbs = [...document.querySelectorAll('.orb')];
        let x = -999, y = -999, tx = -999, ty = -999;
        let ox = 0, oy = 0, tox = 0, toy = 0;

        addEventListener('pointermove', (e) => {
          tx = e.clientX;
          ty = e.clientY;
          tox = e.clientX / innerWidth - 0.5;
          toy = e.clientY / innerHeight - 0.5;
        }, { passive: true });

        function loop() {
          x += (tx - x) * 0.12;
          y += (ty - y) * 0.12;
          if (glow) {
            glow.style.transform = `translate3d(${x - 230}px, ${y - 230}px, 0)`;
          }

          ox += (tox - ox) * 0.06;
          oy += (toy - oy) * 0.06;
          orbs.forEach((orb, idx) => {
            const factor = (idx + 1) * 34;
            orb.style.transform = `translate3d(${ox * factor}px, ${oy * factor}px, 0)`;
          });

          requestAnimationFrame(loop);
        }
        loop();
      })();

      // 6. Scroll Progress, Sliding Nav Pill & Timeline Fill
      const bar = document.querySelector('.progress');
      const navbar = document.getElementById('navbar');
      const navLinks = [...document.querySelectorAll('#nav-menu a')];
      const navPill = document.getElementById('nav-pill');
      const timeline = document.getElementById('timeline');
      const timelineFill = document.getElementById('timeline-fill');

      function movePill(activeLink) {
        if (!navPill) return;
        if (!activeLink) {
          navPill.style.opacity = '0';
          return;
        }
        navPill.style.opacity = '1';
        navPill.style.width = activeLink.offsetWidth + 'px';
        navPill.style.transform = `translateX(${activeLink.offsetLeft}px)`;
      }

      function onScroll() {
        const maxScroll = document.documentElement.scrollHeight - innerHeight || 1;
        if (bar) {
          bar.style.transform = `scaleX(${Math.min(Math.max(scrollY / maxScroll, 0), 1)})`;
        }
        if (navbar) {
          navbar.classList.toggle('scrolled', scrollY > 40);
        }

        const navIds = new Set(navLinks.map((a) => a.getAttribute('href')));
        let currentId = '';
        document.querySelectorAll('section[id]').forEach((sec) => {
          const href = '#' + sec.id;
          if (navIds.has(href) && sec.getBoundingClientRect().top < innerHeight * 0.44) {
            currentId = href;
          }
        });

        let activeEl = null;
        navLinks.forEach((a) => {
          const isOn = a.getAttribute('href') === currentId;
          a.classList.toggle('on', isOn);
          if (isOn) activeEl = a;
        });
        movePill(activeEl);

        if (timeline && timelineFill) {
          const rect = timeline.getBoundingClientRect();
          const progress = Math.min(Math.max((innerHeight * 0.65 - rect.top) / (rect.height || 1), 0), 1);
          timelineFill.style.transform = `scaleY(${progress})`;
        }
      }

      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', onScroll, { passive: true });
      onScroll();

      // 7. Staggered Scroll Reveals
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in');
              io.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -7% 0px' }
      );

      document
        .querySelectorAll(
          'section:not(.hero) h2, .section-eyebrow, .photo, .story > p, .facts, .pillar, .filter-bar, .hint, .chips, .exploring-strip, .proj-sections, .proof-grid, .milestones-resume, .timeline li, .sprint-card, .contact > p, .topic-pills, .contact form, .links'
        )
        .forEach((el) => {
          const parent = el.parentElement;
          parent._c = (parent._c || 0) + 1;
          el.style.transitionDelay = Math.min(parent._c - 1, 5) * 75 + 'ms';
          el.classList.add('rv');
          io.observe(el);
        });

      // 8. Marquee Seamless Loop
      const track = document.getElementById('track');
      if (track) track.innerHTML += track.innerHTML;

      // 9. Smooth Spring Magnetic Buttons
      if (!calm) {
        document.querySelectorAll('.mag').forEach((btn) => {
          let bx = 0, by = 0, btx = 0, bty = 0, hovering = false;

          function animateBtn() {
            bx += (btx - bx) * 0.2;
            by += (bty - by) * 0.2;
            btn.style.transform = `translate3d(${bx}px, ${by}px, 0)`;
            if (hovering || Math.abs(bx) > 0.05 || Math.abs(by) > 0.05) {
              requestAnimationFrame(animateBtn);
            } else {
              btn.style.transform = '';
            }
          }

          btn.addEventListener('pointermove', (e) => {
            const r = btn.getBoundingClientRect();
            btx = (e.clientX - r.left - r.width / 2) * 0.2;
            bty = (e.clientY - r.top - r.height / 2) * 0.3;
            if (!hovering) {
              hovering = true;
              requestAnimationFrame(animateBtn);
            }
          });

          btn.addEventListener('pointerleave', () => {
            hovering = false;
            btx = 0;
            bty = 0;
          });
        });
      }

      // 10. Reliable Multi-Option Contact System (Direct AJAX + Gmail Web Compose)
      const form = document.getElementById('form');
      const submitBtn = document.getElementById('submit-btn');
      const gmailBtn = document.getElementById('gmail-btn');
      const subjectInput = document.getElementById('f-subject');

      document.querySelectorAll('.topic-pill').forEach((pill) => {
        pill.addEventListener('click', () => {
          document.querySelectorAll('.topic-pill').forEach((p) => p.classList.remove('selected'));
          pill.classList.add('selected');
          if (subjectInput) subjectInput.value = pill.dataset.topic;
          const msgField = document.getElementById('f-msg');
          if (msgField) msgField.focus();
        });
      });

      function buildGmailUrl() {
        const name = (document.getElementById('f-name')?.value || '').trim();
        const email = (document.getElementById('f-email')?.value || '').trim();
        const subj = (subjectInput?.value || '').trim() || (name ? `Portfolio Inquiry from ${name}` : 'Hello Abhinav!');
        const msg = (document.getElementById('f-msg')?.value || '').trim();
        const fullBody = [
          msg || 'Hi Abhinav,\n\nI came across your portfolio and would love to connect.',
          '',
          name ? `— ${name}${email ? ` (${email})` : ''}` : ''
        ].join('\n').trim();

        return `https://mail.google.com/mail/?view=cm&fs=1&to=abhinavrajput756@gmail.com&su=${encodeURIComponent(subj)}&body=${encodeURIComponent(fullBody)}`;
      }

      if (gmailBtn) {
        gmailBtn.addEventListener('click', () => {
          window.open(buildGmailUrl(), '_blank', 'noopener,noreferrer');
        });
      }

      const formStatus = document.getElementById('form-status');
      const charCountEl = document.getElementById('char-count');

      function setFormStatus(text, type) {
        if (!formStatus) return;
        formStatus.textContent = text;
        formStatus.classList.remove('ok', 'err');
        if (type === 'ok' || type === 'err') {
          formStatus.classList.add(type);
        }
      }

      async function sendViaStaticFallback({ name, email, subj, msg }) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 15000);
        try {
          const res = await fetch('https://formsubmit.co/ajax/abhinavrajput756@gmail.com', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify({
              name,
              email,
              _subject: subj,
              message: msg,
              _captcha: 'false',
              _template: 'table'
            }),
            signal: controller.signal
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || data.success === 'false' || data.success === false) {
            throw new Error(data.message || 'Could not deliver your message right now. Please try again or use Compose in Gmail.');
          }
          return true;
        } finally {
          clearTimeout(timer);
        }
      }

      if (form) {
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const name = (document.getElementById('f-name')?.value || '').trim();
          const email = (document.getElementById('f-email')?.value || '').trim();
          const subj = (subjectInput?.value || '').trim() || `Portfolio Message from ${name}`;
          const msg = (document.getElementById('f-msg')?.value || '').trim();

          if (!name || !email || !msg) {
            setFormStatus('Please fill in your name, email, and message before sending.', 'err');
            return;
          }

          if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.querySelector('span').textContent = 'Sending...';
          }
          setFormStatus('Sending your message...', '');

          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 15000);

          try {
            let delivered = false;

            if (location.protocol.startsWith('http')) {
              const res = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Accept': 'application/json'
                },
                body: JSON.stringify({
                  name,
                  email,
                  subject: subj,
                  message: msg
                }),
                signal: controller.signal
              });

              if (res.status === 404 || res.status === 405) {
                delivered = await sendViaStaticFallback({ name, email, subj, msg });
              } else {
                const data = await res.json().catch(() => ({}));
                if (res.ok && data.ok) {
                  delivered = true;
                } else if (
                  res.status === 502 ||
                  res.status === 503 ||
                  data.code === 'SMTP_NOT_CONFIGURED' ||
                  data.code === 'SMTP_AUTH_FAILED' ||
                  data.code === 'SMTP_SEND_FAILED'
                ) {
                  try {
                    delivered = await sendViaStaticFallback({ name, email, subj, msg });
                  } catch {
                    throw new Error(data.error || 'Could not send your message via SMTP right now.');
                  }
                } else {
                  throw new Error(data.error || 'Could not send your message right now.');
                }
              }
            } else {
              throw new Error('Open the site over HTTP/HTTPS to send messages directly.');
            }

            if (delivered) {
              if (submitBtn) submitBtn.querySelector('span').textContent = '✓ Sent!';
              setFormStatus('Message sent! Thanks for reaching out — I will reply within 24–48 hours.', 'ok');
              form.reset();
              if (charCountEl) charCountEl.textContent = '0 / 600';
              document.querySelectorAll('.topic-pill').forEach((p) => p.classList.remove('selected'));
              setTimeout(() => {
                if (submitBtn) submitBtn.querySelector('span').textContent = 'Send message';
              }, 3000);
            }
          } catch (err) {
            const message =
              err && err.name === 'AbortError'
                ? 'Request timed out while sending. Please try again or use Compose in Gmail.'
                : (err && err.message) || 'Could not send your message right now. Please try again or use Compose in Gmail.';
            setFormStatus(message, 'err');
            if (submitBtn) submitBtn.querySelector('span').textContent = 'Send message';
          } finally {
            clearTimeout(timer);
            if (submitBtn) {
              submitBtn.disabled = false;
            }
          }
        });
      }

      // 11. Copy Email & Resume PDF Download / Modal Handlers
      const copyEmailBtn = document.getElementById('copy-email-btn');
      if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', async () => {
          const emailAddr = 'abhinavrajput756@gmail.com';
          let copied = false;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            try {
              await navigator.clipboard.writeText(emailAddr);
              copied = true;
            } catch {}
          }
          if (!copied) {
            const ta = document.createElement('textarea');
            ta.value = emailAddr;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try { copied = document.execCommand('copy'); } catch {}
            document.body.removeChild(ta);
          }

          const label = copyEmailBtn.querySelector('span');
          if (copied) {
            if (label) label.textContent = '✓ Copied!';
            setFormStatus(`Copied ${emailAddr} to your clipboard.`, 'ok');
            setTimeout(() => {
              if (label) label.textContent = 'Copy email';
            }, 2500);
          } else {
            setFormStatus(`Email: ${emailAddr}`, '');
          }
        });
      }

      const resumeTriggers = document.querySelectorAll('[data-resume-trigger]');
      const resumeModal = document.getElementById('resume-modal');
      const rmDownloadPdf = document.getElementById('rm-download-pdf');
      const rmPrintPdf = document.getElementById('rm-print-pdf');
      let lastResumeTrigger = null;

      function buildResumePdfBlob() {
        const lines = [
          'ABHINAV SINGH',
          'BCA (Data Science) Student | Chandigarh University (2026 - 2030)',
          'Email: abhinavrajput756@gmail.com | GitHub: github.com/abhinavrajput756-hue',
          '------------------------------------------------------------------------',
          'SUMMARY',
          'Self-driven BCA (Data Science) student building with Python, C, statistics,',
          'and responsive web design. Open to internships and freelance projects.',
          '',
          'EDUCATION',
          '- Bachelor of Computer Applications (Data Science), Chandigarh University',
          '- Senior Secondary (Science) + Self-Paced Calculus & Probability Bridge',
          '',
          'TECHNICAL SKILLS',
          '- Languages: Python (Data structures, scripting), C (Pointers, memory)',
          '- Web & Tools: HTML5, CSS3, JavaScript, Git & GitHub',
          '- Data & AI: Descriptive Statistics, Probability, CSV Analysis, Prompting',
          '',
          'KEY BUILDS',
          '- Student Dataset & Grade Analyzer (Python, Statistics, CSV)',
          '- C Memory & Algorithms Workbench (C, Pointers, Git)',
          '- CU Study & GPA Planner Utility (JavaScript, Responsive UI)',
          '- Banking Simulation System (Accounts, Transactions, GitHub)'
        ];
        const esc = (s) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
        let stream = 'BT\n/F1 10 Tf\n48 750 Td\n14 TL\n';
        lines.forEach((line, idx) => {
          stream += (idx === 0 ? `(${esc(line)}) Tj\n` : `T* (${esc(line)}) Tj\n`);
        });
        stream += 'ET';

        const objs = [
          '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
          '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
          '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
          `4 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj`,
          '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj'
        ];
        let pdf = '%PDF-1.4\n';
        const offsets = [0];
        objs.forEach((o) => {
          offsets.push(pdf.length);
          pdf += o + '\n';
        });
        const xrefPos = pdf.length;
        pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
        offsets.slice(1).forEach((off) => {
          pdf += String(off).padStart(10, '0') + ' 00000 n \n';
        });
        pdf += `trailer << /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
        return new Blob([pdf], { type: 'application/pdf' });
      }

      function triggerPdfDownload() {
        const blob = buildResumePdfBlob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Abhinav_Singh_Resume.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      }

      function openResumeModal(triggerEl) {
        if (!resumeModal) return;
        lastResumeTrigger = triggerEl || null;
        resumeModal.classList.add('open');
        const closeBtn = document.getElementById('rm-close');
        if (closeBtn) closeBtn.focus();
      }

      function closeResumeModal() {
        if (resumeModal) resumeModal.classList.remove('open');
        if (lastResumeTrigger) lastResumeTrigger.focus();
      }

      // Route both resume buttons to the generated PDF and open the resume modal.
      resumeTriggers.forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          triggerPdfDownload();
          openResumeModal(btn);
        });
      });

      if (rmDownloadPdf) {
        rmDownloadPdf.addEventListener('click', triggerPdfDownload);
      }

      if (rmPrintPdf) {
        rmPrintPdf.addEventListener('click', () => {
          const paper = document.getElementById('resume-paper');
          if (!paper) return;
          const win = window.open('', '_blank', 'width=820,height=920');
          if (!win) {
            triggerPdfDownload();
            return;
          }
          win.document.write(`<!DOCTYPE html><html><head><title>Abhinav Singh - Resume</title><style>body{font-family:system-ui,-apple-system,sans-serif;color:#161822;padding:36px 44px;line-height:1.55;max-width:760px;margin:auto}h4{font-size:26px;margin:0 0 4px}.rp-sub{color:#6b5335;font-weight:600;margin-bottom:6px}.rp-meta{font-size:13px;color:#4b5063;padding-bottom:12px;border-bottom:1.5px solid #ddd;margin-bottom:14px}h5{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:#8a6436;margin:16px 0 6px}ul{padding-left:18px;margin:0}li{margin-bottom:5px}</style></head><body>${paper.innerHTML}


</body></html>`);
          win.document.close();
          win.focus();
          win.print();
        });
      }

      if (resumeModal) {
        resumeModal.addEventListener('click', (e) => {
          if (e.target === resumeModal || e.target.closest('#rm-close')) {
            closeResumeModal();
          }
        });
      }

      addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          if (modal.classList.contains('open')) closeSkill();
          if (projModal && projModal.classList.contains('open')) closeProjectModal();
          if (resumeModal && resumeModal.classList.contains('open')) closeResumeModal();
        }
      });

      // 12. AI Workflow Prompt Builder
      const task = document.getElementById('workflow-task');
      const output = document.getElementById('workflow-output');
      const build = document.getElementById('build-workflow-prompt');
      const copy = document.getElementById('copy-workflow-prompt');
      const status = document.getElementById('workflow-copy-status');

      if (task && output && build && copy) {
        build.addEventListener('click', () => {
          const goal = task.value.trim();
          if (!goal) {
            if (status) status.textContent = 'Add a task first, then build your prompt.';
            task.focus();
            return;
          }
          output.value = [
            'Role: Act as a careful assistant with relevant subject expertise.',
            '',
            'Goal: ' + goal,
            '',
            'Context: Ask for missing information instead of making assumptions.',
            '',
            'Instructions:',
            '1. Break the task into clear, manageable steps.',
            '2. Explain important assumptions and limitations.',
            '3. Use a structured, easy-to-review format.',
            '4. Do not invent facts, sources, or data.',
            '5. End with a checklist I can use to verify the result.',
            '',
            'Output: Summary, step-by-step result, assumptions, and verification checklist.'
          ].join('\n');
          if (status) status.textContent = 'Prompt created. Review it, then copy or edit it.';
        });

        copy.addEventListener('click', async () => {
          if (!output.value.trim()) {
            if (status) status.textContent = 'Build a prompt before copying it.';
            return;
          }
          try {
            await navigator.clipboard.writeText(output.value);
            if (status) status.textContent = 'Prompt copied to clipboard.';
          } catch {
            output.focus();
            output.select();
            if (status) {
              status.textContent = document.execCommand('copy')
                ? 'Prompt copied to clipboard.'
                : 'Select and copy the prompt manually.';
            }
          }
        });
      }
    })();
