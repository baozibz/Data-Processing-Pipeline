export type RouteCategory = 'semantic' | 'rag' | 'multi-agent' | 'sota';

export interface PipelineStageDetail {
  stageId: string;
  stageOrder: string;
  title: string;
  role: string;
  mechanism: string;
  outputArtifact: string;
  codeExample?: {
    lang: string;
    caption: string;
    code: string;
  };
}

export interface ArchitectureRoute {
  id: string;
  name: string;
  subtitle: string;
  category: RouteCategory;
  categoryLabel: string;
  representativeProjects: string[];
  corePhilosophy: string;
  bestFor: string;
  activeStageIds: string[];
  stages: Record<string, PipelineStageDetail>;
}

export interface MultiTablePattern {
  id: string;
  name: string;
  shortLabel: string;
  projects: string;
  riskSolved: string;
  mechanism: string;
  steps: { label: string; detail: string }[];
  antiPatternSql: string;
  recommendedCodeTitle: string;
  recommendedCode: string;
}

export interface SandboxModel {
  id: string;
  name: string;
  shortLabel: string;
  projects: string;
  isolationLevel: string;
  coldStart: string;
  svgColdStart: string;
  statefulness: string;
  svgState: string;
  networkPolicy: string;
  architectureSummary: string;
  layers: { name: string; role: string; tech: string }[];
  securityBoundaryNotes: string[];
}

export interface SurveyedProject {
  id: string;
  name: string;
  org: string;
  category: RouteCategory;
  categoryLabel: string;
  semanticLayer: string;
  multiTableStrategy: string;
  largeSchemaStrategy: string;
  sandboxMechanism: string;
  strengths: string;
  tradeoffs: string;
}

export const HERO_ILLUSTRATION =
  '/src/assets/images/hero_data_agent_blueprint_1796953686881.jpg';
export const MULTITABLE_ILLUSTRATION =
  '/src/assets/images/diagram_multitable_graph_1796953684725.jpg';
export const SANDBOX_ILLUSTRATION =
  '/src/assets/images/diagram_sandbox_vault_1796953686641.jpg';

export const PIPELINE_NODES = [
  { id: 'intent', order: '01', label: '意图拆解', sub: 'Query 分解与槽位' },
  { id: 'linking', order: '02', label: 'Schema Linking', sub: '表/列/值多路检索' },
  { id: 'semantic', order: '03', label: '语义对齐 / 建模', sub: 'MDL / S2SQL / M-Schema' },
  { id: 'codegen', order: '04', label: 'SQL / 代码生成', sub: 'LLM 多候选与 AST' },
  { id: 'sandbox', order: '05', label: '沙箱 / 数仓执行', sub: 'MicroVM / Docker / 只读库' },
  { id: 'reflect', order: '06', label: '反思修复与可视化', sub: 'Self-Correction + 图表' },
] as const;

