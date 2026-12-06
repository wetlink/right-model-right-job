# 调研记录：WorkBuddy 模型选择器 / 四个陌生模型 / 个人智能体演进

> 工作底稿：调研阶段汇编的线索。标 `[二手]`、`[待核]` 的条目没有回到一手来源核对，不要直接引用。哪些内容核过、上了屏，见 `待核清单.md`。

调研日：2026-12-06。范围只含 A、B、C 三块。只做记录，不写 deck。

## 标注规则

- `[一手]`：官方文档、官方公告、官方定价页、GitHub / Hugging Face / OpenRouter 官方接口或仓库、公司官网。
- `[二手]`：媒体、腾讯云开发者社区里的作者文章（非官方公告）、知乎 / CSDN / 什么值得买 / linux.do 等。
- `[待核]`：只有搜索摘要、或各来源互相矛盾、或我读不到原文。
- 读不到原网页、只能靠搜索摘要的条目，我在句末注明“仅搜索摘要”。
- 日期不带年份的，一律是 2026 年。

## 先说三个会改变你原有认知的发现

1. **Space-Bunny 已被认领。** MiniMax 官方博客在 2026-10-19 写明：“Space Bunny, which processed more than 200 trillion tokens while operating anonymously, was an early version of MiniMax M3.1 Flash.” 你已知线索里的“未认领”已经过期。详见 B-4。
2. **官方文档里没有任何一页定义“倍率”，也没有定义“限时免费 / 夜间折扣 / 订阅优先”三个标签。** 我读到的是官方文档的页面，不是客户端里的悬浮提示；客户端悬浮卡片里可能有说明，我看不到。倍率的含义只能从二手来源拼出来，见 A-2。
3. **官方“模型配置”页的内置模型清单落后于你的截图。** 那页最后更新于 2026-11-17，只有 14 个模型，没有 Hy4 / Hy4 flash / MiniMax-M4 / Step-5 / MiMo-V2.6-Pro / Space-Bunny / GLM-5.4 / Kimi-K3.1-Pro 等，也没有任何倍率。详见 A-3。

---

# A. 腾讯 WorkBuddy 本身

## A-1 它是什么、何时发布、和 CodeBuddy 的关系

**定位**

- 官网 llms.txt 自述：WorkBuddy 是“腾讯云 CodeBuddy 团队推出的 AI Agent 桌面智能体工作台”，能自主规划、调用工具、操作本地文件，把自然语言需求交付为 PPT、Excel、报表、代码、网页等成果，支持多 Agent 并行，“原生兼容 OpenClaw Skills 生态”。[一手] https://www.workbuddy.cn/llms.txt
- 同一份文件写：运行形态是本地客户端（Windows / macOS）加云端沙箱；三种工作模式是 Craft（直接做）、Plan（先出方案再做）、Ask（只问答不改文件）。[一手] 同上
- 官方文档“简介”页（国际站）：“全场景职场 AI 智能体桌面工作台”，一句话描述需求后“像同事一样自主规划和执行任务，并交付可验收的结果”。[一手] https://www.workbuddy.ai/docs/zh/workbuddy/Overview

**发布时间（官方自己有两个日期，需注意）**

- 官方更新日志的最早条目是 `4.5.0（2026-03-04）`：“WorkBuddy 正式发布 / AI 桌面助手正式上线”，支持 macOS 与 Windows。[一手] https://www.codebuddy.cn/docs/workbuddy/Changelog
- 官网 llms.txt 写：“2026 年 3 月 9 日正式公测”“正式版本上线时间：2026-03-09”。[一手] https://www.workbuddy.cn/llms.txt
- 两个日期差五天。我没找到解释，可能是“首版上线”和“公开宣布”的口径差。多数媒体用 3 月 9 日。[待核]
- 内测起点（1 月或 2 月）各来源互相矛盾，只有搜索摘要，不采信。[待核]

**和 CodeBuddy 的关系**

- 官方说法：与 CodeBuddy“同源共底座”，分别面向“办公”和“开发”两条产品线；CodeBuddy 是同一团队的编程智能体（IDE / 插件 / CLI 三形态）。[一手] https://www.workbuddy.cn/llms.txt
- 账号与积分共享：官方定价页写“WorkBuddy 和 WorkBuddy Code 同一账号积分共享，无需分别订阅”。注意这里官方文档用的名字已出现“WorkBuddy Code”，并称 Buddy AI 是“WorkBuddy、WorkBuddy Code 等系列产品的统称”。[一手] https://www.codebuddy.cn/docs/workbuddy/Pricing
- 与 OpenClaw：官方说“兼容其 Skills 体系，但提供托管化、安全化的官方实现”。[一手] https://www.workbuddy.cn/llms.txt
- 同文件还列出 QClaw（腾讯云的轻量化 AI 助手，“互补而非替代”）。[一手] 同上

**关键版本节点（均来自官方更新日志，[一手] https://www.codebuddy.cn/docs/workbuddy/Changelog ）**

| 日期 | 版本 | 要点 |
|---|---|---|
| 03-04 | 4.5.0 | 首发。多模型切换（GLM、DeepSeek 等）、Claw 持续对话、Skill、本地文件读写 |
| 03-19 | 4.6.0 | 专家中心、MCP 集成、插件市场、企微 / 钉钉 / 飞书 / QQ 多渠道 BOT、自动化定时任务 |
| 03-20 | 4.6.2 | SkillHub 市场 |
| 03-22 | 4.6.4 | 微信 ClawBot 集成 |
| 03-25 / 03-31 | 4.7.0 / 4.8.0 | 自定义模型界面化配置（两版日志都有这条） |
| 06-03 | 5.0.0 | Teams 团队协作、项目看板、项目资产库 |
| 06-13 | 5.1.0 | 新增 Token Plan 模型配置 |
| 07-06 | 5.2.3 | 新增“模型夜间折扣展示” |
| 07-21 | 5.3.3 | 再次出现“新增模型夜间折扣展示” |
| 08-20 | 5.4.0 | 增强模型选择：展示会员权益档位，可选更高推理强度和上下文长度；3D 模型生成 |
| （日期未标） | 国际站 5.6.2 | 图片与视频生成、电脑操作；来源是国际站日志 https://www.workbuddy.ai/docs/zh/workbuddy/Changelog ，国内日志里 5.6.0 / 5.6.2 为 09-19 / 09-21 |
| 10-09 | 5.8.0 | 新增“模型繁忙度展示”；自定义模型域名风险提醒 |
| 10-20 | 5.9.0 | **新增“模型选择器配置自定义模型入口”** |
| 10-22 | 5.9.1 | 新增 Buddy One 会员购买 |
| 11-23 | 5.12.0 | 插件市场（连接器、技能、专家统一为“插件”） |
| 12-04 | 5.12.3 | 最新一版，全是修复 |

**规模与战略（二手）**

- 腾讯 Q3 财报（2026-11-18 前后披露）：WorkBuddy 日活超过 1000 万；收入是上一季度的 5 倍以上；马化腾称“按用户每日大语言模型 Token 消耗总量，我们相信 WorkBuddy 已发展成为国内规模最大的 AI 应用”。10 月 29 日腾讯以 WorkBuddy 为核心发布“Buddy One”，接入腾讯文档、腾讯会议、ima、腾讯网盘，统一账号与积分池。[二手] http://stock.10jqka.com.cn/20261118/c681967853.shtml （我读到了正文，但这是媒体转述，不是财报原文）

## A-2 模型选择器的机制：倍率、三个标签、套餐、自定义模型

### 倍率到底乘的是什么

**官方文档层面：没有定义。**

