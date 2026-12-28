"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";

type Status = "执行中" | "待跟进" | "有风险" | "已完成";
type ItemStatus = "待处理" | "进行中" | "已完成" | "已逾期";

type ActionItem = {
  id: string;
  title: string;
  owner: "我方" | "客户";
  due: string;
  status: ItemStatus;
  evidence: string;
};

type Goal = {
  title: string;
  target: string;
  progress: number;
  status: string;
};

type TimelineItem = {
  date: string;
  title: string;
  detail: string;
  type: "message" | "delivery" | "risk";
};

type Client = {
  id: string;
  name: string;
  initials: string;
  color: string;
  role: string;
  stage: Status;
  temperature: string;
  lastContact: string;
  nextFollowup: string;
  source: string;
  summary: string;
  tags: string[];
  motivations: string[];
  communication: string;
  concerns: string[];
  blockers: string[];
  confidence: number;
  commitments: ActionItem[];
  goals: Goal[];
  timeline: TimelineItem[];
};

const seedClients: Client[] = [
  {
    id: "lin-xiaoyu",
    name: "林晓宇",
    initials: "林",
    color: "#6d5dfc",
    role: "知识付费创业者 · 杭州",
    stage: "执行中",
    temperature: "高意向",
    lastContact: "今天 10:24",
    nextFollowup: "明天 14:00",
    source: "微信 · 1,284 条消息",
    summary: "正从个人顾问转型为标准化陪跑产品。意愿强、行动快，但容易在内容选题和交付细节间反复，需要用小步验证替代一次性做完整产品。当前最关心首批 10 位种子用户的转化与交付体验。",
    tags: ["结果导向", "决策快", "易焦虑", "需要确定感"],
    motivations: ["建立不依赖本人时间的收入结构", "用真实案例验证个人方法论", "在 8 月前跑通首期陪跑营"],
    communication: "偏好结论先行和可执行清单；语音沟通效率高，长篇理论会降低耐心。遇到不确定性时需要明确下一步和验收标准。",
    concerns: ["招不到足够精准的首批用户", "产品承诺过重导致交付失控"],
    blockers: ["内容定位仍在摇摆", "缺少统一的客户反馈收集方式"],
    confidence: 92,
    commitments: [
      { id: "c1", title: "交付首期陪跑营定位诊断模板", owner: "我方", due: "7月23日", status: "进行中", evidence: "7月18日：我会周三前把诊断模板初版给你。" },
      { id: "c2", title: "审核 3 条招募短视频脚本", owner: "我方", due: "7月22日", status: "待处理", evidence: "7月20日：三条脚本发来，我统一帮你过一遍。" },
      { id: "c3", title: "整理种子用户访谈问题", owner: "客户", due: "7月24日", status: "进行中", evidence: "7月19日：我先把之前用户问得最多的问题整理出来。" },
    ],
    goals: [
      { title: "首期种子用户招募", target: "10 人", progress: 60, status: "已锁定 6 人" },
      { title: "陪跑产品标准化", target: "完成 V1", progress: 42, status: "定位已确认" },
      { title: "内容获客验证", target: "14 天 / 20 条", progress: 35, status: "已发布 7 条" },
    ],
    timeline: [
      { date: "今天 10:24", title: "客户确认招募页方向", detail: "认为“从咨询到产品化”的表达更贴近目标用户。", type: "message" },
      { date: "7月20日", title: "识别到新的交付风险", detail: "客户想同时增加社群、直播和一对一复盘，建议先冻结范围。", type: "risk" },
      { date: "7月18日", title: "完成产品定位共创", detail: "确定首期聚焦已有咨询经验、月收入 2–5 万的个体顾问。", type: "delivery" },
    ],
  },
  {
    id: "zhou-qing",
    name: "周晴",
    initials: "周",
    color: "#ec8b62",
    role: "健身工作室主理人 · 上海",
    stage: "待跟进",
    temperature: "中意向",
    lastContact: "昨天 21:16",
    nextFollowup: "今天 18:00",
    source: "微信 · 436 条消息",
    summary: "希望通过短视频降低获客成本，已有稳定老客但内容持续性不足。更相信案例和数据，需要先看到低风险的小规模验证。",
    tags: ["谨慎决策", "重视口碑", "时间紧"],
    motivations: ["降低大众点评依赖", "形成教练个人IP矩阵"],
    communication: "适合用案例、数字和时间表沟通，避免抽象承诺。",
    concerns: ["拍摄占用教练时间", "短视频无法带来有效线索"],
    blockers: ["尚未确定出镜教练"],
    confidence: 87,
    commitments: [
      { id: "c4", title: "发送 14 天内容测试方案", owner: "我方", due: "今天", status: "已完成", evidence: "昨天：晚上我把测试方案发你。" },
      { id: "c5", title: "确认两位出镜教练", owner: "客户", due: "7月23日", status: "待处理", evidence: "昨天：我回去跟两个教练聊一下。" },
    ],
    goals: [{ title: "14 天获客测试", target: "30 条有效线索", progress: 15, status: "准备素材" }],
    timeline: [{ date: "昨天 21:16", title: "确认测试预算", detail: "愿意先投入小额预算验证两类选题。", type: "message" }],
  },
  {
    id: "chen-mo",
    name: "陈默",
    initials: "陈",
    color: "#3da98b",
    role: "企业培训顾问 · 深圳",
    stage: "有风险",
    temperature: "需挽回",
    lastContact: "3 天前",
    nextFollowup: "已逾期 1 天",
    source: "微信 · 962 条消息",
    summary: "原计划将线下课程转为企业内训产品，但连续两次推迟材料提交。可能不是意愿不足，而是现有项目挤占精力，需要重新缩小任务。",
    tags: ["专业度高", "完美主义", "进度风险"],
    motivations: ["形成可复制的企业培训方案"],
    communication: "需要尊重其专业判断，用协商式语言拆小任务。",
    concerns: ["产品不够成熟会影响个人品牌"],
    blockers: ["客户项目并行", "对初版质量要求过高"],
    confidence: 81,
    commitments: [
      { id: "c6", title: "发送课程结构样例", owner: "客户", due: "7月19日", status: "已逾期", evidence: "7月15日：周五前把原来的课纲整理给你。" },
    ],
    goals: [{ title: "企业内训产品 V1", target: "8月上线", progress: 25, status: "进度落后" }],
    timeline: [{ date: "3 天前", title: "未按计划提交课纲", detail: "建议下次只要求提供 1 份最满意的旧课纲。", type: "risk" }],
  },
  {
    id: "wang-yiran",
    name: "王一然",
    initials: "王",
    color: "#4c8bdc",
    role: "独立设计师 · 北京",
    stage: "已完成",
    temperature: "可转介绍",
    lastContact: "7月12日",
    nextFollowup: "8月1日",
    source: "微信 · 718 条消息",
    summary: "已完成从接单制到品牌顾问服务的产品升级，结果达到预期，近期适合做成果复盘并邀请转介绍。",
    tags: ["高配合度", "审美驱动", "可转介绍"],
    motivations: ["提升客单价与专业影响力"],
    communication: "偏好视觉化表达与留白，给方案时提供两个清晰方向即可。",
    concerns: [],
    blockers: [],
    confidence: 94,
    commitments: [],
    goals: [{ title: "品牌顾问产品升级", target: "完成", progress: 100, status: "已完成" }],
    timeline: [{ date: "7月12日", title: "项目结项", detail: "新服务已签下首位 3.6 万元客户。", type: "delivery" }],
  },
];

