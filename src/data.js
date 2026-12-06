// 《让对的模型做对的事》全部上屏内容。改字只改这个文件，改完运行 node build.mjs。
//
// 六边形的分数是“社区口碑 + 个人体感”，粗分五档，不是评测：
//   5 首选   4 好用   3 能用   2 勉强   1 不建议   null 口碑还少，先不画
// 顺序固定为：规划与方案、文案与材料、编程、技术排障、前端与审美、PPT
// 初稿是按社区口碑和各家官方定位拟的，讲者按自己的体感直接改数字即可。
//
// check: true 表示这一条的出处是二手，上台前值得再核一眼（清单见 事实底稿/待核清单.md）。

export const META = {
  title: '让对的模型做对的事',
  subtitle: '人、AI 和工具，怎么分工',
  asOf: '2026 年 12 月',
  scoreCaption: '社区口碑加个人体感，粗分五档，不是评测',
  // 浏览器开不了三维画面（WebGL）时，整页只显示这两句
  noWebGL: {
    headline: '这台电脑没能打开三维画面',
    body: '这份演示要用到浏览器的图形加速。请换 Chrome 或 Edge 打开；还不行，就到浏览器设置里打开“使用图形加速”，再刷新这一页。',
  },
};

export const AXES = [
  { id: 'plan', name: '规划与方案', hint: '把一个模糊的目标拆成能执行的方案' },
  { id: 'write', name: '文案与材料', hint: '汇报、通知、文案，读起来像人写的' },
  { id: 'code', name: '编程', hint: '写出能跑的代码和脚本' },
  { id: 'debug', name: '技术排障', hint: '给出报错和现场，找到原因并修好' },
  { id: 'ui', name: '前端与审美', hint: '做网页和界面，好看也好用' },
  { id: 'ppt', name: 'PPT', hint: '把材料做成能上台的幻灯片' },
];

export const LEVELS = ['', '不建议', '勉强', '能用', '好用', '首选'];

