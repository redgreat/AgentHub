# AgentHub
中瑞智能体工作台，工具集合

[AgentHub 产品需求文档 · V0.1 评审稿](docs/agenthub-review/index.html)

用浏览器直接打开本地 HTML，可试用权限演示或打印为 PDF。

[打开交互原型](docs/agenthub-review/prototype.html) · 本地浏览器直接打开，保留同目录下的 CSS 和 JS 文件。示例在当前页面内联动，刷新重置。

| 评审入口 | 可验证的流程 |
| --- | --- |
| [个人工作台](docs/agenthub-review/prototype.html#home) | 切换 WorkBuddy 与 CLI、查看授权、运行技能、追溯用量 |
| [智能问数](docs/agenthub-review/prototype.html#data) | 按月份与仓库查询出库量、核对口径和分段明细、拒绝越权 |
| [智能运维](docs/agenthub-review/prototype.html#ops) | 选择故障和步数、查看证据、提交反馈 |
| [知识库](docs/agenthub-review/prototype.html#kb) | 检索、引用、预览增量、发布与回退索引 |
| [MCP 服务管理](docs/agenthub-review/prototype.html#mcp) | 勾选库存查询、试调、发布，在工作台申请后回来审批，回滚版本 |
| [资源与权限](docs/agenthub-review/prototype.html#access) | 登记、绑定、审批和撤权，检查模块访问 |

联合评审时，在个人工作台点击「导出网关评审快照」，到网关「AgentHub 接入 → 连接与授权」导入 JSON。仅同步示例员工 U27 的 K17、K18 授权状态。两个原型独立计算用量。