- 官方“积分”页只说：积分的消耗“与模型定价和任务复杂度两个因素有关”；高级模型“输入和输出 Token 的处理单价更高，因此每处理相同数量 Token 消耗的积分更多”。没有“倍率”二字。[一手] https://www.codebuddy.cn/docs/workbuddy/Credits （该页最后更新 2026-10-09）
- 官方 CodeBuddy CLI 更新说明 v2.186.0：`/model` 面板统一了“模型、费率和思考强度三列表头，费率以两位小数倍率展示”。这证明“两位小数的倍率”是官方界面里的“费率”，但仍没说基准是什么。[一手] https://www.codebuddy.cn/docs/cli/release-notes/v2.186.0
- 我另查了官方“模型配置”页、定价页、CLI 的 models / costs 页、npm 包 `@tencent-ai/codebuddy-code@2.189.0` 的代码（关键词搜索），都没有倍率定义。标签（徽章）由服务端下发：更新日志 4.10.4（2026-04-24）写“新增模型选择器远端 tags 视觉徽章支持”。[一手] https://www.codebuddy.cn/docs/workbuddy/Changelog

**二手来源给出的解释（互相基本一致，但都是推算）**

- “积分按「模型倍率 × Token 量」换算”。这句来自腾讯云开发者社区一位作者对 Space-Bunny 的文章，并非官方公告。[二手] https://developer.cloud.tencent.com/article/2754841
- 基准：一篇 CSDN 文章称“基准是 1.0x，对应列表里的均衡档”，0.11x 表示完成同样的工作扣的积分约为均衡档的 11%。[二手] https://blog.csdn.net/u013910042/article/details/168324614 （我读到了正文）
- 另一种反推：linux.do 一位用户实测反推，WorkBuddy 的价格 = 厂商国内站官方价 × 倍率，倍率从 1.0 到 4.0 不等。这是社区推算。[二手] https://linux.do/t/topic/3299616 （仅搜索摘要，页面 403 打不开）
- 两种说法的基准不同（“均衡档”对“厂商官价”），不要在 deck 里把任何一种当官方定义。[待核]
- 倍率不等于账单。一位用户同一件活：Kimi K3.1 Pro 扣 97 积分，DeepSeek V4.1 Flash 扣 11 积分，一个限免模型扣 0。默认三档“快速 / 均衡 / 极致”牌面 0.21x / 0.65x / 1.20x，实测均衡档实际消耗是快速档的 10 倍、极致档 30 倍；牌面同样是 0.08x 的两个 Flash 模型，实测视频类任务消耗相差 4 倍。[二手] https://post.smzdm.com/p/aggwnmlm/ （2026-11-01，我读到了正文；单个用户实测）
- 官方文档有一条旁证：上下文窗口越大，“单轮积分消耗越大”；“经济模式”（个人版默认开）会自动压缩上下文以减少消耗。[一手] https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Model
- 倍率几乎隔几天就调：同一用户称 DeepSeek V4.1 Flash 曾是 0.17x，后来 0.11x；Space Bunny 折扣期 0.03x，之后 0.08x；DeepSeek-V4-Pro 在 8 月 19 日的清单里是 0.13x，而你 12 月的截图是 0.51x。[二手] 见上 smzdm、https://developer.cloud.tencent.com/article/2754841 、https://www.yun88.com/news/12388.html

### 三个标签

**“限时免费”**

- 官方文档没有定义。从实例看：它出现在倍率 0.00x 的模型上，是推广期福利，到期会恢复计费。例：Hy3 限免多次延期，8 月文章说延长到 8 月 31 日，10 月又延到 10 月 31 日。[二手] https://www.yun88.com/news/12388.html （2026-08-19）、https://developer.cloud.tencent.com/article/2754841 （2026-10-03）
- Hy4 preview 首发时官方宣布在 WorkBuddy 和 CodeBuddy 限免两周；Hy4 正式版 11-04 上线，爱范儿写限免 11-04 至 11-15（另一来源写 12 天窗口）。[一手 + 二手] 腾讯官网稿见 B-1；爱范儿 https://www.ifanr.com/1687613 （仅搜索摘要）
- Hy4 flash 在 CLI 里同时有免费路由（`hy4flash-free`）和付费路由（`hy4flash`）；免费路由“实测观察到零扣费，但官方未承诺长期免费或不限量”。[二手] https://codingplan.fyi/platforms/workbuddy/ （2026-11-30 记录，我读到了正文）
- 0.00x 不是模型不耗算力：只是平台不向用户收费。[二手] 同上 CSDN 文章

**“夜间折扣”**

- 官方更新日志只说“新增模型夜间折扣展示，费用信息更透明”（5.2.3，07-06；5.3.3，07-21）。[一手] https://www.codebuddy.cn/docs/workbuddy/Changelog
- 时段：腾讯云开发者社区一篇文章称，“夜猫子错峰优惠计划”于 2026-07-16 随 GLM-5.2 接入上线，**每晚 23:00 至次日 08:00**，用 GLM-5.2 享折扣。[二手] https://cloud.tencent.com/developer/article/2718852 （发布于 2026-07-31，我读到了正文；作者为社区个人，不是官方公告）
- 一个第三方开源客户端读取 WorkBuddy 上游活动数据后的实现：夜间折扣（`glm-5.2`）23:00–07:50 显示折后倍率 0.395，白天回原价 0.79；夜间免费（`hy4-preview`）23:00–08:00 为 0；过期活动自动隐藏徽章。这说明服务端确有“按时间窗”的 schedule 字段。时段细节（07:50 与 08:00）与文章有 10 分钟出入。[二手] https://github.com/Ianzhyh/workbuddy-to-dsh/releases/tag/v1.12.0 （2026-10-25，我读到了发布说明）
- 另有 GitHub issue 称 DeepSeek-V4.1-Flash 白天 ×0.11、夜间应为 ×0.06。[二手] https://github.com/dingminhua/dsh-connect-workbuddy/issues/120 （2026-10-22）
- 有的文章称夜间折扣对免费体验账号的免费积分无效，有的文章称国内没有常驻夜间政策。结论相反，我没有找到官方裁决。[待核]（仅搜索摘要）
- 你截图里“夜间折扣”标在 DeepSeek-V4.1-Flash（0.11x）、GLM-5.2（0.79x）、DeepSeek-V4-Pro（0.51x）三个模型上。这个标注当前是否仍对应 23:00–08:00，**未能从官方核实**。[待核]

**“订阅优先”**

- **官方文档未查到这个标签的定义。**
- 能拼出来的线索：
  - 腾讯云社区一篇文章写 Kimi K3“现阶段优先向企业专享版及个人订阅用户开放”。[二手] https://cloud.tencent.com/developer/article/2718972 （2026-07-31）
  - codingplan.fyi 写：付费档已接入“Kimi K3.1 Pro 高速档（官方说明资源紧张时个人订阅及企业旗舰优先）”。它引的是“官方说明”，但没给链接。[二手] https://codingplan.fyi/platforms/workbuddy/
  - 一个 GitHub 项目记录了 11 月 17 日 Hy4 flash 排队截图：“当前模型资源紧张，正在为您排队”，并提示“升级会员可优先响应”。该仓库像引流项目，只作线索。[二手] https://github.com/rajoraaryan296-create/no-need-queue-no-monthly-subscription （仅搜索摘要）
- 官方“模型配置”页有“模型繁忙程度”（空闲 / 轻微拥堵 / 极度拥堵 / 不可用），说明容量紧张时确有分级。[一手] https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Model
- 合理推断：“订阅优先”= 资源紧张时，付费订阅用户先获得该模型的容量。但这是我的推断，**不是任何一手来源的原话**，写进 deck 前必须在客户端里悬停该标签核对。[待核]
- 我还搜到“套餐积分与加量包的扣费顺序”的说法，那是另一回事：官方说“优先使用最先到期的积分”，同到期时先扣基础积分再扣赠送积分。[一手] https://www.codebuddy.cn/docs/workbuddy/Credits 。不要把它和“订阅优先”标签混同。

