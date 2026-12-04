import React, { useState } from 'react';
import { Button, Card, Flex, Form, Input, Modal, Select, Space, Switch, Tabs, Tag, Typography, Upload, message } from 'antd';
import { PlusOutlined, SearchOutlined, UploadOutlined } from '@ant-design/icons';
import AdminTable from './AdminTable';
import { CATS, MODELS, WF_MODELS, AI_IMGS } from './multimodalData';
import { formatDateTime, nowDateTime } from './timeUtils';
const { Title, Text } = Typography;
let saved = Object.fromEntries(Object.entries({models:MODELS,workflows:WF_MODELS,ai:AI_IMGS}).map(([key,rows])=>[key,rows.map((r,i)=>({...r,id:`${key}-${i}`}))]));
let savedCategories = [...CATS];
export default function MultimodalResources() {
  const [data,setData]=useState(saved),[tab,setTab]=useState('models'),[query,setQuery]=useState(''),[category,setCategory]=useState('all'),[status,setStatus]=useState('all'),[editing,setEditing]=useState(null);
  const [form]=Form.useForm();
  const [categories,setCategories]=useState(savedCategories),[creating,setCreating]=useState(false),[uploadList,setUploadList]=useState([]);
  const [categoryEditor,setCategoryEditor]=useState(null);
  const [uploadForm]=Form.useForm(),[categoryForm]=Form.useForm();
  const resourceRows=data[tab] || [];
  const saveCategory=async()=>{
    try {
      const {name:raw}=await categoryForm.validateFields(); const name=raw.trim();
      if(categories.some(c=>c===name&&c!==categoryEditor.original)){categoryForm.setFields([{name:'name',errors:['分类名称已存在']}]);return;}
      const original=categoryEditor.original;
      savedCategories=original?categories.map(c=>c===original?name:c):[...categories,name];setCategories(savedCategories);
      if(original&&original!==name){
        saved=Object.fromEntries(Object.entries(data).map(([key,rows])=>[key,rows.map(r=>r.c===original?{...r,c:name}:r)]));setData(saved);
        if(category===original)setCategory(name);
      }
      setCategoryEditor(null);message.success(original?'分类已更新':'分类已新增');
    }catch{ /* Form shows validation errors. */ }
  };
  const saveImage=async()=>{
    try {
      const values=await uploadForm.validateFields();
      const row={id:`ai-${crypto.randomUUID()}`,t:values.title.trim(),c:values.category,desc:values.description||'',image:values.image,ok:true,gen:0,fv:0,dl:0,date:nowDateTime()};
      saved={...data,ai:[row,...data.ai]};setData(saved);reset();setCreating(false);message.success('图片已上传');
    }catch{ /* Form shows validation errors. */ }
  };
  const image=tab==='ai';
  const update=rows=>{saved={...data,[tab]:rows};setData(saved);};
  const filtered=resourceRows.filter(r=>(category==='all'||r.c===category)&&(status==='all'||String(r.ok)===status)&&(image?r.t:r.n).toLowerCase().includes(query.trim().toLowerCase()));
  const reset=()=>{setQuery('');setCategory('all');setStatus('all');};
  const columns=[
    {title:image?'图片标题':'名称',width:220,render:(_,r)=><Space>{r.image ? <img src={r.image} alt={r.t} style={{width:40,height:32,objectFit:'cover',borderRadius:4}}/> : <div style={{width:40,height:32,background:'#e6f4ff',borderRadius:4}}/>}<Text>{image?r.t:r.n}</Text></Space>},
    ...(!image?[{title:'模型类型',width:120,render:(_,r)=>tab==='workflows'?'Workflow':r.t}]:[]),
    {title:'分类',dataIndex:'c',width:120,render:v=><Tag>{v}</Tag>},
    ...(image?[{title:'在线生图数',dataIndex:'gen',width:110},{title:'收藏数',dataIndex:'fv',width:90},{title:'下载次数',dataIndex:'dl',width:100}]:[{title:'下载量',dataIndex:'d',width:100},{title:'运行量',dataIndex:'r',width:100},...(tab==='models'?[{title:'允许下载',dataIndex:'dl',width:100,render:v=>v?'是':'否'},{title:'是否原创',dataIndex:'orig',width:100,render:v=>v?'是':'否'}]:[])]),
    {title:'状态',width:100,render:(_,r)=><Switch checked={r.ok} checkedChildren="启用" unCheckedChildren="停用" onChange={ok=>update(data[tab].map(x=>x.id===r.id?{...x,ok}:x))}/>},
    {title:'上传时间',dataIndex:'date',render:formatDateTime,width:185},
    {title:'操作',fixed:'right',width:130,render:(_,r)=><Space size={0}><Button type="link" size="small" onClick={()=>{setEditing(r);form.setFieldsValue({...r,name:image?r.t:r.n});}}>编辑</Button><Button type="link" size="small" danger onClick={()=>Modal.confirm({title:`删除“${image?r.t:r.n}”？`,content:'删除后不可恢复。',okText:'删除',cancelText:'取消',okType:'danger',onOk:()=>update(data[tab].filter(x=>x.id!==r.id))})}>删除</Button></Space>},
  ];
  return <>
    <div className="page-header"><Title level={3}>官方资源管理</Title><Text type="secondary">管理生图模型、工作流模型、AI图片及资源分类</Text></div>
    <Tabs activeKey={tab} onChange={value=>{setTab(value);reset();}} items={[{key:'models',label:'生图模型'},{key:'workflows',label:'工作流模型'},{key:'ai',label:'AI图片管理'},{key:'categories',label:'分类管理'}]}/>
    {tab==='categories' ? <Card className="main-card" styles={{body:{padding:0}}}>
      <Flex className="toolbar" justify="space-between" align="center"><Text type="secondary">分类用于生图模型、工作流模型和 AI 图片；改名后同步更新已有资源。</Text><Button type="primary" icon={<PlusOutlined/>} onClick={()=>{categoryForm.resetFields();setCategoryEditor({original:null});}}>新增分类</Button></Flex>
      <AdminTable rowKey="name" dataSource={categories.map(name=>({name,count:Object.values(data).flat().filter(r=>r.c===name).length}))} columns={[
        {title:'分类名称',dataIndex:'name'}, {title:'关联资源数',dataIndex:'count',width:160},
        {title:'操作',width:100,render:(_,r)=><Button type="link" onClick={()=>{categoryForm.setFieldsValue({name:r.name});setCategoryEditor({original:r.name});}}>编辑</Button>},
      ]}/>
    </Card> : <Card className="main-card" styles={{body:{padding:0}}}><Flex className="toolbar" justify="space-between" align="center" wrap gap={12}><Space wrap>
      <Select aria-label="资源分类筛选" value={category} onChange={setCategory} style={{width:150}} options={[{value:'all',label:'全部分类'},...categories.map(value=>({value,label:value}))]}/>
      <Select aria-label="资源状态筛选" value={status} onChange={setStatus} style={{width:140}} options={[{value:'all',label:'全部状态'},{value:'true',label:'启用'},{value:'false',label:'停用'}]}/><Button onClick={reset}>重置</Button>
    </Space><Space><Input allowClear prefix={<SearchOutlined/>} placeholder={image?'搜索图片标题':'搜索模型名称'} value={query} onChange={e=>setQuery(e.target.value)} style={{width:280}}/>{image&&<Button type="primary" icon={<PlusOutlined/>} onClick={()=>{uploadForm.resetFields();setUploadList([]);setCreating(true);}}>新建上传图片</Button>}</Space></Flex>
      <AdminTable rowKey="id" resetKey={`${tab}|${query}|${category}|${status}`} columns={columns} dataSource={filtered} scroll={{x:1300}}/>
    </Card>}
    <Modal title={image?'编辑图片':tab==='workflows'?'编辑工作流':'编辑模型'} open={!!editing} onCancel={()=>setEditing(null)} okText="保存" cancelText="取消" onOk={async()=>{try{const v=await form.validateFields();update(data[tab].map(r=>r.id===editing.id?{...r,...v,...(image?{t:v.name}:{n:v.name})}:r));setEditing(null);message.success('已保存');}catch{}}}>
      <Form form={form} layout="vertical"><Form.Item name="name" label={image?'图片标题':'名称'} rules={[{required:true,whitespace:true,message:'请输入名称'}]}><Input/></Form.Item>
        {!image&&<Form.Item name="orig" label="原创内容"><Select options={[{value:true,label:'原创'},{value:false,label:'转载'}]}/></Form.Item>}
        {tab==='models'&&<Form.Item name="t" label="模型类型"><Select options={['CheckPoint','LoRA'].map(value=>({value,label:value}))}/></Form.Item>}
        <Form.Item name="c" label="分类" rules={[{required:true}]}><Select options={categories.map(value=>({value,label:value}))}/></Form.Item><Form.Item name="desc" label="描述"><Input.TextArea rows={3}/></Form.Item>
      </Form>
    </Modal>
    <Modal title="新建上传图片" open={creating} onCancel={()=>setCreating(false)} onOk={saveImage} okText="保存" cancelText="取消">
      <Form form={uploadForm} layout="vertical">
        <Form.Item name="title" label="图片标题" rules={[{required:true,whitespace:true,message:'请输入图片标题'}]}><Input maxLength={100}/></Form.Item>
        <Form.Item name="category" label="分类" rules={[{required:true,message:'请选择分类'}]}><Select placeholder="请选择分类" options={categories.map(value=>({value,label:value}))}/></Form.Item>
        <Form.Item name="image" label="图片文件" rules={[{required:true,message:'请上传图片文件'}]}>
          <Input type="hidden"/>
        </Form.Item>
        <Upload accept="image/*" maxCount={1} listType="picture" fileList={uploadList}
          beforeUpload={async file=>{
            if(!file.type.startsWith('image/')){message.error('请选择图片文件');return Upload.LIST_IGNORE;}
            try {
              const url=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});
              await new Promise((resolve,reject)=>{const img=new Image();img.onload=resolve;img.onerror=reject;img.src=url;});
              uploadForm.setFieldsValue({image:url});uploadForm.validateFields(['image']).catch(()=>{});
              setUploadList([{uid:file.uid,name:file.name,status:'done',url}]);
            }catch{message.error('图片读取失败，请重新选择有效图片');}
            return false;
          }} onRemove={()=>{setUploadList([]);uploadForm.setFieldValue('image',undefined);}}>
          <Button icon={<UploadOutlined/>}>选择图片</Button>
        </Upload>
        <Text type="secondary">本原型仅在当前页面会话中保存图片，刷新后恢复示例数据。</Text>
        <Form.Item name="description" label="描述" style={{marginTop:16}}><Input.TextArea rows={3}/></Form.Item>
      </Form>
    </Modal>
    <Modal title={categoryEditor?.original?'编辑分类':'新增分类'} open={!!categoryEditor} onCancel={()=>setCategoryEditor(null)} onOk={saveCategory} okText="保存" cancelText="取消">
      <Form form={categoryForm} layout="vertical"><Form.Item name="name" label="分类名称" rules={[{required:true,whitespace:true,message:'请输入分类名称'}]}><Input maxLength={50}/></Form.Item></Form>
    </Modal>
  </>;
}
