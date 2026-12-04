import React, { useState } from 'react';
import { Avatar, Button, Card, Checkbox, Col, Flex, Form, Input, Modal, Row, Select, Space, Tag, Typography, message } from 'antd';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import AdminTable from './AdminTable';
import AssistantPermissions from './AssistantPermissions.jsx';
import { normalizeAssistantPermissions } from './assistantPermissionRules.js';
import { USERS } from './multimodalData';
import { PHONE_PATTERN } from './adminDataUtils';
import { formatDateTime, nowDateTime } from './timeUtils';
const { Title, Text } = Typography;
const cache = {};
export default function UnifiedUsers({ product, seeds }) {
  const [users, setUsers] = useState(() => cache[product.key] || (product.key === 'multimodal_tools'
    ? USERS.map((u, i) => ({ id: `MM-U${i}`, name: u.u, phone: PHONE_PATTERN.test(u.p) ? u.p : `1380000${String(i).padStart(4, '0')}`, role: u.r, status: u.ok ? '正常' : '已禁用', created: u.date, permissions: product.permissions.filter(p => !u.perms || u.perms[p.value]).map(p => p.value) }))
    : seeds.map((u, i) => ({ ...u, phone: `1390000${String(i).padStart(4, '0')}`, role: u.role === '管理员' ? '管理员' : '普通用户', permissions: product.permissions.map(p => p.value) }))));
  const assistant = product.key === 'intelligent_assistant';
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('all');
  const [status, setStatus] = useState('all');
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();
  const formRole = Form.useWatch('role', form);
  const permissions = Form.useWatch('permissions', form) || [];
  const taskKeys = ['task_document_image', 'task_conversation', 'task_timeseries'];
  const templateAllowed = product.key !== 'data_factory' || taskKeys.every(k => permissions.includes(k));
  const update = next => { cache[product.key] = next; setUsers(next); };
  const filtered = users.filter(u => (role === 'all' || role === u.role) && (status === 'all' || status === u.status) && `${u.name} ${u.phone}`.toLowerCase().includes(query.trim().toLowerCase()));
  const edit = user => {
    setEditing(user); form.resetFields();
    form.setFieldsValue(user || { name: '', phone: '', role: '普通用户', status: '正常', permissions: product.permissions.map(p => p.value) }); setOpen(true);
  };
  const save = async () => {
    try {
      const values = await form.validateFields();
      if (values.role === '管理员') values.permissions = product.permissions.map(p => p.value);
      else if (!templateAllowed) values.permissions = (values.permissions || []).filter(k => k !== 'template_center');
      if (assistant) values.permissions = normalizeAssistantPermissions(values.permissions, product.permissions);
      update(editing ? users.map(u => u.id === editing.id ? { ...u, ...values } : u) : [{ ...values, id: `U-${crypto.randomUUID()}`, created: nowDateTime() }, ...users]);
      setOpen(false); message.success(editing ? '用户信息已更新' : '用户已创建');
    } catch { /* Form displays field-level validation. */ }
  };
  return <>
    <Flex className="page-header" justify="space-between" align="flex-start"><div><Title level={3}>{assistant ? '用户权限管理' : '用户管理'}</Title><Text type="secondary">管理用户在{product.name}中的账号、角色、状态和菜单访问权限</Text></div><Button type="primary" icon={<PlusOutlined/>} onClick={() => edit(null)}>新建用户</Button></Flex>
    <Card className="main-card" styles={{ body: { padding: 0 } }}>
      <Flex className="toolbar" justify="space-between" align="center" wrap gap={12}><Space wrap>
        <Select aria-label="角色筛选" value={role} onChange={setRole} style={{ width: 140 }} options={['all','管理员','普通用户'].map(value => ({ value, label: value === 'all' ? '全部角色' : value }))}/>
        <Select aria-label="用户状态筛选" value={status} onChange={setStatus} style={{ width: 140 }} options={['all','正常','已禁用','待审批'].map(value => ({ value, label: value === 'all' ? '全部状态' : value }))}/>
        <Button onClick={() => { setQuery(''); setRole('all'); setStatus('all'); }}>重置</Button>
      </Space><Input allowClear prefix={<SearchOutlined/>} placeholder="搜索用户名或手机号" value={query} onChange={e => setQuery(e.target.value)} style={{ width: 280 }}/></Flex>
      <AdminTable rowKey="id" dataSource={filtered} resetKey={`${query}|${role}|${status}`} scroll={{ x: 920 }} columns={[
        { title: '用户', width: 200, render: (_, u) => <Space><Avatar>{u.name.slice(0, 2).toUpperCase()}</Avatar><Text>{u.name}</Text></Space> },
        { title: '账号', dataIndex: 'phone', width: 160 },
        { title: '角色', dataIndex: 'role', width: 120, render: value => <Tag color={value === '管理员' ? 'purple' : 'blue'}>{value}</Tag> },
        ...(assistant ? [{ title: '访问权限', width: 170, render: (_, u) => <Space wrap>{['dev_access', 'chat_access'].filter(key => u.permissions.includes(key)).map(key => <Tag key={key}>{key === 'dev_access' ? '研发端' : '对话端'}</Tag>)}{!u.permissions.some(key => ['dev_access', 'chat_access'].includes(key)) && <Text type="secondary">未授权</Text>}</Space> }] : []),
        { title: '状态', dataIndex: 'status', width: 100, render: value => <Tag color={value === '正常' ? 'green' : value === '待审批' ? 'gold' : 'red'}>{value}</Tag> },
        { title: '创建时间', dataIndex: 'created', width: 185, render: formatDateTime },
        { title: '操作', fixed: 'right', width: 130, render: (_, u) => <Space size={0}><Button type="link" size="small" onClick={() => edit(u)}>编辑</Button><Button type="link" size="small" danger onClick={() => Modal.confirm({ title: `删除用户“${u.name}”？`, content: '删除后不可恢复。', okText: '删除', cancelText: '取消', okType: 'danger', onOk: () => update(users.filter(item => item.id !== u.id)) })}>删除</Button></Space> },
      ]}/>
    </Card>
    <Modal title={editing ? '编辑用户' : '新建用户'} width={680} open={open} onCancel={() => setOpen(false)} onOk={save} okText="保存" cancelText="取消">
      <Form form={form} layout="vertical">
        <Row gutter={16}><Col span={12}><Form.Item name="name" label="用户名" rules={[{ required: true, whitespace: true, message: '请输入用户名' }]}><Input placeholder="请输入用户名"/></Form.Item></Col>
        <Col span={12}><Form.Item name="phone" label="账号（手机号）" rules={[{ required: true, message: '请输入手机号' }, { pattern: PHONE_PATTERN, message: '请输入11位有效手机号' }, { validator: (_, value) => users.some(u => u.phone === value && u.id !== editing?.id) ? Promise.reject(new Error('该手机号已存在')) : Promise.resolve() }]}><Input placeholder="请输入11位手机号" maxLength={11}/></Form.Item></Col></Row>
        <Row gutter={16}><Col span={12}><Form.Item name="role" label="角色" rules={[{ required: true }]}><Select options={['管理员','普通用户'].map(value => ({ value, label: value }))}/></Form.Item></Col><Col span={12}><Form.Item name="status" label="状态" rules={[{ required: true }]}><Select options={['正常','已禁用','待审批'].map(value => ({ value, label: value }))}/></Form.Item></Col></Row>
        {formRole === '普通用户' && assistant && <Form.Item name="permissions" label="两端访问与菜单权限"><AssistantPermissions permissions={product.permissions}/></Form.Item>}
        {formRole === '普通用户' && !assistant && <Form.Item name="permissions" label="菜单访问权限"><Checkbox.Group className="admin-menu-permission-group" onChange={value => { if (product.key === 'data_factory' && !taskKeys.every(k => value.includes(k))) form.setFieldValue('permissions', value.filter(k => k !== 'template_center')); }}><Row gutter={[12,12]}>{product.permissions.map((p, i) => <React.Fragment key={p.value}>{p.group && p.group !== product.permissions[i-1]?.group && <Col span={24}><Text strong>{p.group}</Text></Col>}<Col span={p.fullWidth ? 24 : 12}><div className="admin-menu-permission-item"><Checkbox value={p.value} disabled={p.value === 'template_center' && !templateAllowed}>{p.label}</Checkbox><Text type="secondary">{p.description}</Text></div></Col></React.Fragment>)}</Row></Checkbox.Group></Form.Item>}
        {formRole === '管理员' && <Text type="secondary">{assistant ? '管理员拥有研发端、对话端及全部菜单访问权限。' : '管理员拥有当前产品的全部菜单访问权限。'}</Text>}
      </Form>
    </Modal>
  </>;
}
