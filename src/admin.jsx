import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Alert, App as AntApp, Avatar, Badge, Breadcrumb, Button, Card, Checkbox, Col, ConfigProvider, DatePicker,
  Descriptions, Divider, Drawer, Dropdown, Empty, Flex, Form, Input, InputNumber,
  Layout, Menu, Modal, Progress, Radio, Row, Segmented, Select, Space, Statistic,
  Tabs, Tag, Timeline, Tooltip, Typography, message
} from 'antd';
import {
  ApiOutlined, AppstoreOutlined, AuditOutlined, BarChartOutlined,
  CheckCircleOutlined, CloudServerOutlined, DashboardOutlined, DatabaseOutlined,
  DeleteOutlined, DownOutlined, EditOutlined, ExclamationCircleOutlined,
  EyeOutlined, FileSearchOutlined, FileTextOutlined, FilterOutlined, FundOutlined,
  KeyOutlined, MenuFoldOutlined, PauseCircleOutlined, PlayCircleOutlined,
  PlusOutlined, ReloadOutlined, SearchOutlined,
  TeamOutlined, UserOutlined, WarningOutlined
} from '@ant-design/icons';
import zhCN from 'antd/locale/zh_CN';
import { INITIAL_KEYS, KeyEditor, PROVIDERS, ProviderMark } from './ApiKeysManager';
import { formatDateTime, nowDateTime } from './timeUtils';
import './admin-styles.css';
import ConversationRecordsPage from './ConversationRecordsPage';
import Table from './AdminTable';
import UnifiedUsers from './UnifiedUsers';
import UnifiedOperationLogs from './UnifiedOperationLogs';
import { assistantOperationRecords } from './interactionRecords';
import MultimodalTaskLogs from './MultimodalTaskLogs';
import MultimodalResources from './MultimodalResources';
import MultimodalAdminPage from './MultimodalAdminPage';
import { securityExerciseProduct, securityOperationLogs, securityTaskLogs } from './securityExerciseData';

const { Header, Sider, Content } = Layout;
const { Title, Text, Paragraph } = Typography;
const ADMIN_USER = 'admin';
const TASK_MENU_PERMISSION_KEYS = ['task_document_image', 'task_conversation', 'task_timeseries'];
const PRODUCT_DEFINITIONS = {
  security_exercise: securityExerciseProduct,
  data_factory: {
    key: 'data_factory', name: '数据合成工具', moduleLabel: '数据类型',
    runtimeModules: ['文档图像', '对话文本', '时序数据'],
    runtimeTaskTypes: ['数据合成', '数据质检', '数据增强', '定向扩增'],
    permissions: [
      { value: 'home', label: '首页', description: '查看平台介绍、数据生产流程和常用功能入口。' },
      { value: 'dataset_center', label: '数据中心', description: '查看数据集、数据集版本、质检报告和上下游任务。' },
      { value: 'task_document_image', label: '任务中心 - 文档类图像', description: '查看和创建文档类图像的合成、质检、增强与定向扩增任务。' },
      { value: 'task_conversation', label: '任务中心 - 对话类数据', description: '查看和创建对话类数据的合成、质检、增强与定向扩增任务。' },
      { value: 'task_timeseries', label: '任务中心 - 时序类数据', description: '查看和创建时序类数据的合成、质检、增强与定向扩增任务。' },
      { value: 'template_center', label: '模板中心', description: '包含文档类图像、对话类数据和时序类数据的全部模板新建功能；建议先开放三个任务中心菜单。', fullWidth: true },
      { value: 'api_keys', label: 'API Keys', description: '管理个人外部模型服务凭据和可用模型。' },
    ],
  },
  data_intelligence: {
    key: 'data_intelligence', name: '数据智能分析工具', moduleLabel: '业务模块',
    taskLogsLabel: '用户对话记录',
    taskLogsDescription: '记录数据智能分析工具的用户对话过程',
    taskLogDetailLabel: '用户对话详情',
    runtimeModules: ['分析工作台', '报告管理', '知识资产管理', '资源接入', '检索管理', '模型管理', '运行管理'],
    runtimeTaskTypes: ['数据分析', '报告生成', '资源同步', '检索构建', '模型调用'],
    permissions: [
      { value: 'analysis_workspace', label: '用户端 - 分析工作台', description: '进入分析工作台，创建并执行数据分析任务。' },
      { value: 'report_management', label: '用户端 - 报告管理', description: '查看、管理和导出分析报告。' },
      { value: 'knowledge_assets', label: '运营端 - 知识资产管理', description: '维护分析所需的知识资产及其版本。' },
      { value: 'resource_access', label: '资源接入', description: '配置和管理数据源、文件及外部资源接入。' },
      { value: 'retrieval_management', label: '检索管理', description: '管理检索策略、索引和召回配置。' },
      { value: 'model_management', label: '模型管理', description: '配置分析模型、模型参数和可用范围。' },
      { value: 'runtime_management', label: '运行管理', description: '查看运行实例、执行状态和异常信息。' },
    ],
  },
  spatial_multimodal: {
    key: 'spatial_multimodal', name: '空间计算与多模态交互工具', moduleLabel: '业务模块',
    taskLogsLabel: '飞行任务日志',
    taskLogsDescription: '记录空间计算与多模态交互工具的飞行任务执行过程',
    taskLogDetailLabel: '飞行任务详情',
    runtimeModules: ['移动端', '同步数据', '任务数据', '数据分析'],
    runtimeTaskTypes: ['数据同步', '空间计算', '多模态分析', '结果发布'],
    permissions: [
      { value: 'mobile', label: '移动端', description: '使用移动端采集、查看和提交空间多模态数据。' },
      { value: 'web_sync_data', label: '网页端 - 同步数据', description: '查看和管理移动端同步到网页端的数据。' },
      { value: 'web_task_data', label: '网页端 - 任务数据', description: '查看任务数据、处理状态和结果。' },
      { value: 'web_data_analysis', label: '网页端 - 数据分析', description: '进入网页端分析空间与多模态数据。' },
    ],
  },
  intelligent_assistant: {
    key: 'intelligent_assistant', name: '智能助手', moduleLabel: '业务模块',
    supportsTaskLogs: false,
    runtimeModules: ['组件工作台', '风格主题', '模型接入', '模型画像', '路由策略', '联合调试', '交互数据分析', '路由数据分析', '产品与接入', '在线对话', '历史会话', '账号'],
    runtimeTaskTypes: ['交互执行', '路由调度', '联合调试', '发送消息', '交互组件提交'],
    permissions: [
      { value: 'dev_access', label: '研发端', group: '研发端', endpointAccess: true, description: '允许访问研发配置端。' },
      { value: 'home', label: '首页', group: '研发端', description: '查看智能交互平台首页。' },
      { value: 'component_workspace', label: '组件工作台', group: '研发端', description: '创建、编辑和管理交互组件。' },
      { value: 'style_themes', label: '风格主题', group: '研发端', description: '配置、导入和管理组件风格主题。' },
      { value: 'model_access', label: '模型接入', group: '研发端', description: '接入和管理可用模型服务。' },
      { value: 'model_profiles', label: '模型画像', group: '研发端', description: '查看和维护模型能力画像。' },
      { value: 'routing_policies', label: '路由策略', group: '研发端', description: '配置和管理模型路由策略。' },
      { value: 'joint_debugging', label: '联合调试', group: '研发端', description: '执行交互组件与模型路由的联合调试。' },
      { value: 'interaction_analytics', label: '交互数据分析', group: '研发端', description: '查看和分析交互数据。' },
      { value: 'routing_analytics', label: '路由数据分析', group: '研发端', description: '查看和分析模型路由数据。' },
      { value: 'product_access', label: '产品与接入', group: '研发端', description: '管理产品配置及接入信息。' },
      { value: 'chat_access', label: '对话端', group: '对话端', endpointAccess: true, description: '允许访问用户对话端。' },
      { value: 'chat', label: '在线对话', group: '对话端', description: '发起对话、发送消息、选择回答模式并使用交互组件。' },
      { value: 'chat_history', label: '历史会话', group: '对话端', description: '查看、搜索、重命名、置顶、删除和导出自己的历史会话。' },
    ],
  },
  multimodal_tools: {
    key: 'multimodal_tools', name: '多模态工具', moduleLabel: '业务模块', taskLogsLabel: '任务操作日志',
    runtimeModules: ['多模态任务'], runtimeTaskTypes: ['多模态处理'], permissions: [{value:'c',label:'对话生图',description:'使用对话生图功能。'},{value:'w',label:'在线工作流',description:'使用在线工作流功能。'},{value:'l',label:'LoRA训练',description:'使用LoRA训练功能。'}],
  },
};
const DEFAULT_PRODUCT_KEY = 'data_factory';
const PRODUCT_OPTIONS = Object.values(PRODUCT_DEFINITIONS).map(product => ({ value: product.key, label: product.name }));
const defaultProductPermissions = () => Object.fromEntries(
  Object.values(PRODUCT_DEFINITIONS).map(product => [product.key, product.permissions.map(item => item.value)]),
);