### 套餐档位与价格（国内个人版）

官方定价页，最后更新 2026-12-01。[一手] https://www.codebuddy.cn/docs/workbuddy/Pricing （www.workbuddy.cn 同址文档内容一致）

| | 体验版 | 标准版 | 高级版 | 旗舰版 |
|---|---|---|---|---|
| 月付 | 免费 | 99 元 | 199 元 | 999 元 |
| 连续包月（7 折） | — | 70 元/月 | 140 元/月 | 700 元/月 |
| 连续包年（5.6 折） | — | 672 元/年 | 1,344 元/年 | 6,720 元/年 |
| 基础积分 / 月 | 500 | 2,000 | 4,000 | 20,000 |
| 加赠积分 / 月（限时） | — | 2,000 | 5,000 | 30,000 |
| 每月实得（限时） | 500 | 4,000 | 9,000 | 50,000 |
| 模型调度 | Auto（限免：全模型可选） | 全模型可选 | 全模型可选 | 全模型可选 |

- 加量包：1,000 积分 / 50 元，1 个月有效，仅付费会员可买，不退款。[一手] 同上
- 积分当月有效、不累积结转；赠送部分自到账日起 1 个月内有效。[一手] 同上
- 老用户保价：已开月付自动续费者，2026-12-31 前 58 元/月，2027-01-01 起 70 元/月。[一手] 同上
- “加赠积分（限时）”的结束日期官方未公布，别按长期价值算。
- Buddy One VIP：每个套餐周期 20,000 基础 + 30,000 赠送积分、1TB 存储，并含腾讯文档超级会员 Plus 和腾讯会议专业版，同一份积分在 WorkBuddy / 腾讯文档 / ima / 腾讯网盘共享。价格我**未查到**（页面是前端渲染，读不到价格）。[一手] https://www.codebuddy.cn/docs/workbuddy/Buddy-One/Benefits 、https://www.codebuddy.cn/docs/workbuddy/Buddy-One/Credits
- 企业版另计：旗舰版 198 元/人/月起购 1 席、专享版 316 元/人/月起购 100 席，每席每月 2,000 积分团队共享。[一手] https://cloud.tencent.com/document/product/1831/134333 （2026-09-29 更新）
- 国际站 workbuddy.ai 是另一套美元体系：Free 100 积分；Pro 10 美元/月（2,000 积分）；Team 40 美元/席/月。别和国内混用。[一手] https://www.workbuddy.ai/docs/zh/workbuddy/pricing
- 你提供的链接 `cloud.tencent.com/document/product/1831/134445` 是 **WorkBuddy Enterprise（企业版）** 的“模型配置”页，最后更新 2026-09-07，只列 10 个内置模型，不含倍率和价格。它不是个人版的权威清单。[一手] https://cloud.tencent.com/document/product/1831/134445
- `www.workbuddy.ai/docs/` 首页是前端渲染，抓到的只有标题。我改从其侧边栏数据和各子页读取。

### “配置自定义模型”怎么接

[一手] https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Model （最后更新 2026-11-17）

- 入口：头像 > 设置 > 模型；对话框模型选择器底部有“配置自定义模型”（5.9.0，10-20 新增）。
- 三种接入方式：提供商接入（选提供商后 URL、模型列表、能力标记自动填充，只需补 API Key）、本地部署（Ollama，默认 `http://localhost:11434`，无需 API Key）、自定义 API（手填 URL、API Key、模型名）。
- 国内版预设里有腾讯云 Token Plan（通用个人版 / Hy Token Plan 个人版 / 企业版轻享与专业套餐）和 Coding Plan（腾讯云 / 智谱 / Kimi）。
- 自定义协议开关：默认关，使用标准 `/chat/completions` 并自动补全路径；开启则按填写的完整地址直接请求。
- 配置与 API Key 只存本地 `workbuddy/models.json`，不上传云端。
- 自定义模型的 Token 费用由用户向第三方支付，不消耗 WorkBuddy 积分。
- 国际站文档补充：接入使用 OpenAI 兼容的 Chat Completions API；配置文件默认在 `~/.workbuddy-ai/models.json`。[一手] https://www.workbuddy.ai/docs/zh/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Model-Configuration
- 安全：使用非官方中转域名时会有风险提醒（5.8.0 新增）。

## A-3 截图清单与官方当前列表核对

**官方“模型配置”页（最后更新 2026-11-17）列出的内置模型共 14 个，没有任何倍率**：Hy4 preview、Hy3、GLM-5.3、GLM-5.3-Flash、GLM-5.2、GLM-5.1、GLM-5v-Turbo、MiniMax-M3、MiniMax-m2.7、Kimi-K3、Kimi-K2.7-Code、Kimi-K2.6、Deepseek-V4-Flash、Deepseek-V4-Pro。[一手] https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Model

官方页同时写：“内置模型会随着版本更新上下线”，下线后自动切换到同系列新模型。所以官方清单本来就不是实时的。

**差异表**

| 你的截图模型 | 官方文档页（11-17） | 二手清单 codingplan.fyi（11-30 记录） | 备注 |
|---|---|---|---|
| Hy4 | 无（只有 Hy4 preview） | 有 Hy4 | 官方页落后 |
| Hy4 flash | 无 | 有 Hy4-Flash | 官方页落后 |
| MiniMax-M4 | 无 | 无 | M4 官方发布于 12-03；WorkBuddy 上线见下 |
| DeepSeek-V4.1-Flash | 无（只有 V4-Flash） | 有 | 官方页是旧名 |
| GLM-5.4 | 无 | 有 | 腾讯云官方活动页已写 Token Plan“最新支持 Hy4、Hy4 flash、GLM-5.4” |
| GLM-5.3 | 有 | 有 | 一致 |
| GLM-5.3-Flash | 有 | 有 | 一致 |
| GLM-5.2 | 有 | 有 | 一致 |
| Space-Bunny | 无 | 有 | 官方页落后 |
| MiniMax-M3.1-Flash | 无 | 有 | 官方页落后 |
| Kimi-K3.1-Pro | 无 | 有 | 官方页落后 |
| Kimi-K3 | 有 | 有 | 一致 |
| Kimi-K2.8-Preview | 无 | 有 | 官方页落后 |
| DeepSeek-V4-Pro | 有（写作 Deepseek-V4-Pro） | 有（V4-Pro-0813） | 一致 |
| Step-5 | 无 | 只有 Step-5-Preview | 正式版 12-01 发布 |
| Xiaomi MiMo-V2.6-Pro | 无 | 有 | 10-20 小米宣布上线 |

- 反过来，官方页列了、你截图没有的：Hy4 preview、Hy3、GLM-5.1、GLM-5v-Turbo、MiniMax-M3、MiniMax-m2.7、Kimi-K2.7-Code、Kimi-K2.6、Deepseek-V4-Flash。codingplan.fyi 11-30 的 23 个模型里这些仍在。你的截图是 16 个，可能是截图只截了一部分，也可能已有模型被下线 / 折叠。**无法核实。**[待核]
- 二手清单来源：https://codingplan.fyi/platforms/workbuddy/ [二手]
- 官方页提到的“快速 / 均衡 / 极致”三档与“思考强度”“上下文窗口”是和模型并列的另一组选项，不是模型名。[一手] 同官方页

**倍率逐项二手印证（全部是第三方，带日期）**