const statusOrder: ItemStatus[] = ["待处理", "进行中", "已完成"];

export default function Home() {
  const [clients, setClients] = useState<Client[]>(seedClients);
  const [selectedId, setSelectedId] = useState(seedClients[0].id);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("AI复盘");
  const [isImportOpen, setImportOpen] = useState(false);
  const [chatText, setChatText] = useState("");
  const [fileName, setFileName] = useState("");
  const [consent, setConsent] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [toast, setToast] = useState("");
  const [authState, setAuthState] = useState<"checking" | "locked" | "active">("checking");
  const [activationCode, setActivationCode] = useState("");
  const [activationError, setActivationError] = useState("");
  const [activating, setActivating] = useState(false);
  const [modelStatus, setModelStatus] = useState<{ configured: boolean; model: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/auth/session", { cache: "no-store" })
      .then((response) => response.json())
      .then((result: { activated?: boolean }) => setAuthState(result.activated ? "active" : "locked"))
      .catch(() => setAuthState("locked"));
  }, []);

  useEffect(() => {
    if (authState !== "active") return;
    fetch("/api/model/status", { cache: "no-store" })
      .then((response) => response.json())
      .then((result: { configured?: boolean; model?: string }) => setModelStatus({ configured: Boolean(result.configured), model: result.model || "未配置" }))
      .catch(() => setModelStatus({ configured: false, model: "未配置" }));
  }, [authState]);

  const selected = clients.find((client) => client.id === selectedId) ?? clients[0];
  const filteredClients = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return clients;
    return clients.filter((client) => `${client.name}${client.role}${client.tags.join("")}`.toLowerCase().includes(keyword));
  }, [clients, search]);

  const outstanding = selected.commitments.filter((item) => item.status !== "已完成").length;
  const overallProgress = selected.goals.length
    ? Math.round(selected.goals.reduce((sum, goal) => sum + goal.progress, 0) / selected.goals.length)
    : 0;

  function flash(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setChatText(await file.text());
  }

  function updateCommitment(itemId: string) {
    setClients((current) => current.map((client) => {
      if (client.id !== selected.id) return client;
      return {
        ...client,
        commitments: client.commitments.map((item) => {
          if (item.id !== itemId || item.status === "已逾期") return item;
          const next = statusOrder[(statusOrder.indexOf(item.status) + 1) % statusOrder.length];
          return { ...item, status: next };
        }),
      };
    }));
    flash("进度已更新");
  }

  async function analyzeChat() {
    if (!chatText.trim() || !consent) return;
    setAnalyzing(true);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: chatText, customerName: selected.name }),
      });
      const result = await response.json() as { profile?: Partial<Client>; model?: string; message?: string };
      if (!response.ok || !result.profile) throw new Error(result.message || "大模型分析失败，请稍后重试");
      const merged: Client = {
        ...selected,
        ...result.profile,
        id: selected.id,
        name: result.profile.name || selected.name,
        initials: (result.profile.name || selected.name).slice(0, 1),
        source: `微信导入 · ${fileName || "粘贴文本"}`,
        lastContact: "刚刚导入",
      };
      setClients((current) => current.map((client) => client.id === selected.id ? merged : client));
      void fetch("/api/profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(merged),
      });
      setImportOpen(false);
      setChatText("");
      setFileName("");
      setConsent(false);
      flash(`AI 复盘已生成${result.model ? ` · ${result.model}` : ""}`);
    } catch (error) {
      flash(error instanceof Error ? error.message : "大模型分析失败，请稍后重试");
    } finally {
      setAnalyzing(false);
    }
  }

  async function activate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activationCode.trim()) return;
    setActivating(true);
    setActivationError("");
    try {
      const response = await fetch("/api/auth/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: activationCode }),
      });
      if (!response.ok) throw new Error("invalid");
      setAuthState("active");
      setActivationCode("");
    } catch {
      setActivationError("激活码不正确，请检查后重试");
    } finally {
      setActivating(false);
    }
  }

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthState("locked");
  }

  if (authState !== "active") {
    return (
      <main className="activation-shell">
        <section className="activation-brand-panel">
          <div className="activation-brand">
            <div className="brand-mark"><span /><span /></div>
            <div><strong>续聊</strong><small>AI 会话管家</small></div>
          </div>
          <div className="activation-promise">
            <span className="activation-kicker">CONSULTANT WORKSPACE</span>
            <h1>每次跟进，<br />都带着完整上下文</h1>
            <p>从微信会话中提炼客户画像、双方承诺、交付目标和最新进度。</p>
            <div className="activation-preview" aria-hidden="true">
              <div className="preview-head"><i /><span /><b /></div>
              <div className="preview-grid"><span /><span /><span /></div>
              <div className="preview-progress"><i /></div>
            </div>
          </div>
          <div className="activation-trust"><span>◎</span> 原始聊天不落库 · 仅保存结构化业务字段</div>
        </section>
        <section className="activation-form-panel">
          <div className="activation-card">
            {authState === "checking" ? (
              <div className="auth-checking"><i /><strong>正在确认设备授权…</strong></div>
            ) : (
              <>
                <span className="lock-mark">⌁</span>
                <h2>激活团队工作台</h2>
                <p>输入管理员提供的团队激活码。本设备激活后，30 天内无需重复输入。</p>
                <form onSubmit={activate}>
                  <label htmlFor="activation-code">团队激活码</label>
                  <input id="activation-code" autoFocus autoComplete="one-time-code" spellCheck={false} placeholder="XL-XXXX-XXXX" value={activationCode} onChange={(event) => { setActivationCode(event.target.value.toUpperCase()); setActivationError(""); }} />
                  {activationError && <span className="activation-error">{activationError}</span>}
                  <button disabled={!activationCode.trim() || activating}>{activating ? <><i /> 正在激活…</> : <>进入工作台 <span>→</span></>}</button>
                </form>
                <div className="activation-help"><span>没有激活码？</span><p>联系团队管理员获取。请勿在公开群聊中转发激活码。</p></div>
              </>
            )}
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><span /><span /></div>
          <div><strong>续聊</strong><small>AI 会话管家</small></div>
        </div>

        <button className="import-button" onClick={() => setImportOpen(true)}>
          <span className="plus">＋</span> 导入微信聊天记录
        </button>

        <label className="search-box">
          <span>⌕</span>
          <input aria-label="搜索客户" placeholder="搜索客户、标签…" value={search} onChange={(event) => setSearch(event.target.value)} />
          <kbd>⌘ K</kbd>
        </label>

        <div className="list-heading"><span>客户</span><span>{filteredClients.length}</span></div>
        <div className="client-list">
          {filteredClients.map((client) => (
            <button key={client.id} className={`client-row ${client.id === selected.id ? "active" : ""}`} onClick={() => setSelectedId(client.id)}>
              <span className="avatar" style={{ background: client.color }}>{client.initials}</span>
              <span className="client-copy">
                <span className="client-line"><strong>{client.name}</strong><small>{client.lastContact}</small></span>
                <span className="client-line"><em className={`stage stage-${client.stage}`}>{client.stage}</em><small>{client.nextFollowup}</small></span>
              </span>
            </button>
          ))}
        </div>

        <div className="sidebar-footer">
          <span className="avatar mini">顾</span>
          <div><strong>顾问工作台</strong><small>数据仅团队可见</small></div>
          <button aria-label="退出工作台" title="退出工作台" onClick={signOut}>退出</button>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div className="crumb"><span>客户管理</span><b>/</b><strong>{selected.name}</strong></div>
          <div className="top-actions">
            <span className={`sync-state ${modelStatus && !modelStatus.configured ? "pending" : ""}`} title={modelStatus?.model}>{modelStatus?.configured ? <><i /> AI 已连接</> : <><i /> AI 待配置</>}</span>
            <button className="icon-button" aria-label="提醒">♢<span className="notification" /></button>
            <button className="outline-button" onClick={() => flash("跟进提醒已创建")}>设为今日跟进</button>
          </div>
        </header>

        <div className="content-scroll">
          <section className="profile-hero">
            <div className="profile-main">
              <span className="avatar hero-avatar" style={{ background: selected.color }}>{selected.initials}</span>
              <div>
                <div className="name-row"><h1>{selected.name}</h1><span className={`stage stage-${selected.stage}`}>{selected.stage}</span></div>
                <p>{selected.role} <span>·</span> {selected.temperature}</p>
                <div className="tags">{selected.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
              </div>
            </div>
            <div className="hero-metrics">
              <div><small>整体进度</small><strong>{overallProgress}%</strong><span className="mini-progress"><i style={{ width: `${overallProgress}%` }} /></span></div>
              <div><small>待完成事项</small><strong>{outstanding}</strong><span>我方 + 客户</span></div>
              <div><small>下次跟进</small><strong>{selected.nextFollowup}</strong><span>已加入提醒</span></div>
            </div>
          </section>

          <nav className="tabs" aria-label="客户详情">
            {["AI复盘", "原始会话", "交付记录"].map((tabName) => (
              <button key={tabName} className={activeTab === tabName ? "active" : ""} onClick={() => setActiveTab(tabName)}>{tabName}</button>
            ))}
            <span>更新于 12 分钟前 · {selected.source}</span>
          </nav>

          {activeTab === "AI复盘" && (
            <div className="dashboard-grid">
              <div className="main-column">
                <section className="panel summary-panel">
                  <div className="panel-title">
                    <div><span className="ai-icon">✦</span><h2>30 秒会前简报</h2></div>
                    <span className="confidence">AI 置信度 {selected.confidence}%</span>
                  </div>
                  <p className="summary-text">{selected.summary}</p>
                  <div className="brief-grid">
                    <div><small>核心驱动力</small><ul>{selected.motivations.map((item) => <li key={item}>{item}</li>)}</ul></div>
                    <div><small>沟通偏好</small><p>{selected.communication}</p></div>
                    <div><small>主要顾虑</small><ul>{selected.concerns.length ? selected.concerns.map((item) => <li key={item}>{item}</li>) : <li>暂无明显顾虑</li>}</ul></div>
                    <div><small>当前卡点</small><ul>{selected.blockers.length ? selected.blockers.map((item) => <li key={item}>{item}</li>) : <li>暂无明显卡点</li>}</ul></div>
                  </div>
                </section>

                <section className="panel">
                  <div className="panel-title">
                    <div><span className="section-dot violet" /><h2>承诺与待办</h2><span className="count-pill">{selected.commitments.length}</span></div>
                    <button className="text-button" onClick={() => setImportOpen(true)}>重新分析会话</button>
                  </div>
                  <div className="commitment-list">
                    {selected.commitments.length === 0 && <div className="empty-state">暂无未完成承诺，适合安排一次成果复盘。</div>}
                    {selected.commitments.map((item) => (
                      <article className="commitment" key={item.id}>
                        <button className={`check ${item.status === "已完成" ? "done" : ""}`} aria-label={`更新${item.title}进度`} onClick={() => updateCommitment(item.id)}>{item.status === "已完成" ? "✓" : ""}</button>
                        <div className="commitment-copy">
                          <div><strong>{item.title}</strong><span className={`owner ${item.owner === "我方" ? "ours" : "theirs"}`}>{item.owner}</span></div>
                          <p>“{item.evidence}”</p>
                        </div>
                        <div className="due"><small>截止</small><strong className={item.status === "已逾期" ? "overdue" : ""}>{item.due}</strong><em>{item.status}</em></div>
                      </article>
                    ))}
                  </div>
                </section>

                <section className="panel">
                  <div className="panel-title"><div><span className="section-dot teal" /><h2>交付目标进度</h2></div></div>
                  <div className="goal-list">
                    {selected.goals.map((goal) => (
                      <div className="goal" key={goal.title}>
                        <div className="goal-line"><strong>{goal.title}</strong><span>{goal.status} · 目标 {goal.target}</span></div>
                        <div className="progress"><i style={{ width: `${goal.progress}%` }} /></div>
                        <b>{goal.progress}%</b>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              <aside className="right-column">
                <section className="panel next-panel">
                  <div className="next-kicker"><span>✦</span> AI 下一步建议</div>
                  <h3>{selected.stage === "有风险" ? "先降低任务门槛，再谈完整交付" : "围绕当前卡点，确认一个最小行动"}</h3>
                  <p>{selected.stage === "有风险" ? "别追问整套材料，邀请他只发一份最满意的旧文件，帮他在 20 分钟内完成第一版。" : "下次沟通先复述已取得的进展，再确认一个 48 小时内可验收的动作，避免同时扩张交付范围。"}</p>
                  <button onClick={() => flash("跟进话术已复制到剪贴板")}>生成跟进话术 <span>→</span></button>
                </section>

                <section className="panel timeline-panel">
                  <div className="panel-title"><div><h2>关键动态</h2></div><button className="text-button" onClick={() => setActiveTab("交付记录")}>全部</button></div>
                  <div className="timeline">
                    {selected.timeline.map((item) => (
                      <div className={`timeline-item ${item.type}`} key={`${item.date}-${item.title}`}>
                        <i />
                        <div><small>{item.date}</small><strong>{item.title}</strong><p>{item.detail}</p></div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="privacy-note">
                  <span>◎</span>
                  <div><strong>隐私优先</strong><p>原始聊天不落库，仅保存提炼后的业务字段；敏感信息可在导入前匿名化。</p></div>
                </section>
              </aside>
            </div>
          )}

          {activeTab === "原始会话" && (
            <section className="panel tab-placeholder">
              <span className="large-icon">☵</span><h2>原始会话默认不保存</h2>
              <p>为了降低隐私风险，系统只在分析时临时处理文本，并保存结构化复盘结果。你仍可重新导入最新聊天记录进行增量复盘。</p>
              <button className="import-button inline" onClick={() => setImportOpen(true)}>导入最新会话</button>
            </section>
          )}

          {activeTab === "交付记录" && (
            <section className="panel record-view">
              <div className="panel-title"><div><h2>交付与关键事件</h2></div><button className="outline-button" onClick={() => flash("记录入口已准备")}>＋ 新建记录</button></div>
              <div className="record-list">{selected.timeline.map((item) => <article key={`${item.date}-${item.title}`}><time>{item.date}</time><div><strong>{item.title}</strong><p>{item.detail}</p></div></article>)}</div>
            </section>
          )}
        </div>
      </section>

      {isImportOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) setImportOpen(false); }}>
          <section className="import-modal" role="dialog" aria-modal="true" aria-labelledby="import-title">
            <button className="modal-close" aria-label="关闭" onClick={() => setImportOpen(false)}>×</button>
            <div className="modal-kicker">微信会话导入</div>
            <h2 id="import-title">把聊天交给 AI，带着上下文继续聊</h2>
            <p className="modal-intro">支持已导出的 TXT、JSON、CSV，或直接粘贴聊天文本。当前不会读取微信加密备份文件。</p>
            <button className={`dropzone ${fileName ? "has-file" : ""}`} onClick={() => fileRef.current?.click()}>
              <input ref={fileRef} type="file" accept=".txt,.json,.csv,text/plain,application/json,text/csv" onChange={handleFile} />
              <span>{fileName ? "✓" : "↑"}</span>
              <strong>{fileName || "选择聊天记录文件"}</strong>
              <small>{fileName ? `${chatText.length.toLocaleString()} 个字符，已准备分析` : "单个文件建议不超过 10 MB"}</small>
            </button>
            <div className="or"><span>或直接粘贴</span></div>
            <textarea aria-label="粘贴聊天记录" placeholder={'示例：\n2026-07-18 10:30 林晓宇：我这周先整理访谈问题。\n2026-07-18 10:32 我：好，我周三前把诊断模板给你。'} value={chatText} onChange={(event) => setChatText(event.target.value)} />
            <label className="consent"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /><span>我已获得会话参与者的授权，并同意将内容发送给 AI 进行临时分析。</span></label>
            <div className="modal-actions">
              <div><span>不保存原始聊天</span><small>仅保存画像、承诺与进度</small></div>
              <button className="analyze-button" disabled={!chatText.trim() || !consent || analyzing} onClick={analyzeChat}>{analyzing ? <><i /> AI 正在复盘…</> : <>开始 AI 复盘 <span>✦</span></>}</button>
            </div>
          </section>
        </div>
      )}

      {toast && <div className="toast"><span>✓</span>{toast}</div>}
    </main>
  );
}
