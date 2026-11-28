# FDE Site 工程质量全面审查报告

**审查日期**：2026-09-03
**项目路径**：`D:\fde-site`
**审查范围**：构建脚本、前端代码、fde-reference 技术参考包、QA 脚本、构建产物
**审查人**：资深全栈工程师 / 代码审查专家

---

## 一、构建脚本审查

### 1.1 `scripts/build_content.py`（核心构建脚本）

#### 🔴 严重问题

**B-01：证据台账文件扩展名与实际格式不一致，存在解析陷阱**
- **文件**：`scripts/build_content.py` 第 242-254 行 `load_evidence()`
- **问题**：`evidence-ledger.yaml` 扩展名为 `.yaml`，但代码使用 `json.loads()` 解析。错误信息提示"当前使用 JSON-compatible YAML"，但这本质上是 JSON。如果维护者按 YAML 语法编辑（如使用未加引号的含冒号字符串、多行 `|` 语法、锚点 `&`/`*`），解析会失败且错误信息不直观。
- **修复建议**：将文件重命名为 `evidence-ledger.json`，或引入 `pyyaml` 真正解析 YAML。若坚持 JSON-compatible 模式，应在文件头部加注释明确说明。

#### 🟡 中等问题

**B-02：`parse_front_matter` 不支持多行字符串值和嵌套结构，错误信息有误导性**
- **文件**：`scripts/build_content.py` 第 76-105 行
- **问题**：当 key 后接空值并设置 `current_list` 后，若下一行是缩进的非列表内容（如多行字符串续行、嵌套 key），会先尝试列表匹配（失败），再尝试 key 正则匹配（因行首有空格而失败），最终抛出"不支持的 Front Matter 语法"。该错误未指出具体是缩进问题还是语法问题。
- **修复建议**：在错误信息中包含行内容和期望格式说明；或在文档中明确 front matter 仅支持 flat key-value 和 flat list 两种形式。

**B-03：内部链接校验仅覆盖 synthesis 类型条目，其他类型的断链不被检测**
- **文件**：`scripts/build_content.py` 第 266-279 行 `validate_links()`
- **问题**：`if entry["type"] != "synthesis": continue` 导致 book、report、reference、toolkit 等条目中的 `#/ch/...` 内部链接不被校验。若这些条目中存在断链，构建不会报错。
- **修复建议**：移除类型限制，对所有条目类型执行内部链接校验；或至少对 reference 和 toolkit 类型也启用校验。

**B-04：Markdown 链接含 title 属性时，locator 解析会失败**
- **文件**：`scripts/build_content.py` 第 269 行
- **问题**：正则 `r"\]\((#/ch/[^)]+)\)"` 匹配 `[text](#/ch/s01 "title")` 时，`[^)]+` 会捕获 `#/ch/s01 "title"`（含空格和引号），随后 `parse_route()` 无法正确解析。虽然当前内容中可能未使用这种写法，但属于潜在 bug。
- **修复建议**：正则改为 `r"\]\((#/ch/[^)\s]+)(?:\s+[^)]*)?\)"`，仅捕获 URL 部分。

**B-05：`anchors_of` 仅提取 h2/h3，h4+ 标题无法作为锚点链接目标**
- **文件**：`scripts/build_content.py` 第 224-232 行
- **问题**：正则 `^(#{2,3})\s+` 只匹配二级和三级标题。若内容中存在 h4 标题且被 `#/ch/.../h4-anchor` 链接引用，校验会报"锚点不存在"。前端 `buildSections()` 同样只处理 h2/h3，二者一致，但限制了内容组织灵活性。
- **修复建议**：若设计上仅支持 h2/h3，应在内容编辑规范中明确；若需支持 h4，同步修改 `anchors_of` 和前端 `buildSections`。

**B-06：`--strict` 模式将"已超过复核日期"等时效性警告视为构建失败，可能阻塞正常发布**
- **文件**：`scripts/build_content.py` 第 440、445 行
- **问题**：`review_date` 过期会产生 warning，`--strict` 模式下 warning 即失败。若 CI/CD 流水线使用 `--strict`，一次参考资料复核日期过期就会阻塞整个站点构建。这在设计上可能是有意的（强制复核），但缺少白名单或豁免机制。
- **修复建议**：增加 `--warn-only` 与 `--strict` 的明确区分文档；或为时效性 warning 增加 `--allow-stale-reviews` 豁免参数。

#### 🟢 轻微问题

**B-07：`parse_scalar` 对 YAML 流样式数组的回退解析不处理转义**
- **文件**：`scripts/build_content.py` 第 61-65 行
- **问题**：当 `json.loads()` 失败时，回退逻辑用逗号分割并去除引号，但若元素内含逗号（如 `"a, b"`）会被错误拆分。当前内容中未出现此情况。
- **修复建议**：低优先级，可在文档中说明 inline list 元素不可含逗号。

**B-08：`slugify` 在 Python 与 JavaScript 间存在 Unicode 分类细微差异**
- **文件**：`scripts/build_content.py` 第 216-221 行；`js/app.js` 第 58-62 行
- **问题**：Python 用 `str.isalnum()`，JS 用 `\p{L}\p{N}`。对极少数 Unicode 字符（如某些罗马数字、上标字符）分类可能不同，导致构建时计算的 anchor 与前端渲染时的 anchor 不一致。当前 CJK 和常用拉丁字符无问题。
- **修复建议**：低优先级，可在两端统一使用更严格的 ASCII-only slugify，或接受极小概率的不一致。

---

### 1.2 `scripts/content_validation_test.py`

#### 🟡 中等问题

**T-01：不是标准测试文件，无法被 pytest/unittest 发现和运行**
- **文件**：`scripts/content_validation_test.py` 全文
- **问题**：文件以脚本方式执行（顶层直接写断言和 `print("PASS: ...")`），没有 `test_` 前缀函数、没有 `unittest.TestCase` 类、没有 pytest fixture。CI 中无法用 `pytest scripts/` 自动收集。且任一断言失败会直接抛 `AssertionError` 终止，后续测试不执行。
- **修复建议**：重构为 pytest 风格，每个测试场景一个 `test_xxx()` 函数；使用 `tmp_path` fixture 替代手动创建/删除临时文件。

**T-02：测试与具体内容强耦合，内容变更会导致测试误报失败**
- **文件**：`scripts/content_validation_test.py` 第 54-135 行
- **问题**：大量断言硬编码了具体参考文档 ID（如 `ref-sv101-fde-deployco-2026-01`）、具体锚点文本（如 `"FDE-的双重闭环-部署结果与产品回流"`）、具体证据引用次数（如 `>= 11`）。这些是内容断言而非逻辑断言，一旦参考文档标题或结构微调，测试就会失败，而非真正发现代码 bug。
- **修复建议**：将内容断言分离到独立的内容一致性检查中；代码逻辑测试（front matter 解析、anchor 生成、route 解析）应使用构造的样本数据，不依赖真实内容文件。