/* ─── Mock Data ────────────────────────────────────────────────── */
const mockUsers = [
  { id: 'U001', name: 'feidongni', email: 'feidongni@company.com', role: '管理员', department: '数据产品部', status: '正常', taskCount: 128, quota: 500, quotaUsed: 312, apiQuota: 10000, apiQuotaUsed: 6820, storageQuota: 100, storageUsed: 43.6, lastActive: '2026-08-27 09:12:00', created: '2025-11-02 00:00:00', allowPaidApi: true, paidBudget: 500 },
  { id: 'U002', name: 'zhangsan', email: 'zhangsan@company.com', role: '普通用户', department: '算法研发部', status: '正常', taskCount: 86, quota: 300, quotaUsed: 241, apiQuota: 5000, apiQuotaUsed: 4650, storageQuota: 50, storageUsed: 38.2, lastActive: '2026-08-27 08:45:00', created: '2025-12-10 00:00:00', allowPaidApi: true, paidBudget: 200 },
  { id: 'U003', name: 'lisi', email: 'lisi@company.com', role: '普通用户', department: '算法研发部', status: '正常', taskCount: 53, quota: 300, quotaUsed: 127, apiQuota: 5000, apiQuotaUsed: 2100, storageQuota: 50, storageUsed: 19.8, lastActive: '2026-08-26 17:30:00', created: '2026-01-08 00:00:00', allowPaidApi: false, paidBudget: 0 },
  { id: 'U004', name: 'wangwu', email: 'wangwu@company.com', role: '普通用户', department: '质量工程部', status: '已禁用', taskCount: 22, quota: 200, quotaUsed: 198, apiQuota: 3000, apiQuotaUsed: 2950, storageQuota: 30, storageUsed: 28.4, lastActive: '2026-08-15 14:22:00', created: '2026-02-20 00:00:00', allowPaidApi: false, paidBudget: 0 },
  { id: 'U005', name: 'zhaoliu', email: 'zhaoliu@company.com', role: '只读用户', department: '项目管理部', status: '正常', taskCount: 0, quota: 50, quotaUsed: 12, apiQuota: 500, apiQuotaUsed: 80, storageQuota: 10, storageUsed: 2.1, lastActive: '2026-08-27 07:58:00', created: '2026-03-15 00:00:00', allowPaidApi: false, paidBudget: 0 },
  { id: 'U006', name: 'sunqi', email: 'sunqi@company.com', role: '普通用户', department: '数据产品部', status: '待审批', taskCount: 0, quota: 0, quotaUsed: 0, apiQuota: 0, apiQuotaUsed: 0, storageQuota: 0, storageUsed: 0, lastActive: '-', created: '2026-08-26', allowPaidApi: false, paidBudget: 0 },
  { id: 'U007', name: 'zhouba', email: 'zhouba@company.com', role: '管理员', department: '基础架构部', status: '正常', taskCount: 64, quota: 500, quotaUsed: 88, apiQuota: 10000, apiQuotaUsed: 1320, storageQuota: 100, storageUsed: 12.5, lastActive: '2026-08-27 10:05:00', created: '2025-11-02 00:00:00', allowPaidApi: true, paidBudget: 800 },
  { id: 'U008', name: 'qianjiu', email: 'qianjiu@company.com', role: '普通用户', department: '算法研发部', status: '正常', taskCount: 41, quota: 300, quotaUsed: 155, apiQuota: 5000, apiQuotaUsed: 3200, storageQuota: 50, storageUsed: 22.7, lastActive: '2026-08-26 19:40:00', created: '2026-04-11 00:00:00', allowPaidApi: true, paidBudget: 200 },
];