// group: 'overseas' | 'china'；inWorkBuddy: WorkBuddy 选择器里能不能选到
// feel: 'main' 主力 | 'up' 上升 | 'down' 回落 | null
export const VENDORS = [
  {
    id: 'claude', logo: 'claude', brand: 'Claude', company: 'Anthropic', group: 'overseas', inWorkBuddy: false,
    color: '#C8642F', latest: 'Claude Fable 5.2', feel: 'main',
    feelLine: '各方面都稳，当主力用',
    origin: '2021 年，一批人因为安全路线的分歧从 OpenAI 出走，办了 Anthropic。主要靠程序员和企业客户挣钱。',
    good: '长任务、编程、写材料、操作电脑，都是最稳的那一个',
    weak: '贵，慢，国内不好买到',
    knots: [
      { ym: '2023-03', t: 'Claude 发布' },
      { ym: '2025-02', t: 'Claude Code' },
      { ym: '2026-01', t: 'Cowork' },
      { ym: '2026-06', t: 'Fable 5' },
      { ym: '2026-11', t: 'Fable 5.2' },
    ],
    scores: [5, 5, 5, 5, 4, 4],
  },
  {
    id: 'gpt', logo: 'chatgpt', brand: 'ChatGPT', company: 'OpenAI', group: 'overseas', inWorkBuddy: false,
    color: '#1F5C4C', latest: 'GPT-6.2', feel: 'down',
    feelLine: '体感在往下走',
    origin: '2015 年以非营利机构起步，2022 年底用 ChatGPT 把大模型带到所有人面前。用户最多，生态最全。',
    good: '数理推理、技术排障、性价比，入口最顺手',
    weak: '日常对话和写作的口碑在回落',
    knots: [
      { ym: '2022-11', t: 'ChatGPT' },
      { ym: '2023-03', t: 'GPT-4' },
      { ym: '2025-08', t: 'GPT-5' },
      { ym: '2026-09', t: 'GPT-6 · dots' },
      { ym: '2026-11', t: 'GPT-6.2' },
    ],
    scores: [4, 3, 4, 5, 3, 3],
  },
  {
    id: 'gemini', logo: 'gemini', brand: 'Gemini', company: 'Google', group: 'overseas', inWorkBuddy: false,
    color: '#3E7FC1', latest: 'Gemini 4', feel: 'up',
    feelLine: '不再是“哈基米”了',
    origin: '2023 年 DeepMind 和 Google Brain 合成一个团队。自家的芯片、搜索和办公全家桶都在后面撑着。',
    good: '看图看视频、长文档、审美和前端，价格也不贵',
    weak: '型号换得太快，刚用顺手就下线',
    knots: [
      { ym: '2023-12', t: 'Gemini 发布' },
      { ym: '2025-11', t: 'Gemini 3' },
      { ym: '2026-05', t: 'Gemini 3.5' },
      { ym: '2026-10', t: 'Gemini 4' },
    ],
    scores: [4, 4, 4, 3, 5, 4],
  },
  {
    id: 'grok', logo: 'grok', brand: 'Grok', company: 'xAI', group: 'overseas', inWorkBuddy: false,
    color: '#2B2B2B', latest: 'Grok 4.7', feel: null,
    feelLine: '',
    origin: '马斯克 2023 年创办，和 X 上的实时信息绑在一起，2026 年初并入 SpaceX。',
    good: '便宜，消息新，个别专业题有亮点',
    weak: '综合能力排在另外三家后面',
    knots: [
      { ym: '2023-11', t: 'Grok 发布' },
      { ym: '2026-02', t: '并入 SpaceX', check: true },
      { ym: '2026-08', t: 'Grok Bot' },
      { ym: '2026-09', t: 'Grok 4.7' },
    ],
    scores: [3, 3, 3, 3, 2, 2],
  },
  {
    id: 'deepseek', logo: 'deepseek', brand: 'DeepSeek', company: '深度求索', group: 'china', inWorkBuddy: true,
    color: '#3D55C4', latest: 'DeepSeek V4.1', feel: null,
    feelLine: '',
    origin: '量化基金幻方孵化，2023 年独立。走开源和极低价的路子。',
    good: '便宜又够用，写代码和排障的日常主力，用的人最多',
    weak: '最难的题上不如几家旗舰',
    knots: [
      { ym: '2023-07', t: '公司成立' },
      { ym: '2025-01', t: 'R1 出圈' },
      { ym: '2026-04', t: 'V4' },
      { ym: '2026-08', t: 'V4-Pro · Harness' },
      { ym: '2026-10', t: 'V4.1' },
    ],
    scores: [3, 3, 4, 4, 3, 2],
  },
  {
    id: 'kimi', logo: 'kimi', brand: 'Kimi', company: '月之暗面', group: 'china', inWorkBuddy: true,
    color: '#23395B', latest: 'Kimi K3.1 Pro', feel: null,
    feelLine: '',
    origin: '2023 年清华系创业，靠读长文档起家，后来押注超大的开源模型。',
    good: '长任务、前端、办公文档',
    weak: '国产里最贵的一档',
    knots: [
      { ym: '2023-10', t: 'Kimi 上线' },
      { ym: '2025-07', t: 'K2 开源' },
      { ym: '2026-01', t: 'K2.5' },
      { ym: '2026-07', t: 'K3' },
      { ym: '2026-10', t: 'K3.1 Pro' },
    ],
    scores: [4, 3, 4, 4, 4, 4],
  },
  {
    id: 'glm', logo: 'glm', brand: '智谱 GLM', company: '智谱', group: 'china', inWorkBuddy: true,
    color: '#1F7A8C', latest: 'GLM-5.4', feel: null,
    feelLine: '',
    origin: '2019 年从清华的实验室转化出来，2026 年 1 月在港股上市。',
    good: '编程和长任务，套餐平价',
    weak: '算力紧，高峰期要排队',
    knots: [
      { ym: '2025-07', t: 'GLM-4.5', check: true },
      { ym: '2026-01', t: '港股上市', check: true },
      { ym: '2026-02', t: 'GLM-5' },
      { ym: '2026-08', t: 'GLM-5.3' },
      { ym: '2026-11', t: 'GLM-5.4' },
    ],
    scores: [3, 3, 4, 4, 3, 3],
  },
  {
    id: 'minimax', logo: 'minimax', brand: 'MiniMax', company: 'MiniMax', group: 'china', inWorkBuddy: true,
    color: '#C23B4E', latest: 'MiniMax M4', feel: null,
    feelLine: '',
    origin: '2021 年底创业，团队出自商汤，早期靠语音和陪伴类应用出海。',
    good: '办公场景、语音视频全家桶，价格低',
    weak: '最新旗舰刚发布，口碑还在积累',
    knots: [
      { ym: '2022-10', t: 'Glow', check: true },
      { ym: '2026-01', t: '港股上市', check: true },
      { ym: '2026-06', t: 'M3' },
      { ym: '2026-10', t: 'M3.1 Flash' },
      { ym: '2026-12', t: 'M4' },
    ],
    scores: [3, 4, 4, 3, 4, 4],
  },
  {
    id: 'hunyuan', logo: 'hunyuan', brand: '混元 Hy', company: '腾讯', group: 'china', inWorkBuddy: true,
    color: '#3BA272', latest: 'Hy4', feel: null,
    feelLine: '',
    origin: '腾讯自研，WorkBuddy 的自家模型。Hy 是混元对外的新名字。',
    good: '日常办公高频用，Hy4 flash 这个月每天有免费额度',
    weak: '评测多是自家做的，外面的口碑还少',
    knots: [
      { ym: '2023-09', t: '混元发布' },
      { ym: '2026-07', t: 'Hy3', check: true },
      { ym: '2026-11', t: 'Hy4 · Hy4 flash', check: true },
    ],
    scores: [3, 4, 3, 3, 3, 3],
  },
  {
    id: 'doubao', logo: 'doubao', brand: '豆包', company: '字节跳动', group: 'china', inWorkBuddy: false,
    color: '#D9776A', latest: '豆包', feel: null,
    feelLine: '',
    origin: '字节内部团队做的，国内用的人最多的 AI 应用。',
    good: '日常问答、中文写作、图片视频生成',
    weak: '模型不开源，独立评测少',
    knots: [
      { ym: '2023-08', t: '豆包上线' },
      { ym: '2026-02', t: '豆包 2.0' },
      { ym: '2026-06', t: '豆包 2.1', check: true },
      { ym: '2026-08', t: '豆包工作', check: true },
    ],
    scores: [3, 4, 3, 2, 3, 3],
  },
  {
    id: 'qwen', logo: 'qwen', brand: '千问', company: '阿里', group: 'china', inWorkBuddy: false,
    color: '#6B4FA3', latest: '千问', feel: null,
    feelLine: '',
    origin: '阿里云的实验室做的，开源型号最全，和淘宝、钉钉打通。',
    good: '综合能力和前端口碑靠前，开源生态最大',
    weak: '最新旗舰不再开源，回答偏长',
    knots: [
      { ym: '2023-04', t: '通义千问' },
      { ym: '2025-04', t: 'Qwen3 开源' },
      { ym: '2025-11', t: '千问 App' },
      { ym: '2026-08', t: '千问办公', check: true },
      { ym: '2026-11', t: 'Qwen4', check: true },
    ],
    scores: [4, 3, 4, 3, 4, 3],
  },
  {
    id: 'step', logo: 'step', brand: '阶跃 Step', company: '阶跃星辰', group: 'china', inWorkBuddy: true,
    color: '#D9A21B', latest: 'Step-5', feel: null,
    feelLine: '',
    origin: '2023 年创业，创始人出自微软，以多模态见长。',
    good: '官方主打软件工程、专业办公、创意设计',
    weak: 'Step-5 这个月刚发布，口碑还少',
    knots: [
      { ym: '2023-04', t: '公司成立', check: true },
      { ym: '2026-12', t: 'Step-5', check: true },
    ],
    scores: null,
  },
  {
    id: 'mimo', logo: 'mimo', brand: '小米 MiMo', company: '小米', group: 'china', inWorkBuddy: true,
    color: '#A9804F', latest: 'MiMo-V2.6-Pro', feel: null,
    feelLine: '',
    origin: '小米的大模型团队，2025 年底起连续开源。',
    good: '官方主打长任务和复杂工作流，倍率很低',
    weak: '独立评测少',
    knots: [
      { ym: '2025-12', t: 'MiMo-V2', check: true },
      { ym: '2026-09', t: 'V2.6', check: true },
    ],
    scores: null,
  },
];

