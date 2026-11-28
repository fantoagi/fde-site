from pathlib import Path
import re, shutil

root = Path(r'D:\fde-site')
pub = root / 'FDE全景实战_发布版.html'
opt = root / 'FDE全景实战_优化版.html'
backup = root / 'FDE全景实战_优化版_v2.4.html'
html = pub.read_text(encoding='utf-8')
shutil.copy2(pub, backup)

def require(old, label):
    if old not in html:
        raise RuntimeError(f'marker not found: {label}')

def insert_after_section_intro(text, section_id, fragment):
    pat = rf'(<section id="{re.escape(section_id)}">[\s\S]*?<p class="section-intro">[\s\S]*?</p>)'
    out, n = re.subn(pat, lambda m: m.group(1) + '\n' + fragment, text, count=1)
    if n != 1:
        raise RuntimeError(f'could not insert intro fragment: {section_id}')
    return out

def insert_before_section_end(text, section_id, fragment):
    pat = rf'(<section id="{re.escape(section_id)}">[\s\S]*?)(\n</section>)'
    out, n = re.subn(pat, lambda m: m.group(1) + '\n' + fragment + m.group(2), text, count=1)
    if n != 1:
        raise RuntimeError(f'could not append section fragment: {section_id}')
    return out

# Navigation and numbering
html = html.replace('    <a href="#sources">13 · 规范与参考资料</a>', '    <a href="#glossary">13 · 术语与缩略语</a>\n    <a href="#sources">14 · 规范与参考资料</a>')
html = html.replace('<span class="section-no">13 · SOURCE LEDGER</span>', '<span class="section-no">14 · SOURCE LEDGER</span>')
html = html.replace('资产兑现率 ARR', '资产兑现率 AIR')

# Lifecycle: PSF + field discovery
lifecycle_intro = '''  <h3 class="subhead">PSF 先于 PMF：先证明问题与方案契合，再讨论市场复制</h3>
  <p>本文采用 <strong>PSF（Problem–Solution Fit，问题—方案契合）</strong>：FDE 先判断客户的具体问题是否值得解决、能否解决、是否能被采用；只有多个客户反复出现同类 PSF，才有资格上升为 PMF 与产品路线。PSF 不是“客户说想要”，而是痛点、经济性、可行性和组织承诺同时成立。</p>
  <div class="grid-4">
    <div class="card compact"><h4>具体痛点</h4><p>明确到某类用户、某个时刻、某项任务和当前损失；“提升效率”“建设智能平台”不算问题定义。</p></div>
    <div class="card compact"><h4>经济性</h4><p>能建立可审计基线，说明时间、错误、风险、吞吐或收入影响；价值必须大于交付与持续运营成本。</p></div>
    <div class="card compact"><h4>可行性</h4><p>真实数据可达，系统接口、权限、延迟、模型能力和人工兜底足以支持最小闭环。</p></div>
    <div class="card compact"><h4>组织承诺</h4><p>有流程 Owner、Sponsor、真实用户和决策时限；无人承担变革与风险接受时，不进入 MVD。</p></div>
  </div>
  <div class="callout warn"><strong>PoC 坟墓退出规则：</strong>若无法锁定真实业务 Owner、真实数据、可量化基线、付费/生产决策人或明确的停止日期，不以“再做一个 Demo”延长项目；降级为发现任务或直接停止。</div>

  <h3 class="subhead">现场发现法：影子工作、读旧写新与五份地图</h3>
  <p>访谈只能得到组织愿意表达的流程，现场观察才能看到真实行为。FDE 应跟随用户完成实际任务，记录绕行、复制粘贴、口头确认、例外和情绪峰值；同时做到<strong>数据上兼容旧系统，架构上不复制旧系统</strong>。</p>
  <div class="table-wrap"><table>
    <thead><tr><th>现场资产</th><th>必须回答的问题</th><th>最低证据</th></tr></thead>
    <tbody>
      <tr><td>数据地图</td><td>数据从哪里来、谁拥有、哪一份被真实信任、质量和权限如何</td><td>字段样本、血缘、权威源、暗数据和访问依据</td></tr>
      <tr><td>流程地图</td><td>真实流程如何运行，时间、错误、情绪和例外集中在哪里</td><td>影子工作记录、旧输入与新输出样本、任务时间线</td></tr>
      <tr><td>组织地图</td><td>谁发起、买单、使用、否决、救火，谁是非正式知识枢纽</td><td>Sponsor、Champion、阻力方、RACI 与升级路径</td></tr>
      <tr><td>系统地图</td><td>接口、身份、网络、发布、数据同步和变更窗口的真实约束是什么</td><td>系统边界图、接口探针、发布 SLA、集成风险分级</td></tr>
      <tr><td>政治地图</td><td>方案改变谁的权力、绩效或岗位安全感，谁可能在上线后阻断采用</td><td>利益影响分析、变革叙事、受影响角色的新职责设计</td></tr>
    </tbody>
  </table></div>
  <div class="formula"><strong>读旧写新：</strong>Read legacy data and behavior → Normalize into a controlled semantic/workflow layer → Write new governed state → Keep rollback and reconciliation; 不把旧系统偶然形成的耦合永久复制进新架构。</div>'''
