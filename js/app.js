// =========================================================================
    // STATE & STORAGE
// =========================================================================
    const STORAGE_KEY = "fde_hub_v2_state";
    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return { completed: ["s01"], customCases: [], quizAnswers: {}, prodChecked: [] };
    }
    function saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          completed: Array.from(state.completed),
          customCases: state.customCases,
          quizAnswers: state.quizAnswers,
          prodChecked: Array.from(state.prodChecked)
        }));
      } catch (e) {}
    }

    const saved = loadState();
    const state = {
      activeTab: "concept",
      completed: new Set(saved.completed || ["s01"]),
      prodChecked: new Set(saved.prodChecked || []),
      quizAnswers: saved.quizAnswers || {},
      customCases: saved.customCases || [],
      casesSubTab: "list",
      caseParadigm: "all",
      caseCategory: "all",
      caseGrade: "all",
      caseIndustry: "all",
      caseQuery: "",
      playbookMode: "curriculum",
      activeRole: "vendor",
      activeWb: "econ",
      econMarket: "CN",
      econAcv: 80,
      econCost: 70,
      econFte: 0.35,
      econCogs: 15,
      qualScores: { pain: 2, value: 1, data: 2, commit: 1, prod: 1, rep: 1 },
      lighthouseScores: { lh_pain: 8, lh_sponsor: 7, lh_data: 8, lh_cocreate: 7, lh_proof: 7, lh_copy: 6 },
      lighthouseRedlines: { rl_owner: false, rl_data: false, rl_scope: false, rl_free: false },
      sandboxAnswers: {},
      glossaryQuery: "",
      evidenceConf: "all",
      activeModalModuleId: null
    };

    const charts = {};
    function showToast(msg) {
      const el = document.getElementById("toast");
      el.innerHTML = `<i data-lucide="check-circle-2" class="w-4 h-4 text-cyan-400"></i><span>${msg}</span>`;
      el.classList.remove("hidden");
      if (window.lucide) lucide.createIcons();
      clearTimeout(showToast._t);
      showToast._t = setTimeout(() => el.classList.add("hidden"), 2500);
    }

    // =========================================================================
    // TAB NAVIGATION
    // =========================================================================
    function switchTab(tab, updateHash = true) {
      if (!["concept", "landscape", "cases", "playbook", "workbench"].includes(tab)) tab = "concept";
      state.activeTab = tab;
      if (updateHash) { try { if (window.location.hash !== "#" + tab) history.replaceState(null, "", "#" + tab); } catch (e) {} }
      ["concept", "landscape", "cases", "playbook", "workbench"].forEach(t => {
        document.getElementById(`view-${t}`).classList.toggle("hidden", t !== tab);
      });
      document.querySelectorAll(".nav-btn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.tab === tab);
      });
      document.getElementById("mobileNav").classList.add("hidden");
      if (tab === "landscape") renderLandscapeCharts();
      if (tab === "cases") renderCases();
      if (tab === "playbook") renderPlaybook();
      if (tab === "workbench") renderWorkbench();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // =========================================================================
    // VIEW 1: CONCEPT
    // =========================================================================
    function renderConcept() {
      document.getElementById("boundaryTableBody").innerHTML = BOUNDARY_ROWS.map(row => `
        <tr class="hover:bg-slate-900/60">
          <td class="p-3 font-semibold text-slate-200 whitespace-nowrap">${row[0]}</td>
          <td class="p-3 text-cyan-100 bg-cyan-500/5 font-medium leading-relaxed">${row[1]}</td>
          <td class="p-3 text-slate-400 leading-relaxed">${row[2]}</td>
          <td class="p-3 text-slate-400 leading-relaxed">${row[3]}</td>
          <td class="p-3 text-slate-400 leading-relaxed">${row[4]}</td>
          <td class="p-3 text-slate-400 leading-relaxed">${row[5]}</td>
        </tr>
      `).join("");
    }

    // =========================================================================
    // VIEW 2: LANDSCAPE
    // =========================================================================
    function renderLandscapeStatic() {
      const cMap = { cyan: "border-cyan-500/30 text-cyan-300", indigo: "border-indigo-500/30 text-indigo-300", emerald: "border-emerald-500/30 text-emerald-300", amber: "border-amber-500/30 text-amber-300" };
      document.getElementById("chinaSchoolsGrid").innerHTML = CHINA_SCHOOLS.map(s => {
        const [bdr, txt] = cMap[s.color].split(" ");
        return `
          <div class="p-4 rounded-xl bg-slate-950/80 border ${bdr} flex flex-col justify-between space-y-2.5 text-xs">
            <div class="space-y-1.5">
              <h3 class="text-sm font-bold ${txt}">${s.name}</h3>
              <p class="text-slate-300 leading-relaxed"><span class="text-slate-500">代表：</span>${s.players}</p>
              <p class="text-slate-300 leading-relaxed"><span class="text-slate-500">模式：</span>${s.model}</p>
            </div>
            <div class="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 text-slate-400 leading-relaxed">
              <span class="text-amber-300 font-semibold">挑战：</span>${s.challenge}
            </div>
          </div>
        `;
      }).join("");
    }

    function renderLandscapeCharts() {
      if (typeof Chart === "undefined") return;
      const capCtx = document.getElementById("landscapeCapitalChart");
      if (capCtx) {
        if (charts.cap) charts.cap.destroy();
        charts.cap = new Chart(capCtx, {
          type: "bar",
          data: {
            labels: ["OpenAI DeployCo", "Microsoft Frontier", "Anthropic (Ode+学院)", "AWS FDE"],
            datasets: [{
              label: "直接资本承诺（亿美元）",
              data: [40, 25, 17, 10],
              backgroundColor: ["rgba(6,182,212,0.8)", "rgba(99,102,241,0.8)", "rgba(16,185,129,0.8)", "rgba(245,158,11,0.8)"],
              borderRadius: 6,
              barThickness: 28
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              y: { beginAtZero: true, grid: { color: "rgba(148,163,184,0.1)" }, ticks: { color: "#94a3b8", callback: v => "$" + v + "B" } },
              x: { grid: { display: false }, ticks: { color: "#cbd5e1", font: { size: 11 } } }
            }
          }
        });
      }

      const oraCtx = document.getElementById("oracleBenchChart");
      if (oraCtx) {
        if (charts.ora) charts.ora.destroy();
        charts.ora = new Chart(oraCtx, {
          type: "bar",
          data: {
            labels: ["Opus 5.5 需求发现", "Opus 5 需求发现", "GPT-6.1 Sol 发现", "开源平均发现", "端到端生产验收(2/8)"],
            datasets: [{
              label: "达标 / 找回率 (%)",
              data: [81.7, 81.1, 75.2, 50.0, 25.0],
              backgroundColor: ["rgba(6,182,212,0.8)", "rgba(6,182,212,0.65)", "rgba(99,102,241,0.75)", "rgba(148,163,184,0.6)", "rgba(244,63,94,0.85)"],
              borderRadius: 6,
              barThickness: 18
            }]
          },
          options: {
            indexAxis: "y",
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              x: { min: 0, max: 100, grid: { color: "rgba(148,163,184,0.1)" }, ticks: { color: "#94a3b8", callback: v => v + "%" } },
              y: { grid: { display: false }, ticks: { color: "#cbd5e1", font: { size: 11 } } }
            }
          }
        });
      }
    }

    // =========================================================================
    // VIEW 3: CASES
    // =========================================================================
    function getAllCases() {
      return [...state.customCases, ...BUILTIN_CASES];
    }

    function renderCasesSubTab() {
      const isRefs = state.casesSubTab === "refs";
      document.getElementById("casesFilterArea").classList.toggle("hidden", isRefs);
      document.getElementById("casesGrid").classList.toggle("hidden", isRefs);
      document.getElementById("casesRefsPanel").classList.toggle("hidden", !isRefs);
      document.querySelectorAll(".csub-btn").forEach(btn => {
        const active = btn.dataset.csub === state.casesSubTab;
        btn.className = active
          ? "csub-btn px-3 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-300 font-semibold"
          : "csub-btn px-3 py-1.5 rounded-lg text-slate-400 hover:text-white font-medium";
      });
      if (isRefs) {
        document.getElementById("referencesList").innerHTML = REFERENCES_INDEX.map(r => `
          <a href="${r.url}" target="_blank" rel="noopener" class="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-cyan-500/40 transition group">
            <div class="min-w-0">
              <span class="inline-block px-2 py-0.5 rounded bg-slate-800 text-cyan-300 text-[10px] font-semibold mr-2">${r.type}</span>
              <span class="text-slate-200 group-hover:text-white">${r.title}</span>
            </div>
            <i data-lucide="external-link" class="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 shrink-0"></i>
          </a>
        `).join("");
        if (window.lucide) lucide.createIcons();
      }
    }

    
    function renderParadigmCards() {
      const grid = document.getElementById("paradigmCardsGrid");
      const clearBtn = document.getElementById("btnClearParadigm");
      if (!grid) return;
      clearBtn.classList.toggle("hidden", state.caseParadigm === "all");
      const activeStyles = {
        cyan: "border-cyan-400 bg-cyan-500/15",
        indigo: "border-indigo-400 bg-indigo-500/15",
        emerald: "border-emerald-400 bg-emerald-500/15",
        amber: "border-amber-400 bg-amber-500/15"
      };
      const titleColors = { cyan: "text-cyan-300", indigo: "text-indigo-300", emerald: "text-emerald-300", amber: "text-amber-300" };
      grid.innerHTML = DEPLOYMENT_PARADIGMS.map(p => {
        const isActive = state.caseParadigm === p.id;
        return `
          <button type="button" data-paradigm="${p.id}" class="text-left p-3 rounded-xl border transition ${isActive ? activeStyles[p.color] : 'border-slate-800 bg-slate-950/75 hover:border-slate-600'} space-y-1">
            <div class="flex items-center justify-between gap-1">
              <span class="text-xs font-bold ${titleColors[p.color]}">${p.name}</span>
              ${isActive ? '<span class="text-[10px] text-white bg-slate-800 px-1.5 py-0.5 rounded">已选</span>' : ''}
            </div>
            <div class="text-[10px] text-slate-400">${p.tag}</div>
            <p class="text-[11px] text-slate-300 leading-relaxed line-clamp-2">${p.desc}</p>
          </button>
        `;
      }).join("");
      grid.querySelectorAll("[data-paradigm]").forEach(btn => {
        btn.addEventListener("click", () => {
          state.caseParadigm = state.caseParadigm === btn.dataset.paradigm ? "all" : btn.dataset.paradigm;
          renderCases();
        });
      });
    }

    function renderCases() {
      renderCasesSubTab();
      if (state.casesSubTab === "refs") return;
      renderParadigmCards();
      const all = getAllCases();
      const q = state.caseQuery.trim().toLowerCase();
      const filtered = all.filter(c => {
        if (state.caseParadigm !== "all" && c.paradigm !== state.caseParadigm) return false;
        if (state.caseCategory !== "all" && c.category !== state.caseCategory) return false;
        if (state.caseGrade !== "all" && c.grade !== state.caseGrade) return false;
        if (state.caseIndustry !== "all" && c.industry !== state.caseIndustry) return false;
        if (q && !`${c.title} ${c.org} ${c.industry} ${c.approach} ${c.outcome}`.toLowerCase().includes(q)) return false;
        return true;
      });

      document.getElementById("caseCountLabel").textContent = `${filtered.length} / ${all.length} 条`;

      const gradeStyle = {
        A: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
        B: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40",
        C: "bg-amber-500/15 text-amber-300 border-amber-500/35"
      };
      const catLabel = { verified: "调研标杆", china: "中国一手", interview: "2026访谈", custom: "我的记录" };

      const grid = document.getElementById("casesGrid");
      if (!filtered.length) {
        grid.innerHTML = `<div class="col-span-full glass-card rounded-2xl p-10 text-center text-slate-400 text-sm">没有匹配条件的实践案例，可调整筛选或点击「记录新探索」。</div>`;
        return;
      }

      grid.innerHTML = filtered.map(c => `
        <article class="glass-card rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div class="space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-1.5">
                <span class="px-2 py-0.5 rounded-md text-[11px] font-bold border ${gradeStyle[c.grade] || gradeStyle.C}">${c.grade} 级核验</span>
                <span class="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[11px]">${catLabel[c.category] || '记录'}</span>
              </div>
              <span class="text-[11px] text-slate-500">${c.date}</span>
            </div>
            <h3 class="font-bold text-white text-sm leading-snug">${c.title}</h3>
            <div class="text-xs text-slate-400 flex items-center justify-between gap-2">
              <span class="truncate">${c.org}</span>
              <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-300 text-[11px] shrink-0">${c.industry}</span>
            </div>
            <p class="text-xs text-slate-300 leading-relaxed"><span class="text-slate-400 font-medium">机制与打法：</span>${c.approach}</p>
            <div class="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-200 leading-relaxed">
              <span class="font-semibold text-emerald-300">落地效果：</span>${c.outcome}
            </div>
          </div>
          <div class="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
            ${c.url ? `<a href="${c.url}" target="_blank" rel="noopener" class="text-cyan-400 hover:underline inline-flex items-center gap-1">核验出处 <i data-lucide="external-link" class="w-3.5 h-3.5"></i></a>` : `<span class="text-slate-500">本地条目</span>`}
            ${c.category === "custom" ? `<button type="button" data-del-case="${c.id}" class="text-rose-400 hover:text-rose-300">删除</button>` : `<span class="text-slate-600 font-mono text-[11px]">${c.id}</span>`}
          </div>
        </article>
      `).join("");

      grid.querySelectorAll("[data-del-case]").forEach(btn => {
        btn.addEventListener("click", () => {
          state.customCases = state.customCases.filter(x => x.id !== btn.dataset.delCase);
          saveState();
          renderCases();
          showToast("已删除本地记录");
        });
      });
      if (window.lucide) lucide.createIcons();
    }

    // =========================================================================
    // VIEW 4: PLAYBOOK (CURRICULUM + 3-ROLE FRAMEWORKS)
    // =========================================================================
    function renderPlaybook() {
      document.getElementById("playbook-curriculum").classList.toggle("hidden", state.playbookMode !== "curriculum");
      document.getElementById("playbook-roles").classList.toggle("hidden", state.playbookMode !== "roles");
      document.querySelectorAll(".pmode-btn").forEach(btn => {
        const active = btn.dataset.pmode === state.playbookMode;
        btn.className = active
          ? "pmode-btn px-3.5 py-2 rounded-xl text-sm font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
          : "pmode-btn px-3.5 py-2 rounded-xl text-sm font-medium bg-slate-900 text-slate-300 border border-slate-700";
      });

      if (state.playbookMode === "curriculum") {
        const total = CURRICULUM.length;
        const done = state.completed.size;
        const pct = Math.round((done / total) * 100);
        document.getElementById("overallProgressBadge").textContent = `${done} / ${total} (${pct}%)`;
        document.getElementById("overallProgressBar").style.width = `${pct}%`;

        const container = document.getElementById("curriculumContainer");
        container.innerHTML = STAGES.map(st => {
          const mods = CURRICULUM.filter(m => m.stage === st.id);
          const stDone = mods.filter(m => state.completed.has(m.id)).length;
          return `
            <div class="space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 class="text-base font-bold text-white">${st.name}</h3>
                  <p class="text-xs text-slate-400">${st.subtitle}</p>
                </div>
                <span class="px-2.5 py-0.5 rounded-full text-xs bg-slate-900 border border-slate-700 text-cyan-300">已完成 ${stDone} / ${mods.length}</span>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                ${mods.map(m => {
                  const isDone = state.completed.has(m.id);
                  return `
                    <div class="glass-card rounded-xl p-4 flex flex-col justify-between gap-3 cursor-pointer" data-open-module="${m.id}">
                      <div class="space-y-2">
                        <div class="flex items-center justify-between">
                          <span class="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 text-[11px] font-bold">${m.code} · ${m.tag}</span>
                          <span class="text-[11px] ${isDone ? 'text-emerald-400' : 'text-slate-500'}">${isDone ? '✓ 已掌握' : '待学习'}</span>
                        </div>
                        <h4 class="font-bold text-slate-100 text-sm">${m.title}</h4>
                        <p class="text-xs text-slate-400 leading-relaxed line-clamp-3">${m.conclusion}</p>
                      </div>
                      <div class="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-cyan-400">
                        <span>精读与随堂自测</span>
                        <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
                      </div>
                    </div>
                  `;
                }).join("")}
              </div>
            </div>
          `;
        }).join("");

        container.querySelectorAll("[data-open-module]").forEach(el => {
          el.addEventListener("click", () => openLessonModal(el.dataset.openModule));
        });

        const ctx = document.getElementById("masteryChart");
        if (ctx && typeof Chart !== "undefined") {
          const data = STAGES.map(st => {
            const mods = CURRICULUM.filter(m => m.stage === st.id);
            return Math.round((mods.filter(m => state.completed.has(m.id)).length / mods.length) * 100);
          });
          if (charts.mastery) charts.mastery.destroy();
          charts.mastery = new Chart(ctx, {
            type: "bar",
            data: {
              labels: ["认知定界", "赢单生产", "续约复制", "组织中国"],
              datasets: [{ data, backgroundColor: ["#06b6d4", "#6366f1", "#10b981", "#f59e0b"], borderRadius: 6, barThickness: 16 }]
            },
            options: {
              indexAxis: "y", responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
              scales: { x: { min: 0, max: 100, grid: { color: "rgba(148,163,184,0.1)" }, ticks: { color: "#94a3b8" } }, y: { grid: { display: false }, ticks: { color: "#cbd5e1", font: { size: 11 } } } }
            }
          });
        }
      } else {
        document.querySelectorAll(".role-btn").forEach(btn => {
          const active = btn.dataset.role === state.activeRole;
          btn.className = active
            ? "role-btn px-4 py-2 rounded-xl text-sm font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
            : "role-btn px-4 py-2 rounded-xl text-sm font-medium bg-slate-900 text-slate-300 border border-slate-700";
        });
        const items = ROLE_FRAMEWORKS[state.activeRole] || [];
        document.getElementById("roleContentContainer").innerHTML = items.map(it => `
          <div class="glass-card rounded-2xl p-5 space-y-3">
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">${it.badge}</span>
            <h3 class="text-base font-bold text-white">${it.title}</h3>
            <ul class="space-y-2 text-xs text-slate-300 leading-relaxed">
              ${it.points.map(p => `<li class="flex items-start gap-2"><span class="text-cyan-400 mt-0.5">▸</span><span>${p}</span></li>`).join("")}
            </ul>
          </div>
        `).join("");
      }
      if (window.lucide) lucide.createIcons();
    }

    function openLessonModal(modId) {
      const mod = CURRICULUM.find(m => m.id === modId);
      if (!mod) return;
      state.activeModalModuleId = modId;
      const st = STAGES.find(s => s.id === mod.stage);
      document.getElementById("modalStageTag").textContent = `${st.name} · ${mod.code}`;
      document.getElementById("modalTitle").textContent = mod.title;
      const userAns = state.quizAnswers[modId];
      const hasAns = userAns !== undefined;

      document.getElementById("modalBody").innerHTML = `
        <div class="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-slate-100 leading-relaxed">
          <div class="text-xs font-semibold text-cyan-300 mb-1">核心结论</div>${mod.conclusion}
        </div>
        <div class="space-y-1.5">
          <div class="text-xs font-semibold text-indigo-300">关键判断</div>
          <ul class="space-y-1 text-slate-300 text-xs">${mod.judgment.map(j => `<li>▸ ${j}</li>`).join("")}</ul>
        </div>
        <div class="space-y-1.5">
          <div class="text-xs font-semibold text-emerald-300">实操步骤</div>
          <ol class="space-y-1 text-slate-300 text-xs">${mod.steps.map((s, i) => `<li>${i + 1}. ${s}</li>`).join("")}</ol>
        </div>
        <div class="p-4 rounded-xl bg-slate-900 border border-slate-700 space-y-2.5">
          <div class="text-xs font-semibold text-amber-300">随堂判断自测</div>
          <p class="text-slate-100 text-xs font-medium">${mod.quiz.q}</p>
          <div class="space-y-1.5" id="modalQuizOptions">
            ${mod.quiz.options.map((o, idx) => {
              let cls = "bg-slate-950 border-slate-700 text-slate-300 hover:border-cyan-500/50";
              if (hasAns) {
                if (idx === mod.quiz.answer) cls = "bg-emerald-500/15 border-emerald-500 text-emerald-200";
                else if (idx === userAns) cls = "bg-rose-500/15 border-rose-500 text-rose-200";
              }
              return `<button type="button" data-qidx="${idx}" class="w-full text-left px-3 py-2 rounded-lg border text-xs transition ${cls}">${String.fromCharCode(65 + idx)}. ${o}</button>`;
            }).join("")}
          </div>
          ${hasAns ? `<div class="text-xs text-slate-300 bg-slate-950 p-2.5 rounded-lg border border-slate-800"><strong class="${userAns === mod.quiz.answer ? 'text-emerald-400' : 'text-amber-400'}">${userAns === mod.quiz.answer ? '回答正确：' : '解析：'}</strong>${mod.quiz.explain}</div>` : ""}
        </div>
        ${mod.sourcePath ? `
          <div class="pt-1 space-y-2.5">
            <button id="btnLoadFullDoc" type="button" class="w-full px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition">
              <i data-lucide="file-text" class="w-3.5 h-3.5"></i>展开本专题完整底稿原文（Markdown）
            </button>
            <div id="fullDocContainer" class="hidden p-4 rounded-xl bg-slate-950/90 border border-slate-800 md-prose max-h-[50vh] overflow-y-auto"></div>
          </div>
        ` : ""}
      `;

      document.querySelectorAll("#modalQuizOptions button").forEach(btn => {
        btn.addEventListener("click", () => {
          state.quizAnswers[modId] = Number(btn.dataset.qidx);
          saveState();
          openLessonModal(modId);
        });
      });
      const loadBtn = document.getElementById("btnLoadFullDoc");
      if (loadBtn && mod.sourcePath) {
        loadBtn.addEventListener("click", async () => {
          const box = document.getElementById("fullDocContainer");
          if (!box.classList.contains("hidden")) {
            box.classList.add("hidden");
            loadBtn.innerHTML = `<i data-lucide="file-text" class="w-3.5 h-3.5"></i>展开本专题完整底稿原文（Markdown）`;
            if (window.lucide) lucide.createIcons();
            return;
          }
          box.classList.remove("hidden");
          box.innerHTML = `<div class="text-xs text-slate-400 py-4 text-center">正在加载底稿原文...</div>`;
          try {
            const resp = await fetch(mod.sourcePath);
            if (!resp.ok) throw new Error("HTTP " + resp.status);
            let md = await resp.text();
            md = md.replace(/^---[\s\S]*?---\n/, "");
            box.innerHTML = (typeof marked !== "undefined" && marked.parse) ? marked.parse(md) : `<pre class="whitespace-pre-wrap text-xs text-slate-300">${md.replace(/</g, "&lt;")}</pre>`;
            loadBtn.innerHTML = `<i data-lucide="chevron-up" class="w-3.5 h-3.5"></i>收起完整底稿原文`;
            if (window.lucide) lucide.createIcons();
          } catch (err) {
            const ghUrl = "https://github.com/fantoagi/fde-site/blob/main/" + encodeURI(mod.sourcePath);
            box.innerHTML = `<div class="text-xs text-amber-300 space-y-2"><p>当前预览环境无法直接读取本地相对路径文件（部署至 GitHub Pages 或运行本地静态服务器 <code>python3 -m http.server 8000</code> 后即可直接内嵌渲染）。</p><p><a href="${ghUrl}" target="_blank" rel="noopener" class="text-cyan-400 underline">点击在 GitHub 直接阅读完整底稿原文 ↗</a></p></div>`;
          }
        });
      }
      updateModalCompleteBtn();
      document.getElementById("lessonModal").classList.remove("hidden");
      if (window.lucide) lucide.createIcons();
    }

    function updateModalCompleteBtn() {
      const btn = document.getElementById("btnToggleCompleteModal");
      const isDone = state.completed.has(state.activeModalModuleId);
      btn.className = isDone
        ? "px-4 py-2 rounded-xl text-sm font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
        : "px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-cyan-500 to-indigo-600 text-white";
      btn.textContent = isDone ? "✓ 已掌握（点击取消）" : "标记为已掌握";
    }

    // =========================================================================
    // VIEW 5: WORKBENCH (ECONOMICS SIMULATOR + TOOLS + REF)
    // =========================================================================
    function renderWorkbench() {
      ["econ", "eval", "sandbox", "ref"].forEach(k => {
        document.getElementById(`wb-panel-${k}`).classList.toggle("hidden", state.activeWb !== k);
      });
      document.querySelectorAll(".wb-tab").forEach(btn => {
        const active = btn.dataset.wb === state.activeWb;
        btn.className = active
          ? "wb-tab px-3.5 py-2 rounded-xl text-sm font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
          : "wb-tab px-3.5 py-2 rounded-xl text-sm font-medium bg-slate-900 text-slate-300 border border-slate-700";
      });
      if (state.activeWb === "econ") renderEconomics();
      if (state.activeWb === "eval") { renderQualTool(); renderLighthouseTool(); renderProdChecklist(); }
      if (state.activeWb === "sandbox") renderSandboxTool();
      if (state.activeWb === "ref") renderRefPanel();
      if (window.lucide) lucide.createIcons();
    }

    function setMarketPreset(market) {
      state.econMarket = market;
      const acvSlider = document.getElementById("econAcvSlider");
      const costSlider = document.getElementById("econCostSlider");
      const fteSlider = document.getElementById("econFteSlider");
      if (market === "CN") {
        acvSlider.min = 30; acvSlider.max = 300; acvSlider.step = 10; state.econAcv = 80;
        costSlider.min = 40; costSlider.max = 120; costSlider.step = 5; state.econCost = 70;
        state.econFte = 0.35;
      } else {
        acvSlider.min = 100; acvSlider.max = 1500; acvSlider.step = 50; state.econAcv = 400;
        costSlider.min = 200; costSlider.max = 550; costSlider.step = 25; state.econCost = 350;
        state.econFte = 0.50;
      }
      acvSlider.value = state.econAcv;
      costSlider.value = state.econCost;
      fteSlider.value = state.econFte;
      document.getElementById("btnMarketCN").className = market === "CN" ? "px-3 py-1 bg-cyan-500/25 text-cyan-200 font-semibold" : "px-3 py-1 bg-slate-900 text-slate-400";
      document.getElementById("btnMarketUS").className = market === "US" ? "px-3 py-1 bg-cyan-500/25 text-cyan-200 font-semibold" : "px-3 py-1 bg-slate-900 text-slate-400";
      renderEconomics();
    }

    function renderEconomics() {
      const unit = state.econMarket === "CN" ? "¥" : "$";
      const suffix = state.econMarket === "CN" ? " 万" : "k";
      document.getElementById("econAcvLabel").textContent = `${unit}${state.econAcv}${suffix}`;
      document.getElementById("econCostLabel").textContent = `${unit}${state.econCost}${suffix}`;
      document.getElementById("econFteLabel").textContent = `${state.econFte.toFixed(2)} FTE`;
      document.getElementById("econCogsLabel").textContent = `${state.econCogs}%`;

      const ndrA = state.econMarket === "CN" ? 1.20 : 1.30;
      const fteY3A = state.econMarket === "CN" ? 0.08 : 0.10;
      const fteY2A = (state.econFte + fteY3A) / 2;
      const fteTrap = Math.max(0.15, state.econFte * 0.9);
      const cogsRate = state.econCogs / 100;

      const calcGM = (rev, fte) => {
        const profit = rev * (1 - cogsRate) - fte * state.econCost;
        return Math.round((profit / rev) * 1000) / 10;
      };

      const revA1 = state.econAcv, revA2 = state.econAcv * ndrA, revA3 = state.econAcv * ndrA * ndrA;
      const gmA = [calcGM(revA1, state.econFte), calcGM(revA2, fteY2A), calcGM(revA3, fteY3A)];
      const gmB = [calcGM(state.econAcv, state.econFte), calcGM(state.econAcv, fteTrap), calcGM(state.econAcv, fteTrap)];

      const box = document.getElementById("econVerdictBox");
      if (gmA[0] < 20) {
        box.className = "p-3.5 rounded-xl border bg-rose-500/15 border-rose-500/40 text-rose-200 text-xs leading-relaxed";
        box.innerHTML = `<strong>⚠️ 首年毛利承压（${gmA[0]}%）：</strong>当前客单价下驻场人力占比过高。若无明确 3 年订阅复利（路径 A 第 3 年可达 ${gmA[2]}%），切忌自建全职驻场，应转向轻资产模板或 SI 分润。`;
      } else if (gmA[0] < 50) {
        box.className = "p-3.5 rounded-xl border bg-amber-500/15 border-amber-500/40 text-amber-200 text-xs leading-relaxed";
        box.innerHTML = `<strong>⚡ 临界区（首年 ${gmA[0]}%）：</strong>依赖产品化飞轮拉升至第 3 年 ${gmA[2]}% 毛利；若陷入无复用的服务陷阱，第 3 年将锁死在 ${gmB[2]}%。`;
      } else {
        box.className = "p-3.5 rounded-xl border bg-emerald-500/15 border-emerald-500/40 text-emerald-200 text-xs leading-relaxed";
        box.innerHTML = `<strong>✅ 健康区间（首年 ${gmA[0]}% → 第 3 年 ${gmA[2]}%）：</strong>ACV 足以覆盖 FDE 投入，通过平台蒸馏可快速迈向软件级高毛利。`;
      }

      document.getElementById("econMetricsStrip").innerHTML = `
        <div class="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
          <div class="text-slate-400">首年毛利率</div>
          <div class="text-lg font-bold ${gmA[0] >= 40 ? 'text-emerald-400' : 'text-amber-400'}">${gmA[0]}%</div>
        </div>
        <div class="p-3 rounded-xl bg-slate-950/80 border border-emerald-500/30">
          <div class="text-emerald-300">第 3 年 · 产品化飞轮</div>
          <div class="text-lg font-bold text-emerald-400">${gmA[2]}%</div>
        </div>
        <div class="p-3 rounded-xl bg-slate-950/80 border border-rose-500/30">
          <div class="text-rose-300">第 3 年 · 服务陷阱</div>
          <div class="text-lg font-bold text-rose-400">${gmB[2]}%</div>
        </div>
      `;

      const ctx = document.getElementById("econChart");
      if (ctx && typeof Chart !== "undefined") {
        if (charts.econ) charts.econ.destroy();
        charts.econ = new Chart(ctx, {
          type: "line",
          data: {
            labels: ["第 1 年 (进场部署)", "第 2 年 (采用扩展)", "第 3 年 (稳定复利)"],
            datasets: [
              { label: "路径 A：产品化飞轮 (%)", data: gmA, borderColor: "#10b981", backgroundColor: "rgba(16,185,129,0.15)", fill: true, tension: 0.3, borderWidth: 3 },
              { label: "路径 B：服务陷阱 (%)", data: gmB, borderColor: "#f43f5e", backgroundColor: "rgba(244,63,94,0.08)", borderDash: [6, 4], tension: 0.3, borderWidth: 2.5 }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: "#cbd5e1", font: { size: 11 } } } },
            scales: {
              y: { grid: { color: "rgba(148,163,184,0.1)" }, ticks: { color: "#94a3b8", callback: v => v + "%" } },
              x: { grid: { display: false }, ticks: { color: "#cbd5e1", font: { size: 11 } } }
            }
          }
        });
      }
    }

    function renderQualTool() {
      const container = document.getElementById("qualDimensionsContainer");
      container.innerHTML = QUAL_DIMENSIONS.map(d => {
        const val = state.qualScores[d.id];
        return `
          <div class="p-3 rounded-xl bg-slate-950/75 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <div class="text-xs font-bold text-slate-100">${d.name}</div>
              <div class="text-[11px] text-slate-400">${d.desc}</div>
            </div>
            <div class="flex gap-1.5 shrink-0">
              ${[0, 1, 2].map(sc => {
                const active = val === sc;
                const cls = active ? (sc === 0 && d.veto ? "bg-rose-500/25 border-rose-500 text-rose-200" : "bg-cyan-500/25 border-cyan-400 text-cyan-200") : "bg-slate-900 border-slate-700 text-slate-400";
                return `<button type="button" data-qid="${d.id}" data-qval="${sc}" class="px-2.5 py-1 rounded-lg border text-xs transition ${cls}">${sc}</button>`;
              }).join("")}
            </div>
          </div>
        `;
      }).join("");

      container.querySelectorAll("[data-qid]").forEach(btn => {
        btn.addEventListener("click", () => {
          state.qualScores[btn.dataset.qid] = Number(btn.dataset.qval);
          renderQualTool();
        });
      });

      const total = Object.values(state.qualScores).reduce((a, b) => a + b, 0);
      const veto = state.qualScores.data === 0 || state.qualScores.commit === 0;
      document.getElementById("qualTotalScore").textContent = total;
      const box = document.getElementById("qualVerdictBox");
      if (veto) {
        box.className = "p-3.5 rounded-xl border bg-rose-500/15 border-rose-500/40 text-rose-200 text-xs";
        box.textContent = "⛔ 触发一票否决：数据可达或组织承诺为 0，直接停止。";
      } else if (total < 7) {
        box.className = "p-3.5 rounded-xl border bg-amber-500/15 border-amber-500/40 text-amber-200 text-xs";
        box.textContent = "⚠️ 低于 7 分：暂不进入 MVD，退回澄清或礼貌拒绝。";
      } else if (total <= 9) {
        box.className = "p-3.5 rounded-xl border bg-indigo-500/15 border-indigo-500/40 text-indigo-200 text-xs";
        box.textContent = "🔍 7–9 分：仅做 1–2 周时间盒发现，补齐短板后再决策。";
      } else {
        box.className = "p-3.5 rounded-xl border bg-emerald-500/15 border-emerald-500/40 text-emerald-200 text-xs";
        box.textContent = "✅ ≥10 分：可签署 MVD / PoV 验证契约启动落地。";
      }
    }

    function renderLighthouseTool() {
      const container = document.getElementById("lighthouseSlidersContainer");
      container.innerHTML = LIGHTHOUSE_DIMENSIONS.map(d => `
        <div class="space-y-1 text-xs">
          <div class="flex justify-between"><span class="text-slate-200 font-medium">${d.name} (${d.weight}%)</span><span class="text-cyan-400 font-bold">${state.lighthouseScores[d.id]}/10</span></div>
          <input type="range" min="0" max="10" value="${state.lighthouseScores[d.id]}" data-lhid="${d.id}" class="w-full accent-indigo-400 cursor-pointer" />
        </div>
      `).join("");
      container.querySelectorAll("[data-lhid]").forEach(inp => {
        inp.addEventListener("input", () => {
          state.lighthouseScores[inp.dataset.lhid] = Number(inp.value);
          renderLighthouseTool();
        });
      });

      const rlBox = document.getElementById("lighthouseRedlinesContainer");
      rlBox.innerHTML = LIGHTHOUSE_REDLINES.map(r => `
        <label class="flex items-center gap-2 p-2 rounded-lg bg-slate-950 border ${state.lighthouseRedlines[r.id] ? 'border-rose-500/60 bg-rose-500/10' : 'border-slate-800'} text-xs text-slate-300 cursor-pointer">
          <input type="checkbox" data-rlid="${r.id}" ${state.lighthouseRedlines[r.id] ? 'checked' : ''} class="accent-rose-500" />
          <span>${r.label}</span>
        </label>
      `).join("");
      rlBox.querySelectorAll("[data-rlid]").forEach(cb => {
        cb.addEventListener("change", () => {
          state.lighthouseRedlines[cb.dataset.rlid] = cb.checked;
          renderLighthouseTool();
        });
      });

      const score = Math.round(LIGHTHOUSE_DIMENSIONS.reduce((s, d) => s + (state.lighthouseScores[d.id] / 10) * d.weight, 0));
      const anyRl = Object.values(state.lighthouseRedlines).some(Boolean);
      document.getElementById("lighthouseTotalScore").textContent = score;
      const box = document.getElementById("lighthouseVerdictBox");
      if (anyRl) {
        box.className = "p-3.5 rounded-xl border bg-rose-500/15 border-rose-500/40 text-rose-200 text-xs";
        box.textContent = "⛔ 触发灯塔红线：必须先消除红线重谈范围，否则停止投入。";
      } else if (score >= 80) {
        box.className = "p-3.5 rounded-xl border bg-emerald-500/15 border-emerald-500/40 text-emerald-200 text-xs";
        box.textContent = "🚀 顶级灯塔机会（≥80）：优先配置核心 FDE Pod 攻坚并沉淀行业资产。";
      } else if (score >= 60) {
        box.className = "p-3.5 rounded-xl border bg-indigo-500/15 border-indigo-500/40 text-indigo-200 text-xs";
        box.textContent = "⚡ 潜力候选（60–79）：针对低分项设立前置门槛条款。";
      } else {
        box.className = "p-3.5 rounded-xl border bg-amber-500/15 border-amber-500/40 text-amber-200 text-xs";
        box.textContent = "⚠️ 非优先客户（<60）：转标准产品试用，不投入稀缺 FDE 人力。";
      }
    }

    function renderSandboxTool() {
      const container = document.getElementById("sandboxScenariosContainer");
      container.innerHTML = SANDBOX_SCENARIOS.map(sc => {
        const chosen = state.sandboxAnswers[sc.id];
        return `
          <div class="glass-card rounded-2xl p-5 space-y-3">
            <span class="px-2 py-0.5 rounded-full text-[11px] bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">${sc.tag}</span>
            <h3 class="font-bold text-white text-sm">${sc.title}</h3>
            <p class="text-xs text-slate-300 leading-relaxed">${sc.prompt}</p>
            <div class="space-y-1.5">
              ${sc.options.map((opt, idx) => {
                let cls = "bg-slate-950 border-slate-800 text-slate-300 hover:border-cyan-500/50";
                if (chosen !== undefined) {
                  if (idx === chosen) cls = opt.ok ? "bg-emerald-500/15 border-emerald-500 text-emerald-200" : "bg-rose-500/15 border-rose-500 text-rose-200";
                  else if (opt.ok) cls = "bg-emerald-500/10 border-emerald-500/30 text-emerald-300/80";
                }
                return `<button type="button" data-scid="${sc.id}" data-scidx="${idx}" class="w-full text-left px-3 py-2 rounded-xl border text-xs transition ${cls}">${opt.text}</button>`;
              }).join("")}
            </div>
            ${chosen !== undefined ? `<div class="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200"><strong class="${sc.options[chosen].ok ? 'text-emerald-400' : 'text-amber-400'}">复盘点评：</strong>${sc.options[chosen].feedback}</div>` : ""}
          </div>
        `;
      }).join("");
      container.querySelectorAll("[data-scid]").forEach(btn => {
        btn.addEventListener("click", () => {
          state.sandboxAnswers[btn.dataset.scid] = Number(btn.dataset.scidx);
          renderSandboxTool();
        });
      });
    }

    function renderRefPanel() {
      const q = state.glossaryQuery.trim().toLowerCase();
      document.getElementById("glossaryGrid").innerHTML = GLOSSARY_TERMS
        .filter(t => !q || `${t.term} ${t.def}`.toLowerCase().includes(q))
        .map(t => `<div class="p-3 rounded-xl bg-slate-950/80 border border-slate-800"><div class="text-xs font-bold text-cyan-300">${t.term}</div><p class="text-[11px] text-slate-300 mt-1 leading-relaxed">${t.def}</p></div>`)
        .join("");

      document.getElementById("evidenceGrid").innerHTML = EVIDENCE_CLAIMS
        .filter(c => state.evidenceConf === "all" || c.confidence === state.evidenceConf)
        .map(c => `
          <div class="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs">
            <div class="flex items-center justify-between">
              <span class="font-mono font-bold text-cyan-300">${c.id}</span>
              <span class="px-2 py-0.5 rounded-full text-[11px] ${c.confidence === 'high' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}">${c.confidence === 'high' ? '高置信度' : '中置信度'} · ${c.sources} 源</span>
            </div>
            <p class="text-slate-100 leading-relaxed">${c.text}</p>
            <div class="text-cyan-200/90 bg-cyan-500/10 rounded-lg p-2">${c.conclusion}</div>
          </div>
        `).join("");
    }

    // =========================================================================
    // INIT EVENTS
    // =========================================================================
    
    function downloadTextFile(filename, content, mime = "text/markdown;charset=utf-8") {
      try {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([content], { type: mime }));
        a.download = filename;
        a.click();
        showToast("已导出 " + filename);
      } catch (err) {
        const ta = document.createElement("textarea");
        ta.value = content; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
        showToast("已复制内容到剪贴板");
      }
    }

    function renderProdChecklist() {
      const grid = document.getElementById("prodChecklistGrid");
      if (!grid || typeof PROD_READINESS_CHECKS === "undefined") return;
      const total = PROD_READINESS_CHECKS.reduce((s, g) => s + g.items.length, 0);
      const done = state.prodChecked.size;
      const badge = document.getElementById("prodReadyBadge");
      if (badge) badge.textContent = `${done} / ${total} 项就绪 (${Math.round((done / total) * 100)}%)`;

      const titleColors = { cyan: "text-cyan-300", indigo: "text-indigo-300", emerald: "text-emerald-300", amber: "text-amber-300" };
      grid.innerHTML = PROD_READINESS_CHECKS.map(g => `
        <div class="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
          <div class="text-xs font-bold ${titleColors[g.color]}">${g.group}</div>
          <div class="space-y-1.5">
            ${g.items.map(it => `
              <label class="flex items-start gap-2 text-xs text-slate-300 cursor-pointer">
                <input type="checkbox" data-prid="${it.id}" ${state.prodChecked.has(it.id) ? "checked" : ""} class="mt-0.5 accent-cyan-400" />
                <span class="${state.prodChecked.has(it.id) ? "line-through text-slate-500" : ""}">${it.label}</span>
              </label>
            `).join("")}
          </div>
        </div>
      `).join("");

      grid.querySelectorAll("[data-prid]").forEach(cb => {
        cb.addEventListener("change", () => {
          if (cb.checked) state.prodChecked.add(cb.dataset.prid);
          else state.prodChecked.delete(cb.dataset.prid);
          saveState();
          renderProdChecklist();
        });
      });
    }

    function exportEconMarkdown() {
      const isCN = state.econMarket === "CN";
      const u = isCN ? "¥" : "$", sfx = isCN ? "万" : "k";
      const ndrA = isCN ? 1.20 : 1.30;
      const fteY3A = isCN ? 0.08 : 0.10;
      const fteY2A = (state.econFte + fteY3A) / 2;
      const fteTrap = Math.max(0.15, state.econFte * 0.9);
      const cogsRate = state.econCogs / 100;
      const calcGM = (rev, fte) => Math.round(((rev * (1 - cogsRate) - fte * state.econCost) / rev) * 1000) / 10;
      const gmA1 = calcGM(state.econAcv, state.econFte);
      const gmA2 = calcGM(state.econAcv * ndrA, fteY2A);
      const gmA3 = calcGM(state.econAcv * ndrA * ndrA, fteY3A);
      const gmB3 = calcGM(state.econAcv, fteTrap);
      const md = [
        "# FDE 单位经济学测算纪要",
        "",
        `- **市场预设**：${isCN ? "中国市场 (人民币)" : "美国市场 (美元)"}`,
        `- **单客首年合约额 (ACV)**：${u}${state.econAcv}${sfx}`,
        `- **资深 FDE 全口径年成本**：${u}${state.econCost}${sfx}`,
        `- **首年投入人力**：${state.econFte.toFixed(2)} FTE`,
        `- **推理与云算力 COGS 占比**：${state.econCogs}%`,
        "",
        "## 1–3 年毛利率分化测算",
        "",
        "| 路径 | 第 1 年毛利率 | 第 2 年毛利率 | 第 3 年毛利率 |",
        "| --- | --- | --- | --- |",
        `| 路径 A：产品化飞轮 | ${gmA1}% | ${gmA2}% | ${gmA3}% |`,
        `| 路径 B：服务陷阱 | ${gmA1}% | ${gmB3}% | ${gmB3}% |`,
        "",
        "## 初步商业结论",
        gmA1 < 20
          ? `首年毛利承压（${gmA1}%），若无明确多年期订阅复利与平台复用，建议转向轻资产模板或生态伙伴分润。`
          : gmA1 < 50
            ? `处于临界区（首年 ${gmA1}%），高度依赖产品化沉淀将第 3 年毛利拉升至 ${gmA3}%，需严防范围蔓延。`
            : `处于健康区间（首年 ${gmA1}% → 第 3 年 ${gmA3}%），具备投入核心 FDE Pod 撬动复利的财务基础。`
      ].join("\n");
      downloadTextFile("fde-unit-economics-brief.md", md);
    }

    function exportEvalMarkdown() {
      const qTotal = Object.values(state.qualScores).reduce((a, b) => a + b, 0);
      const qVeto = state.qualScores.data === 0 || state.qualScores.commit === 0;
      const lhScore = Math.round(LIGHTHOUSE_DIMENSIONS.reduce((s, d) => s + (state.lighthouseScores[d.id] / 10) * d.weight, 0));
      const lhRedlines = LIGHTHOUSE_REDLINES.filter(r => state.lighthouseRedlines[r.id]).map(r => r.label);
      const totalPr = PROD_READINESS_CHECKS.reduce((s, g) => s + g.items.length, 0);
      const md = [
        "# FDE 客户立项与生产就绪评审纪要",
        "",
        "## 一、场景资格门（满分 12 分）",
        `- **综合得分**：${qTotal} / 12`,
        `- **红线核验**：${qVeto ? "⛔ 触发一票否决（数据可达或组织承诺为 0）" : "✅ 未触发红线"}`,
        `- **建议动作**：${qVeto ? "直接停止" : qTotal < 7 ? "暂不进入 MVD" : qTotal <= 9 ? "仅做 1–2 周时间盒发现" : "可签署 MVD / PoV 验证契约"}`,
        "",
        "## 二、灯塔客户评分卡（满分 100 分）",
        `- **加权得分**：${lhScore} / 100`,
        `- **触发红线项**：${lhRedlines.length ? lhRedlines.join("；") : "无"}`,
        `- **立项优先级**：${lhRedlines.length ? "重谈范围或停止" : lhScore >= 80 ? "顶级灯塔机会，优先投入" : lhScore >= 60 ? "潜力候选，设立前置门槛" : "非优先客户"}`,
        "",
        `## 三、生产就绪放行进度（${state.prodChecked.size} / ${totalPr} 项）`,
        ...PROD_READINESS_CHECKS.flatMap(g => [
          `### ${g.group}`,
          ...g.items.map(it => `- [${state.prodChecked.has(it.id) ? "x" : " "}] ${it.label}`)
        ])
      ].join("\n");
      downloadTextFile("fde-project-review.md", md);
    }

    function openGlobalSearch() {
      const modal = document.getElementById("globalSearchModal");
      const inp = document.getElementById("globalSearchInput");
      modal.classList.remove("hidden");
      inp.value = "";
      renderGlobalSearchResults("");
      setTimeout(() => inp.focus(), 30);
    }

    function renderGlobalSearchResults(rawQ) {
      const box = document.getElementById("globalSearchResults");
      const q = rawQ.trim().toLowerCase();
      const hits = [];

      CURRICULUM.forEach(m => {
        if (!q || `${m.code} ${m.title} ${m.conclusion} ${m.tag}`.toLowerCase().includes(q)) {
          hits.push({ type: "课程专题", badge: "bg-cyan-500/15 text-cyan-300", title: `${m.code} · ${m.title}`, sub: m.conclusion, action: () => { switchTab("playbook"); state.playbookMode = "curriculum"; renderPlaybook(); openLessonModal(m.id); } });
        }
      });
      getAllCases().forEach(c => {
        if (!q || `${c.title} ${c.org} ${c.industry} ${c.approach} ${c.outcome}`.toLowerCase().includes(q)) {
          hits.push({ type: "实践案例", badge: "bg-emerald-500/15 text-emerald-300", title: c.title, sub: `${c.org} · ${c.outcome}`, action: () => { state.casesSubTab = "list"; state.caseQuery = rawQ.trim() || c.title.slice(0, 6); document.getElementById("caseSearchInput").value = state.caseQuery; switchTab("cases"); } });
        }
      });
      GLOSSARY_TERMS.forEach(t => {
        if (!q || `${t.term} ${t.def}`.toLowerCase().includes(q)) {
          hits.push({ type: "高频黑话", badge: "bg-indigo-500/15 text-indigo-300", title: t.term, sub: t.def, action: () => { state.activeWb = "ref"; state.glossaryQuery = t.term.split("（")[0]; document.getElementById("glossarySearchInput").value = state.glossaryQuery; switchTab("workbench"); } });
        }
      });
      EVIDENCE_CLAIMS.forEach(e => {
        if (q && `${e.id} ${e.text} ${e.conclusion}`.toLowerCase().includes(q)) {
          hits.push({ type: "证据台账", badge: "bg-amber-500/15 text-amber-300", title: `${e.id} · ${e.text}`, sub: e.conclusion, action: () => { state.activeWb = "ref"; switchTab("workbench"); } });
        }
      });

      const shown = hits.slice(0, 14);
      if (!shown.length) {
        box.innerHTML = `<div class="py-8 text-center text-slate-500">未找到与「${rawQ}」相关的课程、案例或术语</div>`;
        return;
      }
      box.innerHTML = shown.map((h, i) => `
        <button type="button" data-gidx="${i}" class="w-full text-left p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/40 transition flex items-start justify-between gap-3">
          <div class="min-w-0 space-y-0.5">
            <div class="flex items-center gap-2">
              <span class="px-1.5 py-0.5 rounded text-[10px] font-semibold ${h.badge} shrink-0">${h.type}</span>
              <span class="font-semibold text-slate-100 truncate">${h.title}</span>
            </div>
            <p class="text-[11px] text-slate-400 line-clamp-1">${h.sub}</p>
          </div>
          <i data-lucide="arrow-up-right" class="w-3.5 h-3.5 text-slate-500 shrink-0 mt-1"></i>
        </button>
      `).join("");
      box.querySelectorAll("[data-gidx]").forEach(btn => {
        btn.addEventListener("click", () => {
          document.getElementById("globalSearchModal").classList.add("hidden");
          shown[Number(btn.dataset.gidx)].action();
        });
      });
      if (window.lucide) lucide.createIcons();
    }

    function initEvents() {
      document.querySelectorAll("[data-tab]").forEach(btn => btn.addEventListener("click", () => switchTab(btn.dataset.tab)));
      document.querySelectorAll("[data-jump]").forEach(btn => btn.addEventListener("click", () => switchTab(btn.dataset.jump)));
      document.getElementById("mobileMenuBtn").addEventListener("click", () => document.getElementById("mobileNav").classList.toggle("hidden"));
      // Global Search & Keyboard Shortcut (/ or Cmd+K)
      const gsModal = document.getElementById("globalSearchModal");
      document.getElementById("btnOpenGlobalSearch").addEventListener("click", openGlobalSearch);
      document.getElementById("btnCloseGlobalSearch").addEventListener("click", () => gsModal.classList.add("hidden"));
      document.getElementById("globalSearchInput").addEventListener("input", e => renderGlobalSearchResults(e.target.value));
      gsModal.addEventListener("click", e => { if (e.target === gsModal) gsModal.classList.add("hidden"); });
      document.addEventListener("keydown", e => {
        const tag = (document.activeElement && document.activeElement.tagName) || "";
        const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(tag);
        if ((e.key === "/" && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
          e.preventDefault();
          openGlobalSearch();
        } else if (e.key === "Escape") {
          gsModal.classList.add("hidden");
          document.getElementById("lessonModal").classList.add("hidden");
          document.getElementById("addCaseModal").classList.add("hidden");
        }
      });

      // Import Cases JSON with deduplication
      const impInput = document.getElementById("importCasesInput");
      document.getElementById("btnImportCases").addEventListener("click", () => impInput.click());
      impInput.addEventListener("change", e => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || "[]"));
            const arr = Array.isArray(parsed) ? parsed : [parsed];
            const existingKeys = new Set(getAllCases().map(c => (c.id || "") + "::" + (c.title || "")));
            const existingTitles = new Set(getAllCases().map(c => c.title));
            let added = 0, skipped = 0;
            arr.forEach(item => {
              if (!item || !item.title) return;
              if (existingKeys.has((item.id || "") + "::" + item.title) || existingTitles.has(item.title)) {
                skipped++;
                return;
              }
              state.customCases.unshift({
                id: item.id || ("imp-" + Date.now().toString(36) + added),
                category: "custom",
                grade: ["A", "B", "C"].includes(item.grade) ? item.grade : "C",
                paradigm: item.paradigm || "china",
                title: String(item.title),
                org: String(item.org || "导入案例"),
                date: String(item.date || "2026-11-29"),
                industry: String(item.industry || "综合方法论"),
                approach: String(item.approach || ""),
                outcome: String(item.outcome || ""),
                url: String(item.url || "")
              });
              existingTitles.add(item.title);
              added++;
            });
            saveState();
            renderCases();
            showToast(`已导入 ${added} 条新案例${skipped ? `（跳过 ${skipped} 条重复）` : ""}`);
          } catch (err) {
            showToast("JSON 格式解析失败，请检查文件内容");
          }
          impInput.value = "";
        };
        reader.readAsText(file);
      });

      // Export Markdown Briefs & Reset Prod Checklist
      document.getElementById("btnExportEconMd").addEventListener("click", exportEconMarkdown);
      document.getElementById("btnExportEvalMd").addEventListener("click", exportEvalMarkdown);
      document.getElementById("btnResetProdCheck").addEventListener("click", () => {
        state.prodChecked = new Set();
        saveState();
        renderProdChecklist();
        showToast("已清空生产就绪勾选");
      });

      // Hash change listener
      window.addEventListener("hashchange", () => {
        const h = (window.location.hash || "").replace(/^#/, "");
        if (["concept", "landscape", "cases", "playbook", "workbench"].includes(h) && h !== state.activeTab) {
          switchTab(h, false);
        }
      });

      // Cases sub-tabs (list vs refs)
      document.querySelectorAll(".csub-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          state.casesSubTab = btn.dataset.csub;
          renderCases();
        });
      });
      document.getElementById("btnClearParadigm").addEventListener("click", () => { state.caseParadigm = "all"; renderCases(); });
      // Cases filters & modal
      document.getElementById("caseSearchInput").addEventListener("input", e => { state.caseQuery = e.target.value; renderCases(); });
      document.getElementById("caseGradeSelect").addEventListener("change", e => { state.caseGrade = e.target.value; renderCases(); });
      document.getElementById("caseIndustrySelect").addEventListener("change", e => { state.caseIndustry = e.target.value; renderCases(); });
      document.querySelectorAll(".case-cat-pill").forEach(btn => {
        btn.addEventListener("click", () => {
          state.caseCategory = btn.dataset.cat;
          document.querySelectorAll(".case-cat-pill").forEach(b => {
            b.className = b.dataset.cat === state.caseCategory
              ? "case-cat-pill px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
              : "case-cat-pill px-3 py-1 rounded-full text-xs font-medium bg-slate-900 text-slate-300 border border-slate-700";
          });
          renderCases();
        });
      });

      const addModal = document.getElementById("addCaseModal");
      document.getElementById("btnOpenAddCase").addEventListener("click", () => addModal.classList.remove("hidden"));
      document.getElementById("btnCloseAddCase").addEventListener("click", () => addModal.classList.add("hidden"));
      document.getElementById("btnCancelAddCase").addEventListener("click", () => addModal.classList.add("hidden"));
      document.getElementById("addCaseForm").addEventListener("submit", e => {
        e.preventDefault();
        state.customCases.unshift({
          id: "custom-" + Date.now().toString(36),
          category: "custom",
          grade: document.getElementById("newCaseGrade").value,
          title: document.getElementById("newCaseTitle").value.trim(),
          org: document.getElementById("newCaseOrg").value.trim(),
          date: document.getElementById("newCaseDate").value || "2026-11-28",
          industry: document.getElementById("newCaseIndustry").value,
          approach: document.getElementById("newCaseApproach").value.trim(),
          outcome: document.getElementById("newCaseOutcome").value.trim(),
          url: document.getElementById("newCaseUrl").value.trim()
        });
        saveState();
        e.target.reset();
        addModal.classList.add("hidden");
        renderCases();
        showToast("已保存新实践记录");
      });

      document.getElementById("btnExportCases").addEventListener("click", () => {
        const str = JSON.stringify(getAllCases(), null, 2);
        try {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(new Blob([str], { type: "application/json" }));
          a.download = "fde-verified-cases-v2.json";
          a.click();
          showToast("已导出实践库 JSON");
        } catch (err) {
          const ta = document.createElement("textarea");
          ta.value = str; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
          showToast("已复制 JSON 到剪贴板");
        }
      });

      // Playbook
      document.querySelectorAll(".pmode-btn").forEach(btn => btn.addEventListener("click", () => { state.playbookMode = btn.dataset.pmode; renderPlaybook(); }));
      document.querySelectorAll(".role-btn").forEach(btn => btn.addEventListener("click", () => { state.activeRole = btn.dataset.role; renderPlaybook(); }));
      document.getElementById("btnContinueLearning").addEventListener("click", () => {
        const next = CURRICULUM.find(m => !state.completed.has(m.id)) || CURRICULUM[0];
        openLessonModal(next.id);
      });
      document.getElementById("btnResetProgress").addEventListener("click", () => {
        state.completed = new Set(); state.quizAnswers = {}; saveState(); renderPlaybook(); showToast("已重置学习进度");
      });
      document.getElementById("btnCloseLessonModal").addEventListener("click", () => document.getElementById("lessonModal").classList.add("hidden"));
      document.getElementById("btnToggleCompleteModal").addEventListener("click", () => {
        const id = state.activeModalModuleId;
        if (state.completed.has(id)) state.completed.delete(id); else state.completed.add(id);
        saveState(); updateModalCompleteBtn(); renderPlaybook();
      });
      document.getElementById("btnNextLessonModal").addEventListener("click", () => {
        const idx = CURRICULUM.findIndex(m => m.id === state.activeModalModuleId);
        openLessonModal(CURRICULUM[(idx + 1) % CURRICULUM.length].id);
      });

      // Workbench
      document.querySelectorAll(".wb-tab").forEach(btn => btn.addEventListener("click", () => { state.activeWb = btn.dataset.wb; renderWorkbench(); }));
      document.getElementById("btnMarketCN").addEventListener("click", () => setMarketPreset("CN"));
      document.getElementById("btnMarketUS").addEventListener("click", () => setMarketPreset("US"));
      document.getElementById("econAcvSlider").addEventListener("input", e => { state.econAcv = Number(e.target.value); renderEconomics(); });
      document.getElementById("econCostSlider").addEventListener("input", e => { state.econCost = Number(e.target.value); renderEconomics(); });
      document.getElementById("econFteSlider").addEventListener("input", e => { state.econFte = Number(e.target.value); renderEconomics(); });
      document.getElementById("econCogsSlider").addEventListener("input", e => { state.econCogs = Number(e.target.value); renderEconomics(); });
      document.getElementById("glossarySearchInput").addEventListener("input", e => { state.glossaryQuery = e.target.value; renderRefPanel(); });
      document.getElementById("evidenceConfFilter").addEventListener("change", e => { state.evidenceConf = e.target.value; renderRefPanel(); });
    }

    window.addEventListener("DOMContentLoaded", () => {
      initEvents();
      renderConcept();
      renderLandscapeStatic();
      const initHash = (window.location.hash || "").replace(/^#/, "");
      if (["concept", "landscape", "cases", "playbook", "workbench"].includes(initHash) && initHash !== "concept") switchTab(initHash, false);
      if (window.lucide) lucide.createIcons();
    });
