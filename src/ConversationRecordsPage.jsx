import React,{useMemo,useState} from 'react';
import {Alert,Button,Card,Descriptions,Drawer,Empty,Flex,Input,Select,Space,Tag,Typography} from 'antd';
import Table from './AdminTable';
import {SearchOutlined} from '@ant-design/icons';
import {conversationRecords,filterConversations} from './conversationRecords';
import {formatDateTime} from './timeUtils';
const {Title,Text,Paragraph}=Typography;
const roleLabels={user:'用户',assistant:'助手',tool:'工具返回'};

export default function ConversationRecordsPage(){
  const [query,setQuery]=useState('');
  const [user,setUser]=useState('all');
  const [model,setModel]=useState('all');
  const [detail,setDetail]=useState(null);
  const records=useMemo(()=>filterConversations(conversationRecords,{query,user,model}),[query,user,model]);
  const options=(key,label)=>[{value:'all',label},...[...new Set(conversationRecords.map(r=>r[key]))].map(value=>({value,label:value}))];
  return <>
    <Flex justify="space-between" align="center"><div><Title level={3}>用户对话记录</Title><Paragraph type="secondary">查看用户与智能分析助手的历史对话、工具调用和异常信息。</Paragraph></div><Tag color="blue">演示数据</Tag></Flex>
    <Card className="main-card" styles={{body:{padding:0}}}>
      <Flex justify="space-between" align="center" className="toolbar" wrap gap={12}>
        <Space><Select aria-label="筛选所属用户" value={user} onChange={setUser} options={options('user','全部用户')} style={{width:160}}/><Select aria-label="筛选使用模型" value={model} onChange={setModel} options={options('model','全部模型')} style={{width:180}}/><Button onClick={()=>{setQuery('');setUser('all');setModel('all');}}>重置</Button></Space>
        <Input allowClear prefix={<SearchOutlined/>} placeholder="搜索对话标题、会话 ID 或用户" value={query} onChange={e=>setQuery(e.target.value)} style={{width:300}}/>
      </Flex>
      <Table resetKey={`${query}|${user}|${model}`} rowKey="id" dataSource={records} pagination={{pageSize:10,showTotal:total=>`共 ${total} 条会话`}} scroll={{x:1150}} columns={[
        {title:'任务名称 / ID',width:260,render:(_,r)=><div><Button type="link" className="name-link" onClick={()=>setDetail(r)}>{r.title}</Button><div className="muted-id">{r.id}</div></div>},
        {title:'所属用户',dataIndex:'user',width:130},
        {title:'使用模型',dataIndex:'model',width:150},
        {title:'消息数量',dataIndex:'messageCount',width:110},
        {title:'开始时间',dataIndex:'startTime',render:formatDateTime,width:185},
        {title:'最后交互时间',dataIndex:'lastInteraction',render:formatDateTime,width:185},
        {title:'操作',fixed:'right',width:80,render:(_,r)=><Button type="link" onClick={()=>setDetail(r)}>详情</Button>},
      ]}/>
    </Card>
    <Paragraph type="secondary" style={{marginTop:12}}>消息数量统计用户与助手的消息记录（含回答失败记录），不包含工具返回。当前均为虚构演示会话，未接入真实对话服务。</Paragraph>
    <Drawer title="用户对话详情" size={720} open={!!detail} onClose={()=>setDetail(null)}>
      {detail&&<>
        <Descriptions bordered size="small" column={2} items={[
          {key:'title',label:'对话标题',children:detail.title,span:2},
          {key:'id',label:'会话 ID',children:detail.id},{key:'user',label:'所属用户',children:detail.user},
          {key:'model',label:'使用模型',children:detail.model},{key:'count',label:'消息数量',children:detail.messageCount},
          {key:'start',label:'开始时间',children:formatDateTime(detail.startTime)},{key:'last',label:'最后交互时间',children:formatDateTime(detail.lastInteraction)},
        ]}/>
        <DividerLabel/>
        {!detail.messages.length?<Empty description="暂无消息"/>:detail.messages.map(item=><Card key={item.id} size="small" style={{marginBottom:12,background:item.role==='user'?'#e6f4ff':item.role==='tool'?'#fafafa':'#fff'}} title={<Space><Tag color={item.role==='user'?'blue':item.role==='tool'?'purple':'green'}>{roleLabels[item.role]}</Tag><Text type="secondary">{formatDateTime(item.time)}</Text></Space>}>
          {item.content&&<Paragraph style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',marginBottom:8}}>{item.content}</Paragraph>}
          {item.toolCalls?.map(call=><div key={call.id}><Text strong>调用工具：{call.name}</Text><div><Text type="secondary">调用 ID：{call.id}</Text></div><pre className="admin-json-code" style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{JSON.stringify(call.arguments,null,2)}</pre></div>)}
          {item.role==='tool'&&<Paragraph type="secondary">{item.name} · 调用 ID：{item.toolCallId}</Paragraph>}
          {item.result!==undefined&&<pre className="admin-json-code" style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{JSON.stringify(item.result,null,2)}</pre>}
          {item.error&&<Alert type="error" showIcon title={`执行失败 · ${item.error.code}`} description={item.error.message}/>}
        </Card>)}
      </>}
    </Drawer>
  </>;
}
function DividerLabel(){return <Title level={5} style={{marginTop:24}}>对话消息（按时间顺序）</Title>;}