html = insert_after_section_intro(html, 'lifecycle', lifecycle_intro)

lifecycle_tail = '''  <h3 class="subhead">从上线到扩展：四个客户作战环</h3>
  <div class="grid-4">
    <div class="card info"><h3>激活</h3><p><strong>上线不等于被采用。</strong>用日/周级热修复消除摩擦，设计安全默认值；高风险场景先做副驾驶，再按证据逐步扩大自动执行。</p><ul class="check"><li>首个价值时刻 TTV</li><li>Champion 与培训培训师</li><li>真实任务重复使用</li></ul></div>
    <div class="card good"><h3>守住续约</h3><p>健康度同时看使用、价值、关系和商业信号；不能只看登录量。用多层支持者网络消除单点依赖，并对非核心能力采用透明的有损服务。</p><ul class="check"><li>使用与价值趋势</li><li>事故/支持负担</li><li>Sponsor 与一线关系网</li></ul></div>
    <div class="card warn"><h3>扩大收入</h3><p>扩展从已证明的工作流出发，通过内部案例、可信用户和相邻数据资产传播；每个新部门仍需独立基线，不能把一次成功机械外推。</p><ul class="check"><li>免费验证有边界</li><li>结果定价可归因</li><li>扩展假设单独过门</li></ul></div>
    <div class="card"><h3>规模复制</h3><p>把跨客户重复出现的需求沉淀为默认值、连接器、领域包、评测集和场景手册；失败模式也必须跨项目传播。</p><ul class="check"><li>跨客户传播循环</li><li>定制量逐单下降</li><li>客户具备毕业能力</li></ul></div>
  </div>
  <div class="callout"><strong>灯塔客户不是“大客户”的同义词。</strong>优先选择痛点强、数据可达、决策链短、愿意共建、能形成公开或内部证据、且问题具有跨客户复制性的客户。持续追加无边界特例、拒绝提供数据或无法做出生产决策的“需求蝗虫”，应进入范围重谈或停止机制。</div>'''
html = insert_before_section_end(html, 'lifecycle', lifecycle_tail)