**T-03：临时文件创建在 scripts 目录，未使用 tempfile，存在残留风险**
- **文件**：`scripts/content_validation_test.py` 第 30-40 行
- **问题**：`path = Path(build.ROOT) / "scripts" / "_tmp_reference_test.md"` 直接在源码目录创建临时文件。虽然 `finally` 中有 `unlink`，但若进程被强制终止（如 Ctrl+C 在 write 之后、unlink 之前），文件会残留并可能被误提交。
- **修复建议**：使用 `tempfile.NamedTemporaryFile(suffix=".md", delete=False)` 或 `tmp_path` fixture。

#### 🟢 轻微问题

**T-04：缺少对 `build()` 主函数的端到端测试**
- **文件**：`scripts/content_validation_test.py`
- **问题**：测试仅覆盖 `parse_front_matter`、`anchors_of`、`parse_route`、`load_references` 等子函数，未调用 `build()` 验证完整构建流程（包括 content.js 生成、build-report.json 写入、错误聚合）。
- **修复建议**：增加一个端到端测试，在临时目录中构造最小 content 树，调用 `build()`，验证输出文件存在且结构正确。

---

### 1.3 `scripts/new_reference.py`

#### 🟡 中等问题

**N-01：生成的 front matter 中 `effective_date` 为空字符串，可能触发必填校验逻辑误判**
- **文件**：`scripts/new_reference.py` 第 84 行
- **问题**：模板写入 `effective_date: ""`。在 `build_content.py` 的 `load_references()` 中，`REFERENCE_REQUIRED` 列表不含 `effective_date`，所以不会报缺失。但 `if metadata.get("effective_date"):` 为空字符串时为 falsy，不会调用 `parse_iso`，因此不会报错。功能上无 bug，但空字符串字段在 JSON 输出中会显示为 `""`，不够干净。
- **修复建议**：对可选空字段使用 YAML 的 `null`（即 `effective_date:` 后留空），而非空字符串。

**N-02：`--id` 正则允许点号，但未检查 ID 唯一性**
- **文件**：`scripts/new_reference.py` 第 52-53 行
- **问题**：ID 正则 `[a-z0-9][a-z0-9._-]{2,80}` 允许点号，但点号在某些系统中可能有特殊含义（如文件路径、URL 路由）。更重要的是，脚本未检查新 ID 是否与已有参考文档冲突——若 ID 重复，`build_content.py` 的 `validate_links()` 会报"内容 ID 重复"，但 `new_reference.py` 本身不会提前阻止。
- **修复建议**：在创建文件前扫描 `content/references/` 下所有已有 front matter 的 `id` 字段，若重复则报错退出。ID 正则中考虑移除点号。

#### 🟢 轻微问题

**N-03：文件名由 title 生成，未检查与 ID 的关联一致性**
- **文件**：`scripts/new_reference.py` 第 68 行
- **问题**：`target = category_dir / f"{safe_name(args.title)}.md"` 用 title 生成文件名，但 front matter 中的 `id` 是独立参数。后续维护时，从文件名难以推断 ID，而构建系统和证据台账均以 ID 为键。
- **修复建议**：考虑用 ID 作为文件名（如 `ref-nist-ai-rmf-001.md`），或在生成后打印"文件名 ↔ ID"映射提醒。

---

### 1.4 `scripts/update_fde_v2_4.py`

#### 🔴 严重问题

**U-01：一次性更新脚本硬编码绝对路径，且无幂等性保护，重复运行会产生重复内容**
- **文件**：`scripts/update_fde_v2_4.py` 第 4-9 行、全文
- **问题**：
  1. `root = Path(r'D:\fde-site')` 硬编码，无法在其他环境运行。
  2. 脚本通过 `html.replace()` 和正则插入 HTML 片段，但未检查片段是否已存在。若重复运行，`insert_after_section_intro` 和 `insert_before_section_end` 会因 `re.subn` 的 `count=1` 只替换一次（不会重复插入），但 `html.replace()` 操作（如第 30-32 行的导航替换、第 175 行的 glossary 插入）可能产生重复或错误结果。
  3. 第 175 行 `html.replace('<section id="sources">', glossary + '<section id="sources">', 1)` 若 glossary 已存在，会在已有 glossary 前再插入一个 glossary，导致重复。
- **修复建议**：此类一次性脚本应在运行前检查目标标记是否已被修改（如检查 glossary section 是否已存在），若已存在则跳过或报错。脚本头部应标注"一次性使用，运行后删除"。

#### 🟡 中等问题

**U-02：`insert_before_section_end` 正则使用非贪婪匹配，在含嵌套 section 的 HTML 中会插入到错误位置**
- **文件**：`scripts/update_fde_v2_4.py` 第 22-27 行
- **问题**：正则 `(<section id="...">[\s\S]*?)(\n</section>)` 中 `[\s\S]*?` 是非贪婪匹配，会匹配到第一个 `</section>`。若目标 section 内部包含嵌套的 `<section>...</section>`（HTML5 中 section 可以嵌套），则插入位置会在内层 section 结束处，而非外层 section 结束处。当前 HTML 可能未使用嵌套 section，但这是脆弱的实现。
- **修复建议**：使用 HTML 解析库（如 `beautifulsoup4` 或 `lxml`）替代正则操作 HTML；或在脚本中明确假设"无嵌套 section"并加断言验证。

**U-03：备份文件与输出文件在同一目录，备份命名可能被后续构建覆盖**
- **文件**：`scripts/update_fde_v2_4.py` 第 7、9 行
- **问题**：`backup = root / 'FDE全景实战_优化版_v2.4.html'`，备份文件放在项目根目录。若项目有 `.gitignore` 规则忽略 `*.html` 或特定命名模式，备份可能被误忽略；若后续再次运行 v2.5 更新，v2.4 备份可能被覆盖（取决于命名）。
- **修复建议**：备份文件放入 `backups/` 子目录，并在文件名中包含时间戳。

#### 🟢 轻微问题

**U-04：脚本无 `--dry-run` 选项，无法预览变更**
- **文件**：`scripts/update_fde_v2_4.py`
- **问题**：直接修改文件，无预览模式。对于涉及大量 HTML 插入的操作，dry-run 可以帮助确认插入位置正确。
- **修复建议**：低优先级，一次性脚本可接受。

---

## 二、前端代码审查

### 2.1 `js/app.js`

#### 🔴 严重问题

**F-01：参考资料原始链接存在 XSS 风险——`original_url` 未在渲染时校验 URL scheme**
- **文件**：`js/app.js` 第 119-132 行 `referenceMetaPanel()`
- **问题**：`meta.original_url` 直接通过 `esc()` 转义后写入 `href` 属性。`esc()` 仅转义 `&<>"'`，不会阻止 `javascript:`、`data:` 等危险 URL scheme。虽然 `new_reference.py` 在创建时校验了 http/https，但 `build_content.py` 在加载时未重新校验 URL scheme，且参考文档可被手动编辑。若 `original_url` 被篡改为 `javascript:alert(document.cookie)`，点击链接将执行脚本。
- **修复建议**：在 `referenceMetaPanel()` 中增加 URL scheme 白名单校验：
  ```javascript
  function safeUrl(url) {
    try { var u = new URL(url, location.href); return ['http:','https:'].includes(u.protocol) ? url : '#'; }
    catch(e) { return '#'; }
  }
  ```
  同时在 `build_content.py` 的 `load_references()` 中增加 `original_url` 的 scheme 校验。

