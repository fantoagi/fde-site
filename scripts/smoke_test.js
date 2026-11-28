/* 冒烟测试：jsdom 加载站点，验证全景学习层、资料库与搜索。 */
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf-8');
const inlined = html.replace(/<script src="([^"]+)"><\/script>/g, (match, src) => {
  const file = path.join(root, src);
  return fs.existsSync(file) ? '<script>' + fs.readFileSync(file, 'utf-8') + '</script>' : match;
});
const errors = [];
const virtualConsole = new VirtualConsole();
virtualConsole.on('jsdomError', e => errors.push('jsdomError: ' + e.message));
virtualConsole.on('error', (...args) => errors.push('console.error: ' + args.join(' ')));
const dom = new JSDOM(inlined, { runScripts: 'dangerously', url: 'http://localhost/index.html', virtualConsole, pretendToBeVisual: true });
function assert(condition, message) {
  if (!condition) { console.error('FAIL: ' + message); process.exitCode = 1; }
  else console.log('PASS: ' + message);
}
function later(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

dom.window.addEventListener('load', async () => {
  await later(350);
  const document = dom.window.document;
  try {
    assert(document.querySelector('.home-hero h1')?.textContent.includes('FDE 全景学习站'), '首页定位为 FDE 全景学习站');
    assert(document.querySelectorAll('.theme-card').length >= 8, '首页展示全景主题（>=8）');
    assert(document.querySelectorAll('.source-card').length === 3, '首页平等展示三份材料');
    assert(document.querySelectorAll('.path-card').length === 3, '首页提供三种阅读入口');
    assert(document.querySelectorAll('.library-group').length === 5, '原始资料与新增参考按来源折叠');
    assert(document.querySelector('.evidence-home'), '首页展示证据治理入口');
    assert(document.querySelectorAll('.evidence-home-grid > div').length === 4, '首页展示主张、证据、复核和参考文档统计');
    assert(document.querySelectorAll('.side-group-title').length >= 7, '侧栏包含全景、证据、来源、评估与扩展分组');

    dom.window.location.hash = '#/ch/s01';
    await later(300);
    assert(document.body.getAttribute('data-page') === 'synthesis', '综合主题具有独立页面类型');
    assert(document.querySelector('.chapter-synthesis'), '综合主题使用差异化章节容器');
    assert(document.querySelectorAll('#chapter-content .source-chip').length >= 3, '综合主题标记三类来源');
    assert(document.querySelectorAll('#chapter-content a[href^="#/ch/"]').length >= 6, '综合主题含精确来源链接');
    assert(document.querySelector('.synthesis-lead'), '综合主题显示本节结论');
    assert(document.querySelectorAll('.evidence-claim').length >= 1, '综合主题显示证据主张');
    assert(document.querySelectorAll('.evidence-list a').length >= 2, '证据主张链接到至少两条精确来源');
    assert(document.querySelector('.confidence'), '证据主张显示置信度');

    dom.window.location.hash = '#/ch/g01';
    await later(250);
    assert(document.body.getAttribute('data-page') === 'governance', '参考资料接入规则进入证据中心');
    assert(document.querySelector('#chapter-content')?.textContent.includes('入库工作流'), '证据治理页包含入库与复核流程');

    dom.window.location.hash = '#/ch/ref-linkloud-tokyo-2026-01';
    await later(250);
    assert(document.body.getAttribute('data-page') === 'reference', '新增东京沙龙作为参考资料独立呈现');
    assert(document.querySelector('.reference-meta .authority-c'), '参考资料显示 C 级证据标签');
    assert(document.querySelector('#chapter-content')?.textContent.includes('不能单独证明'), '参考资料明确标题主张的证据限制');
    assert(document.querySelector('#chapter-content')?.textContent.includes('PoC 成败取决于工作流与目标'), '参考资料保留可精确链接的关键主题');

    dom.window.location.hash = '#/ch/ref-whatsnext-china-fde-2026-01';
    await later(250);
    assert(document.body.getAttribute('data-page') === 'reference', '新增中国从业者访谈作为参考资料独立呈现');
    assert(document.querySelector('.reference-meta .authority-c'), '中国访谈显示 C 级证据标签');
    const whatsNextText = document.querySelector('#chapter-content')?.textContent || '';
    assert(whatsNextText.includes('没有业务入口'), '中国访谈保留业务入口案例');
    assert(whatsNextText.includes('概率模型'), '中国访谈保留准确率边界');
    assert(whatsNextText.includes('沟通'), '中国访谈保留能力优先级');

    dom.window.location.hash = '#/ch/ref-sv101-fde-deployco-2026-01';
    await later(250);
    assert(document.body.getAttribute('data-page') === 'reference', '新增硅谷101 FDE 访谈作为参考资料独立呈现');
    assert(document.querySelector('.reference-meta .authority-c'), '硅谷101访谈显示 C 级证据标签');
    const sv101Text = document.querySelector('#chapter-content')?.textContent || '';
    assert(sv101Text.includes('部署结果与产品回流'), '硅谷101访谈保留 FDE 双重闭环');
    assert(sv101Text.includes('确定性、AI 与人工步骤'), '硅谷101访谈保留工作流拆解方法');
    assert(sv101Text.includes('SDK、工具包与 Skill'), '硅谷101访谈保留蒸馏资产路径');
    assert(sv101Text.includes('不能仅凭本节目确认'), '硅谷101访谈明确交易与市场叙事边界');
    dom.window.location.hash = '#/ch/ref-linkstart-fde-mini-cto-2026-01';
    await later(250);
    assert(document.body.getAttribute('data-page') === 'reference', '新增 LinkStart FDE 圆桌作为参考资料独立呈现');
    assert(document.querySelector('.reference-meta .authority-c'), 'LinkStart 圆桌显示 C 级证据标签');
    const linkStartText = document.querySelector('#chapter-content')?.textContent || '';
    assert(linkStartText.includes('前线不等于驻场'), 'LinkStart 圆桌保留前线与驻场边界');
    assert(linkStartText.includes('六边形超人'), 'LinkStart 圆桌保留人才模型修正');
    assert(linkStartText.includes('Echo、Delta、Dev'), 'LinkStart 圆桌保留团队分工');
    assert(linkStartText.includes('外包化风险'), 'LinkStart 圆桌保留生态外包化风险');
    assert(linkStartText.includes('不作为薪酬基准'), 'LinkStart 圆桌限制薪酬数字的使用');
    assert(linkStartText.includes('不能外推整个行业'), 'LinkStart 圆桌限制单一公司数据的外推');
    dom.window.location.hash = '#/ch/ref-linkloud-talk-fde-china-us-2026-01';
    await later(250);
    assert(document.body.getAttribute('data-page') === 'reference', '新增 Linkloud Talk 中美 FDE 对谈作为参考资料独立呈现');
    assert(document.querySelector('.reference-meta .authority-c'), 'Linkloud Talk 对谈显示 C 级证据标签');
    const linkloudTalkText = document.querySelector('#chapter-content')?.textContent || '';
    assert(linkloudTalkText.includes('拿斧头开路'), 'Linkloud Talk 对谈保留开路与产品化比喻');
    assert(linkloudTalkText.includes('5%—10%'), 'Linkloud Talk 对谈保留小流量 Pilot 样本');
    assert(linkloudTalkText.includes('组件、行业包和产品能力'), 'Linkloud Talk 对谈保留三层复用资产');
    assert(linkloudTalkText.includes('客户能力转移'), 'Linkloud Talk 对谈保留客户接手设计');
    assert(linkloudTalkText.includes('不能按两家独立公司计数'), 'Linkloud Talk 对谈标明与硅谷101样本同源');
    assert(linkloudTalkText.includes('不采纳群体化判断'), 'Linkloud Talk 对谈处理招聘表达中的群体偏见');

    dom.window.location.hash = '#/ch/ref-crossing-rollingai-fde-2026-01';
    await later(250);
    assert(document.body.getAttribute('data-page') === 'reference', '新增十字路口 Rolling AI 访谈作为参考资料独立呈现');
    assert(document.querySelector('.reference-meta .authority-c'), '十字路口访谈显示 C 级证据标签');
    const crossingText = document.querySelector('#chapter-content')?.textContent || '';
    assert(crossingText.includes('数字劳动力'), '十字路口访谈保留数字劳动力部署隐喻');
    assert(crossingText.includes('业务融合、知识治理和系统对接'), '十字路口访谈保留三项撤场条件');
    assert(crossingText.includes('SOP 应被终结'), '十字路口访谈明确修正 SOP 终结论');
    assert(crossingText.includes('没有在节目内提供正式文件'), '十字路口访谈限制 OpenAI 与 Anthropic 标题叙事');
    assert(crossingText.includes('利益冲突'), '十字路口访谈保留结果分成与投后模式风险');

    dom.window.location.hash = '#/ch/ref-hardhacker-fde-cse-2026-01';
    await later(250);
    assert(document.body.getAttribute('data-page') === 'reference', '新增硬地骇客 FDE 与 CSE 讨论作为参考资料独立呈现');
    assert(document.querySelector('.reference-meta .authority-c'), '硬地骇客讨论显示 C 级证据标签');
    const hardhackerText = document.querySelector('#chapter-content')?.textContent || '';
    assert(hardhackerText.includes('FDE') && hardhackerText.includes('CSE') && hardhackerText.includes('生命周期交接'), '硬地骇客讨论保留 FDE 与 CSE 生命周期分工');
    assert(hardhackerText.includes('传统定制交付'), '硬地骇客讨论保留反重命名判断');
    assert(hardhackerText.includes('跨产品与交付'), '硬地骇客讨论保留跨产品交付权责要求');
    assert(hardhackerText.includes('数据回流必须建立授权'), '硬地骇客讨论把数据回流转化为授权规则');
    assert(hardhackerText.includes('偷数据'), '硬地骇客讨论明确处理偷数据调侃');
    assert(hardhackerText.includes('不是趋势证据'), '硬地骇客讨论限制最重要新岗位标题叙事');

    dom.window.location.hash = '#/ch/ref-aialchemy-opc-fde-2026-01';
    await later(250);
    assert(document.body.getAttribute('data-page') === 'reference', '新增 AI炼金术 OPC 与 FDE 讨论作为参考资料独立呈现');
    assert(document.querySelector('.reference-meta .authority-c'), 'AI炼金术讨论显示 C 级证据标签');
    const aialchemyText = document.querySelector('#chapter-content')?.textContent || '';
    assert(aialchemyText.includes('FDE 的阶段性宿命'), 'AI炼金术讨论保留 FDE 阶段性职能判断');
    assert(aialchemyText.includes('先找到付费者'), 'AI炼金术讨论保留付费验证原则');
    assert(aialchemyText.includes('咨询、外包'), 'AI炼金术讨论保留 FDE 与咨询外包边界');
    assert(aialchemyText.includes('组织政治'), 'AI炼金术讨论保留 AI 转型组织政治判断');
    assert(aialchemyText.includes('可塑软件'), 'AI炼金术讨论保留可塑软件与混合系统方向');
    assert(aialchemyText.includes('信息不对称'), 'AI炼金术讨论保留客户成熟度与信息差');
    assert(aialchemyText.includes('不能外推市场规模'), 'AI炼金术讨论限制下沉市场外推');

    document.getElementById('btn-search').click();
    const input = document.getElementById('search-input');
    input.value = 'FDE 与外包区别';
    input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    await later(150);
    const first = document.querySelector('.search-item');
    assert(!!first, '自然问题搜索有结果');
    assert(first?.querySelector('.source-synthesis'), '搜索优先返回综合答案');
    assert(document.querySelectorAll('.search-filter').length >= 9, '搜索支持综合、来源、参考与治理筛选');

    document.querySelector('.search-filter[data-type="report"]').click();
    await later(100);
    const reportResults = [...document.querySelectorAll('.search-item .source-chip')];
    assert(reportResults.length > 0 && reportResults.every(el => el.classList.contains('source-report')), '搜索范围筛选生效');

    dom.window.location.hash = '#/ch/01';
    await later(300);
    assert(document.body.getAttribute('data-page') === 'book', '原始书稿保持独立来源类型');
    assert(document.querySelector('#chapter-content')?.textContent.includes('FDE 的崛起'), '原始书稿完整渲染');
    assert(document.querySelector('.source-book'), '原始书稿显示来源标识');
    assert(document.querySelector('.pager .prev')?.textContent.includes('认识') || document.querySelector('.pager .prev'), '跨层上一篇导航存在');

    dom.window.location.hash = '#/ch/t01';
    await later(300);
    assert(document.body.getAttribute('data-page') === 'toolkit', '实践工具箱具有独立页面类型');
    assert(document.querySelector('#chapter-content')?.textContent.includes('生产就绪检查表'), '实践工具箱包含可复制模板');

    dom.window.location.hash = '#/ch/x01';
    await later(300);
    const extendedLink = [...document.querySelectorAll('#chapter-content a')].find(link => link.textContent.includes('FDE 全景落地实践'));
    assert(!!extendedLink && extendedLink.target === '_blank', '扩展研究已纳入站点并链接企业实践版');

    const before = document.body.getAttribute('data-theme');
    document.getElementById('btn-theme').click();
    assert(document.body.getAttribute('data-theme') !== before, '主题切换生效');
    document.getElementById('btn-font-up').click();
    assert(parseFloat(dom.window.getComputedStyle(document.documentElement).getPropertyValue('--content-font-size')) > 16, '字号调节生效');
    const relevantErrors = errors.filter(error => !/not implemented/.test(error));
    if (relevantErrors.length) console.error('JS ERRORS:', relevantErrors.join('\n'));
    assert(relevantErrors.length === 0, '无 JS 错误');
    console.log('\n--- smoke test done ---');
    process.exit(process.exitCode || 0);
  } catch (error) {
    console.error('FAIL:', error.stack || error.message);
    process.exitCode = 1;
  }
});
// 移除固定超时，由 load 事件处理完成后退出