# Economics: packaging, outcome pricing, graduation
economics_tail = '''  <h3 class="subhead">C. 商业包装、结果定价与客户毕业</h3>
  <div class="table-wrap"><table>
    <thead><tr><th>模式</th><th>适用条件</th><th>必须写入合同/章程</th><th>主要风险</th></tr></thead>
    <tbody>
      <tr><td>限时免费/低价验证</td><td>新场景、销售不确定性高，但数据与决策人已就绪</td><td>时间盒、单一用例、客户投入、数据责任、成功标准、转付费决策日和停止条件</td><td>无限试用、免费定制、销售把 PoV 当交付承诺</td></tr>
      <tr><td>固定实施 + 订阅/用量</td><td>范围可定义、平台能力成熟、持续价值随使用增长</td><td>实施边界、基础容量、超量阶梯、支持等级、版本和退出协助</td><td>用量惩罚采用、推理成本与报价脱钩</td></tr>
      <tr><td>结果定价</td><td>结果可测、可归因、双方可控且结算周期合理</td><td>基线、对照或归因方法、数据质量、外生变量、上限/下限、审计与争议机制</td><td>把相关性当因果；供应商承担不可控业务风险；诱导指标操纵</td></tr>
      <tr><td>战略共建</td><td>客户贡献独特数据/场景，供应商获得明确可复用产品资产</td><td>知识产权、客户专有信息、产品化权利、折扣对价、路线优先级与终止安排</td><td>以“战略客户”为名形成永久分叉</td></tr>
    </tbody>
  </table></div>
  <div class="grid-2">
    <div class="card good"><h3>客户毕业标准</h3><ul class="check"><li>客户团队可独立运行、发布、回滚和处置常见事故</li><li>Runbook、权限、监控、培训和 Owner 已转移</li><li>FDI 达到项目约定阈值，原 FDE 不再是隐性单点</li><li>剩余支持进入标准产品/服务目录，而非无限驻场</li></ul></div>
    <div class="card warn"><h3>价值蒸发检查</h3><ul class="check"><li>上线后使用是否转移到影子工具</li><li>释放工时是否真的转化为现金、吞吐或风险下降</li><li>模型、数据、流程和组织变化是否侵蚀原收益</li><li>续约讨论是否仍能由双方共同认可的证据支撑</li></ul></div>
  </div>'''
html = insert_before_section_end(html, 'economics', economics_tail)

# Operating: propagation loop + business/customer metrics
operating_intro = '''  <h3 class="subhead">跨客户传播循环：成功与失败都必须回流</h3>
  <div class="formula"><strong>现场证据</strong> → 去标识化失效模式/高频需求 → 场景手册与 Productization RFC → 产品默认值、连接器、领域包、评测集 → 下一客户更快部署 → 新证据回流</div>
  <div class="grid-3">
    <div class="card compact"><h4>信任红利</h4><p>把已验证结果转化为客户内部案例、同角色用户证言和可审计演示；不得用未经授权的客户数据或品牌。</p></div>
    <div class="card compact"><h4>组织政治</h4><p>扩展前重画组织与政治地图。新的部门意味着新的预算、否决权、绩效冲突和风险接受人。</p></div>
    <div class="card compact"><h4>产品内传播</h4><p>优先用模板、共享工作流、协作审批、可解释结果和自助发现形成自然扩散，不用强制开账号制造虚假采用。</p></div>
  </div>'''
html = insert_after_section_intro(html, 'operating', operating_intro)