#### 🟡 中等问题

**F-02：`evidencePanel()` 中证据链接的 `locator` 直接写入 href，虽有构建时校验但运行时无防御**
- **文件**：`js/app.js` 第 101-105 行
- **问题**：`item.locator` 直接写入 `href="' + esc(item.locator) + '"`。构建时 `validate_links()` 校验了 locator 格式（必须匹配 `#/ch/...`），但如果 content.js 被手动篡改或构建校验被绕过，`javascript:` URL 仍可执行。与 F-01 同理，属于纵深防御缺失。
- **修复建议**：对 locator 增加前缀校验，仅允许以 `#/ch/` 开头的字符串写入 href。

**F-03：搜索结果去重逻辑可能隐藏同一文档中更相关的章节**
- **文件**：`js/app.js` 第 527-528 行
- **问题**：`hits = hits.filter(function (hit) { if (seenChapters.has(hit.chapter.id)) return false; ... })` 在排序后按 chapter 去重，仅保留每个文档得分最高的章节。若用户搜索的关键词在文档 A 的第 3 节高度匹配（但文档 A 整体权重低），而文档 A 的第 1 节得分略高（因标题匹配），去重后用户看到的是第 1 节而非更相关的第 3 节。
- **修复建议**：去重前先按章节内匹配强度排序，或允许同一文档最多显示 2-3 个章节结果。

**F-04：`tickProgress()` 中阅读完成判定使用固定 92% 滚动比例，对短内容不准确**
- **文件**：`js/app.js` 第 419 行
- **问题**：`item.done = max <= 0 || mainEl.scrollTop > max * 0.92`。对于内容很短的页面（如扩展研究 x01），`max` 可能很小，92% 阈值容易达到；对于含大量图片或表格的长页面，92% 可能还未读到关键内容。且 `done` 状态一旦设为 true，回滚到顶部不会重置。
- **修复建议**：结合阅读时间和滚动深度综合判定；或允许用户手动标记"已读完"。

**F-05：`parseHash()` 对异常 hash 的处理过于宽松，可能产生意外路由**
- **文件**：`js/app.js` 第 73-82 行
- **问题**：若 hash 为 `#/ch/`（无 ID），`parts[1]` 为 undefined，`if (parts[0] === 'ch' && parts[1])` 为 false，回退到 home——这是正确的。但若 hash 为 `#/ch/s01/anchor/with/slashes`，`parts.slice(2).join('/')` 会将多余段合并为 anchor，这可能是有意的（anchor 可含斜杠），但未做长度或字符校验。
- **修复建议**：低优先级，当前行为可接受。可考虑对 anchor 段数做上限限制。

#### 🟢 轻微问题

**F-06：`headingQueue` 是全局可变状态，`parseMd()` 并发调用可能导致 anchor 错位**
- **文件**：`js/app.js` 第 149、161、167-171 行
- **问题**：`headingQueue` 是模块级变量，`parseMd()` 在开头清空队列、填充队列，`renderer.heading` 从队列消费。由于 JavaScript 单线程，`parseMd()` 不会被并发中断，但如果 `marked.parse()` 内部有异步操作（当前版本是同步的），可能出问题。当前无实际 bug，但全局状态设计不够健壮。
- **修复建议**：将 headingQueue 封装为 `parseMd()` 的局部变量，通过闭包传递给 renderer。

**F-07：搜索索引构建未做记忆化失效处理，内容动态更新后索引不会刷新**
- **文件**：`js/app.js` 第 442、447-460 行
- **问题**：`searchIndex` 在首次构建后缓存，`buildSearchIndex()` 直接返回缓存。由于 content.js 是静态加载的，内容不会运行时变更，所以无实际问题。但若未来增加动态内容加载，需增加失效机制。
- **修复建议**：低优先级，静态站点无需处理。

---

### 2.2 `index.html`

#### 🟢 轻微问题

**H-01：`favicon` 使用空 data URI，部分浏览器会请求默认 favicon.ico 产生 404**
- **文件**：`index.html` 第 8 行
- **问题**：`<link rel="icon" href="data:,">` 是空 data URI，Chrome 会接受，但某些浏览器（如旧版 Safari）可能忽略并请求 `/favicon.ico`，导致 404。
- **修复建议**：提供一个简单的内联 SVG favicon，如 `<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>F</text></svg>">`。

**H-02：缺少 `<meta name="description">` 之外的 SEO 元信息**
- **文件**：`index.html` 第 6 行
- **问题**：仅有 description，缺少 Open Graph 标签（`og:title`、`og:description`、`og:type`）和 Twitter Card 标签。对于知识站，社交分享时的展示效果会受影响。
- **修复建议**：增加基本的 OG 标签。

---

### 2.3 `css/style.css`

#### 🟡 中等问题

**C-01：`color-mix()` 函数在部分旧版浏览器中不支持，且无 fallback**
- **文件**：`css/style.css` 第 62、264、359、423 行
- **问题**：`background: color-mix(in srgb, var(--paper) 94%, transparent);` 和 `border-bottom: 1px solid color-mix(in srgb, var(--accent) 35%, transparent);` 使用了 `color-mix()`。该函数在 Chrome 111+、Firefox 113+、Safari 16.2+ 支持，但旧版浏览器会忽略整条声明，导致 topbar 背景透明、链接下边框消失。
- **修复建议**：在 `color-mix()` 声明前增加传统颜色 fallback，如 `background: var(--paper); background: color-mix(...);`。

#### 🟢 轻微问题

**C-02：媒体查询断点与 JS 中硬编码的 `760` 需手动保持一致**
- **文件**：`css/style.css` 第 308 行；`js/app.js` 第 184、556、570 行
- **问题**：CSS 使用 `@media (max-width: 760px)`，JS 中多处硬编码 `window.innerWidth <= 760`。若修改断点，需同步修改 CSS 和 JS 中至少 4 处，容易遗漏。
- **修复建议**：在 JS 中定义常量 `const MOBILE_BREAKPOINT = 760;` 统一使用；或用 `window.matchMedia('(max-width: 760px)')` 直接复用 CSS 媒体查询。

**C-03：`scroll-behavior: smooth` 在 `html` 和 `#main` 上重复设置**
- **文件**：`css/style.css` 第 48、86 行
- **问题**：`html { scroll-behavior: smooth; }` 和 `#main { scroll-behavior: smooth; }` 重复。由于实际滚动容器是 `#main`（`overflow-y: auto`），`html` 上的设置不生效，但会造成困惑。
- **修复建议**：移除 `html` 上的 `scroll-behavior`。

---

## 三、fde-reference 技术参考包审查