const actionTypeColors = { 登录: 'blue', 创建任务: 'cyan', 删除数据集: 'red', 修改配置: 'orange', 导出数据: 'green', 用户管理: 'purple', 系统操作: 'default' };
const mockOperationLogs = [
  { id: 1, time: '2026-08-27 10:12:33', user: 'feidongni', avatar: 'FD', actionType: '创建任务', target: '任务 TASK-20260827-0051', detail: '创建文档图像数据生成任务"物流运单批量生成 V4"', ip: '10.20.3.45', result: '成功' },
  { id: 2, time: '2026-08-27 10:08:17', user: 'zhangsan', avatar: 'ZS', actionType: '导出数据', target: '数据集 报关单与合同数据集 / V3', detail: '导出报关单数据集 V3，共 126K 条', ip: '10.20.3.88', result: '成功' },
  { id: 3, time: '2026-08-27 09:55:42', user: 'lisi', avatar: 'LS', actionType: '创建任务', target: '任务 TASK-20260827-0050', detail: '创建对话文本数据评估与优化任务', ip: '10.20.3.91', result: '成功' },
  { id: 4, time: '2026-08-27 09:42:10', user: 'feidongni', avatar: 'FD', actionType: '修改配置', target: 'API Key Intern 生产环境', detail: '更新 Intern API 模型配置，新增模型 intern-s3-preview', ip: '10.20.3.45', result: '成功' },
  { id: 5, time: '2026-08-27 09:30:05', user: 'zhouba', avatar: 'ZB', actionType: '用户管理', target: '用户 wangwu', detail: '禁用用户 wangwu，原因：月度额度已用尽', ip: '10.20.1.12', result: '成功' },
  { id: 6, time: '2026-08-27 09:15:22', user: 'qianjiu', avatar: 'QJ', actionType: '创建任务', target: '任务 TASK-20260827-0049', detail: '创建时序数据生成任务"GPS 轨迹扩增"', ip: '10.20.3.107', result: '成功' },
  { id: 7, time: '2026-08-27 08:58:44', user: 'zhangsan', avatar: 'ZS', actionType: '删除数据集', target: '数据集 测试用临时数据', detail: '删除数据集"测试用临时数据"及其全部 2 个版本', ip: '10.20.3.88', result: '成功' },
  { id: 8, time: '2026-08-27 08:45:30', user: 'zhangsan', avatar: 'ZS', actionType: '登录', target: '-', detail: '登录平台，IP: 10.20.3.88', ip: '10.20.3.88', result: '成功' },
  { id: 9, time: '2026-08-27 08:30:12', user: 'feidongni', avatar: 'FD', actionType: '登录', target: '-', detail: '登录平台，IP: 10.20.3.45', ip: '10.20.3.45', result: '成功' },
  { id: 10, time: '2026-08-27 08:12:05', user: 'sunqi', avatar: 'SQ', actionType: '登录', target: '-', detail: '新用户注册后首次登录', ip: '10.20.5.22', result: '成功' },
  { id: 11, time: '2026-08-26 18:42:33', user: 'lisi', avatar: 'LS', actionType: '创建任务', target: '任务 TASK-20260826-0048', detail: '创建冷链时序数据生成任务', ip: '10.20.3.91', result: '失败' },
  { id: 12, time: '2026-08-26 17:55:10', user: 'qianjiu', avatar: 'QJ', actionType: '修改配置', target: '模板 进口报关单标准模板 V1', detail: '更新报关单模板字段规则配置', ip: '10.20.3.107', result: '成功' },
  { id: 13, time: '2026-08-26 17:30:22', user: 'lisi', avatar: 'LS', actionType: '导出数据', target: '数据集 物流客服多轮对话 / V4', detail: '导出对话数据集 V4 用于外部训练', ip: '10.20.3.91', result: '成功' },
  { id: 14, time: '2026-08-26 16:20:45', user: 'zhouba', avatar: 'ZB', actionType: '用户管理', target: '用户 sunqi', detail: '创建新用户 sunqi，角色：普通用户，待审批', ip: '10.20.1.12', result: '成功' },
  { id: 15, time: '2026-08-26 15:10:08', user: 'feidongni', avatar: 'FD', actionType: '修改配置', target: '平台 API OCR 质检服务', detail: '更新 OCR 质检 API 速率限制从 10 QPS 调整为 20 QPS', ip: '10.20.3.45', result: '成功' },
  { id: 16, time: '2026-08-26 14:05:33', user: 'wangwu', avatar: 'WW', actionType: '创建任务', target: '任务 TASK-20260826-0046', detail: '创建文档图像数据生成任务，因额度不足被拒绝', ip: '10.20.3.66', result: '失败' },
  { id: 17, time: '2026-08-26 11:30:18', user: 'zhangsan', avatar: 'ZS', actionType: '系统操作', target: '数据中心', detail: '批量清理过期数据集版本（3 个版本）', ip: '10.20.3.88', result: '成功' },
  { id: 18, time: '2026-08-26 10:15:44', user: 'feidongni', avatar: 'FD', actionType: '用户管理', target: '用户 zhaoliu', detail: '将 zhaoliu 角色从普通用户变更为只读用户', ip: '10.20.1.12', result: '成功' },
];