// 开场全景图。v 指向 VENDORS 里的 id，用来上色和联动；mark 只给海外三家。
// logo 是 src/logos/ 下的文件名（不带 .png）。换图标就换那个文件，或者改这里的名字。
export const PANORAMA = {
  kicker: '要用，要消耗，要花点钱，不然很容易被忽悠',
  headline: '眼下好用的模型和工具',
  footer: '工具一直在换。这张图截至 2026 年 12 月。',
  rows: [
    {
      name: '大脑 · 模型', sub: '海外',
      items: [
        { n: 'Claude Fable 5.2', logo: 'claude', v: 'claude', mark: '主力' },
        { n: 'Gemini 4', logo: 'gemini', v: 'gemini', mark: '上升' },
        { n: 'ChatGPT · GPT-6.2', logo: 'chatgpt', v: 'gpt', mark: '回落' },
        { n: 'Grok 4.7', logo: 'grok', v: 'grok' },
      ],
    },
    {
      name: '', sub: '中国',
      items: [
        { n: 'DeepSeek V4.1', logo: 'deepseek', v: 'deepseek' },
        { n: 'Kimi K3.1 Pro', logo: 'kimi', v: 'kimi' },
        { n: '智谱 GLM-5.4', logo: 'glm', v: 'glm' },
        { n: 'MiniMax M4', logo: 'minimax', v: 'minimax' },
        { n: '混元 Hy4', logo: 'hunyuan', v: 'hunyuan' },
        { n: '豆包', logo: 'doubao', v: 'doubao' },
        { n: '千问', logo: 'qwen', v: 'qwen' },
        { n: '阶跃 Step-5', logo: 'step', v: 'step' },
        { n: '小米 MiMo', logo: 'mimo', v: 'mimo' },
      ],
    },
    {
      name: '个人智能体', sub: '',
      items: [
        { n: 'Muse', logo: 'muse' }, { n: 'dots', logo: 'chatgpt' }, { n: 'Claude Duet', logo: 'duet' }, { n: 'Grok Bot', logo: 'grokbot' }, { n: 'Gemini Agent', logo: 'gemini' },
        { n: 'WorkBuddy', logo: 'workbuddy' }, { n: '豆包工作', logo: 'doubao' }, { n: '千问办公', logo: 'qwen' }, { n: 'OpenClaw', logo: 'openclaw' },
      ],
    },
    { name: '程序员', sub: '', items: [{ n: 'Claude Code', logo: 'claude' }, { n: 'Codex', logo: 'codex' }, { n: 'Cursor', logo: 'cursor' }, { n: 'GitHub', logo: 'github' }, { n: 'DeepSeek Harness', logo: 'deepseek' }] },
    { name: '自动化 · 编排', sub: '', items: [{ n: '影刀 RPA', logo: 'yingdao' }, { n: '扣子 Coze', logo: 'coze' }, { n: 'Dify', logo: 'dify' }] },
    { name: '设计 · 研究', sub: '', items: [{ n: 'Lovart', logo: 'lovart' }, { n: 'Perplexity', logo: 'perplexity' }, { n: '秘塔', logo: 'metaso' }, { n: 'LibTV', logo: 'libtv' }, { n: '即梦', logo: 'jimeng' }] },
    { name: '知识 · 提效', sub: '', items: [{ n: '乐享', logo: 'lexiang' }, { n: '飞书', logo: 'feishu' }, { n: 'Typeless', logo: 'typeless' }, { n: 'Tabbit', logo: 'tabbit' }, { n: 'Obsidian', logo: 'obsidian' }] },
  ],
};