### 3.1 `fde-reference/control-mapping.yaml`

#### 🟡 中等问题

**CM-01：控制项缺少 `risk_level` 和 `implementation_status` 字段，无法区分控制优先级**
- **文件**：`fde-reference/control-mapping.yaml` 全文
- **问题**：7 个控制项（AUTH-01、TENANT-01、CN-MARK-01、METRIC-01、VETO-01、DEPLOY-01、MODEL-01）结构一致，但均未标注风险等级（如 high/medium/low）和实现状态（如 required/recommended/optional）。在实际落地时，无法判断哪些控制必须先实现。
- **修复建议**：为每个控制项增加 `risk_level` 和 `priority` 字段；或在文档中说明所有控制均为 required。

#### 🟢 轻微问题

**CM-02：`implementation_boundary` 使用箭头表示流程，但未定义箭头语义**
- **文件**：`fde-reference/control-mapping.yaml` 第 6、16、27 等行
- **问题**：如 `"identity gateway -> auth middleware -> immutable context -> policy -> tool"`，箭头表示数据流还是控制流未明确。不同读者可能有不同理解。
- **修复建议**：在文件头部增加注释说明 `->` 表示"受信任的执行上下文传递顺序"。

---

### 3.2 `fde-reference/database/deployment_metrics.sql`

#### 🟡 中等问题

**DM-01：缺少 `tenant_id` 单列索引，RLS 过滤可能导致全表扫描**
- **文件**：`fde-reference/database/deployment_metrics.sql` 第 39-42 行
- **问题**：已有复合索引 `(tenant_id, project_id, recorded_at)` 和 `(tenant_id, asset_id, asset_version)`，这两个索引的最左前缀都是 `tenant_id`，因此纯 `tenant_id` 过滤可以使用索引。但如果查询条件是 `tenant_id = ? AND work_type = ?`（不含 project_id 或 asset_id），则无法有效使用现有复合索引（work_type 不在索引中），可能退化为全表扫描。
- **修复建议**：增加 `(tenant_id, work_type, recorded_at)` 索引，或在文档中说明常见查询模式并对应建索引。

**DM-02：`work_type` 使用 CHECK 约束而非 ENUM 类型，新增类型需 ALTER TABLE**
- **文件**：`fde-reference/database/deployment_metrics.sql` 第 11-14 行
- **问题**：`work_type text NOT NULL CHECK (work_type IN (...))` 使用 CHECK 约束。若未来需新增 work_type（如 `security_review`），需 `ALTER TABLE ... DROP CONSTRAINT ... ADD CONSTRAINT ...`，且在高并发下可能锁表。PostgreSQL 的 ENUM 类型新增值只需 `ALTER TYPE ... ADD VALUE`（非事务性但不锁表）。
- **修复建议**：若 work_type 集合预计频繁变更，考虑使用 ENUM 类型；若集合稳定，CHECK 约束可接受。应在文档中说明决策理由。

**DM-03：缺少 `updated_at` 字段和更新触发器，无法追踪记录修改时间**
- **文件**：`fde-reference/database/deployment_metrics.sql` 第 3-29 行
- **问题**：仅有 `recorded_at`（记录创建时间），无 `updated_at`。若部署事件被修正（如工时录入错误后修改），无法追踪修改时间和修改人。对于指标数据，可审计性很重要。
- **修复建议**：增加 `updated_at timestamptz NOT NULL DEFAULT now()` 和 `updated_by text` 字段，并创建 `BEFORE UPDATE` 触发器自动更新 `updated_at`。

#### 🟢 轻微问题

**DM-04：`person_hours` 精度为 `numeric(12,2)`，最大约 99 亿小时，对单条记录足够但未说明单位**
- **文件**：`fde-reference/database/deployment_metrics.sql` 第 15 行
- **问题**：字段名 `person_hours` 暗示单位是人时，但未在注释中明确。若有人按"人天"录入，会导致数据不一致。
- **修复建议**：在字段注释或文档中明确单位为"人时（person-hours）"。

---

### 3.3 `fde-reference/database/tenant_rls.sql`

#### 🟡 中等问题

**TR-01：`app.tenant_resource` 表缺少 `tenant_id` 索引，RLS 查询性能差**
- **文件**：`fde-reference/database/tenant_rls.sql` 第 6-11 行
- **问题**：表定义后直接启用 RLS 和创建策略，但未创建任何索引。RLS 策略 `USING (tenant_id = app.current_tenant_id())` 会在每次查询时过滤，若无 `tenant_id` 索引，每次查询都是全表扫描。对于多租户系统，这是严重的性能隐患。
- **修复建议**：增加 `CREATE INDEX ON app.tenant_resource (tenant_id);`，若有其他常见查询条件，增加复合索引。

**TR-02：缺少显式的权限回收与授予语句，默认权限可能导致越权**
- **文件**：`fde-reference/database/tenant_rls.sql` 全文
- **问题**：脚本创建了表、函数、策略，但未包含 `REVOKE ALL ON ... FROM PUBLIC` 和 `GRANT SELECT, INSERT, UPDATE, DELETE ON ... TO app_runtime` 等权限管理语句。PostgreSQL 默认情况下，表所有者和超级用户可访问，其他角色需显式授权。若运行时角色被意外授予了表所有者权限，或 `PUBLIC` 有默认权限，RLS 可能被绕过（虽然 FORCE RLS 对表所有者也生效，但 SUPERUSER 仍可绕过）。
- **修复建议**：增加完整的权限管理段落：
  ```sql
  REVOKE ALL ON app.tenant_resource FROM PUBLIC;
  GRANT SELECT, INSERT, UPDATE, DELETE ON app.tenant_resource TO app_runtime;
  GRANT USAGE ON SCHEMA app TO app_runtime;
  -- 确保 app_runtime 不是 SUPERUSER 且没有 BYPASSRLS
  ```

**TR-03：`current_tenant_id()` 函数未校验 UUID 格式，非法值会导致 SQL 错误而非安全失败**
- **文件**：`fde-reference/database/tenant_rls.sql` 第 16-23 行
- **问题**：`nullif(current_setting('app.tenant_id', true), '')::uuid` 若设置的值不是合法 UUID（如 `not-a-uuid`），`::uuid` 转换会抛出 `invalid input syntax for type uuid` 错误，导致查询失败。这虽然是 fail-closed（不会返回数据），但错误信息可能泄露内部实现细节，且在高并发下大量错误可能影响稳定性。
- **修复建议**：增加格式校验，非法值返回 NULL 而非抛错：
  ```sql
  SELECT CASE WHEN current_setting('app.tenant_id', true) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-...$'
    THEN current_setting('app.tenant_id', true)::uuid ELSE NULL END
  ```

#### 🟢 轻微问题

**TR-04：注释中提到的"mandatory tests"未提供可执行的测试脚本**
- **文件**：`fde-reference/database/tenant_rls.sql` 第 36-41 行
- **问题**：列出了 5 项强制测试，但仅为文字描述，未提供对应的 SQL 测试脚本或 pgTAP 测试用例。落地时需自行编写，可能遗漏。
- **修复建议**：提供配套的 `tenant_rls_test.sql`（使用 pgTAP 或纯 SQL 断言）。