const statusMap = { 进行中: 'processing', 已终止: 'default', 异常: 'error', 运行中: 'processing', 已完成: 'success', 失败: 'error', 排队中: 'warning' };
const modalityColor = { 文档图像: 'blue', 对话文本: 'geekblue', 时序数据: 'green' };
const mockTaskLogs = [
  { key: '1', id: 'TASK-20260827-0051', name: '物流运单批量生成 V4', owner: 'feidongni', modality: '文档图像', taskType: '数据生成', status: '运行中', progress: 45, startTime: '2026-08-27 10:12:00', duration: '18 分钟', stages: ['生成', '增强'], currentStage: '图像增强中' },
  { key: '2', id: 'TASK-20260827-0050', name: '客服对话质量评估', owner: 'lisi', modality: '对话文本', taskType: '数据评估与优化', status: '运行中', progress: 72, startTime: '2026-08-27 09:55:00', duration: '35 分钟', stages: ['质量评估', '覆盖评估'], currentStage: '覆盖评估分析中' },
  { key: '3', id: 'TASK-20260827-0049', name: 'GPS 轨迹扩增', owner: 'qianjiu', modality: '时序数据', taskType: '数据生成', status: '排队中', progress: 0, startTime: '2026-08-27 09:15:00', duration: '-', stages: ['生成', '增强', '质量评估'], currentStage: '等待资源分配' },
  { key: '4', id: 'TASK-20260826-0048', name: '冷链温湿度异常序列 V4', owner: 'lisi', modality: '时序数据', taskType: '数据生成', status: '失败', progress: 34, startTime: '2026-08-26 18:42:00', duration: '12 分钟', stages: ['生成'], currentStage: 'API 调用超时' },
  { key: '5', id: 'TASK-20260826-0047', name: '报关单覆盖短板优化 V3', owner: 'feidongni', modality: '文档图像', taskType: '数据评估与优化', status: '已完成', progress: 100, startTime: '2026-08-26 16:30:00', duration: '1 小时 22 分钟', stages: ['质量评估', '覆盖评估', '定向扩增'], currentStage: '已完成' },
  { key: '6', id: 'TASK-20260826-0046', name: '合同图像批量生成', owner: 'wangwu', modality: '文档图像', taskType: '数据生成', status: '失败', progress: 0, startTime: '2026-08-26 14:05:00', duration: '-', stages: ['生成'], currentStage: '额度不足被拒绝' },
  { key: '7', id: 'TASK-20260826-0045', name: '投诉对话隐私优化', owner: 'zhangsan', modality: '对话文本', taskType: '数据评估与优化', status: '已完成', progress: 100, startTime: '2026-08-26 11:20:00', duration: '48 分钟', stages: ['隐私评估', '隐私处理'], currentStage: '已完成' },
  { key: '8', id: 'TASK-20260825-0044', name: '冷链传感器时序生成', owner: 'qianjiu', modality: '时序数据', taskType: '数据生成', status: '已完成', progress: 100, startTime: '2026-08-25 09:30:00', duration: '2 小时 15 分钟', stages: ['生成', '增强', '质量评估'], currentStage: '已完成' },
  { key: '9', id: 'TASK-20260825-0043', name: '运单隐私处理', owner: 'lisi', modality: '文档图像', taskType: '数据评估与优化', status: '已完成', progress: 100, startTime: '2026-08-25 08:10:00', duration: '35 分钟', stages: ['隐私评估', '隐私处理'], currentStage: '已完成' },
  { key: '10', id: 'TASK-20260824-0042', name: '异常反馈对话生成 V3', owner: 'zhangsan', modality: '对话文本', taskType: '数据生成', status: '已完成', progress: 100, startTime: '2026-08-24 15:40:00', duration: '1 小时 50 分钟', stages: ['生成', '增强', '隐私处理'], currentStage: '已完成' },
];

function operationLogsForProduct(product) {
  if (product.key === 'security_exercise') return securityOperationLogs;
  if (product.key === DEFAULT_PRODUCT_KEY) return mockOperationLogs;
  return mockOperationLogs.map((record, index) => {
    const moduleName = product.runtimeModules[index % product.runtimeModules.length];
    return {
      ...record,
      target: record.target === '-' ? '-' : `${moduleName} / ${record.target}`,
      detail: `${product.name}：${record.user} 在“${moduleName}”中执行${record.actionType}操作。`,
    };
  });
}

function taskLogsForProduct(product) {
  if (product.key === 'security_exercise') return securityTaskLogs;
  if (product.key === DEFAULT_PRODUCT_KEY) return mockTaskLogs;
  return mockTaskLogs.map((record, index) => {
    const moduleName = product.runtimeModules[index % product.runtimeModules.length];
    const taskType = product.runtimeTaskTypes[index % product.runtimeTaskTypes.length];
    return {
      ...record,
      id: `${product.key.toUpperCase().replaceAll('_', '-')}-${record.id}`,
      name: `${moduleName}${taskType}任务`,
      modality: moduleName,
      taskType,
      stages: [taskType],
      currentStage: record.status === '已完成' ? '已完成' : `${taskType}处理中`,
    };
  });
}

