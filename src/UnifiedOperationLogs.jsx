import React, { useState } from 'react';
import { Button, Card, Descriptions, Drawer, Flex, Input, Select, Space, Tag, Typography, message } from 'antd';
import { DownloadOutlined, SearchOutlined } from '@ant-design/icons';
import AdminTable from './AdminTable';
import { inTimeRange, downloadCsv } from './adminDataUtils';
import { formatDateTime } from './timeUtils';
const { Title, Text } = Typography;
export default function UnifiedOperationLogs({ product, records }) {
  const [time, setTime] = useState('all'), [action, setAction] = useState('all'), [query, setQuery] = useState(''), [detail, setDetail] = useState(null);
  const assistant = product.key === 'intelligent_assistant';
  const [client, setClient] = useState('all');
  const text = r => [r.target === '-' ? '' : r.target, r.detail].filter(Boolean).join(' · ');
  const filtered = records.filter(r => (!assistant || client === 'all' || r.client === client) && inTimeRange(r.time, time) && (action === 'all' || r.actionType === action) && `${r.user} ${text(r)}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a,b) => b.time.localeCompare(a.time));
  const fields = r => [['日志ID', `OPLOG-${String(r.id).padStart(6,'0')}`],...(assistant ? [['所属端', r.client]] : []),['操作人',r.user],['操作类型',r.actionType],['操作对象',r.target && r.target !== '-' ? r.target : '—'],['操作详情',r.detail || '—'],['结果',r.result || '未记录'],['操作时间',formatDateTime(r.time)],['IP 地址',r.ip || '未记录']];
  return <>
    <div className="page-header"><Title level={3}>用户操作日志</Title><Text type="secondary">记录所有用户在{product.name}中的操作行为</Text></div>
    <Card className="main-card" styles={{ body: { padding: 0 } }}><Flex className="toolbar" justify="space-between" align="center" wrap gap={12}><Space wrap>
      <Select aria-label="操作时间筛选" value={time} onChange={setTime} style={{width:140}} options={[{value:'all',label:'全部时间'},{value:'today',label:'今天'},{value:'7d',label:'最近7天'},{value:'30d',label:'最近30天'}]}/>
      <Select aria-label="操作类型筛选" value={action} onChange={setAction} style={{width:160}} options={[{value:'all',label:'全部操作类型'}, ...[...new Set(records.map(r=>r.actionType))].map(value=>({value,label:value}))]}/>
      {assistant && <Select aria-label="所属端筛选" value={client} onChange={setClient} style={{width:140}} options={[{value:'all',label:'全部端'},{value:'研发端',label:'研发端'},{value:'对话端',label:'对话端'}]}/>}
      <Button onClick={()=>{setClient('all');setTime('all');setAction('all');setQuery('');}}>重置</Button>
    </Space><Space wrap><Input allowClear prefix={<SearchOutlined/>} placeholder="搜索操作人、对象或详情" value={query} onChange={e=>setQuery(e.target.value)} style={{width:280}}/><Button icon={<DownloadOutlined/>} disabled={!filtered.length} onClick={()=>downloadCsv(`${product.name}-用户操作日志.csv`, [[...(assistant ? ['所属端'] : []),'操作人','操作类型','操作对象','操作详情','结果','操作时间'],...filtered.map(r=>[...(assistant ? [r.client] : []),r.user,r.actionType,r.target && r.target !== '-' ? r.target : '—',r.detail || '—',r.result||'未记录',formatDateTime(r.time)])])}>导出</Button></Space></Flex>
      <AdminTable rowKey="id" resetKey={`${time}|${action}|${query}|${client}`} dataSource={filtered} scroll={{x:1245}} columns={[
        ...(assistant ? [{title:'所属端',dataIndex:'client',width:100}] : []),
        {title:'操作人',dataIndex:'user',width:130},{title:'操作类型',dataIndex:'actionType',width:150},
        {title:'操作对象',dataIndex:'target',render:value=>value && value !== '-' ? value : '—',width:240},
        {title:'操作详情',dataIndex:'detail',render:value=>value||'—',width:360},
        {title:'结果',dataIndex:'result',width:100,render:v=><Tag color={v==='成功'?'green':v==='失败'?'red':undefined}>{v||'未记录'}</Tag>},
        {title:'操作时间',dataIndex:'time',width:185,render:formatDateTime,sorter:(a,b)=>a.time.localeCompare(b.time)},
        {title:'操作',fixed:'right',width:80,render:(_,r)=><Button type="link" size="small" onClick={()=>setDetail(r)}>详情</Button>},
      ]}/>
    </Card>
    <Drawer title="用户操作日志详情" size={720} open={!!detail} onClose={()=>setDetail(null)} extra={<Button onClick={async()=>{try{await navigator.clipboard.writeText(JSON.stringify(Object.fromEntries(fields(detail)),null,2));message.success('JSON 已复制');}catch{message.error('复制失败，请检查剪贴板权限');}}}>复制 JSON</Button>}>
      {detail&&<Descriptions bordered size="small" column={1} items={fields(detail).map(([label,value])=>({key:label,label,children:value}))}/>}
    </Drawer>
  </>;
}