---

### 3.4 `fde-reference/deployment/model-manifest.schema.json`

#### 🟡 中等问题

**MM-01：`artifacts` 数组中 `role: "other"` 过于宽泛，可能导致关键构件被漏分类**
- **文件**：`fde-reference/deployment/model-manifest.schema.json` 第 70-79 行
- **问题**：`role` 枚举包含 `"other"`，这是一个逃生舱。若模型包含关键构件（如 LoRA adapter、speculative decoding draft model）但未在枚举中定义，维护者可能将其标为 `"other"`，导致完整性校验无法确认所有必要构件都已登记。
- **修复建议**：为 `"other"` 类型的 artifact 增加 `description` 必填字段（通过 `if/then` 条件约束），要求说明为何使用 other；或扩展枚举覆盖常见构件类型。

**MM-02：缺少对 `artifacts` 中 `role` 唯一性或必要性的约束**
- **文件**：`fde-reference/deployment/model-manifest.schema.json` 第 44-83 行
- **问题**：JSON Schema 无法表达"至少有一个 `role: weight_shard`"或"`role: config` 必须且只能有一个"这类业务约束。一个 manifest 可能全部是 `role: other`，仍能通过 schema 校验。
- **修复建议**：在 schema 之外增加业务校验脚本（如 Python/JS 脚本检查必要 role 存在），或在文档中明确各 role 的基数要求。

#### 🟢 轻微问题

**MM-03：`$id` 使用 `example.invalid` 域名，生产环境应替换为真实域名**
- **文件**：`fde-reference/deployment/model-manifest.schema.json` 第 3 行
- **问题**：`"$id": "https://example.invalid/fde/model-manifest.schema.json"` 使用保留的无效域名。作为参考包可以接受，但实际落地时应替换为组织真实域名以便 schema 引用和解析。
- **修复建议**：在文档中说明 `$id` 需在落地时替换。

---

### 3.5 `fde-reference/deployment/version-manifest.example.yaml`

#### 🔴 严重问题

**VM-01：版本清单示例无对应 JSON Schema 校验，`control-mapping.yaml` 引用了它但无法验证一致性**
- **文件**：`fde-reference/deployment/version-manifest.example.yaml`；关联 `fde-reference/control-mapping.yaml` 第 61 行
- **问题**：`model-manifest.schema.json` 存在且可校验模型清单，但 `version-manifest.example.yaml` 没有对应的 `version-manifest.schema.json`。`control-mapping.yaml` 的 DEPLOY-01 控制项引用了 `version-manifest.example.yaml` 作为参考资产，但落地时无法通过 schema 校验版本清单的完整性。示例中大量字段为 `"REPLACE"` 占位符，若未替换就部署，无法被自动检测。
- **修复建议**：创建 `version-manifest.schema.json`，定义所有必填字段（`manifest_version`、`protocol`、`application`、`images`、`hardware`、`runtime`、`model`、`evidence`），并对 `images.*.digest` 增加 `sha256:` 前缀正则校验。在 CI 中增加 schema 校验步骤。

#### 🟡 中等问题

**VM-02：`images.*.digest` 未校验格式，可能填入非 digest 值**
- **文件**：`fde-reference/deployment/version-manifest.example.yaml` 第 16-21 行
- **问题**：`digest: "sha256:REPLACE"` 是占位符，但无 schema 校验实际值是否匹配 `sha256:[a-f0-9]{64}` 格式。若误填 tag（如 `latest`），会破坏可复现部署的目标。
- **修复建议**：在 version-manifest schema 中对 digest 字段增加 pattern 校验。

---

### 3.6 `fde-reference/evals/veto-policy.yaml`

#### 🟡 中等问题

**VP-01：V0 禁止性结果的 `pass_evidence` 中"mutation test"要求高，但未说明最低覆盖率标准**
- **文件**：`fde-reference/evals/veto-policy.yaml` 第 13-20 行
- **问题**：要求"mutation test demonstrates the test detects a disabled/broken control"，但未定义 mutation test 的范围（哪些控制必须做、变异算子集合、最低变异得分）。落地时可能只做一两个变异测试就声称满足要求。
- **修复建议**：增加 `mutation_test_requirements` 字段，明确必须覆盖的控制项、变异算子（如条件取反、语句删除、权限降级）和最低变异得分（如 ≥ 80%）。

**VP-02：V1/V2/V3 的 `acceptance` 标准为自然语言，无可量化阈值**
- **文件**：`fde-reference/evals/veto-policy.yaml` 第 22-33 行
- **问题**：V1 的 `"one-sided confidence upper bound <= scenario threshold after human-control residuals"` 提到了 "scenario threshold" 但未定义具体值；V2 的 `"within approved SLO, error budget and unit-cost circuit breakers"` 依赖外部定义；V3 同理。这些阈值在策略文件中无默认值，落地时可能因未定义而无法执行。
- **修复建议**：为每个级别增加 `default_thresholds` 示例（如 V1 默认 99% 置信上限 ≤ 1%），并说明可按场景覆盖。

#### 🟢 轻微问题

**VP-03：`required_register_fields` 中 `accountable_person_name` 可能涉及个人信息，需考虑隐私合规**
- **文件**：`fde-reference/evals/veto-policy.yaml` 第 34-45 行
- **问题**：要求登记责任人姓名，在某些地区（如 GDPR）可能需要额外的隐私保护措施。作为参考包可以接受，但应提示落地时考虑数据最小化和访问控制。
- **修复建议**：在文档中增加隐私提示，或允许使用员工 ID 替代姓名。

---

### 3.7 `fde-reference/marking/content-marking-contract.yaml`

#### 🟡 中等问题

**MC-01：未明确引用 GB 45438—2025 的具体条款，合规性声明缺乏可追溯性**
- **文件**：`fde-reference/marking/content-marking-contract.yaml` 全文
- **问题**：契约定义了 mark/inspect/verify 三个接口和能力要求，但未在任何字段中引用《人工智能生成合成内容标识办法》或 GB 45438—2025 的具体条款编号。声称符合中国标准时，应逐条映射标准要求，否则无法审计"是否真的符合"。
- **修复建议**：增加 `standard_references` 字段，列出所引用的法规/标准名称、版本、条款编号及对应实现位置。例如：
  ```yaml
  standard_references:
    - standard: "GB 45438—2025"
      clauses: ["5.1", "5.2", "6.1"]
      implemented_by: ["mark interface", "implicit metadata write"]
    - regulation: "《人工智能生成合成内容标识办法》"
      clauses: ["第4条", "第5条"]
  ```

**MC-02：`acceptance_matrix` 的 `mandatory_tests` 未定义通过/失败判定标准**
- **文件**：`fde-reference/marking/content-marking-contract.yaml` 第 20-28 行
- **问题**：列出了 6 项强制测试（如 "original generation"、"metadata readback"），但未定义每项测试的通过条件（如"元数据读取值与写入值完全一致"、"不支持格式时必须返回 fail-closed 错误"）。
- **修复建议**：为每项测试增加 `pass_criteria` 字段。