operating_tail = '''  <h3 class="subhead">商业与客户健康指标：与交付效率配套阅读</h3>
  <div class="table-wrap"><table>
    <thead><tr><th>指标</th><th>推荐定义</th><th>为什么重要</th><th>口径纪律</th></tr></thead>
    <tbody>
      <tr><td>TTV</td><td>从项目正式启动到目标用户首次完成可验证价值任务的时间</td><td>揭示采购、数据、集成、产品和采用的综合摩擦</td><td>同时报告客户等待时间与供应商工程时间</td></tr>
      <tr><td>客户健康度</td><td>使用、价值、关系、商业与风险信号的组合评分</td><td>比单一登录量更早识别续约风险</td><td>权重应按场景校准；分数必须绑定干预动作和 Owner</td></tr>
      <tr><td>NRR / GRR</td><td>NRR 含扩容与降级；GRR 不含扩容，只看存量保有</td><td>分别衡量扩展能力与基本留存质量</td><td>与客户数、合同类型和一次性服务收入分开披露</td></tr>
      <tr><td>交付贡献毛利</td><td>客户收入减完整增量 COGS 后的比例</td><td>判断增长来自产品杠杆还是新增人力</td><td>必须纳入差旅、云/推理、支持、返工和客户特有开发</td></tr>
      <tr><td>CAC 回收期</td><td>获客与售前/免费验证成本 ÷ 合同贡献毛利</td><td>检验灯塔客户和验证模式是否可持续</td><td>免费 PoV、渠道分成和高管售前投入不能隐去</td></tr>
      <tr><td>LTV/CAC</td><td>风险调整后的客户终身贡献毛利 ÷ 完整 CAC</td><td>连接续约、扩展、交付成本和获客效率</td><td>不要用乐观续约年限和收入总额替代贡献毛利</td></tr>
      <tr><td>支持者覆盖</td><td>客户内活跃 Champion/Sponsor 的数量、层级和职能分布</td><td>识别单点关系风险与内部传播能力</td><td>“通讯录人数”不算覆盖，必须有实际行为证据</td></tr>
      <tr><td>团队续航</td><td>差旅、值班、事故负荷、倦怠和关键人员集中度</td><td>防止规模化建立在透支 FDE 身上</td><td>与人均收入、并发项目数和离职率联合分析</td></tr>
    </tbody>
  </table></div>
  <p class="small">这些指标没有跨行业通用的单一“及格线”。应按合同结构、客户阶段、场景风险和平台成熟度建立本组织基线，并观察趋势、分布和相互约束。</p>'''
html = insert_before_section_end(html, 'operating', operating_tail)

# Ethics in antipatterns
ethics = '''  <h3 class="subhead">FDE 职业道德六条底线</h3>
  <div class="grid-3">
    <div class="card compact"><h4>客户数据主权</h4><p>默认最小权限、最小复制、最小保留；未经明确授权，不进入模型训练、案例、演示或其他客户环境。</p></div>
    <div class="card compact"><h4>如实报告结果</h4><p>同步呈现失败、反证、置信区间和未实现收益；不把上线、相关性或精选样本包装成价值兑现。</p></div>
    <div class="card compact"><h4>不制造依赖</h4><p>不得故意保留黑箱、专属账号或口头知识；交付目标包括客户可独立运行、变更和恢复。</p></div>
    <div class="card compact"><h4>正视人员影响</h4><p>把岗位变化、技能迁移、申诉和人工覆盖纳入设计，不把被影响员工简单视为成本项或阻力。</p></div>
    <div class="card compact"><h4>对不该做的事说不</h4><p>面对越权监控、来源不明数据、规避审批或高风险自动决策要求，必须拒绝、降级或升级处理。</p></div>
    <div class="card compact"><h4>不透支行业信用</h4><p>明确能力边界、模型不确定性与责任归属；FDE 的一次夸大可能成为客户对整个 AI 行业的判断。</p></div>
  </div>
  <div class="callout warn"><strong>人在回路不是免责按钮。</strong>审批疲劳会使人工复核形式化；HITL 必须配合风险分层、可解释证据、合理频率、抽检和覆盖权限，而不是把所有责任推给最后一次点击。</div>'''
html = insert_before_section_end(html, 'antipatterns', ethics)