export const ARCHITECTURE_ROUTES: ArchitectureRoute[] = [
  {
    id: 'supersonic',
    name: '腾讯音乐 SuperSonic 语义层路线',
    subtitle: 'Headless BI + S2SQL 五站接力架构',
    category: 'semantic',
    categoryLabel: '语义层 + Headless BI',
    representativeProjects: ['SuperSonic (tme-opensource)', 'Snowflake Cortex Analyst'],
    corePhilosophy:
      '剥离大模型直接操作物理表的权力：LLM 只负责把自然语言映射为业务语义中间语言 S2SQL，底层多表 JOIN 与指标口径由 Headless BI 语义模型确定性翻译。',
    bestFor: '企业核心经营指标问数、口径要求 100% 统一、多事实表防扇形膨胀场景。',
    activeStageIds: ['intent', 'linking', 'semantic', 'codegen', 'sandbox', 'reflect'],
    stages: {
      intent: {
        stageId: 'intent',
        stageOrder: '01',
        title: '查询解析与词典提示',
        role: '识别业务时间粒度、指标关键词与多轮上下文继承',
        mechanism:
          '基于 Model Knowledge Base 预构建业务术语、同义词与枚举值倒排词典，在用户输入阶段即支持联想补全，消除歧义词。',
        outputArtifact: '带候选术语锚点的标准化 Query 上下文',
      },
      linking: {
        stageId: 'linking',
        stageOrder: '02',
        title: 'Schema Mapper（混合召回）',
        role: '精准对齐指标（Metric）、维度（Dimension）与实体（Entity）',
        mechanism:
          '结合向量检索与 LLM Function Calling，从主题域语义模型中召回相关的指标与维度定义，避免直接暴露几百张物理宽表字段。',
        outputArtifact: '已对齐的语义模型子集（Metrics + Dimensions + Enum Values）',
      },
      semantic: {
        stageId: 'semantic',
        stageOrder: '03',
        title: 'Semantic Parser 生成 S2SQL',
        role: '将意图转化为解耦物理 JOIN 的中间语义查询语言',
        mechanism:
          'LLM 生成类似 SQL 但仅引用“逻辑数据集、指标名、维度名”的 S2SQL；随后经过 Semantic Corrector 做语法与口径合法性校验。',
        outputArtifact: '经校验的 S2SQL 中间表达',
        codeExample: {
          lang: 'sql',
          caption: 'S2SQL 中间语义层（不含物理表 JOIN 细节）',
          code: `SELECT 部门, SUM(净销售额)
FROM 销售主题域
WHERE 订单日期 >= '2026-11-01' AND 区域 = '华东'
GROUP BY 部门;`,
        },
      },
      codegen: {
        stageId: 'codegen',
        stageOrder: '04',
        title: 'Semantic Translator 物理翻译',
        role: '确定性展开多表关联路径与三级权限过滤',
        mechanism:
          '依据建模阶段固化的主外键与关联路径，将 S2SQL 编译为对应数仓方言（ClickHouse/Doris/MySQL）的物理 SQL，并自动注入数据集、列级、行级权限。',
        outputArtifact: '可下推的物理方言 SQL（含 RLS 过滤）',
      },
      sandbox: {
        stageId: 'sandbox',
        stageOrder: '05',
        title: '受控只读数据源执行',
        role: '在只读查询引擎下安全执行并限流',
        mechanism:
          '纯 SQL 链路不启用重型 Python 容器，而是通过只读连接池、超时熔断与 LIMIT 注入保护底层生产数仓。',
        outputArtifact: '结构化结果集与聚合口径元数据',
      },
      reflect: {
        stageId: 'reflect',
        stageOrder: '06',
        title: '结果解释与关联推荐',
        role: '渲染图表并生成后续可钻取追问建议',
        mechanism:
          '根据返回字段类型自动匹配柱状/折线/明细表视图，并基于语义模型邻接维度推荐下一步分析问题。',
        outputArtifact: '交互式 BI 图表 + 下一步追问建议',
      },
    },
  },
  {
    id: 'wrenai',
    name: 'WrenAI MDL + DuckDB 语义引擎路线',
    subtitle: 'YAML 建模规范 + Ibis 跨方言编译',
    category: 'semantic',
    categoryLabel: '语义层 + Headless BI',
    representativeProjects: ['WrenAI (Canner/WrenAI)', 'dbt MetricFlow'],
    corePhilosophy:
      '用开源的 MDL（Modeling Definition Language）把物理表、计算字段与表间 Cardinality（1:N / N:1）固化为代码资产，结合向量索引实现确定性多表路由。',
    bestFor: '需要快速接入 DuckDB/PG/Snowflake 等异构数据源、重视版本化语义资产的团队。',
    activeStageIds: ['intent', 'linking', 'semantic', 'codegen', 'sandbox', 'reflect'],
    stages: {
      intent: {
        stageId: 'intent',
        stageOrder: '01',
        title: '自然语言意图路由',
        role: '判断用户是寻求取数、追问口径解释还是图表总结',
        mechanism:
          '区分元数据问答（Metadata QA）与实际查询生成，前者直接检索 MDL 描述回答口径定义，不浪费数据库算力。',
        outputArtifact: '路由决策（SQL 查询 / 口径说明 / 追问澄清）',
      },
      linking: {
        stageId: 'linking',
        stageOrder: '02',
        title: 'MDL Vector Indexing 检索',
        role: '从 Qdrant / 内存向量索引中定位核心 Model 与关联路径',
        mechanism:
          '将 MDL 中的 Model、Columns、Relationships 编译为语义索引文档；检索命中主模型后，自动沿 relationships.yml 拉取关联目标表。',
        outputArtifact: '精简后的子图 MDL 上下文',
      },
      semantic: {
        stageId: 'semantic',
        stageOrder: '03',
        title: 'MDL 关系约束与度量封装',
        role: '强制约束多表 Join 方向与汇总口径',
        mechanism:
          '通过 YAML 显式声明 MANY_TO_ONE、ONE_TO_MANY 及计算表达式，防止模型自由拼写错误的外键关联。',
        outputArtifact: '带关系拓扑约束的 MDL 编译清单 (mdl.json)',
        codeExample: {
          lang: 'yaml',
          caption: 'WrenAI MDL relationships.yml 显式声明多表关系',
          code: `relationships:
  - name: orders_to_customers
    models: [orders, customers]
    joinType: MANY_TO_ONE
    condition: orders.customer_id = customers.customer_id`,
        },
      },
      codegen: {
        stageId: 'codegen',
        stageOrder: '04',
        title: 'Ibis / Wren Engine 方言编译',
        role: '将逻辑查询计划翻译为目标引擎 SQL',
        mechanism:
          'Wren Engine 基于 Python Ibis 抽象层，把针对 MDL Model 的查询展开为底层物理表 CTE 与标准方言（如 DuckDB、BigQuery）SQL。',
        outputArtifact: '经干跑校验（Dry-Run）的目标 SQL',
      },
      sandbox: {
        stageId: 'sandbox',
        stageOrder: '05',
        title: 'DuckDB 向量+关系混合执行',
        role: '在本地或只读连接中高速完成分析与向量匹配',
        mechanism:
          '支持 DuckDB vss 扩展，把非结构化描述的向量相似度检索与传统订单表多表 JOIN 合并在一条 SQL 中完成。',
        outputArtifact: '结构化分析表与相关性排序结果',
      },
      reflect: {
        stageId: 'reflect',
        stageOrder: '06',
        title: 'E2E 验证修正与图表生成',
        role: 'SQL 语法修复 + Vega-Lite/Chart 配置生成',
        mechanism:
          '执行异常时把数据库错误信息回注修正循环；成功后生成推荐图表配置和业务结论摘要。',
        outputArtifact: '可视化视图与可追溯 SQL 血缘',
      },
    },
  },
  {
    id: 'dbgpt',
    name: 'DB-GPT 多智能体 + 容器沙箱路线',
    subtitle: 'AWEL 有向无环图 + dbgpt-sandbox 代码解释器',
    category: 'multi-agent',
    categoryLabel: '多智能体 + 代码沙箱',
    representativeProjects: ['DB-GPT (eosphoros-ai)', 'MetaGPT Data Interpreter', 'PandasAI'],
    corePhilosophy:
      '不仅局限于 Text2SQL，而是通过 AWEL 工作流编排 + 隔离代码沙箱（Docker/Podman），让 Agent 具备“取数 + Python 清洗 + 跨表合并 + 统计建模 + 画图”的全栈能力。',
    bestFor: '需要复杂归因分析、跨源数据混算（DB + Excel/CSV）以及动态生成 Python 图表的深度分析场景。',
    activeStageIds: ['intent', 'linking', 'semantic', 'codegen', 'sandbox', 'reflect'],
    stages: {
      intent: {
        stageId: 'intent',
        stageOrder: '01',
        title: 'AWEL 工作流规划与拆解',
        role: '将复杂分析问题编排为有向无环图（DAG）执行链',
        mechanism:
          '把自然语言任务拆解为数据获取节点、Python 计算节点、异常分支节点，实现可控的 Agent 状态流转。',
        outputArtifact: 'AWEL DAG 任务执行计划',
      },
      linking: {
        stageId: 'linking',
        stageOrder: '02',
        title: '知识图谱 / 向量 Schema Linking',
        role: '在多库多表环境中提取相关 Schema 与指标口径',
        mechanism:
          '结合元数据向量检索与表关系图谱，裁剪无关表结构，抽取关联键与样例值，控制 Prompt 长度。',
        outputArtifact: '裁剪后的多表 Schema 与关联提示',
      },
      semantic: {
        stageId: 'semantic',
        stageOrder: '03',
        title: '工具路由（SQL vs Python）',
        role: '决定用纯 SQL 下推，还是拉取后用 Python 深度计算',
        mechanism:
          '聚合统计优先走 SQL 下推；涉及同比序列预测、多文件 Merge 或自定义图表时切换至 Data Analyst Code Agent。',
        outputArtifact: '多步骤取数与计算路由策略',
      },
      codegen: {
        stageId: 'codegen',
        stageOrder: '04',
        title: 'SQL + Python 分析脚本生成',
        role: '编写分步取数 SQL 与 Pandas/DuckDB 计算脚本',
        mechanism:
          '生成包含数据清洗、Pandas 多表关联（pd.merge）、缺失值填充与 Matplotlib/Plotly 渲染的完整 Python 脚本。',
        outputArtifact: '待执行 SQL 与隔离 Python 脚本',
        codeExample: {
          lang: 'python',
          caption: '沙箱内通过 DuckDB / Pandas 完成跨表加工与归因计算',
          code: `import duckdb
# 将前置裁剪出的 Parquet 切片在沙箱内极速关联计算
df = duckdb.sql("""
  SELECT p.category,
         SUM(r.refund_amt)
           / NULLIF(SUM(o.pay_amt), 0) AS refund_rate
  FROM 'orders_slice.parquet' o
  JOIN 'refunds_slice.parquet' r
    ON o.order_id = r.order_id
  JOIN 'products.parquet' p
    ON o.sku_id = p.sku_id
  GROUP BY 1 ORDER BY 2 DESC LIMIT 5
""").df()`,
        },
      },
      sandbox: {
        stageId: 'sandbox',
        stageOrder: '05',
        title: 'dbgpt-sandbox 隔离容器执行',
        role: '在 Docker / Podman 有状态会话中安全运行生成代码',
        mechanism:
          '控制层通过 runtime_factory 优先调度 Docker/Podman 容器（隔离文件系统与网络），支持多轮会话保留中间 DataFrame 与输出文件。',
        outputArtifact: '沙箱产出的清洗结果与图表文件',
      },
      reflect: {
        stageId: 'reflect',
        stageOrder: '06',
        title: 'Traceback 捕获与多轮自愈',
        role: '自动修复列名错写、空值除零与语法错误',
        mechanism:
          '捕获沙箱返回的异常堆栈或 SQL 执行错误，触发反思分支重写代码并重新投入沙箱执行，直到产出合法结果。',
        outputArtifact: '最终交互图表、结论报告与复盘链路',
      },
    },
  },
  {
    id: 'xiyan',
    name: 'XiYan-SQL / JoyDataAgent 超大表路线',
    subtitle: 'TableRAG + LSH 值检索 + M-Schema 压缩',
    category: 'sota',
    categoryLabel: '超大规模库表 SOTA',
    representativeProjects: ['XiYan-SQL (阿里)', 'JoyDataAgent (京东)', 'Spider-Agent'],
    corePhilosophy:
      '直面“几百~几千张表、脏数据、复杂嵌套”的真实数仓战场：靠前置数据治理（DGP）+ 多路精准 Schema Linking + 高信噪比 M-Schema 格式 + 多候选执行一致性投票取胜。',
    bestFor: '表数量极大（500+ 张）、尚未完成完整 BI 语义建模、且存在大量高基数枚举与脏数据的复杂场景。',
    activeStageIds: ['intent', 'linking', 'semantic', 'codegen', 'sandbox', 'reflect'],
    stages: {
      intent: {
        stageId: 'intent',
        stageOrder: '01',
        title: '细粒度 Query 拆解与实体抽取',
        role: '把长难句拆为独立语义原子（指标、条件值、关联对象）',
        mechanism:
          '在检索前先剥离出显式实体词与数值过滤词（如“退货率”、“华东”、“2026Q3”），分别送入结构检索与值检索通道。',
        outputArtifact: '实体词袋 + 过滤条件值列表',
      },
      linking: {
        stageId: 'linking',
        stageOrder: '02',
        title: '多路 Schema Linking + LSH 值检索',
        role: '从千张表中高召回且低噪声地锁定最小表列子集',
        mechanism:
          '并行执行“表/列向量召回 + BM25 + 外键图谱 1~2 跳扩散 + LSH 局部敏感哈希枚举值匹配”，同时折叠按日分表（orders_*），避免上下文爆炸。',
        outputArtifact: 'Top-K 核心表、精简列与匹配枚举值',
      },
      semantic: {
        stageId: 'semantic',
        stageOrder: '03',
        title: 'M-Schema 高密度紧凑表示',
        role: '用专为 LLM 设计的半结构化格式替代冗长 DDL',
        mechanism:
          '将数据库 ID、表注释、字段类型、PK 标记、外键关系及少量真实样本值压缩进 M-Schema，大幅提升多表 Join 准确率。',
        outputArtifact: '紧凑型 M-Schema Prompt',
        codeExample: {
          lang: 'text',
          caption: 'XiYan-SQL M-Schema 紧凑结构示例',
          code: `【DB_ID】 retail_dw
# Table: dwd_order_detail (订单明细表)
[
  (order_id: BIGINT, 订单主键, Primary Key, Examples: [100892, 100893]),
  (region_code: VARCHAR, 区域编码, Examples: ['EAST_CN', 'NORTH_CN']),
  (sku_id: BIGINT, 商品ID, Examples: [55012, 88201])
]
【Foreign keys】
dwd_order_detail.sku_id = dim_sku_info.sku_id`,
        },
      },
      codegen: {
        stageId: 'codegen',
        stageOrder: '04',
        title: '多路径候选生成（Multi-Path）',
        role: '同时采用多风格策略生成多条候选 SQL',
        mechanism:
          '结合 Divide-and-Conquer（分治 CTE）与 Chain-of-Thought 多种提示范式生成 N 条候选 SQL，覆盖复杂嵌套与窗口逻辑。',
        outputArtifact: '3~5 条候选 SQL 集合',
      },
      sandbox: {
        stageId: 'sandbox',
        stageOrder: '05',
        title: '沙箱试跑与执行一致性筛选',
        role: '以实际执行结果（而非纯文本相似度）筛选最优 SQL',
        mechanism:
          '在只读环境或 DuckDB 沙箱中试跑候选 SQL，剔除报错和全 NULL 空结果，基于执行结果聚类进行一致性投票（Self-Consistency）。',
        outputArtifact: '高置信度可执行 SQL 与验证结果',
      },
      reflect: {
        stageId: 'reflect',
        stageOrder: '06',
        title: 'Refiner 精修与诊断输出',
        role: '针对边界条件与空值问题进行最终微调并解释结论',
        mechanism:
          '由 Refiner Agent 复核时间边界、去重口径（COUNT DISTINCT）及空值处理，输出最终数据与归因洞察。',
        outputArtifact: '经复核的高准确率结果与归因结论',
      },
    },
  },
];

