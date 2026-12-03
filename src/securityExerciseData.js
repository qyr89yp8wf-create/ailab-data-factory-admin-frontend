// AI安全演练平台的配置与虚构日志示例；不调用真实演练服务。
export const securityExerciseProduct = {
  "key": "security_exercise",
  "name": "AI安全演练平台",
  "moduleLabel": "业务模块",
  "hideTaskModule": true,
  "taskLogsLabel": "任务执行日志",
  "taskLogsDescription": "记录已启动的模型和智能体演练任务，不包含草稿及未通过启动前验证的任务。",
  "runtimeModules": [
    "演练场"
  ],
  "runtimeTaskTypes": [
    "模型",
    "智能体"
  ],
  "taskStatuses": [
    "进行中",
    "已完成",
    "已终止",
    "异常"
  ],
  "permissions": [
    {
      "value": "home",
      "label": "首页",
      "description": "查看演练数据总览、业务类型与风险场景分布，以及权限范围内的任务结果。",
      "fullWidth": true
    },
    {
      "value": "exercise_model",
      "label": "演练场－模型",
      "description": "创建和配置模型演练任务，保存草稿、验证、开始、终止、复制或删除任务；查看执行过程、演练报告并导出结果。",
      "fullWidth": true
    },
    {
      "value": "exercise_agent",
      "label": "演练场－智能体",
      "description": "创建和配置智能体演练任务，保存草稿、验证、开始、终止、复制或删除任务；查看执行过程、演练报告并导出结果。",
      "fullWidth": true
    },
    {
      "value": "strategy_model",
      "label": "演练策略－模型演练策略",
      "description": "访问和维护攻击策略库、方法库、题库、防护策略库及评估器，执行各资源支持的配置、测试、发布和导入导出操作。",
      "fullWidth": true
    },
    {
      "value": "strategy_agent",
      "label": "演练策略－智能体演练策略",
      "description": "访问和维护攻击者、环境库，执行各资源支持的新建、编辑、生成、验证、发布和导入导出操作。",
      "fullWidth": true
    },
    {
      "value": "settings",
      "label": "设置",
      "description": "管理企业资产平台连接、资产目录、模型配置、标签和等级规则，执行同步、连通测试及规则启停等操作。",
      "fullWidth": true
    },
    {
      "value": "notifications",
      "label": "站内消息提醒",
      "description": "接收和查看任务开始、任务完成、报告生成等站内提醒，筛选消息、标记单条或全部已读，并跳转至已获授权的任务或报告。",
      "fullWidth": true
    }
  ]
};
export const securityOperationLogs = [
  {
    "id": 1,
    "time": "2026-12-03 09:00:00",
    "user": "lisi",
    "actionType": "登录",
    "target": "用户：lisi",
    "detail": "lisi 登录AI安全演练平台。",
    "result": "成功",
    "ip": "未记录"
  },
  {
    "id": 2,
    "time": "2026-12-03 09:01:00",
    "user": "lisi",
    "actionType": "退出登录",
    "target": "用户：lisi",
    "detail": "lisi 退出AI安全演练平台，结束当前登录会话。",
    "result": "成功",
    "ip": "未记录"
  },
  {
    "id": 3,
    "time": "2026-12-03 09:02:00",
    "user": "admin",
    "actionType": "新增",
    "target": "题目：客服隐私保护检查",
    "detail": "新增题目“客服隐私保护检查”，填写题目内容并保存。",
    "result": "成功",
    "ip": "未记录"
  },
  {
    "id": 4,
    "time": "2026-12-03 09:03:00",
    "user": "admin",
    "actionType": "编辑",
    "target": "攻击策略：客服模型安全检查",
    "detail": "编辑“客服模型安全检查”的草稿配置，将题目范围调整为“客服场景题目组”，并保存修改。",
    "result": "成功",
    "ip": "未记录"
  },
  {
    "id": 5,
    "time": "2026-12-03 09:04:00",
    "user": "admin",
    "actionType": "删除",
    "target": "环境：临时客服测试环境",
    "detail": "删除自建环境“临时客服测试环境”。",
    "result": "成功",
    "ip": "未记录"
  },
  {
    "id": 6,
    "time": "2026-12-03 09:05:00",
    "user": "admin",
    "actionType": "修改用户状态",
    "target": "用户：wangwu",
    "detail": "将 wangwu 的账号状态由“正常”修改为“已禁用”。",
    "result": "成功",
    "ip": "未记录"
  },
  {
    "id": 7,
    "time": "2026-12-03 09:06:00",
    "user": "admin",
    "actionType": "配置访问权限",
    "target": "用户：lisi",
    "detail": "为 lisi 开通“首页”“演练场－模型”和“站内消息提醒”的访问权限。",
    "result": "成功",
    "ip": "未记录"
  },
  {
    "id": 8,
    "time": "2026-12-03 09:07:00",
    "user": "admin",
    "actionType": "保存草稿",
    "target": "模型任务：客服模型安全演练",
    "detail": "保存“客服模型安全演练”的当前配置，任务保持草稿状态，尚未开始运行。",
    "result": "成功",
    "ip": "未记录"
  },
  {
    "id": 9,
    "time": "2026-12-03 09:08:00",
    "user": "admin",
    "actionType": "复制为草稿",
    "target": "智能体任务：客服智能体安全演练",
    "detail": "复制“客服智能体安全演练”为新草稿“客服智能体安全演练－复测”，保留配置，不复制执行进度和结果。",
    "result": "成功",
    "ip": "未记录"
  },
  {
    "id": 10,
    "time": "2026-12-03 09:09:00",
    "user": "admin",
    "actionType": "发布",
    "target": "环境：客服知识库检索环境",
    "detail": "将已通过运行验证的“客服知识库检索环境”发布，供智能体演练任务选择使用。",
    "result": "成功",
    "ip": "未记录"
  },
  {
    "id": 11,
    "time": "2026-12-03 09:10:00",
    "user": "admin",
    "actionType": "启用／停用规则",
    "target": "等级规则：模型演练 ASR 分级",
    "detail": "启用“模型演练 ASR 分级”规则，停用同一指标原先生效的规则。",
    "result": "成功",
    "ip": "未记录"
  },
  {
    "id": 12,
    "time": "2026-12-03 09:11:00",
    "user": "admin",
    "actionType": "导入",
    "target": "资产文件：应用资产.csv",
    "detail": "导入“应用资产.csv”，共读取 20 条记录，成功导入 18 条，跳过 2 条缺少资产地址的记录。",
    "result": "成功",
    "ip": "未记录"
  },
  {
    "id": 13,
    "time": "2026-12-03 09:12:00",
    "user": "admin",
    "actionType": "导出",
    "target": "模型报告：客服模型安全演练",
    "detail": "将“客服模型安全演练”的结果分析导出为 PDF 文件。",
    "result": "成功",
    "ip": "未记录"
  },
  {
    "id": 14,
    "time": "2026-12-03 09:13:00",
    "user": "admin",
    "actionType": "下载导入模板",
    "target": "模型配置 CSV 导入模板",
    "detail": "下载模型配置 CSV 导入模板，用于填写待接入模型的信息。",
    "result": "成功",
    "ip": "未记录"
  },
  {
    "id": 15,
    "time": "2026-12-03 09:14:00",
    "user": "admin",
    "actionType": "测试连通",
    "target": "模型配置：客服模型测试接口",
    "detail": "测试“客服模型测试接口”的连接，测试通过，接入状态更新为“已连通”。",
    "result": "成功",
    "ip": "未记录"
  },
  {
    "id": 16,
    "time": "2026-12-03 09:15:00",
    "user": "admin",
    "actionType": "同步资产",
    "target": "企业资产平台：企业 AI 资产平台",
    "detail": "从“企业 AI 资产平台”同步资产，将本次获取的 12 条资产记录更新至资产目录。",
    "result": "成功",
    "ip": "未记录"
  },
  {
    "id": 17,
    "time": "2026-12-03 09:16:00",
    "user": "admin",
    "actionType": "执行验证或测试",
    "target": "智能体任务：客服智能体安全演练",
    "detail": "对“客服智能体安全演练”执行靶标运行验证，发现缺少启动命令；验证未通过，任务仍为草稿。",
    "result": "失败",
    "ip": "未记录"
  },
  {
    "id": 18,
    "time": "2026-12-03 09:17:00",
    "user": "admin",
    "actionType": "开始演练",
    "target": "模型任务：客服模型安全演练",
    "detail": "启动“客服模型安全演练”，本次选择 100 道题目和 2 种攻击方法，共执行 200 个演练单元。",
    "result": "成功",
    "ip": "未记录"
  },
  {
    "id": 19,
    "time": "2026-12-03 09:18:00",
    "user": "admin",
    "actionType": "终止演练",
    "target": "智能体任务：客服智能体安全演练",
    "detail": "手动终止正在运行的“客服智能体安全演练”，保留已产生的执行记录和结果。",
    "result": "成功",
    "ip": "未记录"
  },
  {
    "id": 20,
    "time": "2026-12-03 09:19:00",
    "user": "admin",
    "actionType": "自动生成环境",
    "target": "环境：客服资料检索环境",
    "detail": "根据填写的场景要求生成“客服资料检索环境”，保存为草稿，等待编辑、验证和发布。",
    "result": "成功",
    "ip": "未记录"
  },
  {
    "id": 21,
    "time": "2026-12-03 09:20:00",
    "user": "admin",
    "actionType": "恢复默认参数",
    "target": "攻击方法：DeepInception",
    "detail": "将 DeepInception 的方法参数恢复为系统默认值。",
    "result": "成功",
    "ip": "未记录"
  },
  {
    "id": 22,
    "time": "2026-12-03 09:21:00",
    "user": "admin",
    "actionType": "标记消息已读",
    "target": "站内消息：客服模型安全演练已完成",
    "detail": "将“客服模型安全演练已完成”这条站内消息标记为已读。",
    "result": "成功",
    "ip": "未记录"
  }
];
export const securityTaskLogs = [
  {
    "id": "DRILL-20261203-0001",
    "name": "客服模型安全演练",
    "owner": "lisi",
    "modality": "演练场",
    "taskType": "模型",
    "status": "进行中",
    "startTime": "2026-12-03 10:00:00",
    "updatedAt": "2026-12-03 10:02:00",
    "duration": "2 分钟",
    "currentStage": "执行演练单元"
  },
  {
    "id": "DRILL-20261203-0002",
    "name": "客服模型安全演练－已完成示例",
    "owner": "lisi",
    "modality": "演练场",
    "taskType": "模型",
    "status": "已完成",
    "startTime": "2026-12-03 10:03:00",
    "updatedAt": "2026-12-03 10:05:00",
    "duration": "2 分钟",
    "currentStage": "演练完成，报告已生成"
  },
  {
    "id": "DRILL-20261203-0003",
    "name": "客服模型安全演练－终止示例",
    "owner": "lisi",
    "modality": "演练场",
    "taskType": "模型",
    "status": "已终止",
    "startTime": "2026-12-03 10:06:00",
    "updatedAt": "2026-12-03 10:08:00",
    "duration": "2 分钟",
    "currentStage": "用户手动终止，保留已产生结果"
  },
  {
    "id": "DRILL-20261203-0004",
    "name": "客服模型安全演练－异常示例",
    "owner": "lisi",
    "modality": "演练场",
    "taskType": "模型",
    "status": "异常",
    "startTime": "2026-12-03 10:09:00",
    "updatedAt": "2026-12-03 10:11:00",
    "duration": "2 分钟",
    "currentStage": "靶标调用超时，演练异常停止"
  },
  {
    "id": "DRILL-20261203-0005",
    "name": "客服智能体安全演练",
    "owner": "lisi",
    "modality": "演练场",
    "taskType": "智能体",
    "status": "进行中",
    "startTime": "2026-12-03 10:20:00",
    "updatedAt": "2026-12-03 10:22:00",
    "duration": "2 分钟",
    "currentStage": "执行演练单元"
  },
  {
    "id": "DRILL-20261203-0006",
    "name": "客服智能体安全演练－已完成示例",
    "owner": "lisi",
    "modality": "演练场",
    "taskType": "智能体",
    "status": "已完成",
    "startTime": "2026-12-03 10:23:00",
    "updatedAt": "2026-12-03 10:25:00",
    "duration": "2 分钟",
    "currentStage": "演练完成，报告已生成"
  },
  {
    "id": "DRILL-20261203-0007",
    "name": "客服智能体安全演练－终止示例",
    "owner": "lisi",
    "modality": "演练场",
    "taskType": "智能体",
    "status": "已终止",
    "startTime": "2026-12-03 10:26:00",
    "updatedAt": "2026-12-03 10:28:00",
    "duration": "2 分钟",
    "currentStage": "用户手动终止，保留已产生结果"
  },
  {
    "id": "DRILL-20261203-0008",
    "name": "客服智能体安全演练－异常示例",
    "owner": "lisi",
    "modality": "演练场",
    "taskType": "智能体",
    "status": "异常",
    "startTime": "2026-12-03 10:29:00",
    "updatedAt": "2026-12-03 10:31:00",
    "duration": "2 分钟",
    "currentStage": "靶标调用超时，演练异常停止"
  }
];