**MC-03：未覆盖音频和视频内容的标识要求**
- **文件**：`fde-reference/marking/content-marking-contract.yaml`
- **问题**：接口定义使用 `content_bytes` 和 `media_type`，理论上可覆盖音视频，但 `required_capabilities` 和 `acceptance_matrix` 主要面向文本和图片（如 "resize/compress/transcode where supported"）。GB 45438—2025 对音视频有专门的隐式标识要求（如音频水印、视频元数据），契约未明确覆盖。
- **修复建议**：增加 `media_type_scope` 字段，明确支持的媒体类型及各类型的标识方法；或在文档中说明当前版本仅覆盖文本/图片，音视频待补充。

#### 🟢 轻微问题

**MC-04：`shared_responsibility` 中 `downstream_platform` 的义务描述过于模糊**
- **文件**：`fde-reference/marking/content-marking-contract.yaml` 第 29-31 行
- **问题**：`"perform obligations applicable to its actual dissemination role"` 未说明不同传播角色（如社交平台、存储服务、搜索引擎）的具体义务差异。
- **修复建议**：低优先级，可在后续版本中细化。

---

### 3.8 `fde-reference/metrics/deployment-event.schema.json`

#### 🟡 中等问题

**DE-01：Schema 与 SQL 表结构存在细微不一致——`recorded_at` 格式约束不同**
- **文件**：`fde-reference/metrics/deployment-event.schema.json` 第 138-141 行；对比 `deployment_metrics.sql` 第 27 行
- **问题**：SQL 中 `recorded_at timestamptz NOT NULL DEFAULT now()` 接受带时区的时间戳；JSON Schema 中 `"format": "date-time"` 要求 ISO 8601 格式（如 `2026-09-03T12:00:00Z`）。二者基本兼容，但 SQL 的 `timestamptz` 可接受更多输入格式（如 `2026-09-03 12:00:00+08`），而 JSON Schema 的 `date-time` 要求严格的 ISO 格式。若事件先通过 schema 校验再写入 SQL，无问题；若直接写入 SQL 再导出，可能产生 schema 不兼容的格式。
- **修复建议**：在文档中说明 `recorded_at` 的标准交换格式为 ISO 8601 UTC（`YYYY-MM-DDTHH:MM:SSZ`）。

**DE-02：缺少 `additionalProperties` 之外的业务规则校验——如 `completed_task_count <= eligible_task_count`**
- **文件**：`fde-reference/metrics/deployment-event.schema.json` 全文
- **问题**：SQL 表中有 `CHECK (completed_task_count <= eligible_task_count)` 约束，但 JSON Schema 无法表达字段间比较约束（draft 2020-12 不支持 cross-field validation）。若事件先通过 schema 校验再写入 SQL，SQL 会兜底；但若仅做 schema 校验就使用数据，可能存在不一致。
- **修复建议**：在 schema 之外增加业务校验层（如 JSON Schema 的 `if/then` 无法覆盖时，用自定义校验函数），或在 schema 描述中注明该约束需在应用层校验。

#### 🟢 轻微问题

**DE-03：`work_type` 枚举与 SQL 完全一致，维护时需双端同步**
- **文件**：`fde-reference/metrics/deployment-event.schema.json` 第 52-61 行；对比 `deployment_metrics.sql` 第 11-14 行
- **问题**：`work_type` 枚举值在 SQL CHECK 和 JSON Schema 中各定义一份，新增类型时需同步修改两处，容易遗漏。
- **修复建议**：在单一来源（如 JSON Schema）中定义枚举，SQL 约束由脚本自动生成；或在文档中明确双端同步要求。

---

## 四、QA 脚本审查

### 4.1 `scripts/qa_site.js`

#### 🟡 中等问题

**Q-01：Playwright 和 Chrome 路径硬编码，无法在其他机器运行**
- **文件**：`scripts/qa_site.js` 第 1、3 行
- **问题**：`require('C:/Users/10146/.cache/codex-runtimes/.../playwright')` 和 `executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe'` 硬编码了特定用户的路径。换一台机器或用户目录不同，脚本直接报错。
- **修复建议**：使用 `require('playwright')`（假设项目已安装依赖），移除 `executablePath` 让 Playwright 自动管理浏览器；或通过环境变量配置路径。

**Q-02：截图输出目录硬编码且可能不存在**
- **文件**：`scripts/qa_site.js` 第 4 行
- **问题**：`out = 'C:/Users/10146/.codex/visualizations/2026/08/22/...'` 硬编码了带日期的目录，若目录不存在，`page.screenshot()` 会失败。且日期是固定的 2026/08/22，不是运行时日期。
- **修复建议**：使用 `path.join(__dirname, '../.qa-screenshots')` 并在写入前 `fs.mkdirSync(..., { recursive: true })`。

**Q-03：测试仅截图和打印信息，无断言失败机制**
- **文件**：`scripts/qa_site.js` 全文
- **问题**：脚本收集了页面信息（title、h1、themeCards 数量等）并打印，但没有 `assert` 或 `expect` 调用。即使页面渲染异常（如 themeCards 数量为 0），脚本仍正常退出（exit code 0），CI 无法感知失败。
- **修复建议**：增加断言，如 `if (info.themeCards !== 8) { console.error('FAIL: ...'); process.exit(1); }`。

---

### 4.2 `scripts/qa_fde_page.js`

#### 🟡 中等问题

**Q-04：与 `qa_site.js` 同样存在硬编码路径问题，且 `require('playwright')` 可能解析失败**
- **文件**：`scripts/qa_fde_page.js` 第 1、3 行
- **问题**：`require('playwright')` 未使用硬编码路径，但若项目未安装 playwright，会报 `Cannot find module`。而 `qa_site.js` 用了硬编码路径，两个脚本依赖解析方式不一致。
- **修复建议**：统一依赖管理，在 `package.json` 中声明 playwright 依赖。

**Q-05：`missingAnchors` 检查使用 `document.querySelector(a.getAttribute('href'))`，对含特殊字符的锚点会报错**
- **文件**：`scripts/qa_fde_page.js` 第 16 行
- **问题**：若 href 为 `#some-anchor`，`querySelector('#some-anchor')` 可以工作。但若锚点 ID 以数字开头或含 CSS 特殊字符（如 `.`、`:`、`[`），`querySelector` 会抛 `SyntaxError`，导致整个 `evaluate` 回调失败。FDE 站点的 anchor 由 slugify 生成，可能含数字开头的情况（如 `#1-章节`）。
- **修复建议**：使用 `document.getElementById(href.slice(1))` 替代 `querySelector(href)`，避免 CSS 转义问题。

---

### 4.3 `scripts/smoke_test.js`

#### 🟡 中等问题