| 模型 | 你的截图 | 第三方曾见数字 | 来源 |
|---|---|---|---|
| Hy4（preview） | 0.29x | 0.29x（11-01，标 Hy4 preview） | https://post.smzdm.com/p/aggwnmlm/ |
| Hy4 flash | 0.00x 限时免费 | CLI 免费路由实测零扣费（11-30 记录） | https://codingplan.fyi/platforms/workbuddy/ |
| MiniMax-M4 | 0.35x | 0.35x（12-05 快照）；实测 40 分钟前端任务扣约 800 积分 | https://www.80aj.com/2026/12/04/workbuddy-minimax-m4-cost-comparison/ （仅搜索摘要） |
| DeepSeek-V4.1-Flash | 0.11x 夜间折扣 | 0.11x（11-01）；白天曾 0.17x；夜间 0.06x（10-22 issue） | smzdm 同上；https://github.com/dingminhua/dsh-connect-workbuddy/issues/120 |
| GLM-5.4 | 0.69x 订阅优先 | 0.69x（仅搜索摘要） | https://zhuanlan.zhihu.com/p/2110454566785377880 （页面 403，仅搜索摘要） |
| GLM-5.3 | 0.69x 订阅优先 | 0.69x（11-01） | smzdm 同上 |
| GLM-5.3-Flash | 0.08x 订阅优先 | 0.08x（11-01）；10-03 曾是 0.06x | smzdm；腾讯云社区 2754841 |
| GLM-5.2 | 0.79x 夜间折扣 | 0.79x（8-19）；夜间 0.50x 或 0.395x | yun88 12388；GitHub v1.12.0 |
| Space-Bunny | 0.08x | 0.08x（10-21）；折扣期 0.03x | 腾讯云社区 2765848 / 2754841 |
| MiniMax-M3.1-Flash | 0.08x | 0.08x（10-21、11-01） | 同上 |
| Kimi-K3.1-Pro | 0.97x 订阅优先 | 0.97x（仅搜索摘要）；另有来源称约 1.3x、约 1.9x | 搜索摘要，各来源不一致 [待核] |
| Kimi-K3 | 1.62x | 1.62x（8-19、11-01） | yun88；smzdm |
| Kimi-K2.8-Preview | 0.77x 订阅优先 | 0.77x 在 smzdm 的“Kimi 系列 0.77x 到 1.62x”区间内 | smzdm |
| DeepSeek-V4-Pro | 0.51x 夜间折扣 | 8-19 清单是 0.13x | yun88 12388 |
| Step-5 | 0.33x | Step-5-Preview 0.33x（12-01 前后）；Preview 阶段曾 0.00x 限免 | https://blog.csdn.net/u013910042/article/details/168324614 |
| Xiaomi MiMo-V2.6-Pro | 0.13x | **没有找到独立来源给出这个数字** | — |

- 差异最大的一行是 DeepSeek-V4-Pro（0.13x → 0.51x）。linux.do 帖子标题就是“实测 workbuddy 一直在缓慢涨价”（https://linux.do/t/topic/3299616 ，仅搜索摘要）。倍率更像“浮动牌价”，不是常数。
- 结论：**截图里的模型名称基本都能在第三方记录里找到；倍率数字大多有 1 个以上第三方印证，MiMo-V2.6-Pro 0.13x 无印证；但没有任何一手来源能核对倍率。**

---

# B. 四个陌生模型

## B-1 腾讯 Hy4 / Hy4 flash（及前代 Hy3），与“混元 / Hunyuan”的关系

**命名**

- 腾讯官方英文稿称：Hy3 发布于 7 月 6 日；“Tencent Hy”是“formerly Tencent Hunyuan”（原腾讯混元）。我读不到 tencent.com 页面（前端渲染），此句来自搜索摘要，原文未亲读。[一手，仅搜索摘要] https://www.tencent.com/tencent-hy3-now-available-globally-extending-practical-ai-across-products-workflows-and-cloud-services/
- Hugging Face 官方模型卡全部署名“Tencent Hy Team”，仓库 / 标签 / 联系邮箱里仍保留 `hunyuan` 字样（如 `hunyuan_opensource@tencent.com`、vLLM 参数 `--tool-call-parser hunyuan`）。ModelScope 组织名仍是 Tencent-Hunyuan。[一手] https://huggingface.co/tencent/Hy3-preview 、https://huggingface.co/tencent/Hy4-flash
- 官方中文口径仍叫“混元 Hy4”（媒体与腾讯财报稿都用）。重命名的确切日期我**没查到**。[待核]
- 所以：Hy = 混元新的对外品牌缩写，同一个团队、同一条产品线；中文场景里“混元 Hy4”“腾讯 Hy4”指同一个东西。

**时间线**

| 日期 | 事件 | 来源 |
|---|---|---|
| 04-23 / 04-24 | Hy3 preview 开源（295B MoE，21B 激活） | HF 模型卡 News 写“2026-04-23”[一手] https://huggingface.co/tencent/Hy3-preview；腾讯官网稿日期 04-24 为搜索摘要[待核] |
| 07-06 | Hy3 正式版（OpenRouter 上架日 07-06；HF 为 Apache-2.0） | [一手] https://openrouter.ai/api/v1/models ；https://huggingface.co/tencent/Hy3 |
| 08-28 | Hy4 preview（770B 总参 / 49B 激活 / 1M 上下文），WorkBuddy、CodeBuddy、元宝、ima 首发，限免两周 | OpenRouter 上架日 08-28 [一手]；官网稿为搜索摘要 [一手，仅搜索摘要] https://www.tencent.com/tencent-releases-and-open-sources-ten ；新华网 https://www.news.cn/tech/20260828/b12d8417291b4193ba9e5d435a1a40db/c.html [二手] |
| 11-04 | Hy4 正式版（首次引入视觉；“首次跻身最强开源模型之列”）；WorkBuddy 同步上线 | OpenRouter 上架日 11-04 [一手]；IT之家 / 爱范儿转述 [二手] https://tech.ifeng.com/c/8xmDr7Kj2BU |
| 11-16 | Hy4 flash 发布 | OpenRouter 上架日 11-16 [一手] |
| 11-17 / 11-18 | Hy4 flash、FP8、Base 版权重开源 | HF 仓库创建 11-17 [一手]；17173 / 凤凰等 [二手] |
| 11-18 | 腾讯 Q3：马化腾称“混元 Hy4 已达到国内领先水平，Hy4 flash 则显著降低了推理成本” | [二手] http://stock.10jqka.com.cn/20261118/c681967853.shtml |

补一条：HF 上 Hy4 仓库的创建时间是 10-29，早于官方发布 11-04，GitHub 仓库 10-28 创建。这是正常的“先建库后公布”，不矛盾。

**官方定位与规格**

- **Hy3**：295B MoE、21B 激活、256K 上下文、192 专家 top-8。模型卡写它“outperforms similar-size models and rivals flagship open-source models with 2-5x parameters”；盲评 270 位专家，Hy3 得 2.67/4，GLM-5.1 得 2.51/4；幻觉率从 12.5% 降到 5.4%（内部评测）。[一手] https://huggingface.co/tencent/Hy3 。WorkBuddy 里它是长期限免的“办公主力”，有文章称其占自选模型使用量超 60%（07-31，单一来源）。[二手] https://cloud.tencent.com/developer/article/2718972
- **Hy4**：770B 总参 / 49B 激活、78 层、1M 上下文、文本 + 图像理解，许可 Tencent Hy License。[一手] https://huggingface.co/tencent/Hy4
- **Hy4 flash**：模型卡称 “our most cost-effective Hy model to date”，总参 220B（含 64B Engram 参数）、每 token 仅 12B 激活、1M 上下文、原生文本 + 图像输入。官方推荐：“Hy4 flash 用于大多数日常生产力任务（深度搜索、文档处理、做 PPT、简单前端 demo、电脑操作）；长程软件工程等复杂任务推荐 Hy4。” [一手] https://huggingface.co/tencent/Hy4-flash
- 版权与许可：Hy3 是 Apache-2.0（HF 元数据）；Hy4 / Hy4 flash 是“Tencent Hy License”（`license: other`）。IT之家有一篇写 Hy4 是 Apache 2.0，与 HF 不符，以 HF 为准。[一手] 上述 HF 页面
- 总参数细节：Hy4 flash 官方卡写 220B；多家媒体写 224B，后者是把 Engram 与其他部分相加的口径差，别用 224B。[一手 vs 二手]

