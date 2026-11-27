// Runs inside the supplied prototype, retaining its resource/API/user interactions.
var TASK_F = { type: '', status: '', keyword: '' };
var originalGo = go;
go = function(view) {
  if (view === 'genlog' || view === 'trainlog') {
    TASK_F.type = view === 'genlog' ? '生图' : '训练';
    if (window.onAdminNavigate) window.onAdminNavigate();
    view = 'tasklog';
  }
  if (view === 'tasklog') {
    CUR.view = view;
    renderTaskLog(document.getElementById('content'));
  } else {
    originalGo(view);

  }
};

function renderTaskLog(container, page) {
  page = page || 1;
  var size = 10;
  var all = GENLOG.map(function(r) { return { ...r, type: '生图', model: r.m, name: r.way }; })
    .concat(TRAINLOG.map(function(r) { return { ...r, type: '训练', model: r.base }; }))
    .sort(function(a, b) { return b.t.localeCompare(a.t); });
  var list = all.filter(function(r) {
    return (!TASK_F.type || r.type === TASK_F.type) && (!TASK_F.status || r.st === TASK_F.status) &&
      [r.u, r.p, r.id, r.name, r.model, r.prompt || ''].join(' ').toLowerCase().includes(TASK_F.keyword.trim().toLowerCase());
  });
  container.innerHTML = '<div class="panel"><div class="panel-hd"><b>任务操作日志</b><span>共 '+list.length+' 条</span></div>'+
    '<div class="panel-bd"><div class="toolbar"><select class="sel" id="taskType"><option value="">全部任务类型</option><option>生图</option><option>训练</option></select>'+
    '<select class="sel" id="taskStatus"><option value="">全部状态</option><option>成功</option><option>失败</option><option>执行中</option><option>已取消</option></select>'+
    '<input class="input" id="taskKeyword" placeholder="搜索用户、手机号、任务名称或记录ID" style="width:300px"><button class="btn primary" id="taskSearch">查询</button><button class="btn" id="taskReset">重置</button></div></div>'+
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>用户</th><th>任务类型</th><th>任务名称 / 生图方式</th><th>模型 / 基底模型</th><th>记录ID</th><th>创建时间</th><th>耗时</th><th>进度</th><th>状态</th><th>操作</th></tr></thead><tbody>'+
    list.slice((page-1)*size,page*size).map(function(r) {
      return '<tr><td>'+esc(r.u)+'<div style="color:var(--sub)">'+esc(r.p)+'</div></td><td>'+esc(r.type)+'</td><td>'+esc(r.name)+'</td><td>'+esc(r.model)+'</td><td class="rid">'+esc(r.id)+'</td><td>'+esc(r.t)+'</td><td>'+esc(r.cost)+'</td><td>'+(r.type==='训练'?r.prog+'%':'—')+'</td><td>'+stTag(r.st)+'</td><td><button class="btn link" data-task="'+all.indexOf(r)+'">详情</button></td></tr>';
    }).join('')+'</tbody></table></div>'+(list.length?pager(page,list.length,size):'<div style="padding:32px;text-align:center">暂无符合条件的任务</div>')+'</div>';
  $('taskType').value=TASK_F.type; $('taskStatus').value=TASK_F.status; $('taskKeyword').value=TASK_F.keyword;
  function search() { TASK_F={type:$('taskType').value,status:$('taskStatus').value,keyword:$('taskKeyword').value};renderTaskLog(container); }
  $('taskSearch').onclick=search;
  $('taskType').onchange=search; $('taskStatus').onchange=search;
  $('taskKeyword').onkeydown=function(e) { if(e.key==='Enter')search(); };
  $('taskReset').onclick=function() { TASK_F={type:'',status:'',keyword:''};renderTaskLog(container); };
  bindPager(container,function(p) { renderTaskLog(container,p); });
  container.querySelectorAll('[data-task]').forEach(function(button) {
    button.onclick=function() {
      var r=all[Number(button.dataset.task)];
      var fields=[['记录ID',r.id],['任务类型',r.type],['用户',r.u],['手机号',r.p],['任务名称 / 生图方式',r.name],['模型 / 基底模型',r.model],['创建时间',r.t],['耗时',r.cost],['状态',r.st]];
      if(r.type==='生图')fields.push(['生成尺寸',r.sz],['提示词',r.prompt]);
      else fields.push(['训练进度',r.prog+'%'],['迭代步数',r.steps],['数据集图片',r.imgs+'张'],['失败原因',r.why||'—']);
      var preview = r.type==='训练' ? '<div style="margin-top:16px">训练样图（示例）</div>' : '<div style="margin-top:16px">生成图片（示例）</div>';
      for(var i=0;i<(r.type==='训练'?5:1);i++)preview+='<div class="ph" style="display:inline-block;margin:8px;width:100px;height:75px;background:'+ph(r.model+i)+'"></div>';
      dialog('任务操作日志详情',fields.map(function(f) { return '<div style="line-height:2;overflow-wrap:anywhere"><b>'+esc(f[0])+'：</b>'+esc(f[1])+'</div>'; }).join('')+preview,
        '<button class="btn primary sm ok">关闭</button>',function(modal) { modal.remove(); });
    };
  });
}

var originalRenderUsers = renderUsers;
renderUsers = function(container, page) {
  originalRenderUsers(container, page);

      document.querySelectorAll('button[data-v="genlog"]').forEach(function(button) {
        button.textContent = '任务操作日志';
        button.onclick = function() {
          TASK_F = { type: '', status: '', keyword: button.closest('tr').children[1].textContent.trim() };
          if (window.onAdminNavigate) window.onAdminNavigate();
          go('tasklog');
        };
      });
      document.querySelectorAll('button[data-v="trainlog"]').forEach(function(button) { button.remove(); });

};
