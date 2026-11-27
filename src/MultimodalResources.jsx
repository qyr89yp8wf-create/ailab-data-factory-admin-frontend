import React, { useState } from 'react';
import { Button, Card, Flex, Form, Input, Modal, Select, Space, Switch, Tabs, Tag, Typography, message } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import AdminTable from './AdminTable';
import { CATS, MODELS, WF_MODELS, AI_IMGS, LIB_IMGS } from './multimodalData';
import { formatDateTime } from './timeUtils';
const { Title, Text } = Typography;
let saved = Object.fromEntries(Object.entries({models:MODELS,workflows:WF_MODELS,ai:AI_IMGS,library:LIB_IMGS}).map(([key,rows])=>[key,rows.map((r,i)=>({...r,id:`${key}-${i}`}))]));
export default function MultimodalResources() {
  const [data,setData]=useState(saved),[tab,setTab]=useState('models'),[query,setQuery]=useState(''),[category,setCategory]=useState('all'),[status,setStatus]=useState('all'),[editing,setEditing]=useState(null);
  const [form]=Form.useForm();
  const image=tab==='ai'||tab==='library';
  const update=rows=>{saved={...data,[tab]:rows};setData(saved);};
  const filtered=data[tab].filter(r=>(category==='all'||r.c===category)&&(status==='all'||String(r.ok)===status)&&(image?r.t:r.n).toLowerCase().includes(query.trim().toLowerCase()));
  const reset=()=>{setQuery('');setCategory('all');setStatus('all');};
  const columns=[
    {title:image?'图片标题':'名称',width:220,render:(_,r)=><Space><div style={{width:40,height:32,background:'#e6f4ff',borderRadius:4}}/><Text>{image?r.t:r.n}</Text></Space>},
    ...(!image?[{title:'模型类型',width:120,render:(_,r)=>tab==='workflows'?'Workflow':r.t}]:[]),
    {title:'分类',dataIndex:'c',width:120,render:v=><Tag>{v}</Tag>},
    ...(image?[{title:'在线生图数',dataIndex:'gen',width:110},{title:'收藏数',dataIndex:'fv',width:90},{title:'下载次数',dataIndex:'dl',width:100}]:[{title:'下载量',dataIndex:'d',width:100},{title:'运行量',dataIndex:'r',width:100},...(tab==='models'?[{title:'允许下载',dataIndex:'dl',width:100,render:v=>v?'是':'否'},{title:'是否原创',dataIndex:'orig',width:100,render:v=>v?'是':'否'}]:[])]),
    {title:'状态',width:100,render:(_,r)=><Switch checked={r.ok} checkedChildren="启用" unCheckedChildren="停用" onChange={ok=>update(data[tab].map(x=>x.id===r.id?{...x,ok}:x))}/>},
    {title:'上传时间',dataIndex:'date',render:formatDateTime,width:185},
    {title:'操作',fixed:'right',width:130,render:(_,r)=><Space size={0}><Button type="link" size="small" onClick={()=>{setEditing(r);form.setFieldsValue({...r,name:image?r.t:r.n});}}>编辑</Button><Button type="link" size="small" danger onClick={()=>Modal.confirm({title:`删除“${image?r.t:r.n}”？`,content:'删除后不可恢复。',okText:'删除',cancelText:'取消',okType:'danger',onOk:()=>update(data[tab].filter(x=>x.id!==r.id))})}>删除</Button></Space>},
  ];
  return <>
    <div className="page-header"><Title level={3}>官方资源管理</Title><Text type="secondary">管理生图模型、工作流模型、AI图片和设计图库</Text></div>
    <Tabs activeKey={tab} onChange={value=>{setTab(value);reset();}} items={[{key:'models',label:'生图模型'},{key:'workflows',label:'工作流模型'},{key:'ai',label:'AI图片管理'},{key:'library',label:'设计图库管理'}]}/>
    <Card className="main-card" styles={{body:{padding:0}}}><Flex className="toolbar" justify="space-between" align="center" wrap gap={12}><Space wrap>
      <Select aria-label="资源分类筛选" value={category} onChange={setCategory} style={{width:150}} options={[{value:'all',label:'全部分类'},...CATS.map(value=>({value,label:value}))]}/>
      <Select aria-label="资源状态筛选" value={status} onChange={setStatus} style={{width:140}} options={[{value:'all',label:'全部状态'},{value:'true',label:'启用'},{value:'false',label:'停用'}]}/><Button onClick={reset}>重置</Button>
    </Space><Input allowClear prefix={<SearchOutlined/>} placeholder={image?'搜索图片标题':'搜索模型名称'} value={query} onChange={e=>setQuery(e.target.value)} style={{width:280}}/></Flex>
      <AdminTable rowKey="id" resetKey={`${tab}|${query}|${category}|${status}`} columns={columns} dataSource={filtered} scroll={{x:1300}}/>
    </Card>
    <Modal title={image?'编辑图片':tab==='workflows'?'编辑工作流':'编辑模型'} open={!!editing} onCancel={()=>setEditing(null)} okText="保存" cancelText="取消" onOk={async()=>{try{const v=await form.validateFields();update(data[tab].map(r=>r.id===editing.id?{...r,...v,...(image?{t:v.name}:{n:v.name})}:r));setEditing(null);message.success('已保存');}catch{}}}>
      <Form form={form} layout="vertical"><Form.Item name="name" label={image?'图片标题':'名称'} rules={[{required:true,whitespace:true,message:'请输入名称'}]}><Input/></Form.Item>
        {!image&&<Form.Item name="orig" label="原创内容"><Select options={[{value:true,label:'原创'},{value:false,label:'转载'}]}/></Form.Item>}
        {tab==='models'&&<Form.Item name="t" label="模型类型"><Select options={['CheckPoint','LoRA'].map(value=>({value,label:value}))}/></Form.Item>}
        <Form.Item name="c" label="分类" rules={[{required:true}]}><Select options={CATS.map(value=>({value,label:value}))}/></Form.Item><Form.Item name="desc" label="描述"><Input.TextArea rows={3}/></Form.Item>
      </Form>
    </Modal>
  </>;
}