const mockPublicApis = [
  { id: 'API-001', name: '文档图像生成 API', endpoint: '/api/v1/document/generate', protocol: 'REST', auth: 'API Key', status: '正常', dailyLimit: 5000, dailyUsed: 2847, rateLimit: 20, timeout: 30000, successRate: 99.2, avgResponse: 1250, p99Response: 3800, totalCalls: 156420, description: '根据模板和参数生成文档类图像' },
  { id: 'API-002', name: '对话数据合成 API', endpoint: '/api/v1/conversation/generate', protocol: 'REST', auth: 'API Key', status: '正常', dailyLimit: 3000, dailyUsed: 1523, rateLimit: 10, timeout: 60000, successRate: 98.7, avgResponse: 2800, p99Response: 8500, totalCalls: 89340, description: '基于模板驱动的多轮对话数据合成' },
  { id: 'API-003', name: '时序数据生成 API', endpoint: '/api/v1/timeseries/generate', protocol: 'REST', auth: 'API Key', status: '正常', dailyLimit: 2000, dailyUsed: 680, rateLimit: 15, timeout: 45000, successRate: 99.5, avgResponse: 1800, p99Response: 5200, totalCalls: 42180, description: '冷链、GPS 等时序数据生成服务' },
  { id: 'API-004', name: 'OCR 质检服务 API', endpoint: '/api/v1/quality/ocr-check', protocol: 'REST', auth: 'API Key', status: '正常', dailyLimit: 8000, dailyUsed: 4210, rateLimit: 30, timeout: 15000, successRate: 99.8, avgResponse: 450, p99Response: 1200, totalCalls: 234560, description: '基于 PP-OCRv5 的文档图像质量检测' },
  { id: 'API-005', name: '隐私评估 API', endpoint: '/api/v1/quality/privacy-check', protocol: 'REST', auth: 'API Key', status: '维护中', dailyLimit: 3000, dailyUsed: 0, rateLimit: 10, timeout: 30000, successRate: 0, avgResponse: 0, p99Response: 0, totalCalls: 67890, description: '对话文本和文档中的敏感信息检测（升级中）' },
  { id: 'API-006', name: '数据导出 API', endpoint: '/api/v1/data/export', protocol: 'REST', auth: 'API Key', status: '正常', dailyLimit: 1000, dailyUsed: 342, rateLimit: 5, timeout: 120000, successRate: 99.1, avgResponse: 5200, p99Response: 15000, totalCalls: 18920, description: '数据集版本打包导出服务' },
];

const hourlyCalls = [120,85,60,45,30,25,40,180,520,780,920,1050,980,870,950,1020,890,760,580,420,350,280,210,160];
const weeklyTasks = [
  { day: '2026-08-21', count: 18 }, { day: '2026-08-22', count: 24 }, { day: '2026-08-23', count: 15 },
  { day: '2026-08-24', count: 32 }, { day: '2026-08-25', count: 28 }, { day: '2026-08-26', count: 21 }, { day: '2026-08-27', count: 14 },
];

const userCallRanks = [
  { user: 'feidongni', avatar: 'FD', calls: 3420, apiCount: 5, quotaRatio: 50 },
  { user: 'zhangsan', avatar: 'ZS', calls: 2650, apiCount: 4, quotaRatio: 93 },
  { user: 'qianjiu', avatar: 'QJ', calls: 1520, apiCount: 3, quotaRatio: 64 },
  { user: 'lisi', avatar: 'LS', calls: 1100, apiCount: 3, quotaRatio: 42 },
  { user: 'zhouba', avatar: 'ZB', calls: 680, apiCount: 2, quotaRatio: 13 },
  { user: 'zhaoliu', avatar: 'ZL', calls: 80, apiCount: 1, quotaRatio: 16 },
];

/* ─── Utility ──────────────────────────────────────────────────── */
function StatusTag({ value }) {
  const map = { 正常: 'green', 已禁用: 'red', 待审批: 'gold', 维护中: 'orange' };
  return <Tag color={map[value] || 'default'}>{value}</Tag>;
}

function PageHeader({ title, description, actions }) {
  return <Flex justify="space-between" align="flex-start" className="page-header"><div><Title level={3}>{title}</Title><Text type="secondary">{description}</Text></div><Space>{actions}</Space></Flex>;
}

/* ─── Task Execution Logs ──────────────────────────────────────── */
function TaskLogsPage({ product }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalityFilter, setModalityFilter] = useState('全部');
  const [taskTypeFilter, setTaskTypeFilter] = useState('全部');
  const [query, setQuery] = useState('');
  const [detail, setDetail] = useState(null);
  useEffect(() => {
    setStatusFilter('all');
    setModalityFilter('全部');
    setTaskTypeFilter('全部');
    setQuery('');
    setDetail(null);
  }, [product.key]);
  const taskJson = record => JSON.stringify({schema_version:'task-execution-log/v1',product_key:product.key,product_name:product.name,...record,startTime:formatDateTime(record.startTime),updatedAt:record.updatedAt?formatDateTime(record.updatedAt):undefined,updated_at:record.updatedAt?formatDateTime(record.updatedAt):null},null,2);
  const copyTaskJson = async () => { await navigator.clipboard.writeText(taskJson(detail)); message.success('JSON 已复制'); };
  const productLogs = useMemo(() => taskLogsForProduct(product), [product]);
  const moduleOptions = useMemo(() => ['全部', ...new Set(productLogs.map(item => item.modality))], [productLogs]);
  const taskTypeOptions = useMemo(() => ['全部', ...new Set(productLogs.map(item => item.taskType))], [productLogs]);
  const filtered = useMemo(() => productLogs.filter(t =>
    (statusFilter === 'all' || t.status === statusFilter) &&
    (modalityFilter === '全部' || t.modality === modalityFilter) &&
    (taskTypeFilter === '全部' || t.taskType === taskTypeFilter) &&
    (!query || t.name.includes(query) || t.id.includes(query) || t.owner.includes(query))
  ), [statusFilter, modalityFilter, productLogs, query, taskTypeFilter]);
  const columns = [
    { title: '任务名称 / ID', dataIndex: 'name', width: 250, render: (v, r) => <div><Button type="link" className="name-link" onClick={() => setDetail(r)}>{v}</Button><div className="muted-id">{r.id}</div></div> },
    { title: '所属用户', dataIndex: 'owner', width: 120, render: v => <Text>{v}</Text> },
    ...(!product.hideTaskModule ? [{ title: product.moduleLabel, dataIndex: 'modality', width: 140, render: v => <Tag color={modalityColor[v] || 'blue'}>{v}</Tag> }] : []),
    { title: '任务类型', dataIndex: 'taskType', width: 130, render: v => <Tag color={v === '数据生成' ? 'blue' : 'purple'}>{v}</Tag> },
    { title: '状态', dataIndex: 'status', width: 100, render: v => <Badge status={statusMap[v]} text={v}/> },
    { title: '开始时间', dataIndex: 'startTime', width: 185, render: formatDateTime },
    { title: '更新时间', dataIndex: 'updatedAt', width: 185, render: value => value ? formatDateTime(value) : '—' },
    { title: '操作', fixed: 'right', width: 80, render: (_, r) => <Button type="link" size="small" onClick={() => setDetail(r)}>详情</Button> },
  ];
  return <>
    <PageHeader title={product.taskLogsLabel || '任务执行日志'} description={product.taskLogsDescription || `记录${product.name}全部任务的执行过程`}/>
    <Card className="main-card" styles={{ body: { padding: 0 } }}>
      <Flex justify="space-between" align="center" className="toolbar"><Space>
        <Select value={statusFilter} onChange={setStatusFilter} style={{ width: 130 }} options={[{ label: '全部状态', value: 'all' }, ...(product.taskStatuses || ['运行中','已完成','失败','排队中']).map(value => ({label:value,value}))]} />
        {!product.hideTaskModule && <Select value={modalityFilter} onChange={setModalityFilter} style={{width:160}} options={moduleOptions.map(value=>({label:value==='全部'?`全部${product.moduleLabel}`:value,value}))}/>}
        <Select value={taskTypeFilter} onChange={setTaskTypeFilter} style={{width:170}} options={taskTypeOptions.map(value=>({label:value==='全部'?'全部任务类型':value,value}))}/>
      <Button onClick={()=>{setStatusFilter('all');setModalityFilter('全部');setTaskTypeFilter('全部');setQuery('');}}>重置</Button></Space><Input allowClear prefix={<SearchOutlined/>} placeholder="搜索任务名称、ID 或用户" value={query} onChange={e => setQuery(e.target.value)} style={{ width: 260 }} /></Flex>
      <Table resetKey={`${query}|${statusFilter}|${modalityFilter}|${taskTypeFilter}`} rowKey="id" columns={columns} dataSource={filtered} pagination={{ pageSize: 10, showTotal: t => `共 ${t} 条` }} scroll={{ x: 1000 }} />
    </Card>
    <Drawer title={product.taskLogDetailLabel || '任务执行详情'} size={720} open={!!detail} onClose={() => setDetail(null)} extra={<Button onClick={copyTaskJson}>复制 JSON</Button>}>{detail&&<Descriptions bordered size="small" column={1} items={[['任务名称',detail.name],['任务ID',detail.id],['所属用户',detail.owner],[product.moduleLabel,detail.modality],['任务类型',detail.taskType],['状态',detail.status],['开始时间',formatDateTime(detail.startTime)],['更新时间',detail.updatedAt?formatDateTime(detail.updatedAt):'—'],['当前阶段',detail.currentStage],['耗时',detail.duration]].map(([label,value])=>({key:label,label,children:value||'—'}))}/>}</Drawer>
  </>;
}