// 第二幕：海外三家的体感
export const FEEL = {
  headline: '先说三家海外的体感',
  order: ['claude', 'gemini', 'gpt'],
  caption: '个人体感，加上社区里的口碑',
};

export const ORIGINS = {
  headline: '每家的长处，多半是出身带来的',
  from: 2022, to: 2026,
  defaultVendor: 'claude',
  // 演示页加的字段：右侧说明里两行的小标
  labels: { good: '擅长', weak: '短板' },
};

export const HEXAGON = {
  headline: '什么活，用什么线',
  defaultVendors: ['claude', 'gemini', 'deepseek'],
  pickTitle: '这件事，先找谁',
  groupLabels: { overseas: '海外', workbuddy: 'WorkBuddy 里能选的' },
  emptyNote: '口碑还少，先不画',
};

// 第五幕：WorkBuddy 里怎么选模型（站在使用者一边回答）。
// 倍率和三个档位的说法来自本机配置快照（2026-12-05）；“做什么选什么”是社区口碑加个人体感。
// picks 里写的名字必须和下面 items 里的 n 一字不差，页面靠它把对应的吊牌点亮。
export const PICKER = {
  headline: 'WorkBuddy 里这么多模型，怎么选',
  guideTitle: '做什么，选什么',
  guide: [
    { when: '写材料、写文案', picks: ['MiniMax-M4', 'Hy4'], why: '办公类的活口碑好，价格也不高' },
    { when: '做方案、做规划', picks: ['Kimi-K3.1-Pro'], why: '复杂的、要想周全的活是它的强项' },
    { when: '做 PPT、做网页', picks: ['Kimi-K3.1-Pro', 'MiniMax-M4'], why: '要好看的东西，多花一点积分值得' },
    { when: '写代码、查报错', picks: ['DeepSeek-V4.1-Flash', 'GLM-5.3'], why: '日常用便宜的，卡住了再换贵的' },
  ],
  fallbacks: [
    { when: '实在拿不准', picks: ['均衡'], why: '系统替你挑型号，适合大多数日常工作' },
    { when: '想试验、练手', picks: ['Hy4 flash'], why: '这个月每天有免费额度，反复试不心疼' },
  ],
  nameTip: '看名字：数字是第几代，Flash 又快又便宜，倍率是价签',
  caption: '倍率截至 2026 年 12 月 5 日，会浮动。推荐是社区口碑加个人体感，不是评测',
  // 选择器最上面那三个不指定型号的档位，单独成一组
  autoGroup: { id: 'auto', brand: '不指定型号', logo: 'workbuddy', color: '#8A8D93' },
  items: [
    { n: '快速', x: 0.15, v: 'auto' },
    { n: '均衡', x: 0.5, v: 'auto' },
    { n: '极致', x: 1.0, v: 'auto' },
    { n: 'Hy4', x: 0.29, v: 'hunyuan' },
    { n: 'Hy4 flash', x: 0.0, v: 'hunyuan', tag: '限时免费' },
    { n: 'MiniMax-M4', x: 0.35, v: 'minimax' },
    { n: 'MiniMax-M3.1-Flash', x: 0.08, v: 'minimax' },
    { n: 'Space-Bunny', x: 0.08, v: 'minimax' },
    { n: 'DeepSeek-V4-Pro', x: 0.51, v: 'deepseek', tag: '夜间折扣' },
    { n: 'DeepSeek-V4.1-Flash', x: 0.11, v: 'deepseek', tag: '夜间折扣' },
    { n: 'GLM-5.4', x: 0.69, v: 'glm', tag: '订阅优先' },
    { n: 'GLM-5.3', x: 0.69, v: 'glm', tag: '订阅优先' },
    { n: 'GLM-5.2', x: 0.79, v: 'glm', tag: '夜间折扣' },
    { n: 'GLM-5.3-Flash', x: 0.08, v: 'glm', tag: '订阅优先' },
    { n: 'Kimi-K3', x: 1.62, v: 'kimi' },
    { n: 'Kimi-K3.1-Pro', x: 0.97, v: 'kimi', tag: '订阅优先' },
    { n: 'Kimi-K2.8-Preview', x: 0.77, v: 'kimi', tag: '订阅优先' },
    { n: 'Step-5', x: 0.33, v: 'step' },
    { n: 'Xiaomi MiMo-V2.6-Pro', x: 0.13, v: 'mimo' },
  ],
};