export const MULTI_TABLE_PATTERNS: MultiTablePattern[] = [
  {
    id: 'semantic-graph',
    name: '模式 A：语义粒度图托管 Join（防扇形膨胀）',
    shortLabel: '语义粒度图托管',
    projects: 'SuperSonic · WrenAI · Snowflake Cortex Analyst · dbt MetricFlow',
    riskSolved: '彻底消除 Fan Trap（一对多 Join 后求和翻倍）与 Chasm Trap（多事实表直连笛卡尔积）。',
    mechanism:
      '把“怎么 JOIN”从大模型手里拿走，由建模阶段固化的有向粒度图（Directed Granularity Graph）托管。编译器先在各自粒度表内完成预聚合 CTE，再按公共维表主键对齐合并。',
    steps: [
      { label: '01 粒度声明', detail: '标注 orders(订单粒度) 与 order_items(明细粒度) 的 1:N 方向' },
      { label: '02 分别预聚合', detail: '编译器自动拆出 CTE_1 算订单金额、CTE_2 算退款明细' },
      { label: '03 同粒度 Join', detail: '两份聚合后的中间表按共同维度键合并，指标零膨胀' },
    ],
    antiPatternSql: `-- ❌ 危险：直接多表 JOIN 后 SUM，orders.pay_amt 会因明细多行被重复累加！
SELECT c.region, SUM(o.pay_amt) AS total_pay, SUM(i.refund_amt) AS total_refund
FROM orders o
JOIN order_items i ON o.order_id = i.order_id
JOIN customers c ON o.cust_id = c.cust_id
GROUP BY c.region;`,
    recommendedCodeTitle: '✅ 语义编译器自动生成的分步 CTE（防扇形膨胀）',
    recommendedCode: `WITH order_agg AS (
  SELECT cust_id, SUM(pay_amt) AS pay_amt
  FROM orders GROUP BY cust_id
),
refund_agg AS (
  SELECT o.cust_id, SUM(i.refund_amt) AS refund_amt
  FROM order_items i
  JOIN orders o ON i.order_id = o.order_id
  GROUP BY o.cust_id
)
SELECT c.region,
       COALESCE(SUM(oa.pay_amt), 0) AS total_pay,
       COALESCE(SUM(ra.refund_amt), 0) AS total_refund
FROM customers c
LEFT JOIN order_agg oa ON c.cust_id = oa.cust_id
LEFT JOIN refund_agg ra ON c.cust_id = ra.cust_id
GROUP BY c.region;`,
  },
  {
    id: 'sandbox-duckdb',
    name: '模式 B：多条单表 SQL 抽数 + 沙箱 DuckDB/Pandas 混算',
    shortLabel: '沙箱 DuckDB 混算',
    projects: 'DB-GPT · MetaGPT Data Interpreter · PandasAI · E2B 架构',
    riskSolved: '解决单条 SQL 难以表达复杂循环计算、以及异构源（数仓 + 本地 Excel/CSV）无法直接跨库 JOIN 的问题。',
    mechanism:
      'Agent 先下发多条简单、可控的带条件取数 SQL，将缩小后的数据子集拉入外置隔离沙箱；再利用 DuckDB 向量化引擎或 Pandas 在沙箱内完成多表关联、统计检验与可视化。',
    steps: [
      { label: '01 局部切片抽取', detail: '用简单 WHERE 条件从数仓拉取目标时间段窄表切片' },
      { label: '02 注入隔离沙箱', detail: '以 Parquet/Arrow 格式挂载进 E2B / Docker 沙箱内存' },
      { label: '03 沙箱高速迭代', detail: 'Agent 用 DuckDB/Pandas 反复关联试算并产出 Plotly 图表' },
    ],
    antiPatternSql: `-- ❌ 危险：直接对数仓十亿级日志与外部 CSV 做盲目大表全量 CROSS/OUTER JOIN
-- 极易打满 Hive/ClickHouse 内存并引发集群超时熔断`,
    recommendedCodeTitle: '✅ 沙箱内多源切片关联与指标衍生计算',
    recommendedCode: `import duckdb, pandas as pd

# 1. 已由前置权限节点裁剪并推送至沙箱的 Parquet 切片与上传的业务目标表
targets_df = pd.read_excel('/sandbox/work/q4_targets.xlsx')

# 2. 在沙箱进程内通过 DuckDB 直接联合查询 Parquet 与内存 DataFrame
result = duckdb.sql("""
  SELECT s.dept_name,
         SUM(s.gmv) AS actual_gmv,
         t.target_gmv,
         ROUND(SUM(s.gmv) / NULLIF(t.target_gmv, 0) * 100, 2) AS achieve_pct
  FROM '/sandbox/data/sales_2026_q4.parquet' s
  INNER JOIN targets_df t ON s.dept_id = t.dept_id
  GROUP BY s.dept_name, t.target_gmv
  ORDER BY achieve_pct DESC
""").df()`,
  },
  {
    id: 'template-ast',
    name: '模式 C：历史成熟 SQL 模板召回 + AST 映射改写',
    shortLabel: '模板召回与 AST 改写',
    projects: 'Vanna · DataEase SQLBot · JoyDataAgent',
    riskSolved: '解决复杂多表暗含业务口径（如“剔除测试账号、仅算已核销订单”）靠表结构推断不出来的痛点。',
    mechanism:
      '将数仓团队沉淀的黄金多表 SQL（Verified Queries）与业务释义存入向量库。问数时召回最相似的黄金模板作为脚手架，LLM 只改写过滤条件与分组维度，再由 SQL AST 解析器核验表名与关联键。',
    steps: [
      { label: '01 语义检索黄金 SQL', detail: '匹配“净营收”、“复购率”等已验收多表 SQL 范例' },
      { label: '02 局部参数化改写', detail: '保留底层多表 Join 骨架，只替换时间窗与维度列' },
      { label: '03 AST 结构审计', detail: '解析抽象语法树，阻断非法表引用与笛卡尔积无条件 JOIN' },
    ],
    antiPatternSql: `-- ❌ 漏掉隐性业务过滤条件（如测试单、未支付单、逻辑删除标记）
SELECT COUNT(*) FROM orders o JOIN users u ON o.uid = u.id;`,
    recommendedCodeTitle: '✅ 召回黄金模板保留隐性业务口径后仅改写维度',
    recommendedCode: `-- 黄金模板自动保留 is_test = 0 与 status IN ('PAID', 'SHIPPED') 口径
SELECT u.city_tier,
       COUNT(DISTINCT o.order_id) AS valid_orders
FROM dwd_orders o
INNER JOIN dim_users u ON o.user_id = u.id AND u.is_test = 0
WHERE o.order_status IN ('PAID', 'SHIPPED')
  AND o.dt BETWEEN '2026-11-01' AND '2026-11-30'
GROUP BY u.city_tier;`,
  },
  {
    id: 'exploratory-cte',
    name: '模式 D：探查式多轮试探 + 分步 CTE 构建',
    shortLabel: '探查式多轮 CTE',
    projects: 'Spider-Agent (Spider 2.0) · 通用 Code Agent',
    riskSolved: '解决老旧业务库缺失外键约束、字段格式不统一（如 ID 带前导零或大小写混杂）导致的 Join 失败。',
    mechanism:
      '模仿资深数据工程师：先运行探查查询查看两表连接键样本与匹配率，发现格式差异后在 CTE 中显式做 TRIM / CAST / LOWER 清洗对齐，再执行最终多表 JOIN。',
    steps: [
      { label: '01 样本探查', detail: '抽样检查关联键数据类型、前导空格与枚举分布' },
      { label: '02 清洗规范化 CTE', detail: '在独立 CTE 内统一 CAST 类型与字符串格式' },
      { label: '03 交集验证与出数', detail: '确认 JOIN 后非全空再输出完整统计结果' },
    ],
    antiPatternSql: `-- ❌ 盲目按原始字符串 JOIN，因一侧带 'ORD-' 前缀导致结果全为 0 行
SELECT * FROM erp_orders a JOIN wms_shipments b ON a.ord_no = b.ord_no;`,
    recommendedCodeTitle: '✅ 探查格式差异后构建清洗对齐 CTE',
    recommendedCode: `WITH clean_wms AS (
  SELECT REPLACE(UPPER(TRIM(ord_no)), 'ORD-', '') AS norm_ord_no,
         shipped_at
  FROM wms_shipments
)
SELECT a.ord_no, a.amount, w.shipped_at
FROM erp_orders a
LEFT JOIN clean_wms w ON CAST(a.ord_no AS VARCHAR) = w.norm_ord_no
LIMIT 100;`,
  },
];