**评测与用量证据（带日期）**

- Hy4 flash 官方内部评测 WorkIndex（“基于 WorkBuddy 典型任务”的 8 个评测集：做 PPT、改 PPT、文档编辑、表格修复、音视频处理、视觉理解等）：Hy4 flash 42.1 分，Hy4 preview 39.7，Hy4 51.4；单任务成本是 Hy4 preview 的 1/13、Hy4 的 1/20。[一手，自家评测] https://huggingface.co/tencent/Hy4-flash
- 盲评：85 位内部 WorkBuddy 用户、259 个任务，Hy4 flash 满意度 2.79/4，Claude Haiku 5.5 为 2.81/4；Hy4 flash 单任务成本 0.26 元、中位完成时间 6.7 分钟。[一手，自家评测，非独立复现] 同上
- Hy4 preview 官方内部盲测 163 位专家、203 个工程任务：Hy4 preview 2.99/4，GLM 5.3 为 2.92，Kimi K3 为 2.94。[二手，转述腾讯自测] 搜索摘要
- OpenRouter 上架价（每百万 token，输入 / 输出）：Hy4 flash 0.07 / 0.281 美元；Hy4 0.834 / 2.501；Hy3 0.132 / 0.528。[一手] https://openrouter.ai/api/v1/models （抓取于 12-06）
- HF 下载量（12-06 抓取）：Hy3 约 10.1 万，Hy4 flash 约 2.1 万，Hy4 约 0.8 万。[一手]
- 以上全是腾讯自测或平台数据，**我没有找到独立第三方对 Hy4 / Hy4 flash 的复现评测。**
- “Hy4 积分抵扣限时 5 折”“Hy Token Plan 最新支持 Hy4、Hy4 flash、GLM-5.4”：腾讯云官方活动页。[一手] https://cloud.tencent.com/act/pro/workbuddy

## B-2 阶跃星辰 Step-5

**公司背景**

- 成立于 2023 年（百度百科写 2023 年 4 月，未亲读），创始人 / CEO 姜大昕，前微软全球副总裁；业内把它列入“大模型六小虎”。[二手] https://finance.sina.com.cn/roll/2026-01-26/doc-inhiqxfe0768573.shtml （我读到了正文）
- 2026 年 1 月，千里科技董事长、旷视联合创始人印奇出任阶跃星辰董事长，同期完成超 50 亿元 B+ 轮融资；管理团队为 1+3：印奇、CEO 姜大昕、首席科学家张祥雨（ResNet 作者）、CTO 朱亦博（前字节 AI Infra 负责人）；分工是印奇管顶层战略、资本、终端商业化，姜大昕继续主持技术研发和日常经营；阶跃核心算法团队主要来自旷视体系。[二手] 同上
- 公司路线：“原生多模态”，“AI + 终端”战略。[二手] 同上

**发布与规格**

- 前身 Step 5 Preview：HF 仓库创建 2026-09-20，FP8 与 BF16 版权重均在 HF，许可 `other`；600B 总参 / 27B 激活 / 1M 上下文，文本 + 图像输入。模型卡：“StepFun's flagship model for agentic work… particular strength in finance”。[一手] https://huggingface.co/stepfun-ai/Step-5-Preview
- **Step 5 正式版发布于 2026-12-01**（OpenRouter 上架日 11-30）。官方文档：Step 5 是“面向 Agentic Work 打造的最新旗舰模型”，“在软件工程、专业办公、网页设计、3D 场景构建及交互式应用开发等场景中表现出色”，原生支持文本 / 图片 / 视频输入，1M 上下文，最大输出 64K。[一手] https://platform.stepfun.com/docs/zh/guides/models/step-5 ；https://openrouter.ai/api/v1/models
- 发布细节：采用与 Preview 相同的稀疏 MoE（约 600B / 27B 激活）；Terminal-Bench 4.1 得 44.4%；完成整套评测的输出 token 比 Preview 少约 38%，单任务平均输出 token 少 53%，单任务平均 API 成本降 36%。开放渠道包括阶跃开放平台、阿里云百炼、OpenRouter、OpenCode、Qoder、千问办公、Step Code、腾讯云 TokenHub、TRAE、**WorkBuddy** 等。[二手] https://www.ifanr.com/digest/1696869 （2026-12-01，我读到了正文）
- 匿名阶段：Step 5 此前以匿名代号“HungerG”在编程平台限时免费测试，过去七天处理词元超 8 万亿，进入平台周调用量前三；11 月 30 日董事长印奇确认“HungerG”即 Step 5。[二手] https://finance.sina.com.cn/wm/2026-12-02/doc-inkauaca9286340.shtml （新华网稿，2026-12-02，我读到了正文）
- 价格：每百万词元输入 1 美元 / 输出 2.7 美元（OpenRouter 同价）。[一手 + 二手]
- 正式版权重：OpenRouter 记录的 HF id 是 `stepfun-ai/Step-5`，但该仓库我访问返回 401（未公开或需授权）。**正式版是否开放权重，我没有查到。**[待核]

**擅长什么（官方口径）**：软件工程 / 工具调用 / 专业知识工作（尤其金融）、网页设计与交互、长上下文 + 多模态、用更少 token 完成任务。

**评测 / 用量证据**

- Artificial Analysis 综合智能指数：Step 5 得 40 分，“在已知参数规模低于万亿的参评模型中位居全球第一”；Preview 当时为 29 分。[二手，转述 AA] 新华网稿与爱范儿。注意另一份搜索摘要把 Preview 写成 44 分，口径不一致。[待核]
- “HungerG”匿名阶段的 8 万亿词元数据见上。[二手]
- WorkBuddy 里：Step-5-Preview 先限免（0.00x），后 0.33x；你截图 Step-5 为 0.33x。[二手] https://blog.csdn.net/u013910042/article/details/168324614

## B-3 小米 MiMo-V2.6-Pro

**团队背景**

- Xiaomi MiMo 是小米首个推理大模型，2025 年 4 月开源 MiMo-7B（HF 仓库 2025-04-29 创建）；小米的“大模型 Core 团队”于 2025 年初组建。[二手] https://www.tmtpost.com/7815661.html 等；HF 日期 [一手] https://huggingface.co/api/models?author=XiaomiMiMo
- 负责人罗福莉：北师大本科、北大硕士（计算语言学）；曾在阿里达摩院机器智能实验室，主持开发 VECO；2022 年加入幻方量化 / DeepSeek，参与 DeepSeek-V2；2025-11-12 通过朋友圈确认在 Xiaomi MiMo 团队工作（并非小米公司新闻稿）；2025-12-17 首次公开亮相并介绍 MiMo-V2-Flash。[二手] https://news.qq.com/rain/a/20251112A039FA00 （我读到了正文）；亮相日期为搜索摘要。
- 小米大模型团队成立之初有 6,500 张 GPU，并在搭建万卡集群（报道口径，未见一手）。[二手] 同上

**MiMo 系列时间线**