# Glossary section
glossary = '''<section id="glossary">
  <span class="section-no">13 · GLOSSARY</span>
  <h2 class="section-title">术语与缩略语</h2>
  <p class="section-intro">术语表采用本文语境定义，并标明常见误区。英文缩写在不同行业可能重名，项目章程和指标字典必须固定本项目口径。</p>
  <div class="table-wrap"><table>
    <thead><tr><th>术语</th><th>英文全称</th><th>本文定义</th><th>使用边界 / 常见误区</th><th>对应章节</th></tr></thead>
    <tbody>
      <tr><td>FDE</td><td>Forward Deployed Engineer</td><td>在客户真实环境中对业务结果、生产交付和产品反馈闭环负责的工程角色</td><td>不是驻场外包、售前顾问或纯项目经理的新名称</td><td><a href="#role">角色</a></td></tr>
      <tr><td>PSF</td><td>Problem–Solution Fit</td><td>具体问题与可交付方案在痛点、经济性、可行性和组织承诺上的契合</td><td>本文不采用 Product–Service Fit 的同名解释；不要与 PMF 混用</td><td><a href="#lifecycle">阶段门</a></td></tr>
      <tr><td>PMF</td><td>Product–Market Fit</td><td>产品能力与可重复市场需求的契合</td><td>单个客户成功只证明 PSF，不自动证明 PMF</td><td><a href="#operating">规模化</a></td></tr>
      <tr><td>ICP</td><td>Ideal Customer Profile</td><td>最适合当前产品与交付能力的客户画像</td><td>不只看行业和规模，还要看数据、决策链、痛点和复制性</td><td><a href="#lifecycle">G0</a></td></tr>
      <tr><td>Lighthouse Customer</td><td>灯塔客户</td><td>能共同验证价值并形成可信传播与复用资产的早期客户</td><td>不等于最大客户或最有名客户</td><td><a href="#lifecycle">G0</a></td></tr>
      <tr><td>Sponsor</td><td>Executive Sponsor</td><td>拥有预算、优先级和风险接受权的项目支持者</td><td>仅有口头支持、无决策权限不算 Sponsor</td><td><a href="#role">组织</a></td></tr>
      <tr><td>Champion</td><td>Adoption Champion</td><td>推动真实使用、培训、反馈和组织扩散的客户内部支持者</td><td>不等于项目联络人；必须有可观察的推动行为</td><td><a href="#lifecycle">激活</a></td></tr>
      <tr><td>Pod</td><td>Delivery Pod</td><td>围绕客户结果组织的跨职能小队</td><td>责任可协同但不可模糊最终 Owner</td><td><a href="#role">组织</a></td></tr>
      <tr><td>PoC</td><td>Proof of Concept</td><td>验证某项技术是否可能成立</td><td>通常不证明生产价值、采用或经济性</td><td><a href="#lifecycle">阶段门</a></td></tr>
      <tr><td>PoV</td><td>Proof of Value</td><td>在约定范围内验证业务价值、采用和交付可行性</td><td>必须有基线、成功标准、客户义务和停止条件</td><td><a href="#lifecycle">G2</a></td></tr>
      <tr><td>MVD</td><td>Minimum Valuable Deployment</td><td>进入真实工作流的最小价值闭环</td><td>不是功能缩水 Demo；必须使用真实数据、用户和权限</td><td><a href="#lifecycle">G3</a></td></tr>
      <tr><td>TTV</td><td>Time to Value</td><td>从正式启动到目标用户首次完成可验证价值任务的时间</td><td>不能只统计供应商编码时长</td><td><a href="#operating">指标</a></td></tr>
      <tr><td>PRR</td><td>Production Readiness Review</td><td>生产就绪评审</td><td>不是一次会议；必须由安全、可靠性、成本和回滚证据支撑</td><td><a href="#evals">生产门</a></td></tr>
      <tr><td>SLO / SLA</td><td>Service Level Objective / Agreement</td><td>内部服务目标 / 对外服务承诺</td><td>SLO 用于工程控制，SLA 涉及合同后果，二者不可互换</td><td><a href="#evals">运行</a></td></tr>
      <tr><td>Evals</td><td>Evaluations</td><td>对任务质量、安全、控制有效性和运行表现的持续评测体系</td><td>不等于上线前跑一次准确率</td><td><a href="#evals">Evals</a></td></tr>
      <tr><td>Golden Set</td><td>黄金评测集</td><td>经业务与风险方确认、具有版本的代表性任务与期望结果集合</td><td>必须覆盖难例、负例和高损失例，不能只含成功样本</td><td><a href="#evals">评测</a></td></tr>
      <tr><td>Veto Gate</td><td>一票否决门</td><td>触发后必须停止发布或运行的风险门禁</td><td>不能被平均分、管理承诺或“先上线再观察”抵消</td><td><a href="#evals">风险门</a></td></tr>
      <tr><td>Assurance Case</td><td>保障论证</td><td>用主张—证据—反证—残余风险结构说明系统为何可接受</td><td>不是免责声明或材料堆积</td><td><a href="#evals">放行证据</a></td></tr>
      <tr><td>RAG</td><td>Retrieval-Augmented Generation</td><td>检索增强生成</td><td>解决上下文获取，不替代权限、事务、业务规则或事实责任</td><td><a href="#architecture">架构</a></td></tr>
      <tr><td>Agent</td><td>AI Agent</td><td>围绕目标选择步骤、调用工具并维护状态的系统</td><td>高影响动作必须有权限、策略、审计和必要的人审</td><td><a href="#architecture">架构</a></td></tr>
      <tr><td>MCP</td><td>Model Context Protocol</td><td>模型/Agent 与工具、资源交互的协议</td><td>协议本身不是租户隔离或安全边界</td><td><a href="#implementation">实现</a></td></tr>
      <tr><td>Ontology</td><td>本体 / 业务对象语义层</td><td>定义对象、关系、动作、策略和业务语义</td><td>不是所有项目的前置条件，避免本体最大主义</td><td><a href="#architecture">架构</a></td></tr>
      <tr><td>RLS</td><td>Row-Level Security</td><td>数据库行级安全策略</td><td>必须结合可信身份、事务上下文和最小权限角色</td><td><a href="#implementation">实现</a></td></tr>
      <tr><td>HITL</td><td>Human in the Loop</td><td>人在关键决策、复核或接管环节参与</td><td>不是责任转移机制；须防审批疲劳</td><td><a href="#evals">风险控制</a></td></tr>
      <tr><td>RACI</td><td>Responsible, Accountable, Consulted, Informed</td><td>责任分配矩阵</td><td>Accountable 必须唯一且具备实际授权</td><td><a href="#role">组织</a></td></tr>
      <tr><td>RFC</td><td>Request for Comments</td><td>产品化、架构或重大变更提案</td><td>必须记录预期复用、成本、风险、Owner 和复盘时间</td><td><a href="#operating">产品化</a></td></tr>
      <tr><td>NRR / GRR</td><td>Net / Gross Revenue Retention</td><td>净收入留存 / 毛收入留存</td><td>NRR 含扩容，GRR 不含；不要混入一次性项目收入</td><td><a href="#operating">商业指标</a></td></tr>
      <tr><td>CAC / LTV</td><td>Customer Acquisition Cost / Lifetime Value</td><td>获客成本 / 客户终身价值</td><td>FDE 的免费验证和重售前投入必须计入 CAC；LTV 用贡献毛利而非收入</td><td><a href="#operating">商业指标</a></td></tr>
      <tr><td>CSER</td><td>Customer-Specific Effort Ratio</td><td>客户专有适配工时占总交付工时的比例</td><td>越低通常越可复制，但不能以牺牲必要行业控制为代价</td><td><a href="#scale-metrics">规模指标</a></td></tr>
      <tr><td>RDS</td><td>Reusable Delivery Share</td><td>按基准工时加权的可复用交付占比</td><td>不使用代码行数替代工作包价值</td><td><a href="#scale-metrics">规模指标</a></td></tr>
      <tr><td>RTR / RL</td><td>Replication Time Reduction / Reuse Leverage</td><td>复制周期下降率 / 复用杠杆</td><td>比较前必须归一化范围、风险和客户等待</td><td><a href="#scale-metrics">规模指标</a></td></tr>
      <tr><td>AD / FDI</td><td>Adoption Depth / FDE Dependency Index</td><td>采用深度 / FDE 依赖指数</td><td>登录不等于采用；FDI 越低越好</td><td><a href="#scale-metrics">规模指标</a></td></tr>
      <tr><td>AIR</td><td>Asset Impact Realization</td><td>产品化资产实际兑现节省与 RFC 预测节省之比</td><td>特意不用 ARR，避免与 Annual Recurring Revenue 混淆</td><td><a href="#scale-metrics">规模指标</a></td></tr>
      <tr><td>ARR</td><td>Annual Recurring Revenue</td><td>年度经常性收入</td><td>本文仅按 SaaS 通用含义使用，不再表示资产兑现率</td><td><a href="#economics">商业模型</a></td></tr>
      <tr><td>SBOM</td><td>Software Bill of Materials</td><td>软件物料清单</td><td>需与制品签名、镜像 digest、漏洞和许可证证据配套</td><td><a href="#implementation">实现</a></td></tr>
    </tbody>
  </table></div>
</section>

'''
html = html.replace('<section id="sources">', glossary + '<section id="sources">', 1)