export const SANDBOX_MODELS: SandboxModel[] = [
  {
    id: 'e2b-microvm',
    name: 'E2B Firecracker MicroVM 云原生隔离沙箱',
    shortLabel: 'MicroVM 硬件级隔离',
    projects: 'E2B · Modal · MetaGPT / LangGraph 生产级部署',
    isolationLevel: '强隔离（独立 Linux 内核 + KVM 虚拟化）',
    coldStart: '~150ms - 500ms',
    svgColdStart: '150ms - 500ms',
    statefulness: '会话级生命周期（用完即焚）',
    svgState: '用完即焚生命周期',
    networkPolicy: '默认切断企业内网直连，仅通过受控 API 注入切片',
    architectureSummary:
      '为每个用户的复杂分析任务动态拉起一台微型虚拟机。Agent 在内部可自由执行任意 Python、DuckDB 与 Shell 脚本，彻底杜绝容器逃逸与内网横向渗透风险。',
    layers: [
      { name: '主控网关 (Control Plane)', role: '负责用户鉴权、Schema Linking 与数据切片裁剪', tech: 'FastAPI / Spring Boot' },
      { name: '切片投递通道 (Data Slice)', role: '仅将授权后的子表以 Parquet 推入沙箱，物理隔离生产库', tech: 'Presigned S3 / Arrow Flight' },
      { name: 'MicroVM 沙箱执行面', role: '硬件虚拟化隔绝宿主机，内嵌 DuckDB + Pandas + Plotly', tech: 'Firecracker + E2B SDK' },
    ],
    securityBoundaryNotes: [
      '即使发生恶意 Prompt 注入执行 os.system("cat /etc/passwd") 或死循环炸弹，影响严格局限在单次 MicroVM 内。',
      '生产数仓凭据（DB Password / IAM Role）永远不进入沙箱环境变量，沙箱只能读取当前会话被裁剪授权的数据切片。',
    ],
  },
  {
    id: 'dbgpt-docker',
    name: 'DB-GPT Docker / Podman 有状态容器沙箱',
    shortLabel: 'Docker 有状态沙箱',
    projects: 'DB-GPT (dbgpt-sandbox) · PandasAI (pandasai-docker)',
    isolationLevel: '容器级隔离（Namespaces + Cgroups + 只读挂载）',
    coldStart: '~800ms - 2s（预热池可降到 <200ms）',
    svgColdStart: '800ms - 2s (预热<200ms)',
    statefulness: '强有状态（保留跨轮变量、DataFrame 与产物文件）',
    svgState: '保留跨轮变量与文件',
    networkPolicy: '内网禁用 / 仅限白名单内部代理',
    architectureSummary:
      'DB-GPT 在 packages/dbgpt-sandbox 中采用三层架构（User Layer -> Control Layer -> Execution Layer），通过 runtime_factory 优先调度 Docker/Podman，实现多轮交互式分析的状态延续。',
    layers: [
      { name: 'User Layer (接口层)', role: '暴露统一代码/工具执行契约，解耦上层 Agent', tech: 'OpenAPI / RPC Schema' },
      { name: 'Control Layer (控制层)', role: '管理 Session 生命周期、超时强杀、配额限制与文件取回', tech: 'Session Manager' },
      { name: 'Execution Layer (执行层)', role: '按优先级自动降级调度容器运行时，隔离进程与资源上限', tech: 'Docker / Podman / Nerdctl' },
    ],
    securityBoundaryNotes: [
      '严格配置 --network=none 或独立隔离桥接网段，配合 --memory、--cpus 防止大表笛卡尔积撑爆宿主机。',
      '支持在连续 3~5 轮追问中复用同一份内存中间文件，避免每轮都重复向数仓抽数。',
    ],
  },
  {
    id: 'dify-seccomp',
    name: 'Dify Seccomp 系统调用级轻量沙箱',
    shortLabel: 'Seccomp 轻量沙箱',
    projects: 'Dify (langgenius/dify-sandbox)',
    isolationLevel: '系统调用级拦截（Linux Seccomp + Chroot）',
    coldStart: '< 30ms（无需拉起独立容器）',
    svgColdStart: '< 30ms 常驻复用',
    statefulness: '无状态单次函数执行',
    svgState: '无状态单次函数',
    networkPolicy: '强制经由 ssrf_proxy 校验外部请求防内网探测',
    architectureSummary:
      '面对高并发工作流中的轻量 Python 数据转换节点，为每次请求起独立 Docker 成本过高。Dify Sandbox 在常驻沙箱服务内部通过 Linux Seccomp 精确拦截危险系统调用，兼顾高吞吐与安全边界。',
    layers: [
      { name: 'API 入口与配额网关', role: '接收工作流代码节点脚本，校验执行超时与内存阈值', tech: 'Go Sandbox Daemon' },
      { name: 'Seccomp & Chroot 沙盒', role: '白名单放行基础读写与计算 Syscall，封禁进程派生与提权', tech: 'Linux Seccomp-BPF' },
      { name: 'SSRF 出口代理', role: '隔离所有出站网络调用，禁止访问内网 IP 与元数据接口', tech: 'ssrf_proxy' },
    ],
    securityBoundaryNotes: [
      '适合 JSON 格式化、轻量指标衍生计算、简单聚合；不建议在无容器隔离下加载超大型 C 扩展或执行任意 Shell。',
      '高并发场景下资源开销极低，但需定期维护 Seccomp 系统调用白名单以兼容新版本数据分析库。',
    ],
  },
  {
    id: 'sql-guardrails',
    name: '纯 SQL 问数安全边界（无代码沙箱路线）',
    shortLabel: 'SQL AST + 只读库防线',
    projects: 'SuperSonic · Vanna 2.0 · DataEase SQLBot · WrenAI',
    isolationLevel: '协议与语法层约束（仅下推只读 SQL，不执行任意代码）',
    coldStart: '0ms（复用数据库连接池）',
    svgColdStart: '0ms 连接池复用',
    statefulness: '无状态查询',
    svgState: '无状态只读查询',
    networkPolicy: '严格限定只读从库 / 专用分析引擎账号',
    architectureSummary:
      '当问数 Agent 的能力边界锁定在“只生成 SQL、由前端标准化组件渲染图表”时，无需引入代码沙箱攻击面，而是通过 AST 白名单解析、行列级权限自动改写和只读资源池守住安全底线。',
    layers: [
      { name: 'SQL AST 解析校验器', role: '解析语法树，仅允许 SELECT/WITH，拒绝多语句与系统函数', tech: 'sqlglot / JSqlParser' },
      { name: '行列级权限重写器', role: '根据当前登录身份自动注入行过滤与敏感列脱敏逻辑', tech: 'Semantic RLS/CLS Injector' },
      { name: '只读执行隔离池', role: '连接只读副本并强制注入 max_execution_time 与 LIMIT', tech: 'Read-Only Pool + Resource Group' },
    ],
    securityBoundaryNotes: [
      '最容易通过企业安全审计的方案——根本不存在“在服务器上执行 LLM 生成的 Python 代码”的风险。',
      '若需要高级统计建模或复杂多步运算，可通过前端 DuckDB-Wasm 或独立受控图表渲染服务补充。',
    ],
  },
];