| 日期 | 事件 | 来源 |
|---|---|---|
| 2025-04-29 | MiMo-7B 系列 | HF 仓库创建日 [一手] |
| 2025-05-30 | MiMo-VL-7B | HF [一手] |
| 2025-12-16 | MiMo-V2-Flash（HF），12-17 对外亮相 | HF [一手]；亮相 [二手] |
| 2026-03-18 | MiMo-V2-Pro / Omni / TTS | 搜索摘要，单一来源 [待核] |
| 2026-04-23 / 04-27 | V2.5 系列（HF 日期 04-27；ASR 04-23；媒体称 04-22 发布） | HF [一手]；04-22 [待核] |
| 2026-09-21 / 09-22 | **V2.6 系列开源**（Pro、Flash 两个原生全模态模型） | 官方新闻页写“更新时间 2026 年 09 月 22 日”[一手] https://mimo.mi.com/docs/zh-CN/news/latest/v2-6 ；HF 仓库创建 09-21 [一手] |
| 2026-10-20 | MiMo-V2.6-Pro 正式上线 WorkBuddy（小米技术官方宣布） | [二手] https://finance.sina.com.cn/stock/t/2026-10-20/doc-inivwpze1009511.shtml （仅搜索摘要） |

**官方定位与规格**

- 官方：MiMo-V2.6 是小米“探索 RSI（递归自我改进）路径的关键一步”，核心是规模化扩展强化学习算力；Pro 和 Flash 是“原生全模态”。[一手] https://mimo.mi.com/docs/zh-CN/news/latest/v2-6
- 官方称 MiMo-V2.6-Pro 在 Artificial Analysis 综合智能指数得 46 分，“超过 Kimi K3 和 Qwen3.8 Max，成为当前最强的开源模型；但与最强的闭源模型 Claude Fable 5.1 和 GPT-6 Astra 相比，仍有差距”。这是小米自报的口径。[一手，自报] 同上
- 规格：MiMo-V2.6-Pro-RL 是 1.02T 总参 / 42B 激活的稀疏 MoE，1M 上下文，输入文本 / 图像 / 视频 / 音频，MIT 许可。[一手] https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Pro-RL
- 官方价格：沿用 V2.5 的 API 定价；OpenRouter 上价为每百万 token 输入 0.435 / 输出 0.87 美元。官方称同等智能水平下价格仅为海外模型的 1/20 至 1/60（自报）。[一手] https://openrouter.ai/api/v1/models
- 官方强调的强项：长程 Agent、编程、3D 空间推理 / Blender 建模 / 计算机操作（CUA）、具身智能，官方称“多数 Agent Benchmark 上比肩 Claude Opus5 和 GPT-5.6 Sol”。[一手，自报] 同官方页
- WorkBuddy 侧的官方推荐场景（小米技术公告）：长任务托管、深度研究、设计出稿、文档办公、小工具开发。[二手] 上面 Sina 稿（仅搜索摘要）
- 数据出入：一篇 11 月底的报道把 MiMo V2.6 Pro 的 AA 分数写成 48 分，10 月官方口径是 46 分。[待核]

**评测 / 用量证据**

- AA 46 分（小米自报，2026-09-22）。[一手，自报]
- HF 下载量（12-06 抓取）：MiMo-V2.6-Pro-RL 约 3.5 万；Flash-RL 约 4.6 万。[一手]
- 第三方独立评测：**未查到。**

## B-4 Space-Bunny（Space Bunny）

**结论：已被官方认领。** 你笔记里的“未认领”需要更新。

**时间线**

- 2026-09-23 前后：以匿名身份出现在 OpenRouter（提供方一栏标“匿名”）。[二手，仅搜索摘要] https://www.huxiu.com/article/4899544.html
- 2026-09-27：OpenRouter 日调用约 3.99 万亿 token，OpenCode 约 8.3 万亿，两处榜单第一（IT之家引用的数据）；10 月 1 日抓取的 OpenRouter 周榜 28.4T 居首，第二名 DeepSeek V4.1 Flash 22.7T。[二手] https://developer.cloud.tencent.com/article/2754841 （我读到了正文，作者为社区个人）
- 2026-10-02：腾讯官宣 WorkBuddy 与 CodeBuddy 内置模型“独家支持 Space Bunny”；腾讯官方描述为“匿名 Flash 大模型，极速推理、编码能力强，原生支持文本、图像、视频输入，思考深度可调，上下文 1M，带工具调用能力”；WorkBuddy 界面显示 10 月 2 日至 10 月 7 日限时折扣，当时 0.03x。[二手，转述腾讯官方描述] 同上
- 2026-10-19：MiniMax 官方博客《MiniMax M3.1 Flash: Redefining Agent Performance and Cost》：“Space Bunny, which processed more than 200 trillion tokens while operating anonymously, was an early version of MiniMax M3.1 Flash.” [一手] https://www.minimax.io/blog/minimax-m31f （我读到了正文）
- 2026-10-19 当天更早：MiniMax 官方账号发了胡萝卜火箭短视频，被媒体解读为认领前奏。[二手] https://cloud.tencent.com/developer/article/2765848

**官方规格（MiniMax 博客，[一手]）**

- M3.1 Flash 是“下一代 Flash 模型”，在 agentic 任务、编码、Computer Use、网络安全上“代际提升”；线上推理“快近三倍”，使用成本降 70%；输出速度可达 200+ TPS，P50 稳定 170+ TPS。
- 评测：DeepSWE v1.1 73.7%；OSWorld V2 61.7；ALE 29.6；CyberGym 82%；BankerToolBench 76.2。均为官方自报。
- 价格：每百万 token 输入 0.15 美元 / 输出 0.60 美元 / 缓存输入 0.015 美元。
- 官方当时写“Model weights will be released later”；HF 上 MiniMaxAI/MiniMax-M3.1-Flash 仓库创建于 2026-10-17，许可 `other`，下载量约 14.2 万（12-06 抓取）。[一手] https://huggingface.co/MiniMaxAI/MiniMax-M3.1-Flash

**WorkBuddy 内的规格（二手，转述客户端）**

- 官方描述“推理速度极快、编码能力强，原生支持文本 / 图像 / 视频输入”；倍率 0.08x；思考强度低 / 中 / 高 / 超高 / 极致五档；上下文窗口 300K / 600K / 1M 三档（默认 300K）。认领后，WorkBuddy 列表里同时出现匿名名 “Space Bunny” 与正式名 “MiniMax-M3.1-Flash”，倍率都是 0.08x。[二手] https://cloud.tencent.com/developer/article/2765848 （2026-10-21，我读到了正文）
- 你的截图里这两个名字并存、倍率相同，与这篇记载一致。

**各方猜测（匿名期，现已被官方证实，仅留作历史记录）**：分词器测试指向 MiniMax M3 分词器，规格也与 MiniMax Code 配置里的 M3.1-Flash-Preview 对齐，当时只能当“高置信度推测”。[二手] https://developer.cloud.tencent.com/article/2754841

**争议**：有分析认为 OpenRouter 调用量榜单只反映单一渠道流水，“匿名先上榜、再认领”带营销属性。[二手] https://www.huxiu.com/article/4899544.html （仅搜索摘要）

**补充（不在你列表里，但在你的截图里）：MiniMax-M4**

- MiniMax 官方博客：M4 “Natively multimodal with 2.74 trillion total parameters, 66 billion active parameters per token, and a 1-million-token context window”；API 价 0.80 / 3.10 美元（每百万输入 / 输出）。OpenRouter 上架日 2026-12-03。[一手] https://www.minimax.io/blog/m4
- 是否开放权重有分歧：OpenRouter 描述写“open-weight”，另有文章称 Artificial Analysis 页面标为专有（闭源）。[待核]
- WorkBuddy 上线、0.35x：12-05 快照的二手文章。[二手] https://www.80aj.com/2026/12/04/workbuddy-minimax-m4-cost-comparison/ （仅搜索摘要）

---

# C. “个人智能体”这条线（2025 → 2026 年 12 月）

## C-1 时间线（只列有出处的）

