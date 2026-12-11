export interface SourceFlowNode {
  id: string;
  order: string;
  moduleName: string;
  packagePath: string;
  dataIn: string;
  dataOut: string;
  mechanism: string;
  edgeLabel: string;
  codeSnippet: string;
}

export interface FrameworkSourceSpec {
  id: string;
  name: string;
  shortName: string;
  repo: string;
  techStack: string;
  patternBadge: string;
  summary: string;
  feedbackLoopLabel: string;
  feedbackFromOrder: string;
  feedbackToOrder: string;
  keyModules: { path: string; role: string }[];
  flowNodes: SourceFlowNode[];
  threeLaneFlow: {
    largeSchemaSteps: [string, string, string];
    multiTableSteps: [string, string, string];
    sandboxSteps: [string, string, string];
  };
}

export const FRAMEWORK_DEEP_DIVES: FrameworkSourceSpec[] = [
  {
    id: 'supersonic',
    name: 'SuperSonic (Tencent Music)',
    shortName: 'SuperSonic',
    repo: 'github.com/tme-opensource/supersonic',
    techStack: 'Java (Spring Boot SPI) + HanLP + Apache Calcite + Python LLM',
    patternBadge: 'Headless BI + S2SQL 语义中间层',
    summary:
      '通过 Spring SPI 插件链把自然语言先解析为业务语义查询语言 S2SQL（只含指标与维度），校验修复后再由 SemanticTranslator 编译成带安全 JOIN 路径的物理 SQL。',
    feedbackLoopLabel: 'Rule/LLM Corrector 校验不通过 → 回写修正 S2SQL 语法树',
    feedbackFromOrder: '04',
    feedbackToOrder: '03',
    keyModules: [
      { path: 'headless/chat/.../mapper/SchemaMapper', role: 'SPI 混合映射器链，召回指标、维度与值实体' },
      { path: 'headless/chat/.../parser/RuleSqlParser & LLMSqlParser', role: '规则与大模型双路解析生成 parsedS2SQL' },
      { path: 'headless/chat/.../corrector/SemanticCorrector', role: 'Time/Where/Agg 多校验器修正口径与粒度' },
      { path: 'headless/core/.../translator/SemanticTranslator', role: '依据 DataSet 模型拓扑翻译为物理 JOIN SQL' },
    ],
    flowNodes: [
      {
        id: 'ss-mapper',
        order: '01',
        moduleName: 'SchemaMapper 链',
        packagePath: 'headless/chat/mapper/',
        dataIn: 'QueryContext (NL)',
        dataOut: 'SchemaMapInfo',
        edgeLabel: '词典 + 向量映射',
        mechanism:
          '串联 KeywordMapper（HanLP 分词前缀匹配）、EmbeddingMapper（向量召回）、QueryFilterMapper 与 PartitionTimeMapper，把用户词条绑定到唯一 Metric/Dimension ID。',
        codeSnippet: `// SchemaMapper SPI 链式调用示意
List<SchemaMapper> mappers = ComponentFactory.getSchemaMappers();
for (SchemaMapper mapper : mappers) {
  // Keyword -> Embedding -> TermDesc -> PartitionTime
  mapper.map(chatQueryContext);
}`,
      },
      {
        id: 'ss-parser',
        order: '02',
        moduleName: 'SemanticParser 解析',
        packagePath: 'headless/chat/parser/',
        dataIn: 'SchemaMapInfo + 语义词典',
        dataOut: 'parsedS2SQL',
        edgeLabel: '生成中间语义 SQL',
        mechanism:
          '先尝试 RuleSqlParser 命中高频模板（零 LLM 延迟）；未命中则由 LLMSqlParser 将裁剪后的 DataSet 指标/维度注入 Prompt，输出不暴露物理表名的 S2SQL。',
        codeSnippet: `-- LLM 仅输出业务语义层的 parsedS2SQL，不直接拼接物理 JOIN
SELECT 部门, SUM(实际GMV)
FROM 交易主题域_DataSet
WHERE 数据日期 >= '2026-01-01'
GROUP BY 部门;`,
      },
      {
        id: 'ss-corrector',
        order: '03',
        moduleName: 'SemanticCorrector 修复',
        packagePath: 'headless/chat/corrector/',
        dataIn: 'parsedS2SQL',
        dataOut: 'correctedS2SQL',
        edgeLabel: '口径与时间粒度校验',
        mechanism:
          '进入 S2SQL_CORRECTING 状态，按序执行 TimeCorrector（补全分区时间）、AggCorrector（禁止非法聚合嵌套）与 WhereCorrector，拦截指标维度不兼容问题。',
        codeSnippet: `// 多个校验器依次检查并改写 S2SQL AST
for (SemanticCorrector corrector : correctors) {
  corrector.correct(chatQueryContext, parseInfo);
}
// 输出确定口径的 correctedS2SQL`,
      },
      {
        id: 'ss-translator',
        order: '04',
        moduleName: 'SemanticTranslator 翻译',
        packagePath: 'headless/core/translator/',
        dataIn: 'correctedS2SQL + ModelRelation',
        dataOut: 'querySQL (物理 SQL)',
        edgeLabel: '生成安全物理 JOIN',
        mechanism:
          '根据后台建模人员维护的 ModelRela（主外键与关联方向），利用 Calcite AST 解析器把逻辑指标展开为子查询/CTE，自动规避 1:N 多事实表扇形膨胀。',
        codeSnippet: `-- Translator 根据 ModelRela 自动展开并先聚后联
WITH m1 AS (SELECT dept_id, SUM(amt) AS gmv FROM fact_ord GROUP BY 1),
     m2 AS (SELECT dept_id, COUNT(*) AS ret FROM fact_ret GROUP BY 1)
SELECT d.dept_name, m1.gmv, m2.ret
FROM dim_dept d LEFT JOIN m1 USING(dept_id) LEFT JOIN m2 USING(dept_id);`,
      },
      {
        id: 'ss-executor',
        order: '05',
        moduleName: 'QueryExecutor 执行',
        packagePath: 'headless/core/executor/',
        dataIn: 'correctedQuerySQL',
        dataOut: 'QueryResult + 归因视图',
        edgeLabel: '只读驱动取数',
        mechanism:
          '经 PhysicalSqlCorrector 检查方言与 LIMIT 上限后，交由对应数据源连接池（MySQL / ClickHouse / StarRocks / DuckDB）执行并返回带列元数据的结构化结果。',
        codeSnippet: `SemanticQueryResp resp = queryExecutor.execute(queryStructReq);
// 附带 Metric/Dim 元数据，前端直接渲染表格、趋势图或指标卡`,
      },
    ],
    threeLaneFlow: {
      largeSchemaSteps: ['1. 按 DataSet 主题域隔离', '2. HanLP + 向量双路映射', '3. 仅注入命中指标/维度'],
      multiTableSteps: ['1. 后台预定义 ModelRela', '2. S2SQL 隐藏物理 JOIN', '3. Calcite 确定性展开 CTE'],
      sandboxSteps: ['1. S2SQL->物理SQL双重校验', '2. 行列权限注入 WHERE', '3. 只读数据源连接池执行'],
    },
  },
  {
    id: 'wrenai',
    name: 'WrenAI (Canner)',
    shortName: 'WrenAI',
    repo: 'github.com/Canner/WrenAI',
    techStack: 'Python FastAPI + Hamilton DAG + Qdrant + Rust wren-engine (DataFusion)',
    patternBadge: 'MDL Semantic as Code + Rust 引擎',
    summary:
      'wren-ai-service 使用 Hamilton 有向图框架编排检索、SQL 生成与 Dry-Run 纠正节点；底层由 Rust 编写的 wren-engine（基于 Apache DataFusion）解析 MDL 语义模型并兼容 15+ 异构库。',
    feedbackLoopLabel: 'wren-engine Dry-Run 报错 → sql_correction 节点携错误栈重新生成',
    feedbackFromOrder: '04',
    feedbackToOrder: '03',
    keyModules: [
      { path: 'wren-ai-service/src/pipelines/indexing/', role: '将 MDL Model/Relationship 切片向量化写入 Qdrant' },
      { path: 'wren-ai-service/src/pipelines/retrieval/', role: 'Hamilton DAG 执行历史 SQL Pairs 与 MDL 表召回' },
      { path: 'wren-ai-service/src/pipelines/generation/', role: '生成引用 MDL 虚拟表的 Wren SQL 并校验' },
      { path: 'core/wren-engine (Rust + DataFusion)', role: '把 Wren SQL 依据 MDL 编译为标准方言 SQL 或本地运算' },
    ],
    flowNodes: [
      {
        id: 'wren-index',
        order: '01',
        moduleName: 'MDL 语义索引',
        packagePath: 'src/pipelines/indexing/',
        dataIn: 'MDL YAML (Models + Relations)',
        dataOut: 'Qdrant Vector Collection',
        edgeLabel: '模型与关系图入库',
        mechanism:
          '在离线构建阶段解析 MDL 声明文件，为每个 Model、Calculated Field、Metric 及 Relationship 生成带业务描述的文档向量，并同步索引经人工审核的黄金 SQL Pairs。',
        codeSnippet: `# MDL 语义契约（版本化声明表间 1:N / N:1 关系）
relationships:
  - name: OrdersCustomer
    models: [orders, customers]
    joinType: MANY_TO_ONE
    condition: orders.customer_id = customers.id`,
      },
      {
        id: 'wren-retrieval',
        order: '02',
        moduleName: 'Hamilton 检索节点',
        packagePath: 'src/pipelines/retrieval/',
        dataIn: 'User Query + Project ID',
        dataOut: 'Pruned MDL Context + SQL Pairs',
        edgeLabel: '向量粗召 + 关联表补全',
        mechanism:
          '通过 Hamilton DAG 函数依赖执行 Intent 分类与 Qdrant 召回，随后自动沿 MDL Relationship 边拉取关联表与字段，控制单次 Prompt 仅包含必要语义子图。',
        codeSnippet: `# Hamilton DAG 节点函数自动串联上游检索输出
def retrieved_tables(query_embedding, qdrant_client, mdl_graph):
    seeds = qdrant_client.search(query_embedding, top_k=8)
    return mdl_graph.expand_one_hop_relations(seeds)`,
      },
      {
        id: 'wren-gen',
        order: '03',
        moduleName: 'Wren SQL 生成',
        packagePath: 'src/pipelines/generation/sql_generation.py',
        dataIn: 'Pruned MDL + Few-shot Pairs',
        dataOut: 'Candidate Wren SQL',
        edgeLabel: '按 MDL 关系语法生成',
        mechanism:
          'LLM 面向 MDL 抽象表生成 SQL（支持直接访问 Calculated Field 关系表达式，无需手写冗长 JOIN 路径），严格遵守 MDL 的访问控制规则（RLAC/CLAC）。',
        codeSnippet: `-- LLM 可直接引用 MDL 中声明好的跨表关系字段
SELECT customer.region, SUM(orders.total_price) AS revenue
FROM orders
GROUP BY 1;`,
      },
      {
        id: 'wren-dryrun',
        order: '04',
        moduleName: 'wren-engine Dry-Run',
        packagePath: 'core/wren-engine (DataFusion)',
        dataIn: 'Candidate Wren SQL + MDL',
        dataOut: 'Validated Dialect SQL / Error',
        edgeLabel: 'Rust 引擎语义编译验证',
        mechanism:
          '将候选 SQL 发往 Rust wren-engine 的 dry-run 接口：Engine 基于 DataFusion 展开关系路径并校验字段类型；若报错则立即路由到 sql_correction 分支自愈。',
        codeSnippet: `// wren-engine 将 MDL 关系编译为逻辑计划并执行 Dry-Run 校验
POST /v1/mdl/dry-run
{ "manifest": mdl_base64, "sql": candidate_sql }
// 失败则进入 Hamilton sql_correction 节点带错重写`,
      },
      {
        id: 'wren-exec',
        order: '05',
        moduleName: 'Ibis-Server & 可视化',
        packagePath: 'ibis-server/ + chart_generation',
        dataIn: 'Compiled Dialect SQL',
        dataOut: 'Arrow/JSON Data + Vega/Chart',
        edgeLabel: '异构下推或 DuckDB 混算',
        mechanism:
          '通过 Ibis-Server 将编译后的 SQL 下推至目标数仓（BigQuery/Snowflake/PG），或利用内置 DuckDB/DataFusion 处理本地文件关联，随后触发图表生成管线。',
        codeSnippet: `# 通过 Ibis 统一执行异构目标库查询，返回结果后触发图表生成
result = await ibis_client.query(dialect_sql, connection_info)
chart_spec = await chart_pipeline.run(question=q, data=result[:50])`,
      },
    ],
    threeLaneFlow: {
      largeSchemaSteps: ['1. MDL 文档切块入 Qdrant', '2. Hamilton 节点 Top-K 召回', '3. 仅携带 1-hop 关联 MDL'],
      multiTableSteps: ['1. MDL 显式声明 1:N 方向', '2. LLM 写逻辑关联表达式', '3. DataFusion 编译展开 JOIN'],
      sandboxSteps: ['1. Rust wren-engine 语法校验', '2. RLAC/CLAC 行列策略注入', '3. Ibis-Server / DuckDB 隔离执行'],
    },
  },
  {
    id: 'dbgpt',
    name: 'DB-GPT (eosphoros-ai)',
    shortName: 'DB-GPT',
    repo: 'github.com/eosphoros-ai/DB-GPT',
    techStack: 'Python + AWEL DAG + SMMF + dbgpt-ext + dbgpt-sandbox (Docker/Podman)',
    patternBadge: 'AWEL 编排 + 三层容器沙箱',
    summary:
      '基于自研 AWEL 算子流语言编排 ChatData 与 DataAnalyst 多智能体；对于多表清洗、复杂 Python 指标计算及绘图，通过 dbgpt-sandbox 三层架构在有状态 Docker/Podman 容器中安全执行。',
    feedbackLoopLabel: 'Execute Traceback / SQL 报错 → Reflective Agent 携带异常堆栈重试',
    feedbackFromOrder: '05',
    feedbackToOrder: '03',
    keyModules: [
      { path: 'packages/dbgpt-core/.../awel/', role: 'DAG Operator (>>) 编排取数、解析与反思节点' },
      { path: 'packages/dbgpt-serve/.../datasource/', role: 'dbgpt-ext 异构连接器与表向量元数据组装' },
      { path: 'packages/dbgpt-sandbox/.../control_layer/', role: 'runtime_factory 调度 Docker/Podman 会话生命周期' },
      { path: 'packages/dbgpt-app/.../scene/chat_data/', role: 'ChatData / DataAnalyst Prompt 模板与响应流解析' },
    ],
    flowNodes: [
      {
        id: 'db-awel',
        order: '01',
        moduleName: 'AWEL Input 算子',
        packagePath: 'dbgpt-core/awel/operators/',
        dataIn: 'ChatData Request',
        dataOut: 'Workflow Context',
        edgeLabel: '进入 DAG 工作流',
        mechanism:
          'ChatData 或 DataAnalyst 应用把请求封装为 AWEL DAG 起点（InputOperator >> SchemaRetrieveOperator），根据任务类型分流为纯 SQL 查询或 Python 代码解释器模式。',
        codeSnippet: `# AWEL 声明式算子管线（>> 表示数据流向）
with DAG("chat_data_pipeline") as dag:
    req = InputOperator()
    ctx = SchemaRetrieveOperator(top_k=10)
    llm = LLMOperator(model="smmf_default")
    req >> ctx >> llm`,
      },
      {
        id: 'db-schema',
        order: '02',
        moduleName: 'Schema Assembler',
        packagePath: 'dbgpt-serve/rag/ & dbgpt-ext',
        dataIn: 'DB Name + User Query',
        dataOut: 'Top-K DDL + 样本行',
        edgeLabel: '表向量召回与裁剪',
        mechanism:
          '读取 dbgpt-ext 连接器同步的表结构，大表库下启用 TableEmbedding / FieldEmbedding 检索 Top-K 相关表，并附加外键关系与 3 行样例值，防止超长 DDL 溢出。',
        codeSnippet: `# 结合表级摘要向量与字段相关性筛选最小表集合
schema_summary = await connector.get_table_comments(db_name)
related_tables = vector_store.similarity_search(query, k=8)
ddl_prompt = format_compact_ddl(related_tables, sample_rows=3)`,
      },
      {
        id: 'db-codegen',
        order: '03',
        moduleName: 'SQL / Python 生成',
        packagePath: 'dbgpt-app/scene/chat_data/',
        dataIn: 'SMMF Prompt + Schema',
        dataOut: 'SQL 或 Python 代码块',
        edgeLabel: 'MapOperator 提取可执行脚本',
        mechanism:
          '调用 SMMF 统一模型层生成含思考链的 SQL 或 Pandas/DuckDB Python 分析脚本，再由 AWEL MapOperator 正则/结构化剥离 Markdown 围栏，提取纯净可执行代码。',
        codeSnippet: `# MapOperator 提取结构化输出并准备执行载荷
parsed = MapOperator(extract_sql_or_python)
# 复杂归因场景下生成 duckdb / pandas 多表聚合脚本`,
      },
      {
        id: 'db-ext',
        order: '04',
        moduleName: 'Datasource / 切片',
        packagePath: 'dbgpt-ext/datasource/',
        dataIn: 'Extracted SQL',
        dataOut: 'DataFrame / Parquet 切片',
        edgeLabel: '只读取数或导出窄表',
        mechanism:
          'DatasourceOperator 通过 RDBMS 驱动执行只读 SQL；若任务涉及多表异构计算或复杂统计检验，只拉取前置过滤后的窄表结果集送入沙箱，避免暴露生产凭证。',
        codeSnippet: `# dbgpt-ext 执行只读 SQL 并转换为轻量 DataFrame
df = await datasource_operator.run_sql(safe_sql, max_rows=50000)
# 敏感字段先脱敏，再通过挂载目录传入 sandbox`,
      },
      {
        id: 'db-sandbox',
        order: '05',
        moduleName: 'dbgpt-sandbox 执行',
        packagePath: 'dbgpt-sandbox/runtime_factory/',
        dataIn: 'Python Script + 切片数据',
        dataOut: 'Chart JSON / Stdout / Error',
        edgeLabel: '三层容器隔离执行',
        mechanism:
          'Control Layer 通过 runtime_factory 优先分配有状态 Docker/Podman 容器（支持会话变量跨轮保留、超时强杀、内存与无外网限流），异常 Traceback 回传第 03 步自愈。',
        codeSnippet: `# dbgpt-sandbox 三层隔离调用示意
sandbox = await runtime_factory.create(
    runtime_type="docker", memory_limit="1g", network_disabled=True
)
exec_res = await sandbox.run_code(python_script, timeout=30)`,
      },
    ],
    threeLaneFlow: {
      largeSchemaSteps: ['1. dbgpt-ext 同步库表描述', '2. 向量库索引 TableEmbedding', '3. 仅注入 Top-K 表与外键'],
      multiTableSteps: ['1. SQL 下推过滤单表窄数据', '2. Pandas/DuckDB 跨表混算', '3. 支持多轮衍生指标变量复用'],
      sandboxSteps: ['1. User/Control/Execution 三层', '2. Docker/Podman 禁外网隔离', '3. 超时熔断与 Traceback 自愈'],
    },
  },
  {
    id: 'xiyan',
    name: 'XiYan-SQL (Alibaba)',
    shortName: 'XiYan-SQL',
    repo: 'github.com/XGenerationLab/XiYan-SQL',
    techStack: 'Python + M-Schema + Multi-Generator (SFT+ICL) + Refiner + Selector',
    patternBadge: 'M-Schema 压缩 + 多生成器集成',
    summary:
      '针对企业超大库表与复杂多表 JOIN 痛点，提出半结构化 M-Schema 表达格式，通过 Schema Linking 压缩上下文后，并行驱动多个 SFT 与 ICL 生成器产生候选集，经 Refiner 试跑修复并由 Selector 模型择优。',
    feedbackLoopLabel: 'Refiner 试跑执行报错或空结果 → 定向修复 JOIN 键与过滤条件',
    feedbackFromOrder: '04',
    feedbackToOrder: '03',
    keyModules: [
      { path: 'XGenerationLab/M-Schema', role: '自动抽提主外键、列注释与枚举值的紧凑 Schema 格式' },
      { path: 'schema_linking/ (Retriever + Selector)', role: '关键词/向量检索列并用值匹配（LSH）防断链' },
      { path: 'generators/ (SFT + ICL Ensemble)', role: '异构多模型并行生成多条候选 SQL 提升召回上限' },
      { path: 'refiner/ & selector/', role: '执行反馈自修正 + 微调判别模型做最终候选精选' },
    ],
    flowNodes: [
      {
        id: 'xy-mschema',
        order: '01',
        moduleName: 'M-Schema 构建',
        packagePath: 'XGenerationLab/M-Schema',
        dataIn: 'Raw DB Metadata',
        dataOut: 'Compact M-Schema Text',
        edgeLabel: 'Token 密度压缩',
        mechanism:
          '摒弃冗长的 CREATE TABLE DDL，将每张表序列化为 [DB_ID] + # Table + (列名:类型, 业务注释, Primary Key, Examples:[样本]) 的高信噪比格式，节省 40%~60% 基础 Token。',
        codeSnippet: `【DB_ID】 retail_dw
# Table: orders (订单主表)
[(order_id:BIGINT, Primary Key),
 (status:VARCHAR, 订单状态, Examples: [PAID, REFUND]),
 (user_id:BIGINT, 外键->users.id)]`,
      },
      {
        id: 'xy-linking',
        order: '02',
        moduleName: 'Schema Linking 裁剪',
        packagePath: 'xiyan_sql/schema_linking/',
        dataIn: 'Query + 全库 M-Schema',
        dataOut: 'Pruned M-Schema Subgraph',
        edgeLabel: '列筛选 + 值检索补全',
        mechanism:
          '先用实体识别与 LSH（局部敏感哈希）精准对齐数据库实际存储的枚举字符串，再做表/列双路召回并保留外键连通子图，把千张表压至 5~15 张核心表。',
        codeSnippet: `# LSH 值检索 + 外键连通子图裁剪
matched_vals = lsh_index.query_values(extract_entities(question))
linked_schema = column_selector.prune(
    m_schema, question, matched_vals, keep_fk_bridges=True
)`,
      },
      {
        id: 'xy-ensemble',
        order: '03',
        moduleName: '多生成器并行采样',
        packagePath: 'xiyan_sql/generators/',
        dataIn: 'Pruned M-Schema + 样例',
        dataOut: 'Candidate SQL Pool (N条)',
        edgeLabel: 'SFT + ICL 多路并发',
        mechanism:
          '同时调度经过 Text-to-SQL 微调的 XiYan 模型与不同 Few-shot 策略的 ICL 生成器，从多视角探索复杂子查询、CTE 与窗口函数写法，生成 N 条差异化候选 SQL。',
        codeSnippet: `# 多生成器并行产出不同推理风格的候选 SQL
candidates = await asyncio.gather(
    sft_generator_v1.generate(linked_schema, q),
    sft_generator_v2.generate(linked_schema, q),
    icl_cot_generator.generate(linked_schema, q, examples=few_shots)
)`,
      },
      {
        id: 'xy-refiner',
        order: '04',
        moduleName: 'Refiner 执行自修正',
        packagePath: 'xiyan_sql/refiner/',
        dataIn: 'Candidate SQL Pool',
        dataOut: 'Refined Executable Pool',
        edgeLabel: '沙箱试跑 + 纠错重写',
        mechanism:
          '在只读测试实例或沙箱库上试执行每条候选 SQL，捕获列名拼写错、类型不匹配、GROUP BY 缺失或返回全空结果集，驱动 Refiner 针对性改写直至可执行。',
        codeSnippet: `for sql in candidates:
    res, err = sandbox_db.dry_execute(sql, limit=5)
    if err or res.is_suspicious_empty():
        sql = refiner.fix(sql, err, linked_schema)
    refined_pool.append((sql, res))`,
      },
      {
        id: 'xy-selector',
        order: '05',
        moduleName: 'Selector 判别择优',
        packagePath: 'xiyan_sql/selector/',
        dataIn: 'Refined SQLs + 试跑结果摘要',
        dataOut: 'Optimal Final SQL',
        edgeLabel: '执行一致性分组投票',
        mechanism:
          '先按试跑结果集哈希等价归并候选池，当存在结果分歧（如 INNER JOIN 与 LEFT JOIN 导致行数差异）时，交由专门微调的 Selector 判别模型对比语义细节选出最优解。',
        codeSnippet: `# 结果等价聚簇 + Selector 成对判别
clusters = group_by_execution_result(refined_pool)
best_sql = selector_model.select(
    question=q, schema=linked_schema, candidates=clusters
)`,
      },
    ],
    threeLaneFlow: {
      largeSchemaSteps: ['1. M-Schema 紧凑元数据', '2. LSH 字符串值精准定位', '3. 列筛选 + FK 桥接表保底'],
      multiTableSteps: ['1. 显式标注外键边提示', '2. 多生成器产不同 JOIN 路径', '3. Selector 依据试跑行数判优'],
      sandboxSteps: ['1. 只读校验环境试跑', '2. 报错/空结果触发 Refiner', '3. 限制预览行数降低开销'],
    },
  },
  {
    id: 'sqlbot',
    name: 'SQLBot (DataEase)',
    shortName: 'SQLBot',
    repo: 'github.com/dataease/SQLBot',
    techStack: 'Python FastAPI + Vue3 + LangGraph + sqlglot AST + RAG',
    patternBadge: '术语校准 + sqlglot AST 安全网关',
    summary:
      '聚焦开箱即用企业问数与嵌入集成，内置 Datasource 自动元数据同步与 Terminology 业务术语库，在 SQL 执行前通过 sqlglot 将 SQL 解析为抽象语法树做严格只读及越权字段拦截。',
    feedbackLoopLabel: 'sqlglot AST 拦截或数据库报错 → 携带规则提示自动 Self-Correction',
    feedbackFromOrder: '04',
    feedbackToOrder: '03',
    keyModules: [
      { path: 'backend/apps/datasource/', role: '自动采集表注释、外键及本地 Excel/CSV 入库管理' },
      { path: 'backend/apps/terminology/', role: '企业黑话、同义词与优质 SQL 训练样本知识库' },
      { path: 'backend/apps/chat/workflow/', role: '多轮上下文保持、混合检索与 SQL/图表协同编排' },
      { path: 'backend/common/sql_guard (sqlglot)', role: 'AST 只读指令白名单与行列脱敏改写网关' },
    ],
    flowNodes: [
      {
        id: 'sb-ds',
        order: '01',
        moduleName: 'Datasource 元数据同步',
        packagePath: 'apps/datasource/',
        dataIn: 'DB 连接 / Excel 文件',
        dataOut: '标准化表/列/关系快照',
        edgeLabel: '定时与按需建库索引',
        mechanism:
          '统一纳管关系库、分析数仓与上传文件（CSV/Excel 自动建表导入内部分析库），同步表注释、外键约束及用户补充的字段业务说明，构建 RAG 索引底座。',
        codeSnippet: `# 自动拉取数据源结构与外键信息建立元数据底座
tables = inspector.get_table_names(schema=ds.schema)
for t in tables:
    cols = inspector.get_columns(t)
    fks = inspector.get_foreign_keys(t)`,
      },
      {
        id: 'sb-rag',
        order: '02',
        moduleName: '术语库 + 混合检索',
        packagePath: 'apps/terminology/ & chat/',
        dataIn: '多轮对话上下文 + Query',
        dataOut: '相关表子集 + 术语规则',
        edgeLabel: 'BM25 + 向量召回',
        mechanism:
          '先结合多轮会话缓存避免追问时丢表，再用向量检索 + BM25 混合召回最相关表结构，同时匹配 Terminology 术语表（例如把“核心 GMV”展开为具体口径公式）。',
        codeSnippet: `# 术语校准注入 Prompt，解决“只懂语法不懂业务”
terms = terminology_service.match(user_question)
tables = hybrid_retriever.search(user_question, ds_id=ds.id, top_k=10)`,
      },
      {
        id: 'sb-sql',
        order: '03',
        moduleName: 'SQL 生成与自校正',
        packagePath: 'apps/chat/workflow/',
        dataIn: 'Schema + Terms + History',
        dataOut: 'Draft SQL',
        edgeLabel: '生成并自查聚合条件',
        mechanism:
          '大模型依据目标库方言（PG/MySQL/ClickHouse 等）生成初始 SQL，若存在复杂多表口径要求，引导模型显式使用 CTE 拆分聚合后再关联。',
        codeSnippet: `-- 结合 Terminology 规则生成目标方言 SQL
SELECT dept_name, SUM(net_gmv) AS gmv
FROM dws_order_summary
WHERE dt BETWEEN '2026-01-01' AND '2026-01-31'
GROUP BY dept_name`,
      },
      {
        id: 'sb-glot',
        order: '04',
        moduleName: 'sqlglot AST 安全审计',
        packagePath: 'common/sql_guard/',
        dataIn: 'Draft SQL + 权限策略',
        dataOut: 'Safe Rewritten SQL',
        edgeLabel: 'AST 白名单与行列改写',
        mechanism:
          '使用 sqlglot 解析为语法树而非脆弱正则，拒绝一切 DML/DDL（INSERT/DROP/ALTER），核对访问的表/列是否处于当前用户授权集合，并自动追加 LIMIT 与行级过滤。',
        codeSnippet: `import sqlglot
from sqlglot import exp
tree = sqlglot.parse_one(sql, read=dialect)
assert isinstance(tree, exp.Select), "仅允许只读 SELECT"
for col in tree.find_all(exp.Column):
    verify_column_permission(user_id, col)`,
      },
      {
        id: 'sb-chart',
        order: '05',
        moduleName: '执行取数与自动制图',
        packagePath: 'apps/chat/chart/',
        dataIn: 'Safe SQL',
        dataOut: '表格数据 + AntV/ECharts 配置',
        edgeLabel: '结果特征驱动图表推荐',
        mechanism:
          '通过只读数据库连接池执行安全 SQL 后，结合返回列类型（时间/分类/数值）与大模型二次决策推荐最合适图表类型（折线、柱状、饼图或透视表）渲染输出。',
        codeSnippet: `rows = readonly_pool.execute(safe_sql, timeout=15)
chart_cfg = chart_planner.recommend(question, schema=rows.columns, sample=rows[:20])`,
      },
    ],
    threeLaneFlow: {
      largeSchemaSteps: ['1. 数据源表分组/业务模块', '2. 向量 + BM25 混合召回', '3. 多轮会话缓存已命中表'],
      multiTableSteps: ['1. 同步外键约束作提示', '2. 术语库与黄金SQL校准口径', '3. 引导 CTE 分步先聚后联'],
      sandboxSteps: ['1. sqlglot AST 拦截非 SELECT', '2. 校验允许表列 + 敏感脱敏', '3. 强制 LIMIT + 只读池超时'],
    },
  },
  {
    id: 'vanna',
    name: 'Vanna 2.0 (vanna-ai)',
    shortName: 'Vanna 2.0',
    repo: 'github.com/vanna-ai/vanna',
    techStack: 'Python + Agent Orchestrator + ToolRegistry (RBAC) + AgentMemory + Plotly',
    patternBadge: '工具注册中心 + 记忆闭环 Agent',
    summary:
      '从早期 VannaBase 静态调用升级为基于 Agent + ToolRegistry + AgentMemory 的动态工具编排框架：大模型按用户权限组自主调用检索记忆、运行 SQL 与生成 Plotly 可视化工具。',
    feedbackLoopLabel: 'RunSqlTool 返回数据库执行错误 → Agent 根据错误上下文重新改写 SQL 重试',
    feedbackFromOrder: '04',
    feedbackToOrder: '03',
    keyModules: [
      { path: 'vanna/core/agent/agent.py', role: 'Agent 主控循环，驱动多步推理与工具流式回调' },
      { path: 'vanna/core/registry.py (ToolRegistry)', role: '注册 RunSqlTool / VisualizeDataTool 并按用户组鉴权' },
      { path: 'vanna/capabilities/agent_memory/', role: '检索相似问答对、DDL 文档与历史成功工具轨迹' },
      { path: 'vanna/integrations/ (Sqlite/PG/Snowflake)', role: '可插拔 SQL Runner 适配层与 Plotly 绘图生成' },
    ],
    flowNodes: [
      {
        id: 'vn-agent',
        order: '01',
        moduleName: 'Agent 主循环接入',
        packagePath: 'vanna/core/agent/agent.py',
        dataIn: 'User Prompt + User Context',
        dataOut: 'Active Tool Set',
        edgeLabel: '按角色过滤可用工具',
        mechanism:
          '接收用户对话与身份凭证（access_groups），从 ToolRegistry 动态筛选该用户有权调用的数据库执行器与内存搜索工具，初始化对话状态机。',
        codeSnippet: `tools = ToolRegistry()
tools.register(RunSqlTool(sql_runner=pg_runner), access_groups=["analyst"])
tools.register(VisualizeDataTool(), access_groups=["analyst", "viewer"])
agent = Agent(llm_service=llm, tool_registry=tools, memory=agent_memory)`,
      },
      {
        id: 'vn-mem',
        order: '02',
        moduleName: 'AgentMemory 检索',
        packagePath: 'vanna/capabilities/agent_memory/',
        dataIn: 'Question + User Groups',
        dataOut: 'Related DDL + Doc + Q/SQL',
        edgeLabel: '三元知识向量检索',
        mechanism:
          '继承并升级了 Vanna 经典的训练三元组（DDL 建表语句 + 业务文档 + 历史正确 Question-SQL 对），根据语义相似度按需注入上下文，避免全量塞表。',
        codeSnippet: `# 从 AgentMemory 检索最相关的训练知识片段
ddls = memory.get_related_ddl(question, n_results=6)
docs = memory.get_related_documentation(question, n_results=4)
sql_pairs = memory.get_similar_question_sql(question, n_results=5)`,
      },
      {
        id: 'vn-gen',
        order: '03',
        moduleName: 'Tool Call 决策生成',
        packagePath: 'vanna/core/agent/',
        dataIn: 'Retrieved Context',
        dataOut: 'RunSqlTool(sql=...)',
        edgeLabel: '发起 RunSqlTool 调用',
        mechanism:
          'LLM 基于检索到的黄金 SQL 示例和 DDL 生成候选 SQL，以结构化 Tool Call 形式发起 RunSqlTool 调用；若需探索表分布，可先执行轻量探查查询。',
        codeSnippet: `# LLM 通过 Function Calling 请求执行探查或主查询
{
  "tool": "run_sql",
  "arguments": { "sql": "SELECT region, SUM(sales) FROM orders GROUP BY 1" }
}`,
      },
      {
        id: 'vn-run',
        order: '04',
        moduleName: 'RunSqlTool 执行与自愈',
        packagePath: 'vanna/tools/run_sql.py',
        dataIn: 'SQL String',
        dataOut: 'DataFrame / DB Error',
        edgeLabel: 'Runner 执行并捕获异常',
        mechanism:
          'RunSqlTool 验证调用方 RBAC 权限后交由底层 SqlRunner 执行。若数据库抛出字段或语法异常，错误信息作为 ToolMessage 返回 Agent 触发新一轮修正。',
        codeSnippet: `try:
    df = await self.sql_runner.run_sql(args.sql)
    await self.memory.save_text_memory(question, args.sql)
except Exception as err:
    return ToolResult(error=str(err)) # 交回 Agent 下一轮自动改写`,
      },
      {
        id: 'vn-viz',
        order: '05',
        moduleName: 'VisualizeDataTool',
        packagePath: 'vanna/tools/visualize.py',
        dataIn: 'Result DataFrame',
        dataOut: 'Plotly Figure JSON',
        edgeLabel: '生成交互式 Plotly 图表',
        mechanism:
          'Agent 检视查询返回的数据摘要（行数、列名与样例值），自主判断是否调用 VisualizeDataTool 生成 Plotly JSON 图表对象，并把本次成功路径沉淀回 AgentMemory。',
        codeSnippet: `# 根据查询结果特征生成 Plotly 可视化图表配置
fig = plotly_generator.generate(df=df, question=question)
return fig.to_json()`,
      },
    ],
    threeLaneFlow: {
      largeSchemaSteps: ['1. 按需训练 DDL/Doc/SQL 对', '2. 向量检索 Top-K 相关 DDL', '3. 支持 Agent 分步探查列值'],
      multiTableSteps: ['1. 依赖黄金 Q-SQL 样本示范 JOIN', '2. 允许先跑探测 SQL 看分布', '3. 缺少显式粒度图防护约束'],
      sandboxSteps: ['1. ToolRegistry 组别 RBAC', '2. 依赖 SqlRunner 只读账户', '3. 默认无独立容器代码沙箱'],
    },
  },
  {
    id: 'metagpt',
    name: 'Data Interpreter (MetaGPT)',
    shortName: 'MetaGPT DI',
    repo: 'github.com/FoundationAgents/MetaGPT',
    techStack: 'Python + Plan DAG + WriteAnalysisCode + ExecuteNbCode (Jupyter Kernel)',
    patternBadge: '动态任务图 + 有状态 Notebook 内核',
    summary:
      '不局限于单条 SQL：把分析需求拆解为带依赖关系的 Plan 任务图，按拓扑序编写 Python/SQL 代码并在持久化 IPython Jupyter 内核（ExecuteNbCode）中逐格运行，支持多表内存混算、建模与异常自动重试。',
    feedbackLoopLabel: 'ExecuteNbCode 返回 Traceback → WriteAnalysisCode 反思修改并重跑当前 Task',
    feedbackFromOrder: '04',
    feedbackToOrder: '03',
    keyModules: [
      { path: 'metagpt/roles/di/data_interpreter.py', role: 'DataInterpreter 角色主控与动态重规划循环' },
      { path: 'metagpt/actions/di/write_plan.py (Plan)', role: '生成含 dependent_task_ids 的分层任务 DAG' },
      { path: 'metagpt/actions/di/write_analysis_code.py', role: '结合 ToolRecommend 编写 Pandas/Sklearn/Plot 代码' },
      { path: 'metagpt/actions/di/execute_nb_code.py', role: '持久化 Jupyter/IPython 内核执行并捕获图表与异常' },
    ],
    flowNodes: [
      {
        id: 'mg-plan',
        order: '01',
        moduleName: 'WritePlan 任务规划',
        packagePath: 'metagpt/actions/di/write_plan.py',
        dataIn: '复杂分析目标',
        dataOut: 'Plan (Tasks DAG)',
        edgeLabel: '拆解依赖任务序列',
        mechanism:
          '将模糊的分析指令（如“先关联多表清洗异常值，再做留存归因与预测”）拆成有序 Task 列表，明确每个 Task 的 instruction 与 dependent_task_ids。',
        codeSnippet: `# Plan 输出结构化的有序分析步骤 DAG
[
  {"task_id": "1", "instruction": "探查订单与退货表主键及缺失率", "dependent_task_ids": []},
  {"task_id": "2", "instruction": "按 order_id 预聚合后关联计算净GMV", "dependent_task_ids": ["1"]},
  {"task_id": "3", "instruction": "绘制分渠道趋势图与异常归因", "dependent_task_ids": ["2"]}
]`,
      },
      {
        id: 'mg-check',
        order: '02',
        moduleName: '数据探查与工具推荐',
        packagePath: 'metagpt/actions/di/check_data.py',
        dataIn: 'Current Task + Context',
        dataOut: 'Data Profile + Recommended Tools',
        edgeLabel: '探查实际列名与基数',
        mechanism:
          '针对多文件或未知表结构，先通过 CheckData 获取真实 DataFrame 列名、类型与空值分布，并从 metagpt/tools 中检索可用高阶分析函数注入 Prompt。',
        codeSnippet: `# Task 1 强制先看真实表头与主键基数，消除臆测字段
df_orders.info()
print("唯一订单数:", df_orders['order_id'].nunique(), "总行数:", len(df_orders))`,
      },
      {
        id: 'mg-write',
        order: '03',
        moduleName: 'WriteAnalysisCode',
        packagePath: 'metagpt/actions/di/write_analysis_code.py',
        dataIn: 'Task + 上一步内存变量状态',
        dataOut: 'Python Cell Code',
        edgeLabel: '编写分步清洗与合并脚本',
        mechanism:
          '继承之前所有成功 Notebook Cell 的变量上下文（df_orders、df_returns 已在内存），编写增量 Python 代码完成先分组聚合再 pd.merge 等安全计算。',
        codeSnippet: `# 利用内存中已缓存的 DataFrame 执行先聚后联，防止 1:N 膨胀
ret_agg = df_returns.groupby('order_id', as_index=False)['refund_amt'].sum()
merged = pd.merge(df_orders, ret_agg, on='order_id', how='left').fillna({'refund_amt': 0})
merged['net_amt'] = merged['pay_amt'] - merged['refund_amt']`,
      },
      {
        id: 'mg-exec',
        order: '04',
        moduleName: 'ExecuteNbCode 内核执行',
        packagePath: 'metagpt/actions/di/execute_nb_code.py',
        dataIn: 'Python Cell Code',
        dataOut: 'Stdout / PNG Plot / Traceback',
        edgeLabel: '有状态 Jupyter Cell 运行',
        mechanism:
          '在持久化 IPython Notebook 内核中运行代码块，完整捕获标准输出、Base64 图像产物或异常堆栈；若发生报错则回传 WriteAnalysisCode 自修正（最多 N 轮），必要时触发 Plan 重规划。',
        codeSnippet: `output, is_success = await self.execute_code.run(code)
if not is_success:
    # 将 Traceback 喂回模型修正代码，或调用 WritePlan 动态调整后续任务
    code = await WriteAnalysisCode().run(context=context, error=output)`,
      },
      {
        id: 'mg-save',
        order: '05',
        moduleName: 'Notebook 序列化输出',
        packagePath: 'data/output/.../code.ipynb',
        dataIn: 'All Executed Cells + Plan',
        dataOut: 'plan.json + code.ipynb + 报告',
        edgeLabel: '沉淀可复现审计产物',
        mechanism:
          '将所有通过校验的代码单元格、执行结果与可视化图像序列化为完整的 .ipynb 文件与 plan.json，保证复杂多表计算过程的 100% 可回溯与可复核。',
        codeSnippet: `# 全部分析过程沉淀为标准 Jupyter Notebook 供业务复核
nbformat.write(self.execute_code.nb, output_dir / "code.ipynb")`,
      },
    ],
    threeLaneFlow: {
      largeSchemaSteps: ['1. 先列目录与元信息摘要', '2. Task 1 脚本探查目标文件', '3. 按需加载必要列进内存'],
      multiTableSteps: ['1. Plan 拆解多表合并为独立 Task', '2. 内核缓存中间聚合表', '3. 校验 merge 前后行数防膨胀'],
      sandboxSteps: ['1. ExecuteNbCode 隔离内核进程', '2. 生产推荐嵌套进 Docker 容器', '3. 保存完整 ipynb 审计日志'],
    },
  },
  {
    id: 'joydata',
    name: 'JoyDataAgent (JDGenie)',
    shortName: 'JoyDataAgent',
    repo: 'github.com/jd-opensource/joyagent-jdgenie',
    techStack: 'Java/Python + DGP 数据治理协议 + TableRAG + SQL AST 血缘图 + DAG 引擎',
    patternBadge: 'DGP 治理 + TableRAG 两阶段检索',
    summary:
      '京东开源的企业级多智能体框架中负责问数分析的核心引擎：通过解析海量数仓 ETL 脚本构建表/字段血缘知识图谱，结合 DGP 治理规范与 TableRAG 两阶段动态选表，在高并发 DAG 中执行多跳问数与沙箱分析。',
    feedbackLoopLabel: 'Critic / 校验智能体发现中间子查询异常 → 触发 Plan-Executor 局部重算',
    feedbackFromOrder: '05',
    feedbackToOrder: '03',
    keyModules: [
      { path: 'DGP (Data Governance & Preparation)', role: '强制规范明细表/汇总表/增量全量与时间语义口径' },
      { path: 'SQL AST 血缘解析器', role: '解析离线数仓历史 SQL 抽取隐式表间关联与字段血缘' },
      { path: 'TableRAG Two-Stage Retriever', role: '拆解复杂问句并在图谱上动态筛选最小表+列集合' },
      { path: 'Genie DAG & AutoBots Sandbox', role: '并行调度 SQL 子任务与外置 Python 容器深度归因' },
    ],
    flowNodes: [
      {
        id: 'jd-dgp',
        order: '01',
        moduleName: 'DGP 治理与血缘图',
        packagePath: 'metadata/lineage_builder/',
        dataIn: '数仓 ETL SQL 脚本 + DDL',
        dataOut: 'DGP 规范血缘图谱',
        edgeLabel: '从历史 SQL 挖掘隐式关系',
        mechanism:
          '企业数仓往往没有物理外键约束。系统通过解析历史 ETL 与报表 SQL 的 AST，自动抽取出真实的表间 JOIN 键、常用过滤枚举与明/汇表层级，沉淀为血缘图谱。',
        codeSnippet: `# 解析数仓历史 ETL 脚本，自动挖掘无物理外键的表间血缘
edges = sql_ast_lineage_parser.extract_joins(historical_etl_sqls)
knowledge_graph.upsert_join_edges(edges, weight_by_frequency=True)`,
      },
      {
        id: 'jd-decomp',
        order: '02',
        moduleName: '意图拆解与粒度识别',
        packagePath: 'data_agent/query_decompose/',
        dataIn: '复杂业务提问',
        dataOut: '粒度化语义子单元',
        edgeLabel: '拆解维度、过滤与指标',
        mechanism:
          '将跨多业务域的复合提问拆分为清晰的查询子目标（例如区分时点库存与时段销量），为后续 TableRAG 检索提供精准的语义锚点。',
        codeSnippet: `# 将长句拆解为原子子需求，避免多跳查询信息混淆
sub_tasks = decomposer.split(
    "对比华东区近30天自营下单GMV与退货率走势"
)
# -> [指标1: 自营下单GMV(时段), 指标2: 退货率(比率), 维度: 华东/日]`,
      },
      {
        id: 'jd-tablerag',
        order: '03',
        moduleName: 'TableRAG 两阶段选表',
        packagePath: 'data_agent/table_rag/',
        dataIn: '子目标 + 血缘图谱',
        dataOut: '最小表与列子集',
        edgeLabel: '表级粗排 + 列/值级精排',
        mechanism:
          '阶段一结合表描述与业务域路由筛选候选表；阶段二在血缘图上补全必需的桥接维表并做精细列裁剪，即使面对上千张数仓表也能维持极低无关字段噪声。',
        codeSnippet: `# TableRAG 两阶段检索压缩千张表上下文
stage1_tables = table_retriever.retrieve(sub_tasks, domain_filter=True)
stage2_schema = column_graph_pruner.expand_and_prune(
    stage1_tables, lineage_graph, query=sub_tasks
)`,
      },
      {
        id: 'jd-dag',
        order: '04',
        moduleName: 'DAG 并行 SQL 生成与执行',
        packagePath: 'genie/dag_engine/',
        dataIn: 'Pruned Schema + Sub-tasks',
        dataOut: '多路中间查询结果',
        edgeLabel: '并发下推子查询',
        mechanism:
          '对于跨不同事实粒度表的多跳查询，DAG 引擎并行生成并下推独立的 SQL 获取各路聚合中间结果，避免硬写巨型多表 SQL 引发笛卡尔膨胀或超时。',
        codeSnippet: `# 独立粒度指标由 DAG 引擎并行查询后再合并计算比率
gmv_res, refund_res = await dag_runner.parallel([
    sql_agent.run(sub_task_gmv, schema=stage2_schema),
    sql_agent.run(sub_task_refund, schema=stage2_schema)
])`,
      },
      {
        id: 'jd-critic',
        order: '05',
        moduleName: 'Critic 校验与报告合成',
        packagePath: 'genie/sandbox_and_critic/',
        dataIn: '中间结果 + 沙箱脚本',
        dataOut: '归因洞察 + 交互看板',
        edgeLabel: '沙箱归因与口径复核',
        mechanism:
          '多路结果汇总到外置容器沙箱执行 Python 比率合成、波动归因与图表渲染，并由 Critic 节点核查数据量级与时间范围一致性，异常时回滚局部重算。',
        codeSnippet: `# 沙箱内合并多路结果并经过 Critic 一致性检查
report = await sandbox_analyzer.merge_and_diagnose(gmv_res, refund_res)
if not critic.verify(report, original_query):
    await dag_runner.retry_failed_branch()`,
      },
    ],
    threeLaneFlow: {
      largeSchemaSteps: ['1. ETL AST 预建血缘图谱', '2. TableRAG 表级分域粗排', '3. 血缘补全 + 精细列裁剪'],
      multiTableSteps: ['1. 识别不同事实表时间粒度', '2. DAG 并行拆路生成单/少表SQL', '3. 中间结果再汇聚计算比率'],
      sandboxSteps: ['1. Genie 容器隔离执行环境', '2. Critic 智能体检验异常量级', '3. 仅对失败子分支局部重跑'],
    },
  },
];