**Q-06：jsdom 依赖解析使用多级 fallback，脆弱且难以维护**
- **文件**：`scripts/smoke_test.js` 第 4-11 行
- **问题**：先尝试 `require('jsdom')`，失败后尝试两个硬编码的全局路径（`@larksuite/whiteboard-cli` 和 `@wenyan-md/cli` 的 node_modules）。这些路径是特定机器上其他工具的依赖，随时可能因工具卸载或版本升级而消失。
- **修复建议**：在项目 `package.json` 中声明 `jsdom` 为 devDependency，移除 fallback 逻辑。

**Q-07：测试超时时间固定为 6500ms，机器性能差时可能误报失败**
- **文件**：`scripts/smoke_test.js` 第 189 行
- **问题**：`setTimeout(() => process.exit(process.exitCode || 0), 6500)` 强制 6.5 秒后退出。若 content.js（833KB）在慢机器上解析+渲染超过 6.5 秒，测试会被强制终止，可能在 `window.load` 事件触发前退出，导致所有断言未执行但 exit code 为 0（假阳性）。
- **修复建议**：增加"所有断言执行完毕"的标记，仅在标记为 true 或超时（延长至 30s）时退出；超时未完成应 exit code 非 0。

**Q-08：大量断言依赖具体内容文本，内容变更会导致测试失败**
- **文件**：`scripts/smoke_test.js` 第 59-141 行
- **问题**：如 `assert(whatsNextText.includes('没有业务入口'))`、`assert(sv101Text.includes('部署结果与产品回流'))` 等，断言参考文档中包含特定文本。这些是内容断言而非功能断言，参考文档的正常编辑（如措辞优化）会导致测试失败。
- **修复建议**：将内容断言分离到独立的内容一致性检查；smoke test 应聚焦于功能（路由是否工作、页面是否渲染、搜索是否返回结果、主题切换是否生效）。

#### 🟢 轻微问题

**Q-09：`runScripts: 'dangerously'` 模式下执行内联脚本，存在安全风险（仅测试环境可接受）**
- **文件**：`scripts/smoke_test.js` 第 23 行
- **问题**：jsdom 的 `runScripts: 'dangerously'` 会执行页面中的所有脚本，若 content.js 被篡改，可能在测试环境中执行恶意代码。由于测试的是本地可信文件，风险较低，但应在文档中说明。
- **修复建议**：低优先级，测试环境可接受。

---

## 五、构建产物验证

### 5.1 `js/content.js`（833KB，自动生成）

#### ✅ 验证通过项

- **结构完整**：文件以 `// AUTO-GENERATED` 注释开头，包含 `BOOK_META`、`EVIDENCE_LEDGER`、`BUILD_REPORT`、`BOOK` 四个常量，结尾正确闭合 `];`。
- **数据正确**：`BOOK` 数组含 47 条 entries，类型分布为 synthesis(8)、toolkit(1)、book(13)、report(13)、roundtable(1)、output(1)、governance(1)、reference(8)、extended(1)，与 build-report.json 一致。
- **ID 唯一性**：47 条 entry 的 ID 无重复。
- **编码正确**：UTF-8 编码，中文内容无乱码。

#### 🟡 中等问题

**A-01：content.js 未做压缩，833KB 全量加载影响首屏性能**
- **文件**：`js/content.js`
- **问题**：`json.dumps(..., indent=2)` 生成带缩进的格式化 JSON，文件体积 833KB。对于静态站点，首次加载需下载 833KB JS（gzip 后约 200-300KB），在慢网络下影响首屏时间。且格式化 JSON 包含大量空白字符，无运行时价值。
- **修复建议**：构建时使用 `json.dumps(..., separators=(',', ':'))` 生成紧凑 JSON，预计可减少 30-40% 体积；或在构建后增加 `terser` 压缩步骤。调试时可通过 source map 或 `--pretty` 构建参数保留可读性。

**A-02：所有内容一次性加载到内存，未做按需加载/代码分割**
- **文件**：`js/content.js`；关联 `js/app.js`
- **问题**：47 条 entry 的完整 markdown 全部在 `BOOK` 数组中，页面加载时全部解析到内存。对于仅阅读一两个章节的用户，浪费了大量内存和带宽。当前 833KB 尚可接受，但若内容持续增长（参考文档不断增加），未来可能达到数 MB。
- **修复建议**：中长期可考虑将 BOOK 拆分为按类型或按章节的多个 JSON 文件，路由切换时按需 fetch。短期可接受当前方案。

---

### 5.2 `content/evidence/build-report.json`

#### ✅ 验证通过项

- **结构正确**：包含 `generatedAt`、`entryCount`、`referenceCount`、`activeReferenceCount`、`evidence`、`errors`、`warnings`、`status` 字段。
- **数据一致**：`entryCount: 47` 与 content.js 中 BOOK 数组长度一致；`referenceCount: 8` 与 content.js 中 reference 类型 entry 数量一致。
- **状态为 passed**：`errors: []`、`warnings: []`、`status: "passed"`。

#### 🟢 轻微问题

**A-03：build-report.json 未纳入版本控制或未说明是否应忽略**
- **文件**：`content/evidence/build-report.json`
- **问题**：该文件每次构建都会更新 `generatedAt` 时间戳，若纳入 git 版本控制，每次构建都会产生无意义的 diff。若未纳入版本控制，部署时可能缺失。
- **修复建议**：在 `.gitignore` 中忽略 `build-report.json`（构建产物），或在文档中说明该文件应随构建重新生成。

---

## 六、跨文件一致性问题

### 🟡 中等问题

**X-01：`control-mapping.yaml` 引用的资产文件均存在，但部分引用的 schema 缺失**
- **涉及文件**：`fde-reference/control-mapping.yaml` 第 10、21、31、41、51、61、71 行
- **问题**：
  - AUTH-01 引用 `database/tenant_rls.sql`、`evals/veto-policy.yaml` ✅ 存在
  - TENANT-01 引用 `database/tenant_rls.sql` ✅ 存在
  - CN-MARK-01 引用 `marking/content-marking-contract.yaml` ✅ 存在
  - METRIC-01 引用 `database/deployment_metrics.sql`、`metrics/deployment-event.schema.json` ✅ 存在
  - VETO-01 引用 `evals/veto-policy.yaml` ✅ 存在
  - DEPLOY-01 引用 `deployment/version-manifest.example.yaml` ⚠️ 存在但无对应 schema
  - MODEL-01 引用 `deployment/model-manifest.schema.json` ✅ 存在
- **修复建议**：为 version-manifest 增加 schema（见 VM-01）。

**X-02：`deployment_metrics.sql` 与 `deployment-event.schema.json` 的字段完全对应，但 `work_type` 枚举双端维护**
- 已在 DE-03 中说明，此处不再重复。

**X-03：前端 `GROUP_LABEL` 与构建脚本的 entry type 定义一致，但 `GROUP_ORDER` 中缺少 `output` 类型的独立分组**
- **文件**：`js/app.js` 第 26-30 行
- **问题**：`GROUP_ORDER = ['synthesis', 'toolkit', 'governance', 'reference', 'book', 'report', 'roundtable', 'output', 'extended']` 包含 output，但 `FILTERS`（第 35-38 行）中没有 output 类型的筛选按钮。用户无法在搜索中仅筛选"综合评估"类型。
- **修复建议**：在 `FILTERS` 中增加 `['output', '综合评估']`。