| 年月日 | 产品 | 在这条线上新在哪 | 来源 |
|---|---|---|---|
| 2025-02-24 | Claude Code（research preview） | 终端里的智能体编程：让开发者把“大块工程任务”委托给 Claude | [一手] https://www.anthropic.com/news/claude-3-7-sonnet |
| 2025-03 | Manus | 通用 Agent，能做市场调研、编码、数据分析；后被 Meta 收购 | CNBC 写“earlier this year”[二手] https://www.cnbc.com/2025/12/30/meta-acquires-singapore-ai-agent-firm-manus-china-butterfly-effect-monicai.html ；“3 月”为搜索摘要 [待核] |
| 2025-04-18 | 扣子空间（内测） | 字节通用 Agent，邀请码制，能拆任务并用浏览器、代码编辑器，交付网页 / PPT / 飞书文档 | [二手，仅搜索摘要] https://www.oschina.net/comment/news/345779 |
| 2025-05-16 | OpenAI Codex | 云端软件工程 Agent，可多任务并行 | [一手] https://openai.com/index/introducing-codex/ |
| 2025-05-22 | Claude Code 正式可用 | 终端 + IDE + 后台运行（SDK） | [一手] https://www.anthropic.com/news/claude-4 |
| 2025-07-17 | ChatGPT agent | “ChatGPT now thinks and acts … using its own computer”，把 Operator 与 deep research 合并 | [一手] https://openai.com/index/introducing-chatgpt-agent/ |
| 2025-07 → 11-12 | 字节 TRAE SOLO | 7 月先作为 IDE 里的 SOLO 模式；11-12 正式版；2026-03-31 拆出独立端；定位从编程扩展到通用工作台 | [二手] https://finance.sina.com.cn/tech/it/2025-11-14/doc-infxkhuw4416623.shtml ；https://finance.sina.cn/stock/jdts/2026-04-01/detail-inhsysky1809325.d.html （仅搜索摘要） |
| 2025-11-24 → 2026-01-30 | OpenClaw（前身 Warelay → CLAWDIS → Clawdbot → Moltbot → OpenClaw） | 开源、本地优先，以微信 / WhatsApp 等即时通讯为界面的个人 Agent；一两个月内爆红，GitHub 星标 39 万以上（12-06 抓取） | Wikipedia 与 GitHub [二手] https://en.wikipedia.org/wiki/OpenClaw ；GitHub 仓库创建日 2025-11-24 [一手] https://api.github.com/repos/openclaw/openclaw |
| 2025-12-30 | Meta 收购 Manus | 通用 Agent 被大厂收编；Meta 称 Manus 将退出中国业务；WSJ 报交易额超 20 亿美元 | [二手] CNBC 同上 |
| 2026-01-12 | Claude Cowork（research preview） | 给非开发者用的“桌面电脑 Agent”，先给 Claude Max 的 macOS 用户 | [二手] https://aragonresearch.com/anthropic-claude-cowork/ （仅搜索摘要） |
| 2026-01-30 → 03-03 | 阿里 QoderWork | 阿里首个桌面 Agent，1-30 邀测，3-03 全面开放，Mac / Windows | [二手，仅搜索摘要] https://finance.sina.com.cn/wm/2026-03-03/doc-inhpstts4735584.shtml |
| 2026-02-15 | Steinberger 加入 OpenAI | Altman：“joining OpenAI to drive the next generation of personal agents”；OpenClaw 转入基金会 | [二手] https://www.cnbc.com/2026/02/15/openclaw-creator-peter-steinberger-joining-openai-altman-says.html （我读到了正文） |
| 2026-03-04 / 03-09 | **腾讯 WorkBuddy** | 免部署的桌面办公 Agent，兼容 OpenClaw Skills，可经企微 / 微信 / 钉钉 / 飞书 / QQ 远程指挥，本地沙箱 + 云端沙箱 | [一手] https://www.codebuddy.cn/docs/workbuddy/Changelog ；https://www.workbuddy.cn/llms.txt |
| 2026-03 前后 | 国内“龙虾”潮：腾讯 QClaw（微信直连）、Kimi Claw（云端托管，默认 Kimi K2.5）、字节 ArkClaw、阿里 CoPaw、华为小艺 Claw、小米 miclaw | 大厂把 OpenClaw 类能力做成产品 | [二手，仅搜索摘要] https://view.inews.qq.com/k/20260311A061HM00 |
| 2026-04-09 | Claude Cowork 正式可用 | 付费计划、macOS 与 Windows | [二手，仅搜索摘要] https://linas.substack.com/p/anthropic-claude-2026-every-launch-guide |
| 2026-04-22 | OpenAI workspace agents | 团队共享的云端长期运行 Agent，由 Codex 驱动 | [二手，仅搜索摘要] https://the-decoder.com/openai-launches-workspace-agents-that-turn-chatgpt-from-a-chatbot-into-a-team-automation-platform/ |
| 2026-07-09 | OpenAI ChatGPT Work | 合并 workspace agents、Codex 桌面端和托管站点 | 仅一个来源 [待核] https://enterprisedna.co/resources/news/openai-chatgpt-work-enterprise-agents-codex-july-2026/ ；OpenAI 两个旧发布页已标注“This launch post is outdated … explore Workspace agents / ChatGPT Work”[一手] |
| 2026-07 下旬 → 08-26 | 阿里千问办公（QwenWork） | 整合 QoderWork 等，与 Qwen3.8-Max 同期；深度接入钉钉 | [二手] https://developer.aliyun.com/article/1753347 ；产品介绍 [一手] https://help.aliyun.com/zh/qwenwork/qwenwork-intro （日期来源不一致 [待核]） |
| 2026-08-25 | 字节“豆包工作” | 桌面 + 云端虚拟机 + 飞书内嵌三种形态；9-02 加入多 Agent 并行 | [二手，仅搜索摘要] https://www.woshipm.com/?p=6489815 [待核] |
| 2026-09-16 | **Claude Cowork 并入 Claude** | “Claude Cowork and chat are now one Claude”：不用再选“聊天还是 Cowork”，合上笔记本后仍可继续工作；Enterprise 10-23、Team 11-12 正式可用 | [一手] https://claude.com/resources/articles/cowork-is-now-claude |
| 2026-10-29 | 腾讯 Buddy One | 以 WorkBuddy 为核心的统一积分 / 会员，接入腾讯文档、会议、ima、网盘 | [二手] http://stock.10jqka.com.cn/20261118/c681967853.shtml |
| 2026-12-02 | OpenAI dots 扩到 ChatGPT Plus | “remarkably capable, proactive personal assistants that can take on ongoing responsibilities” | [一手] https://openai.com/index/bringing-dots-to-more-people-in-chatgpt/ |

**OpenClaw 日期不一致说明**：Wikipedia 信息框写 Warelay 2025-11-24、CLAWDIS 12-03、Clawdbot 2026-01-02、Moltbot 01-27、OpenClaw 01-30；CNBC 写“launched last month”（即 1 月）；另有文章说 Clawdbot 是 2025 年 11 月上线。更名原因：Anthropic 对 Clawdbot 名称的商标投诉。[二手] https://en.wikipedia.org/wiki/OpenClaw 。我没有找到 OpenClaw 官方的更名公告原文。[待核]

**OpenClaw 2.0**：Wikipedia 信息框写 2026-08-30 发布 2.0（v2026.8.1）。未核实。[待核]

## C-2 2026 年下半年业界怎么描述“personal agent”