# Source reading map and enhanced FDE source entry
source_intro = '  <p class="section-intro">以下资料用于支持技术规范、治理原则、行业适用性和公开实践。具体项目应固定所采用的规范版本，并定期复核法规、标准和外部依赖。链接核验日期为 2026-08-18。</p>'
reading_map = source_intro + '''
  <h3 class="subhead">FDE Guidance Book 定向阅读</h3>
  <div class="grid-3">
    <div class="card compact"><h4>角色、发现与赢单</h4><p><a href="https://github.com/fantoagi/FDE-the-Guidance-Book-of-Forward-Deployed-Engineer/blob/main/01-%E7%AC%AC1%E7%AB%A0-FDE%E7%9A%84%E5%B4%9B%E8%B5%B7.md" target="_blank" rel="noopener">第 1 章：FDE 的崛起</a><br><a href="https://github.com/fantoagi/FDE-the-Guidance-Book-of-Forward-Deployed-Engineer/blob/main/02-%E7%AC%AC2%E7%AB%A0-%E8%A7%A3%E5%86%B3%E6%AD%A3%E7%A1%AE%E7%9A%84%E9%97%AE%E9%A2%98.md" target="_blank" rel="noopener">第 2 章：解决正确的问题</a><br><a href="https://github.com/fantoagi/FDE-the-Guidance-Book-of-Forward-Deployed-Engineer/blob/main/03-%E7%AC%AC3%E7%AB%A0-%E8%B5%A2%E5%BE%97%E5%AE%A2%E6%88%B7.md" target="_blank" rel="noopener">第 3 章：赢得客户</a></p></div>
    <div class="card compact"><h4>激活、续约与扩展</h4><p><a href="https://github.com/fantoagi/FDE-the-Guidance-Book-of-Forward-Deployed-Engineer/blob/main/04-%E7%AC%AC4%E7%AB%A0-%E6%BF%80%E6%B4%BB%E9%83%A8%E7%BD%B2.md" target="_blank" rel="noopener">第 4 章：激活部署</a><br><a href="https://github.com/fantoagi/FDE-the-Guidance-Book-of-Forward-Deployed-Engineer/blob/main/05-%E7%AC%AC5%E7%AB%A0-%E5%AE%88%E4%BD%8F%E7%BB%AD%E7%BA%A6.md" target="_blank" rel="noopener">第 5 章：守住续约</a><br><a href="https://github.com/fantoagi/FDE-the-Guidance-Book-of-Forward-Deployed-Engineer/blob/main/06-%E7%AC%AC6%E7%AB%A0-%E6%89%A9%E5%A4%A7%E6%94%B6%E5%85%A5.md" target="_blank" rel="noopener">第 6 章：扩大收入</a></p></div>
    <div class="card compact"><h4>复制、伦理与指标</h4><p><a href="https://github.com/fantoagi/FDE-the-Guidance-Book-of-Forward-Deployed-Engineer/blob/main/07-%E7%AC%AC7%E7%AB%A0-%E8%A7%84%E6%A8%A1%E5%8C%96%E5%A4%8D%E5%88%B6.md" target="_blank" rel="noopener">第 7 章：规模化复制</a><br><a href="https://github.com/fantoagi/FDE-the-Guidance-Book-of-Forward-Deployed-Engineer/blob/main/09-%E5%90%8E%E8%AE%B0-FDE%E7%9A%84%E8%81%8C%E4%B8%9A%E9%81%93%E5%BE%B7.md" target="_blank" rel="noopener">后记：职业道德</a><br><a href="https://github.com/fantoagi/FDE-the-Guidance-Book-of-Forward-Deployed-Engineer/blob/main/10-%E9%99%84%E5%BD%95A-FDE%E5%BA%94%E5%BD%93%E5%85%B3%E6%B3%A8%E7%9A%84%E5%B8%B8%E7%94%A8%E6%8C%87%E6%A0%87.md" target="_blank" rel="noopener">附录 A：常用指标</a><br><a href="https://github.com/fantoagi/FDE-the-Guidance-Book-of-Forward-Deployed-Engineer/blob/main/12-%E9%99%84%E5%BD%95C-%E5%85%A8%E4%B9%A6%E6%A1%88%E4%BE%8B%E7%B4%A2%E5%BC%95%E4%B8%8E%E8%B5%84%E6%96%99%E5%87%BA%E5%A4%84.md" target="_blank" rel="noopener">附录 C：案例与出处</a></p></div>
  </div>'''
