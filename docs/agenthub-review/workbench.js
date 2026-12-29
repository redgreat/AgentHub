// 本地评审数据只保留在当前页面。资源授权、连接和额度与资源中心共用。
const pages = {
 home:['个人工作台','M3 3h7v8H3z M14 3h7v5h-7z M3 15h7v6H3z M14 12h7v9h-7z'],
 data:['智能问数','M3 3v18h18 M7 16v-4 M12 16V5 M17 16V9'],
 ops:['智能运维','M3 12h4l3-8 4 16 3-8h4 M4 5h2 M18 19h2'],
 kb:['知识库','M12 6C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2v15'],
 mcp:['MCP 服务管理','M9 3H3v6h6z M21 15h-6v6h6z M9 15H3v6h6z M15 6h6 M18 3v6 M6 9v6 M9 18h6'],
 access:['资源与权限','M12 2 3 6v6q1 7 9 10 8-3 9-10V6Z M8 12l3 3 5-6']
};
const connected=[true,true];
const events=[];
let page='home',timer;
const app=el('app');
const popup=el('popup');
const escapeText=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const badge=(name,tone='')=>`<span class="pill ${tone}">${name}</span>`;
const btn=(name,action,style='',disabled=false)=>`<button class="${style}" data-action="${action}" ${disabled?'disabled':''}>${name}</button>`;
const icon=id=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${pages[id][1]}"/></svg>`;
const options=(list,index)=>list.map((name,i)=>`<option value="${i}" ${index===i?'selected':''}>${name}</option>`).join('');
const row=(name,description,action='')=>`<div class="row bar"><div><b>${name}</b><small>${description}</small></div>${action}</div>`;
const title=(heading,summary,action='')=>`<div class="bar"><div><h1>${heading}</h1><small>${summary}</small></div>${action}</div>`;
function table(headers,body){
 return `<div class="scroll"><table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${body.map(cells=>`<tr>${cells.map(cell=>`<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function modal(heading,body){
 el('content').innerHTML=`<div class="bar"><h2 id="modalTitle">${heading}</h2>${btn('关闭','close')}</div>${body}`;
 if(!popup.open)popup.showModal();
}
function toast(message){
 clearTimeout(timer);
 el('toast').textContent=message;
 el('toast').hidden=false;
 timer=setTimeout(()=>el('toast').hidden=true,3200);
}
function track(module,action,reason=''){
 if(!reason)used++;
 const id='AH-'+(1001+events.length);
 events.unshift({id,module,action,reason,client,time:new Date().toLocaleTimeString('zh-CN',{hour12:false})});
 return id;
}
function checkResource(r,i){
 const item=resources[r],binding=item.entries[i];
 if(!connected[client])return '当前个人连接已停用';
 if(!item.enabled)return item.name+'已停用';
 if(!binding.bound)return binding.module+'尚未绑定该资源';
 if(binding.grants[client].status!=='已批准')return item.name+' · '+binding.module+' · '+binding.grants[client].status;
 return '';
}
function run(module,action,denied,source,onSuccess){
 const error=(!connected[client]&&'连接已停用')||denied||(used>=limit&&'今日人员额度已用尽');
 const id=track(module,action,error);
 if(error){
  modal('调用被拒绝',`<p>${error}</p><small>${id} · 本次未扣次数</small><div class="actions">${source&&denied&&connected[client]?btn('查看资源授权','grant:'+source.join(':'),'primary'):''}<a class="btn" href="#home">返回工作台</a></div>`);
  return;
 }
 onSuccess(id);
 draw();
}
function openGrant(r,i){
 selected=r;scope=i;tab=resources[r].entries[i].bound?1:0;
 location.hash='access';
}
function setClient(i){
 client=i;el('identity').selectedIndex=i;
 draw();
}
const tools=[
 {name:'订单查询',code:'orders.get',endpoint:'GET /orders/{id}',example:'SO-1024',reply:'SO-1024 · A 仓 · 已出库 12 件',grants:[true,false]},
 {name:'库存查询',code:'inventory.get',endpoint:'GET /inventory/{sku}',example:'SKU-2048',reply:'SKU-2048 · A 仓 · 可用 68 件',grants:[false,false]},
 {name:'订单取消',code:'orders.cancel',endpoint:'POST /orders/{id}/cancel',write:true}
];
const versions=[[0]];
let liveVersion=0,serviceOn=true;
function published(i){return serviceOn&&versions[liveVersion].includes(i)}
// 仅用于本地联合评审。导出预置员工的有效只读范围，不导出凭据、原文或连接参数。
function exportDemoGrants(){
 const keys=clients.map((_,i)=>{
  const granted=(r,n)=>{
   const item=resources[r],binding=item.entries[n];
   return item.enabled&&binding.bound&&binding.grants[i].status==='已批准';
  };
  const scopes=[];
  if(connected[i]){
   if(granted(0,0))scopes.push('warehouse');
   if(granted(0,1))scopes.push('sync-status');
   if(granted(1,0)&&granted(2,0))scopes.push('release');
   if(granted(0,2))scopes.push('stock-docs');
   if(granted(1,1))scopes.push('dev-docs');
   tools.forEach((t,n)=>{
    if(published(n)&&t.grants[i]===true)scopes.push(t.code);
   });
  }
  return {keyId:['K17','K18'][i],active:connected[i],scopes};
 });
 const data={format:'agenthub-demo-v1',staff:'U27',environment:'test',revision:Date.now(),keys};
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
 link.download='agenthub-demo-'+data.revision+'.json';
 link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),1000);
 toast('已导出 K17、K18 示例授权，请在网关「连接与授权」导入');
}
function workbench(){
 const visible=tools.filter((t,i)=>published(i)&&t.grants[client]===true&&connected[client]);
 return title('林晓的工作台','个人服务 Key · '+clients[client],badge(connected[client]?'当前连接已启用':'当前连接已停用',connected[client]?'':'bad'))+
 `<section class="lead bar"><div><small>今日可用调用次数</small><div class="value">${limit-used} <small>/ ${limit} 次</small></div><small>两条连接共享，按成功调用计量</small></div>
 <div><small>当前连接已用</small><div class="value">${events.filter(e=>!e.reason&&e.client===client).length} <small>次</small></div></div>
 <div><small>可用业务 MCP 工具</small><div class="value">${visible.length} <small>个</small></div></div><a href="#access">查看资源授权 →</a></section>
 <div class="tilegrid">${['data','ops','kb'].map((p,i)=>`<a class="tile" href="#${p}"><span class="icon">${icon(p)}</span><i>↗</i><h2>${pages[p][0]}</h2><small>${['分析仓库出库量及趋势','核查发布故障与证据','查找规范与原文引用'][i]}</small></a>`).join('')}</div>
 <div class="columns"><section><div class="bar"><h2>我的工具与技能</h2><a href="#mcp">服务目录 →</a></div>
 ${visible.map(t=>row(t.name,t.code+' · 订单服务',btn('调用','call:'+tools.indexOf(t)))).join('')||'<p class="detail">这条连接暂无可用业务工具。</p>'}
 ${tools.map((t,i)=>published(i)&&t.grants[client]!==true?row(t.name,t.grants[client]==='pending'?'等待资源负责人审批':'未授权',btn('申请开通','apply:'+i,'',t.grants[client]==='pending'||!connected[client])):'').join('')}
 ${row('仓储月报技能','读取 A 仓出库汇总与盘点规范 · 最多 2 次',btn('运行技能','skill','primary'))}
 </section><section><div class="bar"><h2>我的连接</h2>${btn('导出网关评审快照','exportGrants','plain')}</div>${clients.map((name,i)=>row(name,connected[i]?'已启用':'已停用',btn('管理','connection:'+i))).join('')}</section></div>
 <section><div class="bar"><h2>调用记录</h2><small>全部个人连接 · 最近 20 条</small></div>${events.length?table(['追踪号','时间','连接','模块','动作','结果','用量'],events.slice(0,20).map(e=>[e.id,e.time,clients[e.client],e.module,e.action,e.reason||badge('成功'),e.reason?0:1])):'<p class="detail">完成一次问数、调查、检索或工具调用后，在这里查看明细。</p>'}</section>`;
}
function runSkill(){
 let body='';
 for(const [name,r,i,answer] of [['智能问数',0,0,'上月 A 仓出库 1,260 件'],['知识库',0,2,'盘点规范 §3 · 复核出库凭证']]){
  const reason=checkResource(r,i)||(used>=limit?'额度耗尽':'');
  const id=track(name,'仓储月报技能',reason);
  body+=row(name,reason||answer,id);
  if(reason){body+='<p>执行中止，未生成完整月报。</p>';break}
 }
 draw();modal('仓储月报技能 · 执行明细',body);
}
const series=[[260,310,290,400],[230,270,300,250]];
let period=0,warehouse=0,query='上月 A 仓出库量是多少？',report=null;
const total=i=>series[i].reduce((a,b)=>a+b,0);
function dataPage(){
 const ready=report&&report.client===client&&!checkResource(0,0);
 return title('智能问数','仓储只读库 · 已发布指标',btn('查看指标口径','metric'))+
 `<section><label>业务问题<input id="question" maxlength="120" value="${escapeText(query)}"></label>
 <div class="fields"><label>统计周期<select id="period">${options(['上月','上上月'],period)}</select></label>
 <label>申请范围<select id="warehouse">${options(['A 仓','B 仓','全部仓库'],warehouse)}</select></label></div>
 <div class="bar actions"><small>示例支持出库量、周趋势。文字与选项冲突时需确认。</small>${btn('生成分析','ask','primary')}</div></section>
 ${ready?`<div class="columns"><section><div class="bar"><h2>${report.period?'上上月':'上月'}出库量 · A 仓</h2>${badge('仅含授权仓')}</div>
 <div class="value">${total(report.period).toLocaleString('en-US')} <small>件</small></div>
 <small>${report.period?'上上月为对照期':'较上上月增加 210 件，增长 20%'}${report.all?' · 已排除无权访问的仓库':''}</small>
 <div class="chart" aria-label="各周出库量">${series[report.period].map((v,i)=>`<div style="height:${v/4}%"><span>${v}</span><small>${['1–7 日','8–14 日','15–21 日','22 日起'][i]}</small></div>`).join('')}</div>
 <details><summary>核对明细</summary>${series[report.period].map((v,i)=>row('第 '+(i+1)+' 段','已审核出库',v+' 件')).join('')}</details></section>
 <section><h2>执行依据</h2>${row('出库数量 · v2','按出库日期汇总，排除作废单')+row('仓储只读库','出库汇总视图 · 月末快照')+row('权限范围','员工林晓 · A 仓')+row('本次用量',report.id+' · 1 次')}</section></div>`:'<section><h2>可查询指标</h2><p>出库数量 · 支持分段趋势、月度对比。选择全部仓库时只汇总已授权的数据。</p></section>'}`;
}
function ask(){
 query=el('question').value.trim();
 period=Number(el('period').value);warehouse=Number(el('warehouse').value);
 if(!query.includes('出库'))return toast('请明确指标，例如“出库量趋势”');
 const p=query.includes('上上月')?1:query.includes('上月')?0:period;
 const w=/B\s*仓/i.test(query)?1:/A\s*仓/i.test(query)?0:/全部|所有/.test(query)?2:warehouse;
 if(p!==period||w!==warehouse)return toast('请先统一问题中的周期、仓库与所选条件');
 report=null;
 draw();
 run('智能问数','出库汇总',checkResource(0,0)||(warehouse===1?'无 B 仓数据权限':''),[0,0],id=>{report={id,client,period,all:warehouse===2}});
}
const cases=[
 {name:'网关启动失败',env:'网关 API · 测试环境',signals:[
 ['构建记录','Jenkins · develop #17','快照和测试标签推送成功，摘要均为 ef1a4ae…，部署任务已入队。',2,0],
 ['代码与迁移','GitLab · 715d7be','db/migrations/versions 下存在 0027，旧测试标签只到 0026。',1,0]],
 finding:'旧镜像仍在运行是一种可能。请核对 Pod 的 imageID、启动时间及 /ready，构建成功无法证明已经完成部署。'},
 {name:'仓储同步任务超时',env:'仓储服务 · 测试环境',signals:[
 ['失败记录','仓储库 · 任务状态视图','任务 1024 在 09:20 超时，错误码 SYNC_TIMEOUT。',0,1],
 ['重试状态','仓储库 · 任务状态视图','09:25 自动重试仍未完成。缺少下游服务响应耗时。',0,1]],
 finding:'两次同步都未按时完成。需补充下游耗时与锁等待记录，确认原因后再决定是否重跑。'}
];
let incident=0,budget=2,investigation=null;
function opsPage(){
 const c=cases[incident];
 const result=investigation?.client===client&&investigation.incident===incident?investigation:null;
 const readable=result&&c.signals.slice(0,result.steps).every(([, , ,r,i])=>!checkResource(r,i));
 return title('智能运维','只读调查 · 关联变更、状态与证据',badge('禁止变更','idle'))+
 `<section><div class="fields"><label>调查事件<select id="incident">${options(cases.map(c=>c.name),incident)}</select></label>
 <label>工具预算<select id="budget">${options(['1 步 · 快速排查','2 步 · 完整调查'],budget-1)}</select></label></div>
 <div class="bar actions"><small>${c.env} · 每个案件计 1 次，记录各工具步骤</small>${btn('开始调查','investigate','primary')}</div></section>
 <div class="columns"><section><h2>${readable?'调查证据':'调查计划'}</h2>
 ${c.signals.map(([name,src,detail],i)=>row(name,src,readable&&i<result.steps?btn('查看证据','evidence:'+i):badge(readable?'预算不足':'待执行','idle'))).join('')}
 ${readable?'<p class="detail">'+c.signals.slice(0,result.steps).map(s=>s[2]).join('<br>')+'</p>':''}</section>
 <section><h2>研判与反馈</h2>${readable?`<p>${result.steps===2?c.finding:'工具预算已用完。仅取得首条证据，需增加预算继续核对。'}</p>
 <small>${result.id} · 已执行 ${result.steps} 步</small><div class="actions">${btn('有帮助','feedback:1','',!!result.feedback)}${btn('待补证','feedback:0','',!!result.feedback)}</div>
 <p>${result.feedback||''}</p>`:'<p>执行后查看已确认事实、仍需核实的假设和处置建议。</p>'}</section></div>`;
}
function investigate(){
 const missing=cases[incident].signals.slice(0,budget).find(s=>checkResource(s[3],s[4]));
 investigation=null;
 draw();
 run('智能运维',cases[incident].name,missing?checkResource(missing[3],missing[4]):'',missing?.slice(3),id=>{
  investigation={id,client,steps:budget,incident};
 });
}
const documents=[
 {name:'仓储盘点规范',source:'仓储只读库 · 作业规范视图',binding:[0,2],section:'第 3 节 · 出库复核',body:'盘点前先核对出库凭证和实物数量。差异单由仓库主管复核，复核完成后生成调整记录。',extra:'跨月差异必须附上账期和原始凭证。',version:1},
 {name:'网关部署手册',source:'研发代码库 · docs/deploy.md',binding:[1,1],section:'第 2 节 · 验证发布',body:'检查 Jenkins 构建摘要与运行中 Pod 的 imageID，确认数据库迁移版本，再检查 /ready。',extra:'记录部署的 Git 提交号和发布工单号。',version:1}
];
let doc=0,search='盘点',hits=null;
function kbPage(){
 const d=documents[doc];
 const visible=hits?.client===client?hits.rows.filter(x=>!checkResource(...documents[x].binding)):null;
 return title('知识库','按来源权限召回 · 查看带版本的原文引用')+
 `<div class="columns"><section><h2>知识检索</h2>
 <div class="inline actions"><input aria-label="检索关键词" id="search" placeholder="盘点、部署、出库…" maxlength="80" value="${escapeText(search)}">${btn('检索','search','primary')}</div>
 ${visible?`<p class="detail">${visible.length} 条可见引用 · ${hits.id}</p>${visible.map(i=>{
   const x=documents[i];
   return row(x.name+' · v'+x.version,x.section+'<br>'+x.body,btn('查看原文','cite:'+i));
 }).join('')||'<p>当前范围内没有匹配内容，请更换关键词或检查来源授权。</p>'}`:'<p class="detail">尝试检索“盘点”或“部署”，结果仅含当前连接有权阅读的片段。</p>'}
 <div class="actions">${btn('盘点','quick:0')+btn('部署','quick:1')}</div></section>
 <section><div class="bar"><h2>来源同步</h2>${badge('采集管理员视角','idle')}</div>
 <label>同步来源<select id="doc">${options(documents.map(x=>x.name),doc)}</select></label>
 ${row('来源',d.source)+row('当前索引','v'+d.version+' · '+(d.version===1?'1 个片段':'2 个片段'))}
 <small>独立任务身份执行，保留阅读权限。模拟源端有两个版本。</small>
 <div class="actions">${btn('预览同步','preview','primary')+btn('回退至 v1','revert','',d.version===1)}</div></section></div>`;
}
function lookup(){
 search=el('search').value.trim();
 if(!search)return toast('请输入检索关键词');
 const available=documents.filter(x=>!checkResource(...x.binding));
 hits=null;
 draw();
 run('知识库','引用检索',available.length?'':'没有已授权的检索来源',documents[doc].binding,id=>{
  const rows=[];
  documents.forEach((x,i)=>{
   const content=[x.name,x.body,x.section,x.version===2?x.extra:''].join(' ');
   if(available.includes(x)&&content.toLowerCase().includes(search.toLowerCase()))rows.push(i);
  });
  hits={id,rows,client};
 });
}
function sync(mode){
 const d=documents[doc];
 const resource=resources[d.binding[0]];
 if(!resource.enabled||!resource.entries[d.binding[1]].bound)return toast('来源已停用或模块未绑定，无法同步');
 if(mode==='preview'){
  modal('增量同步预览',`<p>${d.name} · 采集任务身份</p><p>${d.version===1?'v1 → v2 · 新增 1 个片段，沿用来源权限':'源版本已同步，无需重复写入'}</p>${btn('确认发布索引','sync','primary',d.version===2)}`);
  return;
 }
 d.version=mode==='sync'?2:1;
 hits=null;draw();toast('已切换至 v'+d.version+'，请重新检索');
}
let draft=null,tested=false;
function servicePage(){
 const live=versions[liveVersion];
 return title('MCP 服务管理','服务负责人视角 · 业务 API 封装与授权',btn('扫描 OpenAPI','scan','primary'))+
 `<section><div class="bar"><div><h2>订单服务　${badge(serviceOn?'运行中':'已停用',serviceOn?'':'bad')}</h2><small>业务 API · 测试环境 · 版本 v${liveVersion+1} · 只读</small></div><div class="inline">
 ${btn('回滚至上一版','rollback','',liveVersion===0||draft!==null)+btn(serviceOn?'停用服务':'启用服务','toggleService',serviceOn?'warn':'')}</div></div>
 ${table(['工具','接口','发布状态','当前连接','授权操作'],tools.map((t,i)=>{
  const grant=t.grants?.[client];
  let action='—';
  if(grant==='pending')action=btn('批准','approve:'+i,'plain',!published(i))+btn('驳回','reject:'+i,'plain');
  if(grant===true)action=btn('撤销','revoke:'+i,'warn');
  return [t.name+'<br><small>'+t.code+'</small>',t.endpoint,t.write?badge('写操作受限','bad'):badge(live.includes(i)?'已发布':'未发布',live.includes(i)?'':'idle'),grant===true?'已授权':grant==='pending'?'待审批':'未授权',action];
 }))}
 <p class="hint">员工在个人工作台申请。新增工具默认关闭，回滚移除的工具需重新授权。</p></section>
 ${draft?`<section><h2>候选版本 v${versions.length+1}</h2><p>${draft.map(i=>tools[i].name).join('、')}</p><small>${tested?'模拟试调已通过':'待试调 · 检查输入映射与输出范围'}</small>
 <div class="actions">${btn('模拟试调','test')+btn('发布版本','publish','primary',!tested)+btn('放弃草稿','discard')}</div></section>`:''}
 <section><h2>版本记录</h2>${versions.map((list,i)=>row('v'+(i+1),list.map(n=>tools[n].code).join('、'),i===liveVersion?badge('当前版本'):badge('历史版本','idle'))).reverse().join('')}</section>`;
}
function scan(){
 modal('扫描订单系统 OpenAPI',`<p>固定来源 orders.example.com · 发现 3 个操作</p>
 <fieldset><legend>选择发布范围</legend>${tools.map((t,i)=>`<label class="inline"><input type="checkbox" name="tool" value="${i}" ${(draft||versions[liveVersion]).includes(i)?'checked':''} ${t.write||i===0?'disabled':''}>${t.name} · ${t.endpoint}</label>`).join('')}</fieldset>
 <small>订单查询为基础工具。写操作等待二次确认机制上线。</small><div class="actions">${btn('生成草稿','draft','primary')}</div>`);
}
function activate(index){
 for(const [i,t] of tools.entries())if(!versions[index].includes(i)&&t.grants)t.grants=[false,false];
 liveVersion=index;draft=null;tested=false;
 draw();toast('当前已切换至 v'+(index+1));
}
function handle(action){
 const [command,...args]=action.split(':');
 const [i,j]=args.map(Number);
 const tool=tools[i];
 popup.close();
 switch(command){
  case 'close':return;
  case 'exportGrants':return exportDemoGrants();
  case 'grant':return openGrant(i,j);
  case 'skill':return runSkill();
  case 'connection':
   return modal(clients[i],`<p>林晓 · 个人服务 Key · ${connected[i]?'已启用':'已停用'}</p><p class="detail">示例入口 https://gateway.example.com/mcp</p><p>停用后暂停该连接的工具访问，保留历史授权和用量。</p><div class="actions">${btn(connected[i]?'停用连接':'恢复连接','toggle:'+i,connected[i]?'warn':'primary')}</div>`);
  case 'toggle':
   connected[i]=!connected[i];draw();return;
  case 'metric':
   return modal('出库数量 · 指标口径 v2','<p>统计单位为件。按北京时间自然月取已审核出库记录，按单号与行号去重，排除作废单。仓库范围在聚合前过滤。</p><p>示例月末快照 · A 仓 · 只读视图</p>');
  case 'ask':return ask();
  case 'investigate':return investigate();
  case 'evidence':{
   const [name,src,detail,r,s]=cases[incident].signals[i];
   if(checkResource(r,s))return toast('证据已不可访问');
   return modal(name,`<p>${src}</p><p class="detail">${detail}</p><small>${investigation.id} · 脱敏证据摘录</small>`);
  }
  case 'feedback':
   investigation.feedback=i?'已记录为有帮助':'已标记为待补证';draw();return;
  case 'quick':
   el('search').value=i?'部署':'盘点';return lookup();
  case 'search':return lookup();
  case 'cite':{
   const d=documents[i];
   if(checkResource(...d.binding))return toast('引用权限已失效');
   return modal(d.name+' · v'+d.version,`<p>${d.section}</p><p class="detail">${d.body}${d.version===2?d.extra:''}</p><small>${d.source}</small>`);
  }
  case 'preview':case 'revert':case 'sync':return sync(command);
  case 'scan':return scan();
  case 'draft':{
   const selectedTools=[...popup.querySelectorAll('input:checked')].map(el=>Number(el.value));
   if(selectedTools.join()===versions[liveVersion].join())return toast('所选范围与当前版本一致');
   draft=selectedTools;tested=false;draw();return;
  }
  case 'test':
   tested=true;draw();
   return modal('试调通过',draft.map(n=>row(tools[n].code,tools[n].reply,badge('只读'))).join(''));
  case 'discard':draft=null;tested=false;draw();return;
  case 'publish':
   if(!tested||!draft)return;
   versions.push(draft);return activate(versions.length-1);
  case 'rollback':return activate(liveVersion-1);
  case 'toggleService':serviceOn=!serviceOn;draw();return;
  case 'apply':case 'approve':case 'revoke':case 'reject':
   tool.grants[client]=command==='apply'?'pending':command==='approve';
   draw();return toast({apply:'已提交，请到 MCP 服务管理审批',approve:'已批准，个人工作台可调用',revoke:'已撤销授权',reject:'申请已驳回'}[command]);
  case 'call':
   return modal(tool.name,`<label>示例查询编号<input id="parameter" maxlength="32" value="${tool.example}"></label><div class="actions">${btn('执行查询','execute:'+i,'primary')}</div>`);
  case 'execute':{
   const denied=!published(i)||tool.grants[client]!==true?'工具不可用':el('parameter').value.trim()!==tool.example?'对象超出示例数据范围':'';
   run('订单服务',tool.code,denied,null,id=>modal('工具执行结果',`<p class="detail">${tool.reply}</p><small>${id} · 订单服务 v${liveVersion+1} · 1 次</small>`));
   return;
  }
 }
}
function draw(){
 const views={home:workbench,data:dataPage,ops:opsPage,kb:kbPage,mcp:servicePage};
 app.hidden=page==='access';el('access').hidden=!app.hidden;
 el('heading').textContent=pages[page][0];
 document.title=pages[page][0]+' · AgentHub';
 for(const link of el('pages').children){
  if(link.tagName==='A')link.toggleAttribute('aria-current',link.hash==='#'+page);
 }
 if(page==='access'){
  app.replaceChildren();
  el('usage').textContent='林晓 · 今日成功调用 '+used+' / '+limit+' 次（所有个人连接共享）';
  change(tab);
 }else app.innerHTML=views[page]();
}
function navigate(){
 popup.close();el('editor').close();el('toast').hidden=true;
 const route=location.hash.slice(1);
 page=Object.hasOwn(pages,route)?route:'home';
 draw();window.scrollTo(0,0);
}
el('pages').innerHTML=Object.entries(pages).map(([id,[name]])=>
 `${id==='mcp'?'<small>平台管理</small>':''}<a href="#${id}">${icon(id)}${name}</a>`).join('');
el('identity').innerHTML=options(clients,0);
el('identity').onchange=()=>setClient(el('identity').selectedIndex);
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-action]');
 if(b)handle(b.dataset.action);
});
app.addEventListener('change',e=>{
 const index=e.target.selectedIndex;
 switch(e.target.id){
  case 'incident':incident=index;draw();break;
  case 'budget':budget=index+1;break;
  case 'doc':doc=index;draw();break;
  case 'warehouse':case 'period':
   period=Number(el('period').value);
   warehouse=Number(el('warehouse').value);
   query=(period?'上上月':'上月')+[' A 仓',' B 仓','全部仓库'][warehouse]+'出库量是多少？';
   el('question').value=query;break;
 }
});
app.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&!e.isComposing){
  if(e.target.id==='search')lookup();
  if(e.target.id==='question')ask();
 }
});
window.addEventListener('hashchange',navigate);
navigate();