export const SURVEYED_PROJECTS: SurveyedProject[] = [
  {
    id: 'supersonic',
    name: 'SuperSonic',
    org: '腾讯音乐 (TME)',
    category: 'semantic',
    categoryLabel: '语义层 + Headless BI',
    semanticLayer: 'Headless BI 语义模型（指标/维度/实体）+ S2SQL 中间层',
    multiTableStrategy: '建模期托管表关联，Semantic Translator 确定性展开物理 JOIN 并防口径打架',
    largeSchemaStrategy: '模型知识库词典 + 向量召回与 Function Calling 混合筛选',
    sandboxMechanism: '纯 SQL 只读执行 + 三级权限自动注入（无代码沙箱）',
    strengths: '企业指标口径极度稳健，支持文本输入联想与权限细粒度控制',
    tradeoffs: '前期需数仓/分析师投入语义建模，不适合无建模的杂乱野表探索',
  },
  {
    id: 'wrenai',
    name: 'WrenAI',
    org: 'Canner 开源',
    category: 'semantic',
    categoryLabel: '语义层 + Headless BI',
    semanticLayer: '开源 MDL (Modeling Definition Language) YAML 规范',
    multiTableStrategy: 'relationships.yml 显式声明 1:N / N:1 关系，经 Ibis 编译多方言 CTE',
    largeSchemaStrategy: 'MDL 元数据切分后写入向量库（Qdrant），按图谱按需召回',
    sandboxMechanism: 'DuckDB + Ibis 干跑校验与只读执行，可内嵌向量相似度 Join',
    strengths: 'YAML 语义资产可 Git 版本化管理，原生融合 DuckDB 向量+关系查询',
    tradeoffs: '高阶 Python 统计建模能力弱于 Code Interpreter 类 Agent',
  },
  {
    id: 'dbgpt',
    name: 'DB-GPT',
    org: 'eosphoros-ai 开源',
    category: 'multi-agent',
    categoryLabel: '多智能体 + 代码沙箱',
    semanticLayer: 'Semantic Center 元数据与指标管理 + AWEL DAG 编排',
    multiTableStrategy: 'Schema Linking 关联图 + SQL 下推或拉取至 Python DataFrame 混算',
    largeSchemaStrategy: '向量检索 + 关系图谱 Schema Linking 精简上下文',
    sandboxMechanism: '内置 dbgpt-sandbox（Docker / Podman / Nerdctl 有状态容器沙箱）',
    strengths: '工作流编排与容器沙箱完备，支持“取数+Python清洗+可视化”全链路',
    tradeoffs: '全栈部署较重，生产环境需仔细规划容器预热池与网络策略',
  },
  {
    id: 'vanna',
    name: 'Vanna (2.0)',
    org: 'vanna-ai 开源',
    category: 'rag',
    categoryLabel: 'RAG + 反思闭环',
    semanticLayer: '轻量级 RAG 知识库（DDL + 业务文档 + 黄金 SQL 对）',
    multiTableStrategy: '依赖召回的外键 DDL 与历史多表 JOIN 示例由 LLM 拼接',
    largeSchemaStrategy: '按问题向量检索 Top-K DDL 与历史 SQL 片段',
    sandboxMechanism: '受控 SQL 执行 + 用户态身份权限钩子（Plotly 可视化代码生成）',
    strengths: '上手极快、模块化清晰，Vanna 2.0 补齐了流式 Web 组件与 RLS 权限钩子',
    tradeoffs: '无强语义粒度图约束，超复杂多事实表关联仍依赖高质量历史 SQL 投喂',
  },
  {
    id: 'sqlbot',
    name: 'SQLBot',
    org: 'DataEase 飞致云',
    category: 'rag',
    categoryLabel: 'RAG + 反思闭环',
    semanticLayer: '业务术语库 + 提示词模板 + SQL 校准示例库',
    multiTableStrategy: '结合工作空间数据集定义与校准示例生成多表查询',
    largeSchemaStrategy: '按工作空间隔离数据源 + 术语/历史 SQL RAG 召回',
    sandboxMechanism: '多租户工作空间权限边界 + 只读 SQL 校验执行（支持 MCP 接入）',
    strengths: '开箱即用程度高，天然适配企业嵌入、弹窗集成与 MCP 工具调用',
    tradeoffs: '定位偏向敏捷 ChatBI，复杂科学计算需外部编排系统配合',
  },
  {
    id: 'metagpt',
    name: 'MetaGPT Data Interpreter',
    org: 'geekan 开源',
    category: 'multi-agent',
    categoryLabel: '多智能体 + 代码沙箱',
    semanticLayer: '分层动态任务图（Hierarchical Graph）+ 经验反馈记忆',
    multiTableStrategy: '多步加载表数据至 Python，动态调用 Pandas / Scikit-learn Merge 加工',
    largeSchemaStrategy: '以脚本探查文件/库表结构为主，按子任务动态聚焦',
    sandboxMechanism: '支持对接 Docker 或 E2B 云原生代码沙箱执行 Python',
    strengths: '擅长超越 SQL 的高难度数据科学任务（机器学习、特征工程、归因）',
    tradeoffs: '直接面对千张级企业数仓时需外挂 Schema Linking 前置模块',
  },
  {
    id: 'joydata',
    name: 'JoyDataAgent (JoyAgent)',
    org: '京东开源',
    category: 'sota',
    categoryLabel: '超大规模库表 SOTA',
    semanticLayer: 'DGP 数据治理协议 + 指标预编织语义对齐',
    multiTableStrategy: '语义对齐 + AST 解析映射校验，结合诊断归因多步联动',
    largeSchemaStrategy: 'TableRAG 两阶段动态选表选列 + DGP 源头清洗治理',
    sandboxMechanism: '隔离代码执行沙箱 + 安全网关“可用不可见”合规加工',
    strengths: '在 BIRD-SQL 等高难度榜单表现优异，强调“治理+选表+归因建议”闭环',
    tradeoffs: '依赖前期遵循 DGP 规范整理数据资产以发挥最大准确率',
  },
  {
    id: 'xiyan',
    name: 'XiYan-SQL',
    org: '阿里巴巴开源/论文',
    category: 'sota',
    categoryLabel: '超大规模库表 SOTA',
    semanticLayer: 'M-Schema 专为 LLM 设计的半结构化 Schema 表示',
    multiTableStrategy: 'Multi-Path 多策略候选生成（含分治 CTE）+ Refiner 精修',
    largeSchemaStrategy: 'Schema Linking Agent（表列向量检索 + LSH 枚举值高效匹配）',
    sandboxMechanism: '执行引导筛选（试跑候选 SQL 并基于结果聚类一致性投票）',
    strengths: '超大表、脏值多、无成熟 BI 语义层的原生数据库场景准确率顶尖',
    tradeoffs: '多候选并发生成与试跑带来更高 Token 消耗与响应延迟',
  },
];