html = html.replace(source_intro, reading_map, 1)
old_s01 = '<div class="source"><div class="source-id">S01</div><div><h4><span class="badge ev-d">D/B 混合</span> FDE Guidance Book</h4><p><a href="https://github.com/xdash/FDE-the-Guidance-Book-of-Forward-Deployed-Engineer" target="_blank" rel="noopener">GitHub 仓库</a>。覆盖客户发现、方案赢取、激活采用、续约扩张与规模化等 FDE 实践主题；用于方法与工具参考，具体案例和强事实结论应结合对应一级资料。</p></div></div>'
new_s01 = '<div class="source"><div class="source-id">S01</div><div><h4><span class="badge ev-d">D/B 混合</span> FDE Guidance Book</h4><p><a href="https://github.com/fantoagi/FDE-the-Guidance-Book-of-Forward-Deployed-Engineer" target="_blank" rel="noopener">用户提供的 GitHub Fork</a> · <a href="https://github.com/xdash/FDE-the-Guidance-Book-of-Forward-Deployed-Engineer" target="_blank" rel="noopener">上游仓库</a>。覆盖 FDE 角色、PSF、现场发现、灯塔客户、激活、续约、扩展、规模复制、职业道德与指标；用于综合方法论和案例索引，关键事实与监管结论仍回到对应一级资料核验。</p></div></div>'
if old_s01 not in html:
    raise RuntimeError('S01 exact marker missing')
html = html.replace(old_s01, new_s01, 1)

# Keep title and description clean while reflecting expanded scope
html = html.replace('基于 FDE Guidance Book、官方技术资料与中国现行法规重构的企业级 Forward Deployed Engineer 全生命周期落地方法论。', '覆盖问题发现、客户激活、生产治理、商业化、规模复制与中国本土实践的企业级 Forward Deployed Engineer 全生命周期方法论。')

pub.write_text(html, encoding='utf-8', newline='\n')
opt.write_text(html, encoding='utf-8', newline='\n')
print(f'updated {pub} ({pub.stat().st_size} bytes)')
print(f'updated {opt} ({opt.stat().st_size} bytes)')
print(f'backup  {backup} ({backup.stat().st_size} bytes)')
