// Fictional preview records. No task logs or real user conversations are reused.
export const conversationRecords = [
  {id:'CHAT-DEMO-001',title:'销售趋势与区域分析',user:'演示用户A',model:'Qwen3-14B',messages:[
    {id:'m1',role:'user',time:'2026-09-15 10:00:00',content:'分析示例销售数据中各区域的环比变化。'},
    {id:'m2',role:'assistant',time:'2026-09-15 10:00:03',content:'我先查询示例数据中的区域汇总。',toolCalls:[{id:'call-001',name:'query_dataset',arguments:{dataset:'DEMO-SALES',group_by:'region'}}]},
    {id:'m3',role:'tool',time:'2026-09-15 10:00:04',toolCallId:'call-001',name:'query_dataset',result:{regions:[{name:'华东',growth:'12%'},{name:'华南',growth:'5%'}]}},
    {id:'m4',role:'assistant',time:'2026-09-15 10:00:06',content:'在这份示例数据中，华东环比增长12%，华南增长5%。华东增长更快；以上结论仅覆盖查询返回的两个区域。'},
    {id:'m5',role:'user',time:'2026-09-15 10:02:00',content:'能说明增长原因吗？'},
    {id:'m6',role:'assistant',time:'2026-09-15 10:02:03',content:'当前只有区域汇总，不能据此确定原因。还需要产品、客单价、订单量等明细。'},
  ]},
  {id:'CHAT-DEMO-002',title:'库存异常查询失败',user:'演示用户B',model:'Qwen3-14B',messages:[
    {id:'m1',role:'user',time:'2026-09-15 09:20:00',content:'查询示例仓库中库存不足的商品。'},
    {id:'m2',role:'assistant',time:'2026-09-15 09:20:02',content:'正在查询示例库存。',toolCalls:[{id:'call-002',name:'query_inventory',arguments:{warehouse:'DEMO-WH-01'}}]},
    {id:'m3',role:'tool',time:'2026-09-15 09:20:12',name:'query_inventory',toolCallId:'call-002',error:{code:'TOOL_TIMEOUT',message:'示例数据源响应超时，未获得库存结果。'}},
    {id:'m4',role:'assistant',time:'2026-09-15 09:20:13',content:'此次查询超时，尚不能判断哪些商品库存不足。请稍后重试或检查数据源连接。'},
  ]},
  {id:'CHAT-DEMO-003',title:'理解数据分析指标',user:'演示用户A',model:'DeepSeek-V3',messages:[
    {id:'m1',role:'user',time:'2026-09-14 16:10:00',content:'同比和环比有什么区别？'},
    {id:'m2',role:'assistant',time:'2026-09-14 16:10:02',content:'同比通常比较上一年相同期间；环比比较紧邻的上一统计期间。例如，本月与去年同月比较是同比，与上月比较是环比。'},
    {id:'m3',role:'user',time:'2026-09-14 16:11:00',content:'帮我总结为一句话。'},
    {id:'m4',role:'assistant',time:'2026-09-14 16:11:02',error:{code:'MODEL_UNAVAILABLE',message:'示例模型服务暂不可用，本次未生成回答。'}},
  ]},
];

export function summarizeConversation(record) {
  const messages=[...record.messages].sort((a,b)=>a.time.localeCompare(b.time));
  return {...record,messages,messageCount:messages.filter(m=>m.role==='user'||m.role==='assistant').length,
    startTime:messages[0]?.time,lastInteraction:messages.at(-1)?.time};
}
export function filterConversations(records,{query='',user='all',model='all'}={}) {
  const needle=query.trim().toLowerCase();
  return records.filter(r=>(user==='all'||r.user===user)&&(model==='all'||r.model===model)&&
    (!needle||[r.id,r.title,r.user].some(value=>value.toLowerCase().includes(needle))))
    .map(summarizeConversation).sort((a,b)=>(b.lastInteraction||'').localeCompare(a.lastInteraction||''));
}