1. **Anthropic，2026-09-16（官方）**：“Starting today, Claude Cowork and chat are merging into one Claude. Bring a quick question, or hand over a report due at noon, and Claude takes it from there, even after you’ve closed your laptop.”（用户不用再决定任务该去哪）。[一手] https://claude.com/resources/articles/cowork-is-now-claude
2. **OpenAI，2026-12-02（官方）**：dots 是“remarkably capable, proactive personal assistants that can take on ongoing responsibilities. They learn what matters to you, get things done your way, and find ways to help before you ask.” 并已在 Plus（20 美元档）全球推出。[一手] https://openai.com/index/bringing-dots-to-more-people-in-chatgpt/ 。上半年的前奏：Altman 2026-02-15 称 Steinberger“驱动下一代 personal agents”，“we expect this will quickly become core to our product offerings”。[二手] CNBC 链接见 C-1
3. **腾讯，2026-11-18（财报转述）**：马化腾称“按用户每日大语言模型 Token 消耗总量，我们相信 WorkBuddy 已发展成为国内规模最大的 AI 应用”；WorkBuddy 日活超千万，收入环比 5 倍以上。同一场合他在内部称智能革命“不投入拥抱，就是被颠覆。这是一个生死存亡的问题”。[二手] http://stock.10jqka.com.cn/20261118/c681967853.shtml 、http://www.eeo.com.cn/2026/1203/1111218.shtml （后者仅搜索摘要）
4. **主流媒体的概括**：CNBC 写道，消费者和企业正“swarm to products that can autonomously complete tasks, make decisions, and take actions on behalf of users without constant human guidance”。[二手] CNBC 2026-02-15 同上。国内媒体把这批产品分成三类：云服务派（Kimi Claw 等）、生态派（腾讯 QClaw、阿里 CoPaw）、桌面封装派（QoderWork、WorkBuddy）。[二手，仅搜索摘要] https://view.inews.qq.com/k/20260311A061HM00
5. **我没有找到**某家官方在 2026 年下半年明确用“personal agent 时代”这个词概括行业的正式表述。上面几条是各家对自家产品的描述，不是对“时代”的定义。deck 里若要写“时代”，建议标明是我们的概括。

## C-3 国内主要玩家与背后默认用的模型（查得到才写）

| 产品 | 公司 | 默认 / 内置模型 | 来源 |
|---|---|---|---|
| WorkBuddy | 腾讯 | 多模型：Auto 调度 + 手选；内置 Hy 系列（Hy3、Hy4、Hy4 flash）、GLM、Kimi、DeepSeek、MiniMax 等；支持自定义模型。具体默认模型 **未查到官方说明**（Auto 官方只写“平衡效果与速度”；有知乎称默认优先 DeepSeek V4.1 Flash，未证实） | [一手] 官方模型页；[二手] 知乎（仅搜索摘要） |
| 千问办公（含原 QoderWork） | 阿里 | 千问系列；同期发布 Qwen3.8-Max（2.4T 总参，950 亿激活，1M 上下文） | [一手] 官方帮助页；[二手] 阿里云开发者社区 |
| 豆包工作 | 字节 | 自动 + 豆包 2.1 Lite / Pro / Turbo，只用自家模型 | [二手，仅搜索摘要] CSDN https://blog.csdn.net/ShuYunBIGDATA/article/details/168645718 |
| TRAE SOLO | 字节 | **未查到** | — |
| Kimi Claw | 月之暗面 | 默认配 Kimi K2.5（2026-03 时点） | [二手，仅搜索摘要] |
| MiMo Claw / MiMo Desktop | 小米 | MiMo-V2.6-Pro / Flash；官方新闻标题写“Xiaomi MiMo Claw 正式版｜旗舰模型 + 金山办公，全新订阅服务上线” | [一手] https://mimo.mi.com/docs/zh-CN/news/latest/v2-6 （新闻列表标题；日期未取到） |
| 华为小艺 Work / Claw、字节 ArkClaw、腾讯 QClaw、阿里 CoPaw | 各家 | **默认模型未查到** | — |

补一条：同一份 CSDN 横评称 WorkBuddy 是三家桌面 Agent 里唯一支持外接自定义模型（OpenAI 协议 API）的。这是 7 月前后的第三方判断，未复核。[二手，仅搜索摘要]

---

# 未能核实清单

**最关键（建议你动手前自己在客户端核）**

1. **“倍率”的官方基准**：到底是“均衡档 = 1.0x”，还是“厂商国内官价 × 倍率”，还是别的。官方文档没写，二手来源互相不一致。
2. **“订阅优先”的确切含义**：我的“资源紧张时付费订阅用户优先获得容量”只是推断，没有一手来源原话。
3. **“夜间折扣”现行时段和适用范围**：23:00–08:00 来自 7 月的社区文章和第三方开源客户端；是否仍适用于你截图里的三个模型（DeepSeek-V4.1-Flash、GLM-5.2、DeepSeek-V4-Pro），未核实。是否对免费积分生效，来源互相矛盾。
4. **“限时免费”到期日**：Hy4 flash 的 0.00x 是否有明确截止日，官方未写；CLI 免费路由“官方未承诺长期免费”（二手）。
5. **截图里每个倍率的官方数字**：没有任何一手来源。MiMo-V2.6-Pro 的 0.13x 连二手印证都没找到。Kimi-K3.1-Pro 各来源给 0.97x / 约 1.3x / 约 1.9x。
6. **官方内置模型清单与你 16 个模型的差异原因**：是截图没截全、模型已下线，还是官方页没更新，无法判断。

**事实层面待核**

7. WorkBuddy 首发日：官方更新日志 03-04 与官网 llms.txt 03-09 并存；内测起点各说不一。
8. 混元改名为 Hy 的确切日期：腾讯官网英文稿只读到搜索摘要。
9. Step 5 正式版是否开放权重（HF 仓库访问返回 401）；Step 5 Preview 的 AA 分数是 29 还是 44。
10. MiniMax-M4 是否开放权重（官方 / OpenRouter 写 open-weight，另有来源称 AA 标为专有）。
11. MiMo-V2-Pro（03-18）与 V2.5（04-22）的发布日期：只有单一二手来源；V2.6-Pro 在 AA 的分数是 46 还是 48。
12. Manus 上线月份（2025 年 3 月）、扣子空间 2025-04-18 内测日、TRAE SOLO 2025-07 首发、豆包工作 2025-08-25 独立发布、千问办公发布日（07-27 或 08-26）、OpenAI ChatGPT Work（07-09）：都只有搜索摘要或单一来源。
13. OpenClaw 各名称生效日期、2.0 发布日期：来源是 Wikipedia 及其引用，不是官方公告。
14. 国内各家个人智能体的默认模型：TRAE SOLO、小艺 Work、ArkClaw、QClaw、CoPaw 未查到；Kimi Claw 默认 K2.5 为 3 月快照。
15. Buddy One VIP 的价格：页面前端渲染，读不到。
16. Hy4 / Hy4 flash / MiMo-V2.6-Pro / Step 5 / M3.1 Flash 的评测几乎全是各厂自测或自报，我没有找到独立第三方复现；Artificial Analysis 分数均为媒体或厂商转述，我没有直接读到 AA 页面。
17. “个人智能体时代”作为行业整体概括的正式官方表述：未查到，只有各家自家产品描述。

# 方法备忘

- 读到正文的页面：官方 WorkBuddy 文档（codebuddy.cn、workbuddy.ai、workbuddy.cn）、腾讯云企业版文档、HF 模型卡与 API、OpenRouter 模型列表接口、GitHub API、MiniMax / StepFun / 小米官方页面、Anthropic / OpenAI 官方页面，以及若干媒体与社区文章（标在各条后）。
- 标“仅搜索摘要”的条目：我只看到搜索工具给出的摘要，没读到原文，已降级为 [二手] 或 [待核]。
- tencent.com 新闻稿、知乎、linux.do 页面不能直接抓取（前端渲染或 403）。
- 外部请求里没有带任何个人或项目信息。
