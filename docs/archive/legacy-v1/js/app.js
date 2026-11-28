/* FDE 全景学习站：全景学习层 + 原始资料库 */
(function () {
  'use strict';

  var LS_KEY = {
    theme: 'fde:theme', fontSize: 'fde:fontSize', progress: 'fde:progress',
    bookmarks: 'fde:bookmarks', sidebar: 'fde:sidebarCollapsed'
  };
  function readJSON(key, fallback) {
    try { var value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
    catch (e) { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  }

  var state = {
    theme: localStorage.getItem(LS_KEY.theme) || 'light',
    fontSize: parseInt(localStorage.getItem(LS_KEY.fontSize), 10) || 16,
    sidebarCollapsed: localStorage.getItem(LS_KEY.sidebar) === '1',
    searchType: 'all'
  };
  var progress = readJSON(LS_KEY.progress, {});
  var bookmarks = readJSON(LS_KEY.bookmarks, []);

  var GROUP_LABEL = {
    synthesis: '全景学习', toolkit: '实践工具箱', governance: '证据中心', reference: '权威参考库',
    book: '原始书稿', report: '腾讯研究', roundtable: '圆桌访谈', output: '综合评估', extended: '扩展研究'
  };
  var GROUP_ORDER = ['synthesis', 'toolkit', 'governance', 'reference', 'book', 'report', 'roundtable', 'output', 'extended'];
  var SOURCE_CLASS = {
    synthesis: 'source-synthesis', toolkit: 'source-toolkit', governance: 'source-governance', reference: 'source-reference',
    book: 'source-book', report: 'source-report', roundtable: 'source-roundtable', output: 'source-analysis', extended: 'source-extended'
  };
  var FILTERS = [
    ['all', '全部'], ['synthesis', '综合答案'], ['toolkit', '工具'], ['reference', '权威参考'],
    ['book', '范冰书'], ['report', '腾讯报告'], ['roundtable', '圆桌'], ['governance', '证据治理'], ['extended', '扩展研究']
  ];

  var mainEl = document.getElementById('main');
  var sidebarInner = document.getElementById('sidebar-inner');
  var topbarTitle = document.getElementById('topbar-title');
  var progressInner = document.getElementById('progressbar-inner');
  var searchOverlay = document.getElementById('search-overlay');
  var searchInput = document.getElementById('search-input');
  var searchResults = document.getElementById('search-results');
  var searchFilters = document.getElementById('search-filters');
  var backdrop = document.getElementById('backdrop');

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function safeUrl(url) {
    if (!url || typeof url !== 'string') return '#';
    try {
      var u = new URL(url, window.location.href);
      return (u.protocol === 'http:' || u.protocol === 'https:') ? url : '#';
    } catch (e) {
      return '#';
    }
  }
  function safeInternalLocator(locator) {
    if (!locator || typeof locator !== 'string') return '#';
    return locator.indexOf('#/ch/') === 0 ? esc(locator) : '#';
  }
  function stripInline(value) {
    return String(value).replace(/<[^>]+>/g, '').replace(/[*_`~]/g, '');
  }
  function slugify(text) {
    var slug = stripInline(text).trim().replace(/[^\p{L}\p{N}.-]+/gu, '-');
    slug = slug.replace(/-{2,}/g, '-').replace(/^-+|-+$/g, '');
    return slug || 'section';
  }
  function uniqueSlug(text, seen) {
    var base = slugify(text), id = base, index = 2;
    while (seen.has(id)) id = base + '-' + index++;
    seen.add(id);
    return id;
  }
  function href(route) {
    if (!route || route.page === 'home') return '#/';
    return '#/ch/' + route.id + (route.anchor ? '/' + route.anchor : '');
  }
  function parseHash() {
    var raw = location.hash.replace(/^#\/?/, '');
    if (!raw) return { page: 'home' };
    var parts = raw.split('/').filter(Boolean).map(function (p) {
      try { return decodeURIComponent(p); } catch (e) { return p; }
    });
    if (parts[0] === 'ch' && parts[1]) return { page: 'chapter', id: parts[1], anchor: parts.slice(2).join('/') || '' };
    if (parts[0] === 'library') return { page: 'home', anchor: 'source-library' };
    return { page: 'home' };
  }
  function entriesOf(type) { return BOOK.filter(function (entry) { return entry.type === type; }); }
  function sourceBadge(entry) {
    return '<span class="source-chip ' + (SOURCE_CLASS[entry.type] || '') + '">' + esc(entry.sourceLabel || GROUP_LABEL[entry.type]) + '</span>';
  }
  function entryIndex(entry) { return BOOK.indexOf(entry); }
  function claimsForTheme(themeId) {
    return (typeof EVIDENCE_LEDGER !== 'undefined' && EVIDENCE_LEDGER.claims ? EVIDENCE_LEDGER.claims : []).filter(function (claim) {
      return claim.theme === themeId && claim.status !== 'deprecated';
    });
  }
  function confidenceLabel(value) { return { high: '高', medium: '中', low: '低' }[value] || value || '未定'; }
  function claimStatusLabel(value) { return { reviewed: '已复核', draft: '草稿', contested: '有争议', deprecated: '已退役' }[value] || value || '未标记'; }
  function evidencePanel(entry) {
    if (entry.type !== 'synthesis') return '';
    var claims = claimsForTheme(entry.id);
    if (!claims.length) return '<section class="evidence-panel evidence-empty"><strong>证据状态</strong><p>本主题尚未登记证据主张。</p></section>';
    var evidenceCount = claims.reduce(function (total, claim) { return total + (claim.evidence || []).length; }, 0);
    var cards = claims.map(function (claim, index) {
      var evidence = (claim.evidence || []).map(function (item) {
        var source = BOOK.find(function (candidate) { return candidate.id === item.source; });
        return '<li><a href="' + safeInternalLocator(item.locator) + '">' + sourceBadge(source || { type: 'reference', sourceLabel: item.source }) +
          '<span><strong>' + esc(item.note || (source && source.title) || item.source) + '</strong><small>' + esc(item.supportType || 'supports') + '</small></span></a></li>';
      }).join('');
      var counter = (claim.counterEvidence || []).length ? '<div class="counter-evidence"><strong>反证／限制</strong><ul>' +
        claim.counterEvidence.map(function (item) { return '<li>' + esc(item.note || item.text || item.locator || '') + '</li>'; }).join('') + '</ul></div>' : '';
      return '<details class="evidence-claim"' + (index === 0 ? ' open' : '') + '><summary><span><b>' + esc(claim.id) + '</b>' +
        '<strong>' + esc(claim.text) + '</strong></span><i class="confidence confidence-' + esc(claim.confidence) + '">置信度 ' + confidenceLabel(claim.confidence) + '</i></summary>' +
        '<div class="evidence-claim-body"><div class="claim-meta"><span>' + esc(claimStatusLabel(claim.status)) + '</span><span>' +
        esc(claim.claimType) + '</span><span>下次复核 ' + esc(claim.reviewDue) + '</span></div>' +
        '<p class="editorial-conclusion"><strong>编辑结论</strong>' + esc(claim.editorialConclusion) + '</p>' +
        '<p class="applicability"><strong>适用边界</strong>' + esc(claim.applicability) + '</p><ul class="evidence-list">' + evidence + '</ul>' + counter + '</div></details>';
    }).join('');
    return '<section class="evidence-panel"><div class="evidence-panel-head"><div><span>TRACEABLE EVIDENCE</span><h2>本主题的证据摘要</h2></div>' +
      '<div class="evidence-stats"><b>' + claims.length + '</b> 条主张 · <b>' + evidenceCount + '</b> 条证据</div></div>' + cards +
      '<a class="evidence-governance-link" href="#/ch/g01">查看证据分级、冲突处理与更新规则 →</a></section>';
  }
  function referenceMetaPanel(entry) {
    if (entry.type !== 'reference' || !entry.metadata) return '';
    var meta = entry.metadata;
    function row(label, value) {
      if (Array.isArray(value)) value = value.join(' · ');
      return value ? '<div><dt>' + esc(label) + '</dt><dd>' + esc(value) + '</dd></div>' : '';
    }
    return '<section class="reference-meta"><div class="reference-meta-head"><strong>参考资料档案</strong><span class="authority authority-' +
      esc(String(meta.authority_level || '').toLowerCase()) + '">等级 ' + esc(meta.authority_level) + '</span></div><dl>' +
      row('发布机构', meta.organization) + row('作者', meta.author) + row('来源类型', meta.source_type) + row('版本', meta.version) +
      row('发布日期', meta.publication_date) + row('访问日期', meta.access_date) + row('复核日期', meta.review_date) +
      row('适用地区', meta.region) + row('主题', meta.themes) + row('状态', meta.status) + row('版权方式', meta.copyright_mode) +
      '</dl><a class="reference-original" href="' + safeUrl(meta.original_url) + '" target="_blank" rel="noopener noreferrer">打开原始来源 ↗</a></section>';
  }

  function buildSections(md) {
    var sections = [], seen = new Set();
    var current = { level: 0, text: '', anchor: 'top', body: [] };
    md.split('\n').forEach(function (line) {
      var match = /^(#{2,3})\s+(.*)$/.exec(line);
      if (match) {
        if (current.body.length || sections.length) sections.push(current);
        var text = match[2].trim();
        current = { level: match[1].length, text: text, anchor: uniqueSlug(text, seen), body: [] };
      } else current.body.push(line);
    });
    sections.push(current);
    return sections;
  }

  var headingQueue = [];
  var renderer = new marked.Renderer();
  renderer.heading = function (arg, level) {
    var tokens = null, depth = level;
    if (arg && typeof arg === 'object') { tokens = arg.tokens; depth = arg.depth; }
    var text;
    try {
      if (tokens && this.parser) text = this.parser.parseInline(tokens, this);
      else if (tokens) text = tokens.map(function (token) { return token.text || ''; }).join('');
      else text = String(arg);
    } catch (e) { text = String(arg && arg.text ? arg.text : arg); }
    text = text.trim();
    var anchor = headingQueue.length ? headingQueue.shift() : slugify(text);
    return '<h' + depth + ' id="' + anchor + '">' + text + '</h' + depth + '>';
  };
  marked.use({ renderer: renderer, gfm: true });

  function parseMd(md) {
    headingQueue.length = 0;
    var sections = buildSections(md);
    sections.forEach(function (section) { headingQueue.push(section.anchor); });
    return { html: marked.parse(md), sections: sections };
  }

  function applyTheme() {
    document.body.setAttribute('data-theme', state.theme);
    document.getElementById('btn-theme').textContent = state.theme === 'dark' ? '☀' : '◐';
    localStorage.setItem(LS_KEY.theme, state.theme);
  }
  function applyFontSize() {
    state.fontSize = Math.max(13, Math.min(24, state.fontSize));
    document.documentElement.style.setProperty('--content-font-size', state.fontSize + 'px');
    localStorage.setItem(LS_KEY.fontSize, String(state.fontSize));
  }
  function applySidebar() {
    if (window.innerWidth <= 760) return;
    document.body.classList.toggle('sidebar-collapsed', state.sidebarCollapsed);
    localStorage.setItem(LS_KEY.sidebar, state.sidebarCollapsed ? '1' : '0');
  }

  function isBookmarked(chapterId, anchor) {
    return bookmarks.some(function (bookmark) { return bookmark.chapterId === chapterId && bookmark.anchor === anchor; });
  }
  function saveProgress() { writeJSON(LS_KEY.progress, progress); }
  function toggleBookmark(chapterId, anchor, title) {
    var index = bookmarks.findIndex(function (bookmark) { return bookmark.chapterId === chapterId && bookmark.anchor === anchor; });
    if (index >= 0) bookmarks.splice(index, 1);
    else bookmarks.unshift({ chapterId: chapterId, anchor: anchor, title: title, at: Date.now() });
    writeJSON(LS_KEY.bookmarks, bookmarks);
  }

  function renderSidebar(route) {
    var html = '<a class="side-home' + (route.page === 'home' ? ' active' : '') + '" href="#/">' +
      '<span class="side-home-mark">F</span><span><strong>FDE 全景学习站</strong><small>方法主线 + 原始资料</small></span></a>';

    if (bookmarks.length) {
      html += '<div class="side-group-title">书签</div>';
      bookmarks.forEach(function (bookmark) {
        var entry = BOOK.find(function (candidate) { return candidate.id === bookmark.chapterId; });
        if (!entry) return;
        var label = entry.title + (bookmark.anchor !== 'top' ? ' › ' + bookmark.title : '');
        html += '<a class="side-bookmark" href="' + href({ page: 'chapter', id: bookmark.chapterId, anchor: bookmark.anchor }) + '">' +
          '<span class="star">★</span><span>' + esc(label) + '</span></a>';
      });
    }

    GROUP_ORDER.forEach(function (type) {
      var entries = entriesOf(type);
      if (!entries.length) return;
      html += '<div class="side-group-title">' + GROUP_LABEL[type] + '</div>';
      entries.forEach(function (entry) {
        var active = route.page === 'chapter' && route.id === entry.id;
        var done = progress[entry.id] && progress[entry.id].done ? '<span class="side-done">✓</span>' : '';
        var part = entry.sourcePart ? '<span class="side-meta">' + esc(entry.sourcePart) + '</span>' : '';
        html += '<a class="side-link' + (active ? ' active' : '') + '" href="' + href({ page: 'chapter', id: entry.id }) + '">' +
          '<span>' + esc(entry.title) + '</span>' + part + done + '</a>';
        if (active) {
          buildSections(entry.markdown).forEach(function (section) {
            if (!section.text) return;
            html += '<a class="side-section' + (section.level === 3 ? ' l3' : '') +
              (route.anchor === section.anchor ? ' active' : '') + '" data-sec="' + section.anchor + '" href="' +
              href({ page: 'chapter', id: entry.id, anchor: section.anchor }) + '">' + esc(section.text) + '</a>';
          });
        }
      });
    });
    sidebarInner.innerHTML = html;
  }

  function updateSidebarSection(anchor) {
    sidebarInner.querySelectorAll('.side-section').forEach(function (element) {
      element.classList.toggle('active', element.getAttribute('data-sec') === anchor);
    });
  }
  function updateProgressbar() {
    var max = mainEl.scrollHeight - mainEl.clientHeight;
    progressInner.style.width = (max > 0 ? Math.min(100, Math.max(0, mainEl.scrollTop / max * 100)) : 0) + '%';
  }

  function libraryGroup(type, title, description) {
    var entries = entriesOf(type);
    if (!entries.length) return '';
    var rows = entries.map(function (entry) {
      var status = progress[entry.id] && progress[entry.id].done ? '✓ 已读完' : '阅读';
      return '<a class="library-item" href="' + href({ page: 'chapter', id: entry.id }) + '">' +
        '<span class="library-id">' + esc(entry.id.toUpperCase()) + '</span><span class="library-title">' + esc(entry.title) +
        '</span><span class="library-status">' + status + '</span></a>';
    }).join('');
    return '<details class="library-group"><summary><span><strong>' + esc(title) + '</strong><small>' + esc(description) +
      '</small></span><b>' + entries.length + ' 篇</b></summary><div class="library-list">' + rows + '</div></details>';
  }

  var THEME_ICONS = ['01', '02', '03', '04', '05', '06', '07', '08'];
  function themeCards() {
    return entriesOf('synthesis').map(function (entry, index) {
      var p = progress[entry.id];
      var status = p && p.done ? '已完成' : p ? '继续阅读' : '开始学习';
      return '<a class="theme-card" href="' + href({ page: 'chapter', id: entry.id }) + '">' +
        '<span class="theme-no">' + THEME_ICONS[index] + '</span><div><h3>' + esc(entry.title) + '</h3><p>' +
        esc(entry.summary) + '</p><span class="theme-status">' + status + ' →</span></div></a>';
    }).join('');
  }

  function renderHome(route) {
    document.body.setAttribute('data-page', 'home');
    topbarTitle.textContent = BOOK_META.siteTitle;
    var synthesisDone = entriesOf('synthesis').filter(function (entry) { return progress[entry.id] && progress[entry.id].done; }).length;
    var sourceTotal = entriesOf('book').length + entriesOf('report').length + entriesOf('roundtable').length;
    var referenceTotal = entriesOf('reference').length;
    var evidenceStats = (typeof EVIDENCE_LEDGER !== 'undefined' && EVIDENCE_LEDGER.stats) || { claimCount: 0, evidenceLinkCount: 0, reviewedClaimCount: 0 };

    mainEl.innerHTML = '<div class="home-shell">' +
      '<section class="home-hero"><div class="hero-eyebrow">FORWARD DEPLOYED ENGINEERING · EVIDENCE-LED</div>' +
      '<h1>' + esc(BOOK_META.title) + '</h1><p class="hero-definition">' + esc(BOOK_META.definition) + '</p>' +
      '<div class="hero-actions"><a class="primary-cta" href="#/ch/s01">从全景开始</a>' +
      '<a class="secondary-cta" href="#/library">查原始资料</a><button class="secondary-cta button-cta" data-open-search>直接搜索</button></div>' +
      '<div class="hero-stats"><span><strong>3</strong> 份核心材料</span><span><strong>8</strong> 个全景主题</span>' +
      '<span><strong>' + sourceTotal + '</strong> 篇原始资料</span><span><strong>' + synthesisDone + '/8</strong> 已完成</span></div></section>' +

      '<section class="home-section"><div class="section-heading"><span>01 · HOW TO USE</span><h2>三种入口，不再要求读者自己拼材料</h2></div>' +
      '<div class="path-grid"><a class="path-card path-learn" href="#/ch/s01"><span>系统学习</span><h3>我想理解 FDE 全貌</h3><p>沿八个主题建立定义、生命周期、组织与商业模型。</p><b>进入学习路径 →</b></a>' +
      '<a class="path-card path-project" href="#/ch/s02"><span>项目推进</span><h3>我正在做一个 FDE 项目</h3><p>从真问题、灯塔客户、生产部署一路走到续约和复制。</p><b>从项目资格开始 →</b></a>' +
      '<a class="path-card path-source" href="#/library"><span>来源核对</span><h3>我想查原始材料</h3><p>按范冰书、腾讯研究报告和圆桌访谈完整阅读。</p><b>打开资料库 →</b></a></div></section>' +

      '<section class="home-section source-perspectives"><div class="section-heading"><span>02 · THREE LENSES</span><h2>三份材料，覆盖人、组织与真实现场</h2></div>' +
      '<div class="source-grid"><div class="source-card source-card-book">' + sourceBadge({ type: 'book', sourceLabel: '原文·范冰书' }) +
      '<h3>个体与创业者视角</h3><p>客户生命周期、一线方法、案例与个人成长。</p><a href="#/ch/01">进入原文 →</a></div>' +
      '<div class="source-card source-card-report">' + sourceBadge({ type: 'report', sourceLabel: '研究·腾讯报告' }) +
      '<h3>组织与平台视角</h3><p>前线学习机制、人才组织、商业账与中国实践。</p><a href="#/ch/r01">进入报告 →</a></div>' +
      '<div class="source-card source-card-roundtable">' + sourceBadge({ type: 'roundtable', sourceLabel: '访谈·圆桌06' }) +
      '<h3>一线管理者视角</h3><p>产品改权、蒸馏、客户成熟度和反共识判断。</p><a href="#/ch/r14">进入访谈 →</a></div></div></section>' +

      '<section class="home-section lifecycle-section"><div class="section-heading"><span>03 · LIFECYCLE</span><h2>客户价值主线：从发现到复制</h2></div>' +
      '<div class="lifecycle"><a href="#/ch/s02"><b>发现</b><small>真问题</small></a><i>→</i>' +
      '<a href="#/ch/s03"><b>Land</b><small>赢得客户</small></a><i>→</i><a href="#/ch/s04"><b>Adopt</b><small>生产激活</small></a><i>→</i>' +
      '<a href="#/ch/s05"><b>Renew</b><small>价值续约</small></a><i>→</i><a href="#/ch/s05"><b>Expand</b><small>扩大收入</small></a><i>→</i>' +
      '<a href="#/ch/s06"><b>Replicate</b><small>产品化复制</small></a></div>' +
      '<div class="domain-row"><span>价值</span><span>产品</span><span>工程</span><span>组织</span><span>商业</span></div></section>' +

      '<section class="home-section"><div class="section-heading"><span>04 · PANORAMA</span><h2>八个主题拼出 FDE 全貌</h2><p>每页都包含共同结论、三方观点、张力分歧、实践步骤、工具和精确来源。</p></div>' +
      '<div class="theme-grid">' + themeCards() + '</div></section>' +

      '<section class="home-section extended-banner toolkit-banner"><div><span class="source-chip source-toolkit">实践工具</span><h2>十套工作底稿，把方法带进真实项目</h2>' +
      '<p>场景资格、真问题画布、灯塔评分、MVD 契约、生产就绪、健康分、价值复盘、产品化 RFC、撤场与团队能力评估。</p></div>' +
      '<a class="primary-cta" href="#/ch/t01">打开 FDE 实践工具箱 →</a></section>' +

      '<section class="home-section evidence-home"><div class="section-heading"><span>05 · EVIDENCE GOVERNANCE</span><h2>材料可以持续增加，核心知识结构保持稳定</h2>' +
      '<p>新文档先入参考库，具体主张再入证据台账；通过冲突检查与编辑复核后，才更新综合主题和实践工具。</p></div>' +
      '<div class="evidence-home-grid"><div><b>' + evidenceStats.claimCount + '</b><span>条核心主张</span></div><div><b>' + evidenceStats.evidenceLinkCount + '</b><span>条精确证据</span></div>' +
      '<div><b>' + evidenceStats.reviewedClaimCount + '</b><span>条已复核</span></div><div><b>' + referenceTotal + '</b><span>份新增参考</span></div></div>' +
      '<div class="evidence-home-actions"><a class="primary-cta" href="#/ch/g01">查看接入与复核规则 →</a><span>构建状态：' + esc((typeof BUILD_REPORT !== 'undefined' && BUILD_REPORT.status === 'passed') ? '校验通过' : '需要处理') + '</span></div></section>' +

      '<section class="home-section role-section"><div class="section-heading"><span>06 · ROLE PATHS</span><h2>按你的角色选择重点</h2></div>' +
      '<div class="role-grid"><div><h3>FDE 从业者</h3><p><a href="#/ch/s01">角色边界</a> · <a href="#/ch/s02">现场发现</a> · <a href="#/ch/s04">生产落地</a></p></div>' +
      '<div><h3>创业者／产品负责人</h3><p><a href="#/ch/s03">客户选择</a> · <a href="#/ch/s06">产品化</a> · <a href="#/ch/s07">商业模型</a></p></div>' +
      '<div><h3>企业采购／业务负责人</h3><p><a href="#/ch/s02">问题资格</a> · <a href="#/ch/s04">生产证据</a> · <a href="#/ch/s05">价值兑现</a></p></div>' +
      '<div><h3>交付、技术与 HR</h3><p><a href="#/ch/s07">组织人才</a> · <a href="#/ch/s08">中国落地</a> · <a href="#/ch/t01">实践工具</a></p></div></div></section>' +

      '<section class="home-section" id="source-library"><div class="section-heading"><span>07 · SOURCE LIBRARY</span><h2>原始资料与参考库</h2>' +
      '<p>三份核心材料保持完整；后续权威文档按等级、版本和复核日期独立管理，不会自动覆盖综合结论。</p></div><div class="library-wrap">' +
      libraryGroup('book', '范冰《前线部署工程师》', '个人与创业者视角 · 原始书稿') +
      libraryGroup('report', '腾讯研究院《FDE 模式行业观察与实践》', '组织、平台与中国市场视角') +
      libraryGroup('roundtable', '圆桌 06 完整访谈', '硅谷一线管理者的非共识判断') +
      libraryGroup('reference', '后续权威参考文档', '按来源等级、版本、地区与复核日期管理') +
      libraryGroup('output', '综合评估', '材料对比、张力与知识空缺') + '</div></section>' +

      '<section class="home-section extended-banner"><div><span class="source-chip source-extended">扩展研究</span><h2>从知识体系进入企业实践版</h2>' +
      '<p>七道阶段门、ROI、架构决策、Evals、安全、中国部署与技术参考包。超出三份材料的部分均单独标识。</p></div>' +
      '<a class="primary-cta" href="#/ch/x01">查看内容边界与入口 →</a></section>' +
      '<footer class="home-footer">' + esc(BOOK_META.version) + ' · 原始材料、综合判断与扩展研究分层呈现</footer></div>';

    renderSidebar({ page: 'home' });
    mainEl.scrollTop = 0;
    if (route && route.anchor) setTimeout(function () { var target = document.getElementById(route.anchor); if (target) target.scrollIntoView({ block: 'start' }); }, 0);
    updateProgressbar();
    mainEl.querySelectorAll('[data-open-search]').forEach(function (button) { button.addEventListener('click', openSearch); });
  }

  var currentRoute = null;
  var currentSections = [];
  var currentSection = 'top';
  var scrollTimer = null;

  function renderChapter(route) {
    var entry = BOOK.find(function (candidate) { return candidate.id === route.id; });
    if (!entry) { location.hash = '#/'; return; }
    currentRoute = route;
    var parsed = parseMd(entry.markdown);
    currentSections = parsed.sections;
    topbarTitle.textContent = entry.title;
    document.body.setAttribute('data-page', entry.type);

    var index = entryIndex(entry);
    var prev = BOOK[index - 1] || null;
    var next = BOOK[index + 1] || null;
    var anchor = route.anchor || 'top';
    var bookmarked = isBookmarked(entry.id, anchor);
    var context = entry.kind === 'source' ? '原始资料，保持来源原文结构' :
      entry.kind === 'synthesis' ? '站点综合学习层，可回溯至证据台账与原始材料' :
      entry.kind === 'toolkit' ? '站点实践工具，可按项目裁剪并持续复盘' :
      entry.kind === 'reference' ? '外部参考文档，按来源等级、版本与复核日期管理' :
      entry.kind === 'governance' ? '站点编辑与证据治理规则' :
      entry.kind === 'extended' ? '核心材料之外的扩展研究，需按项目重新核验' : '站点解释性分析产物';

    var html = '<article class="content-wrap chapter-' + esc(entry.type) + '"><div class="chapter-head">' +
      '<div class="chapter-meta">' + sourceBadge(entry) + '<span>' + esc(context) + '</span></div>' +
      (entry.summary ? '<p class="chapter-summary">' + esc(entry.summary) + '</p>' : '') +
      '<button id="bookmark-toggle" class="bookmark-toggle' + (bookmarked ? ' on' : '') + '" data-anchor="' + esc(anchor) + '">' +
      (bookmarked ? '★ 已收藏' : '☆ 收藏') + '</button></div>' +
      evidencePanel(entry) + referenceMetaPanel(entry) +
      '<div class="content" id="chapter-content">' + parsed.html + '</div>' +
      '<div class="pager">' +
      (prev ? '<a class="prev" href="' + href({ page: 'chapter', id: prev.id }) + '"><span class="dir">← 上一篇 · ' + esc(GROUP_LABEL[prev.type]) + '</span><span class="t">' + esc(prev.title) + '</span></a>' : '<span></span>') +
      (next ? '<a class="next" href="' + href({ page: 'chapter', id: next.id }) + '"><span class="dir">下一篇 · ' + esc(GROUP_LABEL[next.type]) + ' →</span><span class="t">' + esc(next.title) + '</span></a>' : '<span></span>') +
      '</div></article>';

    mainEl.innerHTML = html;
    mainEl.querySelectorAll('#chapter-content a').forEach(function (link) {
      var target = link.getAttribute('href') || '';
      if (/^(https?:|[^#]+\.html)/i.test(target)) { link.target = '_blank'; link.rel = 'noopener'; }
    });
    document.getElementById('bookmark-toggle').addEventListener('click', function () {
      var activeAnchor = this.getAttribute('data-anchor') || 'top';
      var section = currentSections.find(function (candidate) { return candidate.anchor === activeAnchor; });
      toggleBookmark(entry.id, activeAnchor, section && section.text ? section.text : entry.title);
      this.classList.toggle('on', isBookmarked(entry.id, activeAnchor));
      this.textContent = isBookmarked(entry.id, activeAnchor) ? '★ 已收藏' : '☆ 收藏';
      renderSidebar(route);
    });

    renderSidebar(route);
    mainEl.scrollTop = 0;
    currentSection = 'top';
    if (route.anchor) {
      setTimeout(function () {
        var element = document.getElementById(route.anchor);
        if (element) { element.scrollIntoView({ block: 'start' }); element.classList.add('flash'); }
      }, 0);
    } else if (progress[entry.id] && progress[entry.id].scroll) {
      setTimeout(function () { mainEl.scrollTop = progress[entry.id].scroll; }, 0);
    }
    updateProgressbar();
  }

  function tickProgress() {
    if (!currentRoute || currentRoute.page !== 'chapter') return;
    updateProgressbar();
    var max = mainEl.scrollHeight - mainEl.clientHeight;
    var item = progress[currentRoute.id] || (progress[currentRoute.id] = {});
    item.scroll = mainEl.scrollTop;
    item.done = max <= 0 || mainEl.scrollTop > max * 0.92;
    item.lastReadAt = Date.now();
    var current = 'top';
    var top = mainEl.getBoundingClientRect().top + 90;
    mainEl.querySelectorAll('#chapter-content h2[id], #chapter-content h3[id]').forEach(function (heading) {
      if (heading.getBoundingClientRect().top <= top) current = heading.id;
    });
    if (current !== currentSection) {
      currentSection = current;
      updateSidebarSection(current);
      var toggle = document.getElementById('bookmark-toggle');
      if (toggle) {
        var marked = isBookmarked(currentRoute.id, current);
        toggle.setAttribute('data-anchor', current);
        toggle.classList.toggle('on', marked);
        toggle.textContent = marked ? '★ 已收藏本节' : '☆ 收藏本节';
      }
    }
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(saveProgress, 400);
  }
  mainEl.addEventListener('scroll', tickProgress);

  var searchIndex = null;
  function toPlain(value) {
    return String(value).replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/<[^>]+>/g, ' ').replace(/[*_`#>|]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function buildSearchIndex() {
    if (searchIndex) return searchIndex;
    searchIndex = BOOK.map(function (entry) {
      return {
        id: entry.id, title: entry.title, type: entry.type, sourceLabel: entry.sourceLabel,
        tags: entry.tags || [], summary: entry.summary || '',
        metadataText: entry.metadata ? Object.keys(entry.metadata).map(function (key) { return Array.isArray(entry.metadata[key]) ? entry.metadata[key].join(' ') : entry.metadata[key]; }).join(' ') : '',
        sections: buildSections(entry.markdown).map(function (section) {
          return { anchor: section.anchor, text: section.text || entry.title, body: toPlain(section.body.join('\n')) };
        })
      };
    });
    return searchIndex;
  }

  var SEARCH_CONCEPTS = {
    '外包': ['外包', '传统岗位', '实施', '角色边界', '产品改权'],
    '区别': ['区别', '分野', '边界', '不是什么'],
    '灯塔': ['灯塔客户', '客户筛选', 'ICP', '商业资格'],
    '真问题': ['真问题', 'PSF', '痛点', '工作流', '价值基线'],
    '生产化': ['生产', '部署', '激活', 'Evals', '生产就绪'],
    '生产': ['生产', '部署', '激活', 'Evals'],
    '续约': ['续约', '健康分', '价值兑现', '客户成功'],
    '扩展': ['扩展', '扩大收入', 'Land and Expand', '存量深耕'],
    '复制': ['复制', '产品化', '蒸馏', '复用'],
    '蒸馏': ['蒸馏', '产品化', '复用资产'],
    '招聘': ['招聘', '能力图谱', '人才', '面试'],
    '中国': ['中国', '国内', '项目制', '生态伙伴'],
    '风险': ['风险', '安全', '合规', '伦理']
  };
  function searchTerms(query) {
    var normalized = query.toLowerCase().replace(/[，。？！、：；“”‘’（）()]/g, ' ');
    var terms = normalized.match(/[a-z0-9]+|[\u3400-\u9fff]{2,}/g) || [];
    Object.keys(SEARCH_CONCEPTS).forEach(function (key) {
      if (normalized.indexOf(key.toLowerCase()) >= 0) terms = terms.concat(SEARCH_CONCEPTS[key].map(function (term) { return term.toLowerCase(); }));
    });
    terms = terms.filter(function (term) { return !/^(如何|怎么|什么|为什么|是否|以及|一个|与|和|的)$/.test(term); });
    return Array.from(new Set(terms));
  }
  function snippet(text, terms) {
    var lower = text.toLowerCase(), at = -1, matched = '';
    terms.some(function (term) { at = lower.indexOf(term); if (at >= 0) matched = term; return at >= 0; });
    if (at < 0) at = 0;
    var start = Math.max(0, at - 34), end = Math.min(text.length, at + matched.length + 72);
    return (start ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
  }
  function renderSearchFilters() {
    searchFilters.innerHTML = FILTERS.map(function (filter) {
      return '<button class="search-filter' + (state.searchType === filter[0] ? ' active' : '') + '" data-type="' + filter[0] + '">' + filter[1] + '</button>';
    }).join('');
    searchFilters.querySelectorAll('button').forEach(function (button) {
      button.addEventListener('click', function () {
        state.searchType = this.getAttribute('data-type');
        renderSearchFilters();
        doSearch(searchInput.value);
      });
    });
  }
  function doSearch(query) {
    var terms = searchTerms(query.trim());
    if (!terms.length) { searchResults.innerHTML = '<div class="search-empty">输入问题，例如“FDE 与外包区别”或“如何选灯塔客户”</div>'; return; }
    var hits = [];
    buildSearchIndex().forEach(function (chapter) {
      if (state.searchType !== 'all' && chapter.type !== state.searchType) return;
      chapter.sections.forEach(function (section) {
        var titleHay = (chapter.title + ' ' + section.text + ' ' + chapter.tags.join(' ') + ' ' + chapter.summary + ' ' + chapter.metadataText).toLowerCase();
        var bodyHay = section.body.toLowerCase();
        var matched = 0, score = 0;
        terms.forEach(function (term) {
          if (titleHay.indexOf(term) >= 0) { matched++; score += 7; }
          else if (bodyHay.indexOf(term) >= 0) { matched++; score += 2; }
        });
        if (!matched) return;
        score += chapter.type === 'synthesis' ? 24 : chapter.type === 'toolkit' ? 16 : chapter.type === 'governance' ? 12 : chapter.type === 'output' ? 10 : chapter.type === 'reference' ? 8 : 0;
        score += section.text === chapter.title ? 3 : 0;
        score += matched / terms.length * 8;
        hits.push({ chapter: chapter, section: section, score: score, snip: snippet(section.body || chapter.summary, terms) });
      });
    });
    hits.sort(function (a, b) { return b.score - a.score || a.chapter.id.localeCompare(b.chapter.id); });
    var seenChapters = new Set();
    hits = hits.filter(function (hit) { if (seenChapters.has(hit.chapter.id)) return false; seenChapters.add(hit.chapter.id); return true; });
    searchResults.innerHTML = hits.length ? hits.slice(0, 24).map(function (hit, index) {
      return '<a class="search-item' + (index === 0 ? ' sel' : '') + '" href="' + href({ page: 'chapter', id: hit.chapter.id, anchor: hit.section.anchor }) + '">' +
        '<div class="search-item-head"><span class="source-chip ' + (SOURCE_CLASS[hit.chapter.type] || '') + '">' + esc(hit.chapter.sourceLabel) + '</span>' +
        '<span class="search-section">' + esc(hit.chapter.title) + (hit.section.text !== hit.chapter.title ? ' › ' + esc(hit.section.text) : '') + '</span></div>' +
        '<div class="snip">' + esc(hit.snip || hit.chapter.summary) + '</div></a>';
    }).join('') : '<div class="search-empty">没有找到匹配内容。可尝试“生产”“蒸馏”“中国”或切换搜索范围。</div>';
  }
  function openSearch() {
    searchOverlay.hidden = false; backdrop.hidden = false; searchInput.value = '';
    state.searchType = 'all'; renderSearchFilters(); doSearch('');
    setTimeout(function () { searchInput.focus(); }, 10);
  }
  function closeSearch() { searchOverlay.hidden = true; backdrop.hidden = true; }
  searchInput.addEventListener('input', function () { doSearch(searchInput.value); });
  searchInput.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      var selected = searchResults.querySelector('.search-item.sel') || searchResults.querySelector('.search-item');
      if (selected) { location.hash = selected.getAttribute('href'); closeSearch(); }
    } else if (event.key === 'Escape') closeSearch();
  });
  backdrop.addEventListener('click', closeSearch);

  document.getElementById('btn-theme').addEventListener('click', function () { state.theme = state.theme === 'dark' ? 'light' : 'dark'; applyTheme(); });
  document.getElementById('btn-font-up').addEventListener('click', function () { state.fontSize += 1; applyFontSize(); });
  document.getElementById('btn-font-down').addEventListener('click', function () { state.fontSize -= 1; applyFontSize(); });
  document.getElementById('btn-search').addEventListener('click', openSearch);
  document.getElementById('btn-sidebar').addEventListener('click', function () {
    if (window.innerWidth <= 760) document.body.classList.toggle('sidebar-open');
    else { state.sidebarCollapsed = !state.sidebarCollapsed; applySidebar(); }
  });
  topbarTitle.addEventListener('click', function () { location.hash = '#/'; });
  document.addEventListener('keydown', function (event) {
    if (event.key === '/' && searchOverlay.hidden && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { event.preventDefault(); openSearch(); }
    else if (event.key === 'Escape') { if (!searchOverlay.hidden) closeSearch(); else document.body.classList.remove('sidebar-open'); }
  });

  function onRoute() {
    closeSearch();
    var route = parseHash();
    currentRoute = route;
    if (route.page === 'home') renderHome(route); else renderChapter(route);
    if (window.innerWidth <= 760) document.body.classList.remove('sidebar-open');
  }
  window.addEventListener('hashchange', onRoute);
  applyTheme(); applyFontSize(); applySidebar(); onRoute();
})();