/* ─── API Config Management ────────────────────────────────────── */
function ApiConfigPage() {
  const [apis, setApis] = useState(() => INITIAL_KEYS.map((item, index) => ({ ...item, createdBy: ['admin', 'zhouba', 'admin', 'feidongni'][index] })));
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const filtered = apis.filter(record => {
    const provider = PROVIDERS[record.provider] || PROVIDERS.custom;
    return !query || [record.name, provider.name, record.description, ...(record.models || [])].join(' ').toLowerCase().includes(query.toLowerCase());
  });
  const openCreate = () => { setEditing(undefined); setEditorOpen(true); };
  const openEdit = record => { setEditing(record); setEditorOpen(true); };
  const saveApi = values => {
    const next = { ...(editing || {}), ...values, protocol:'OpenAI 兼容', apiKey:undefined, description:values.description?.trim() || '', createdBy:editing?.createdBy || ADMIN_USER };
    if (editing) {
      setApis(items => items.map(item => item.id === editing.id ? { ...item, ...next } : item));
      message.success('公共 API 配置已更新');
    } else {
      setApis(items => [{ ...next, id:`API-${String(items.length + 1).padStart(4,'0')}` }, ...items]);
      message.success('公共 API 配置已添加');
    }
    setEditorOpen(false);
  };
  const remove = record => Modal.confirm({title:`删除“${record.name}”？`,content:'删除前请确认没有平台任务引用该配置。',okText:'确认删除',okType:'danger',cancelText:'取消',onOk:()=>{setApis(items=>items.filter(item=>item.id!==record.id));message.success('公共 API 配置已删除');}});
  const columns = [
    {title:'名称',dataIndex:'name',width:280,render:(value,record)=><Flex align="center" gap={10}><ProviderMark provider={record.provider}/><Text strong>{value}</Text></Flex>},
    {title:'描述',dataIndex:'description',render:value=><Text type={value?undefined:'secondary'}>{value||'—'}</Text>},
    {title:'创建人',dataIndex:'createdBy',width:130},
    {title:'操作',fixed:'right',width:150,render:(_,record)=><Space size={0}><Button type="link" size="small" onClick={()=>openEdit(record)}>编辑</Button><Button type="link" size="small" danger onClick={()=>remove(record)}>删除</Button></Space>},
  ];

  return <>
    <PageHeader title="平台公共 API 配置" description="管理平台统一提供的公共 API 端点" actions={<Button type="primary" icon={<PlusOutlined/>} onClick={openCreate}>新增 API</Button>}/>
    <Card className="main-card" styles={{body:{padding:0}}}><Flex justify="flex-end" align="center" className="toolbar"><Input allowClear prefix={<SearchOutlined/>} placeholder="搜索名称、描述或模型" value={query} onChange={event=>setQuery(event.target.value)} style={{width:280}}/></Flex><Table rowKey="id" columns={columns} dataSource={filtered} pagination={{pageSize:8,showTotal:total=>`共 ${total} 条`}} scroll={{x:800}}/></Card>
    <KeyEditor open={editorOpen} record={editing} onCancel={()=>setEditorOpen(false)} onSave={saveApi}/>
  </>;
}

