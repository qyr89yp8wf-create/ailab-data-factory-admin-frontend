import React, { useMemo, useState } from 'react';
import { Button, Card, Flex, Input, Select, Space, Table, Tooltip, Typography } from 'antd';
import { DownloadOutlined, SearchOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const records = [
  ['16:28', '切换组件风格', ''],
  ['16:28', '切换组件风格', ''],
  ['16:13', '切换组件风格', ''],
  ['16:13', '切换组件风格', ''],
  ['12:14', '删除产品', '名称=空产品测试439'],
  ['12:13', '更新产品配置', '产品=（已删除） · 组件数=20'],
  ['12:13', '添加产品', '名称=空产品测试439 · 组件数=0'],
  ['11:49', '切换组件风格', ''],
  ['11:48', '切换组件风格', ''],
  ['11:48', '切换组件风格', ''],
  ['11:47', '删除风格主题', ''],
  ['11:47', '导入风格主题', '主题=下拉删除测试'],
  ['11:46', '切换组件风格', ''],
  ['11:46', '删除风格主题', ''],
  ['11:32', '切换组件风格', ''],
  ['11:27', '删除风格主题', ''],
  ['11:26', '导入风格主题', '主题=产品样式'],
  ['11:01', '发布配置', '名称=成本构成拆解（默认 3） · 版本=2'],
  ['10:43', '删除产品', '名称=空产品测试3421'],
  ['10:43', '删除产品', '名称=验证空产品B24624'],
].map(([time, action, detail], index) => ({ id: index + 1, time: `9/15 ${time}`, operator: '张三', action, detail }));

const columns = [
  { title: '时间', dataIndex: 'time', width: 156 },
  { title: '操作人', dataIndex: 'operator', width: 96 },
  { title: '动作', dataIndex: 'action', width: 168 },
  { title: '对象与详情', dataIndex: 'detail', render: value => <Text type="secondary">{value}</Text> },
];

export default function InteractionOperationLogs() {
  const [action, setAction] = useState('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const filtered = useMemo(() => records.filter(record =>
    (action === 'all' || record.action === action) &&
    [record.operator, record.detail].join(' ').toLowerCase().includes(query.trim().toLowerCase())
  ), [action, query]);
  const exportLogs = () => {
    const cell = value => `"${String(value).replaceAll('"', '""')}"`;
    const csv = [['时间', '操作人', '动作', '对象与详情'], ...filtered.map(record =>
      [record.time, record.operator, record.action, record.detail]
    )].map(row => row.map(cell).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = '智能交互平台-操作日志.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <>
    <Flex justify="space-between" align="flex-start" className="page-header"><div>
      <Title level={3}>用户操作日志</Title>
      <Text type="secondary">记录所有用户在智能助手与交互工具中的操作行为</Text>
    </div></Flex>
    <Card className="main-card" styles={{ body: { padding: 0 } }}>
      <Flex justify="space-between" align="center" className="toolbar">
        <Select aria-label="动作筛选" value={action} style={{ width: 150 }} onChange={value => { setAction(value); setPage(1); }}
          options={[{ label: '全部动作', value: 'all' }, ...[...new Set(records.map(record => record.action))].map(value => ({ label: value, value }))]}/>
        <Space>
          <Input aria-label="搜索操作人、对象或详情" allowClear prefix={<SearchOutlined/>} placeholder="搜索操作人、对象或详情" value={query}
            onChange={event => { setQuery(event.target.value); setPage(1); }} style={{ width: 280 }}/>
          <Tooltip title="导出筛选结果"><Button aria-label="导出操作日志" icon={<DownloadOutlined/>} onClick={exportLogs} disabled={!filtered.length}/></Tooltip>
        </Space>
      </Flex>
      <Table rowKey="id" columns={columns} dataSource={filtered} scroll={{ x: 740 }}
        pagination={{ current: page, onChange: setPage, pageSize: 10, showTotal: total => `共 ${total} 条` }}/>
    </Card>
  </>;
}
