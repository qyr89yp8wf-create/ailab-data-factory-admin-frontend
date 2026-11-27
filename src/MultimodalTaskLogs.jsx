import React, { useState } from 'react';
import { Button, Card, Descriptions, Drawer, Flex, Input, Select, Space, Tag, Typography, Alert } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import AdminTable from './AdminTable';
import { GENLOG, TRAINLOG } from './multimodalData';
import { formatDateTime } from './timeUtils';
const { Title, Text } = Typography;
const records = [...GENLOG.map(r=>({...r,type:'生图',name:r.way,model:r.m})),...TRAINLOG.map(r=>({...r,type:'训练',model:r.base}))].sort((a,b)=>b.t.localeCompare(a.t));
export default function MultimodalTaskLogs() {
  const [query,setQuery]=useState(''),[type,setType]=useState('all'),[status,setStatus]=useState('all'),[detail,setDetail]=useState(null);
  const filtered=records.filter(r=>(type==='all'||r.type===type)&&(status==='all'||r.st===status)&&[r.u,r.p,r.id,r.name,r.model].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const fields=r=>[['任务名称',r.name],['任务ID',r.id],['所属用户',r.u],['账号',r.p],['任务类型',r.type],['使用模型',r.model],['创建时间',formatDateTime(r.t)],['耗时',r.cost],['状态',r.st],...(r.type==='训练'?[['进度',`${r.prog}%`],['迭代步数',r.steps],['数据集图片',`${r.imgs}张`]]:[['生图方式',r.way],['生成尺寸',r.sz],['提示词',r.prompt]])];
  return <>
    <div className="page-header"><Title level={3}>任务操作日志</Title><Text type="secondary">查看多模态工具的生图与训练任务记录</Text></div>
    <Card className="main-card" styles={{body:{padding:0}}}><Flex className="toolbar" justify="space-between" align="center" wrap gap={12}><Space wrap>
      <Select aria-label="任务类型筛选" value={type} onChange={setType} style={{width:150}} options={['all','生图','训练'].map(value=>({value,label:value==='all'?'全部任务类型':value}))}/>
      <Select aria-label="任务状态筛选" value={status} onChange={setStatus} style={{width:140}} options={['all','成功','失败','执行中','已取消'].map(value=>({value,label:value==='all'?'全部状态':value}))}/>
      <Button onClick={()=>{setType('all');setStatus('all');setQuery('');}}>重置</Button>
    </Space><Input allowClear prefix={<SearchOutlined/>} placeholder="搜索任务名称、ID、用户或手机号" value={query} onChange={e=>setQuery(e.target.value)} style={{width:280}}/></Flex>
      <AdminTable rowKey="id" resetKey={`${query}|${type}|${status}`} dataSource={filtered} scroll={{x:1300}} columns={[
        {title:'任务名称 / ID',width:260,render:(_,r)=><div><Button type="link" className="name-link" onClick={()=>setDetail(r)}>{r.name}</Button><div className="muted-id">{r.id}</div></div>},
        {title:'所属用户',dataIndex:'u',width:130},{title:'任务类型',dataIndex:'type',width:100},{title:'使用模型',dataIndex:'model',width:160},
        {title:'创建时间',dataIndex:'t',render:formatDateTime,width:185},{title:'耗时',dataIndex:'cost',width:100},{title:'进度',width:90,render:(_,r)=>r.type==='训练'?`${r.prog}%`:'—'},
        {title:'状态',dataIndex:'st',width:100,render:v=><Tag color={v==='成功'?'green':v==='失败'?'red':v==='执行中'?'blue':undefined}>{v}</Tag>},
        {title:'操作',fixed:'right',width:80,render:(_,r)=><Button type="link" size="small" onClick={()=>setDetail(r)}>详情</Button>},
      ]}/>
    </Card>
    <Drawer title="任务操作日志详情" size={720} open={!!detail} onClose={()=>setDetail(null)}>{detail&&<><Descriptions bordered size="small" column={1} items={fields(detail).map(([label,value])=>({key:label,label,children:value}))}/>{detail.why&&<Alert style={{marginTop:16}} type="error" title="失败原因" description={detail.why}/>}<Title level={5}>{detail.type==='训练'?'训练样图':'生成图片'}（示例占位）</Title><Space wrap>{Array.from({length:detail.type==='训练'?5:1},(_,i)=><div key={i} style={{width:100,height:75,background:'#e6f4ff',display:'grid',placeItems:'center'}}>示例 {i+1}</div>)}</Space></>}</Drawer>
  </>;
}