/* ─── API Usage Stats ──────────────────────────────────────────── */
function ApiUsageStatsPage() {
  const [timeRange, setTimeRange] = useState('today');
  const [selectedApi, setSelectedApi] = useState('all');
  const [userQuery, setUserQuery] = useState('');
  const hourlyTokens = hourlyCalls.map(value => value * 1200);
  const maxH = Math.max(...hourlyTokens);
  const totalCalls = hourlyCalls.reduce((a, b) => a + b, 0);
  const totalTokens = hourlyTokens.reduce((a, b) => a + b, 0);
  const successCalls = Math.round(totalCalls * 0.997);
  const failCalls = totalCalls - successCalls;
  const rankedApis = mockPublicApis.filter(api => selectedApi === 'all' || api.id === selectedApi).sort((a, b) => b.dailyUsed - a.dailyUsed);
  const rankedUsers = userCallRanks.filter(record => !userQuery || record.user.toLowerCase().includes(userQuery.trim().toLowerCase()));

  return <>
    <PageHeader title="API 用量统计" description="监控平台公共 API 的调用量、成功率和响应性能"/>
    <Flex justify="space-between" align="center" style={{ marginBottom: 16 }}><Space>
      <Segmented value={timeRange} onChange={setTimeRange} options={[{ label: '今天', value: 'today' }, { label: '最近 7 天', value: '7d' }, { label: '最近 30 天', value: '30d' }]} />
      <DatePicker.RangePicker onChange={dates => dates?.length && setTimeRange('custom')} placeholder={['开始日期','结束日期']}/>
      <Select value={selectedApi} onChange={setSelectedApi} style={{ width: 220 }} options={[{ label: '全部 API', value: 'all' }, ...mockPublicApis.map(a => ({ label: a.name, value: a.id }))]} />
    </Space></Flex>
    <Row gutter={16} className="usage-metric-row">
      {[
        { title: '总调用次数', value: totalCalls.toLocaleString(), icon: <ApiOutlined/>, color: '#1677ff' },
        { title: '总调用 Tokens 数', value: totalTokens.toLocaleString(), icon: <DatabaseOutlined/>, color: '#13a8a8' },
        { title: '成功次数', value: successCalls.toLocaleString(), icon: <CheckCircleOutlined/>, color: '#52c41a' },
        { title: '失败次数', value: failCalls, icon: <ExclamationCircleOutlined/>, color: '#ff4d4f' },
        { title: '成功率', value: '99.7', suffix: '%', icon: <FundOutlined/>, color: '#52c41a' },
      ].map((m, i) => <Col flex="1 1 0" key={i}><Card><Statistic title={m.title} value={m.value} suffix={m.suffix} prefix={<span style={{ color: m.color }}>{m.icon}</span>}/></Card></Col>)}
    </Row>
    <Card title="总 Tokens 用量趋势" className="usage-chart-card">
      <div className="usage-hourly-bars">{hourlyTokens.map((v, i) => <Tooltip key={i} title={`${String(i).padStart(2, '0')}:00 — ${v.toLocaleString()} Tokens`}><div className="usage-hourly-bar" style={{ height: `${(v / maxH) * 140}px` }}/></Tooltip>)}</div>
      <div className="usage-hourly-labels">{hourlyTokens.map((_, i) => <span key={i}>{i % 3 === 0 ? `${String(i).padStart(2, '0')}:00` : ''}</span>)}</div>
    </Card>
    <Card title="各 API 用量排行" className="usage-table-card"><Table rowKey="id" pagination={{pageSize:5,showTotal:total=>`共 ${total} 条`}} dataSource={rankedApis} columns={[
      { title: 'API 名称', dataIndex: 'name', width: 220, render: (v, r) => <div><Text strong>{v}</Text><div className="muted-id">{r.endpoint}</div></div> },
      { title: '调用次数', dataIndex: 'dailyUsed', width: 130, render: value => value.toLocaleString() },
      { title: '调用 Tokens 数', width: 160, render: (_, record) => (record.dailyUsed * 1200).toLocaleString() },
      { title: '成功次数', dataIndex: 'dailyUsed', width: 110, render: (v, r) => <Text>{Math.round(v * r.successRate / 100).toLocaleString()}</Text> },
      { title: '失败次数', width: 100, render: (_, r) => <Text type={r.dailyUsed - Math.round(r.dailyUsed * r.successRate / 100) > 50 ? 'danger' : undefined}>{(r.dailyUsed - Math.round(r.dailyUsed * r.successRate / 100)).toLocaleString()}</Text> },
      { title: '成功率', dataIndex: 'successRate', width: 100, render: v => <Progress type="circle" percent={v} size={40} strokeColor={v > 99 ? '#52c41a' : v > 95 ? '#faad14' : '#ff4d4f'} format={v => `${v}%`}/> },
    ]}/></Card>
    <Card title="用户调用量排行" extra={<Input allowClear prefix={<SearchOutlined/>} placeholder="搜索用户名" value={userQuery} onChange={event=>setUserQuery(event.target.value)} style={{width:240}}/>} className="usage-table-card"><Table rowKey="user" pagination={{pageSize:5,showTotal:total=>`共 ${total} 条`}} dataSource={rankedUsers} columns={[
      { title: '用户', dataIndex: 'user', render: (v, r) => <div className="user-cell"><Avatar size={32} style={{ background: '#1677ff' }}>{r.avatar}</Avatar><Text strong>{v}</Text></div> },
      { title: '调用次数', dataIndex: 'calls', sorter: (a, b) => a.calls - b.calls, render: v => <Text strong>{v.toLocaleString()}</Text> },
      { title: '调用 Tokens 数', width: 180, render: (_, record) => (record.calls * 1200).toLocaleString() },
    ]}/></Card>
  </>;
}