export const AGENTS = {
  headline: '今年的新东西：AI 有了自己的电脑和账号',
  lead: '模型是线，智能体是那台缝纫机。线再好，也得上了机器才出活。',
  groups: [
    {
      name: '海外',
      items: [
        { n: 'Muse', logo: 'muse', by: 'Meta', when: '9 月', line: '每人一台专属云电脑，订东西、发邮件、排行程' },
        { n: 'dots', logo: 'chatgpt', by: 'OpenAI', when: '9 月', line: '常驻的个人助理，自带云电脑和浏览器；12 月开放给 Plus 用户' },
        { n: 'Claude Duet', logo: 'duet', by: 'Anthropic', when: '10 月预览', line: '“数字幕僚长”，自己盯事，主动来找你确认' },
        { n: 'Grok Bot', logo: 'grokbot', by: 'xAI', when: '8 月', line: '常驻云电脑的数字同事，看一遍录屏学会一件事' },
        { n: 'Gemini Agent', logo: 'gemini', by: 'Google', when: '10 月', line: '给智能体开账号、邮箱和日历', check: true },
      ],
    },
    {
      name: '中国',
      items: [
        { n: 'WorkBuddy', logo: 'workbuddy', by: '腾讯', when: '3 月', line: '桌面上的数字员工，能从微信、企微远程派活' },
        { n: '豆包工作', logo: 'doubao', by: '字节', when: '8 月', line: '桌面、云电脑、飞书里都能用', check: true },
        { n: '千问办公', logo: 'qwen', by: '阿里', when: '8 月', line: '和钉钉打通的办公智能体', check: true },
      ],
    },
  ],
};

export const CLOSING = {
  headline: '注意力有限，要分工的对象多了两类',
  triad: [
    { who: '人', does: '定目标，做判断，验收，担责任' },
    { who: 'AI', does: '能交出去盯的事，交出去' },
    { who: '工具', does: '各有专长，按活来挑' },
  ],
  rules: [
    '先分活，再挑模型：要紧的用最好的，日常的用又快又便宜的',
    '能让智能体盯的，别自己盯',
    '每个月自己试一次：这张图只管一个月',
  ],
  final: '让对的模型，做对的事',
  sign: '真花钱，真消耗',
};