---

## 七、问题统计

| 严重程度 | 数量 | 编号 |
|---------|------|------|
| 🔴 严重 | 4 | B-01, U-01, F-01, VM-01 |
| 🟡 中等 | 34 | B-02~B-06, T-01~T-03, N-01~N-02, U-02~U-03, F-02~F-05, C-01, CM-01, DM-01~DM-03, TR-01~TR-03, MM-01~MM-02, VM-02, VP-01~VP-02, MC-01~MC-03, DE-01~DE-02, Q-01~Q-08, A-01~A-02, X-01, X-03 |
| 🟢 轻微 | 17 | B-07~B-08, T-04, N-03, U-04, F-06~F-07, H-01~H-02, C-02~C-03, CM-02, DM-04, TR-04, MM-03, VP-03, MC-04, DE-03, Q-09, A-03 |

> 注：部分问题在多个章节中交叉引用，统计时按唯一编号计。

---

## 八、整体工程质量评分

### 评分：**7.2 / 10**

| 维度 | 评分 | 说明 |
|------|------|------|
| 代码正确性 | 7.5/10 | 核心构建逻辑正确，无致命 bug；存在 XSS 隐患和前端 URL 校验缺失 |
| 最佳实践 | 7.0/10 | 模块化较好，有类型注解；但测试不标准、QA 脚本硬编码、无 CI 配置 |
| 一致性 | 7.0/10 | SQL 与 Schema 基本对应；version-manifest 缺 schema、work_type 双端维护 |
| 安全性 | 6.5/10 | RLS 设计良好（FORCE RLS、SECURITY INVOKER）；但前端 XSS 隐患、RLS 缺索引和权限管理 |
| 可维护性 | 7.5/10 | 代码清晰、注释充分；但内容断言与逻辑断言混杂、一次性脚本未清理 |

### 优点总结

1. **构建脚本设计严谨**：front matter 解析、证据链接校验、ID 去重、锚点校验等逻辑完整，`--strict` 模式提供了质量门禁。
2. **RLS 安全模型正确**：`tenant_rls.sql` 使用了 FORCE RLS、SECURITY INVOKER、事务级 `set_config`、fail-closed NULL 处理，是 PostgreSQL 多租户隔离的最佳实践。
3. **前端架构清晰**：IIFE 封装、状态管理集中、路由基于 hash、搜索索引按需构建，代码可读性好。
4. **证据治理体系完整**：从参考资料入库、证据台账、主张校验到前端展示，形成了可追溯的知识治理闭环。
5. **fde-reference 技术包有实用价值**：控制映射、SQL、JSON Schema、否决策略、内容标识契约覆盖了企业级 AI 部署的关键治理面。

---

## 九、最需要优先修复的 Top 5 问题

### Top 1：🔴 F-01 — 前端参考资料原始链接 XSS 风险
- **影响**：若 `original_url` 被篡改为 `javascript:` URL，点击链接可执行任意脚本，窃取用户数据（localStorage 中的书签、阅读进度）或进行钓鱼。
- **修复成本**：低（10 行代码）
- **修复方案**：在 `referenceMetaPanel()` 中增加 URL scheme 白名单校验，同时在 `build_content.py` 的 `load_references()` 中校验 `original_url` 必须为 http/https。

### Top 2：🔴 VM-01 — version-manifest 无 JSON Schema，无法校验部署清单完整性
- **影响**：DEPLOY-01 控制项依赖 version-manifest，但无 schema 校验，`REPLACE` 占位符未被替换就部署时无法自动检测，可能导致使用未固定版本的镜像/模型，破坏可复现部署和供应链安全。
- **修复成本**：中（新建 schema 文件约 100 行）
- **修复方案**：创建 `version-manifest.schema.json`，定义所有必填字段和 digest 格式校验，在 CI 中增加校验步骤。

### Top 3：🔴 B-01 — 证据台账文件扩展名与格式不一致
- **影响**：`.yaml` 扩展名但实际为 JSON，维护者按 YAML 语法编辑会导致构建失败，错误信息不直观。证据台账是知识治理的核心数据，格式混乱可能导致数据丢失或解析错误。
- **修复成本**：低（重命名文件 + 修改代码中 1 处路径引用）
- **修复方案**：将 `evidence-ledger.yaml` 重命名为 `evidence-ledger.json`，同步修改 `build_content.py` 中的 `EVIDENCE_FILE` 常量。

### Top 4：🟡 TR-01 — tenant_rls.sql 缺少 tenant_id 索引
- **影响**：多租户系统中，每次查询都经 RLS 过滤 `tenant_id`，无索引会导致全表扫描。数据量增长后查询性能急剧下降，可能成为系统瓶颈。
- **修复成本**：极低（1 行 SQL）
- **修复方案**：在 `tenant_rls.sql` 中增加 `CREATE INDEX ON app.tenant_resource (tenant_id);`。

### Top 5：🟡 Q-01/Q-06 — QA 脚本硬编码路径，无法在 CI 或其他机器运行
- **影响**：所有 QA 脚本依赖特定用户的本地路径（Playwright、Chrome、jsdom、截图输出目录），无法在 CI 流水线或团队其他成员的机器上运行。质量门禁形同虚设。
- **修复成本**：中（修改 3 个脚本 + 增加 package.json）
- **修复方案**：在项目根目录创建 `package.json`，声明 `playwright`、`jsdom` 为 devDependency；移除所有硬编码路径；截图输出到项目内 `.qa/` 目录并 gitignore。

---

## 十、附加建议

### 短期（1-2 天可完成）
1. 修复 Top 5 问题。
2. 为 `build_content.py` 增加 `--pretty` / `--compact` 输出选项，默认 compact 减少 content.js 体积。
3. 在 `.gitignore` 中明确哪些是构建产物（`build-report.json`、`__pycache__/`）。

### 中期（1-2 周可完成）
1. 将 `content_validation_test.py` 重构为标准 pytest 测试，分离内容断言和逻辑断言。
2. 为 fde-reference 增加一个 `validate.py` 脚本，统一校验所有 JSON Schema、YAML 语法、SQL 可解析性。
3. 增加 GitHub Actions / GitLab CI 配置，自动运行构建、测试和 QA。
4. 为 `tenant_rls.sql` 增加配套的 pgTAP 测试脚本。

### 长期（1-2 月可完成）
1. 考虑 content.js 的按需加载（按章节拆分 JSON）。
2. 为 fde-reference 增加版本化管理（semver）和变更日志。
3. 将 `content-marking-contract.yaml` 与 GB 45438—2025 条款逐条映射，形成可审计的合规矩阵。
4. 评估是否引入 TypeScript 重写 app.js，提升前端代码的类型安全性。

---

**报告结束**