/* ─── Admin App ────────────────────────────────────────────────── */
function AdminApp() {
  const [view, setView] = useState('logs-operation');
  const [productKey, setProductKey] = useState(DEFAULT_PRODUCT_KEY);
  const product = PRODUCT_DEFINITIONS[productKey];
  const supportsTaskLogs = product.supportsTaskLogs !== false;
  const multimodal = productKey === 'multimodal_tools';
  const multimodalViews = ['mm-res', 'mm-api'];
  const activeView = !multimodal && multimodalViews.includes(view) ? 'logs-operation' : !supportsTaskLogs && view === 'logs-task' ? 'logs-operation' : view;

  useEffect(() => {
    if (!supportsTaskLogs && view === 'logs-task') setView('logs-operation');
  }, [supportsTaskLogs, view]);

  useEffect(() => {
    document.title = `后台管理系统 · ${product.name}`;
  }, [product.name]);

  const menuItems = [
    ...(multimodal ? [{ key: 'mm-res', icon: <AppstoreOutlined/>, label: '官方资源管理' }, { key: 'mm-api', icon: <ApiOutlined/>, label: 'API 配置管理' }] : []),
    { key: 'logs', icon: <FileSearchOutlined/>, label: '日志中心', children: [
      { key: 'logs-operation', icon: <FileTextOutlined/>, label: '用户操作日志' },
      ...(supportsTaskLogs ? [{ key: 'logs-task', icon: <PlayCircleOutlined/>, label: product.taskLogsLabel || '任务执行日志' }] : []),
    ]},
    { key: 'users', icon: <TeamOutlined/>, label: productKey === 'intelligent_assistant' ? '用户权限管理' : '用户管理' },
  ];

  const nameMap = { 'mm-res': '官方资源管理', 'mm-api': 'API 配置管理', 'logs-operation': '用户操作日志', 'logs-task': product.taskLogsLabel || '任务执行日志', users: productKey === 'intelligent_assistant' ? '用户权限管理' : '用户管理' };
  const parentMap = { 'logs-operation': '日志中心', 'logs-task': '日志中心' };

  const breadcrumbItems = [{ title: '后台管理系统', onClick: () => setView('logs-operation') }, { title: product.name }];
  if (parentMap[activeView]) breadcrumbItems.push({ title: parentMap[activeView] });
  if (nameMap[activeView]) breadcrumbItems.push({ title: nameMap[activeView] });

  const renderPage = () => {
    switch (activeView) {
      case 'logs-operation': return <UnifiedOperationLogs key={productKey} product={product} records={productKey === 'intelligent_assistant' ? assistantOperationRecords : operationLogsForProduct(product)}/>;
      case 'logs-task': return productKey === 'multimodal_tools' ? <MultimodalTaskLogs/> : productKey === 'data_intelligence' ? <ConversationRecordsPage/> : <TaskLogsPage key={productKey} product={product}/>;
      case 'users': return <UnifiedUsers key={productKey} product={product} seeds={mockUsers}/>;
      case 'mm-res': return <MultimodalResources/>;
      case 'mm-api': return null;
      default: return <UnifiedOperationLogs key={productKey} product={product} records={operationLogsForProduct(product)}/>;
    }
  };
  const handleAdminMenuClick = ({key}) => {
    if (key === 'profile') Modal.info({
      title:'管理员信息', width:520, okText:'关闭',
      content:<Flex vertical align="center" gap={18} className="profile-modal-content"><Avatar size={72} style={{background:'#722ed1'}}>AD</Avatar><Descriptions bordered size="small" column={1} style={{width:'100%'}} items={[{key:'username',label:'用户名',children:ADMIN_USER},{key:'account',label:'账号',children:'admin'}]}/></Flex>,
    });
    if (key === 'logout') Modal.confirm({
      title:'确认退出登录？', content:'退出后需要重新登录才能继续使用后台管理系统。', okText:'确认退出', okType:'danger', cancelText:'取消', onOk:()=>{},
    });
  };

  return <ConfigProvider locale={zhCN} theme={{ token: { colorPrimary: '#1677ff', borderRadius: 6, colorBgLayout: '#f5f5f5', fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif' }, components: { Layout: { siderBg: '#001529', headerBg: '#fff' }, Menu: { darkItemBg: '#001529', darkItemSelectedBg: '#1677ff' } } }}>
    <AntApp><Layout className="app-layout">
      <Sider width={224} theme="dark" className="app-sider">
        <div className="brand"><Avatar shape="square" size={36} className="brand-logo">管</Avatar><div className="brand-name">后台管理系统</div></div>
        <div className="sidebar-product-switch"><Text>当前产品</Text><ConfigProvider theme={{ token: { colorBgContainer: '#001529', colorBgElevated: '#001529', colorText: 'rgba(255,255,255,.9)', colorTextPlaceholder: 'rgba(255,255,255,.5)', colorTextQuaternary: 'rgba(255,255,255,.65)', colorBorder: '#294154' }, components: { Select: { selectorBg: '#001529', optionActiveBg: '#102c44', optionSelectedBg: '#1677ff', optionSelectedColor: '#fff', activeBorderColor: '#1677ff', hoverBorderColor: '#4096ff', activeOutlineColor: 'rgba(22,119,255,.2)' } } }}><Select aria-label="当前产品" popupMatchSelectWidth={300} value={productKey} options={PRODUCT_OPTIONS} onChange={key => { setProductKey(key); setView(key === 'multimodal_tools' ? 'mm-res' : 'logs-operation'); }}/></ConfigProvider></div>
        <Menu className="admin-main-menu" theme="dark" mode="inline" defaultOpenKeys={['logs']} selectedKeys={[activeView]} items={menuItems} onClick={({ key }) => setView(key)}/>
        <Dropdown trigger={['click']} placement="topLeft" menu={{items:[{key:'profile',label:'管理员信息'},{key:'logout',label:'退出登录'}],onClick:handleAdminMenuClick}}><div className="sidebar-user"><Avatar size={32} style={{background:'#722ed1'}}>AD</Avatar><div className="sidebar-user-text"><Text>{ADMIN_USER}</Text><span>管理员</span></div><DownOutlined/></div></Dropdown>
      </Sider>
      <Layout>
        <Header className="app-header"><Flex align="center" justify="space-between" className="admin-header-content"><Space><Button type="text" icon={<MenuFoldOutlined/>}/><Breadcrumb items={breadcrumbItems}/></Space></Flex></Header>
        <Content className="app-content">{multimodal && <MultimodalAdminPage view={activeView}/>}<div>{renderPage()}</div></Content>
      </Layout>
    </Layout></AntApp>
  </ConfigProvider>;
}

createRoot(document.getElementById('root')).render(<AdminApp/>);
