'use strict';
(()=>{
const $=id=>document.getElementById(id);
const weekdays='日一二三四五六';
const key='niuma.settings.v1';
const retireKey='niuma.retirement.v1';
let profile=null;
function loadRetirement(){
  try{
    const saved=JSON.parse(localStorage.getItem(retireKey));
    profile=payroll.retirement(saved)?saved:null;
  }catch{profile=null}
}
loadRetirement();
window.addEventListener('storage',event=>{
  if(event.key===retireKey||event.key===null){loadRetirement();update()}
});
const sample={salary:10000,days:[6,0],start:'09:00',end:'18:00'};
let config=sample,hidden=false,storage=true;
try{
  const cached=JSON.parse(localStorage.getItem(key));
  if(payroll.validate(cached))config=cached;
  hidden=localStorage.getItem('niuma.masked')==='yes';
}catch{storage=false}
let chosen=[],choiceByMode={};
const salary=$('salary'), start=$('start'), end=$('end'), form=$('payForm');
const daysEl=document.querySelector('.days');
const income=n=>n.toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
const bare=n=>n.toLocaleString('zh-CN',{maximumFractionDigits:2});
const amount=n=>hidden?'••••••':'¥'+income(n);
const states={rest:'休息日',working:'搬砖中',before:'未上班',after:'已下班'};
let lastScene='';
function setText(el,v){if(el.textContent!==v)el.textContent=v}
function ageText(p){return p.years+'岁'+(p.months?p.months+'个月':'')}
function monthText(p){return p.year+'年'+p.month+'月'}
function remainingText(p){
  if(!p.days)return '';
  if(!p.remainingYears)return '不足 1 年';
  return p.remainingYears+' 年'+(p.remainingDays?' '+p.remainingDays+' 天':'');
}
function drawRetirement(now){
  const p=payroll.retirement(profile,now);
  $('pension').classList.toggle('active',!!p);
  $('retireResult').hidden=!p;
  setText($('editRetire'),p?'修改':'填写出生年月');
  $('editRetire').setAttribute('aria-label',p?'修改退休设置':'填写出生年月');
  setText($('retireWhen'),p?monthText(p)+' · '+ageText(p):'根据出生年月和职工类别估算');
  setText($('retireHeading'),p&&p.days===0?'已到退休月份':'退休倒计时');
  if(!p)return;
  pixelDigits($('retireCount'),bare(p.days));
  setText($('retireYears'),remainingText(p));
  $('retireYears').hidden=!p.days;
  $('retireResult').title='倒计时计算至'+monthText(p)+'1日';
}
function update(){
  const now=new Date(),p=payroll.calculate(config,now);
  drawRetirement(now);
  setText($('date'),(now.getMonth()+1)+'月'+now.getDate()+'日  星期'+weekdays[now.getDay()]);
  $('date').dateTime=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
  setText($('earnedTitle'),p.overnight?'本班已赚':'今日已赚');
  pixelDigits($('earned'),amount(p.earned),true);
  pixelDigits($('daily'),amount(p.daily));
  $('sample').hidden=config!==sample;
  setText($('salaryText'),'月薪 '+(hidden?'••••':'¥'+bare(config.salary)));
  setText($('weekText'),config.days.length===2?'双休':'单休');
  setText($('startText'),config.start+' 上班');
  setText($('endText'),(p.overnight?'次日':'')+config.end+' 下班');
  const pct=p.ratio===1?100:Math.floor(p.ratio*1000)/10;
  $('progress').setAttribute('aria-valuenow',pct);
  $('fill').style.width=(p.ratio*100)+'%';
  $('fill').classList.toggle('empty',!p.ratio);
  setText($('status'),states[p.state]);
  $('progressText').querySelector('i').style.background={rest:'#57abea',before:'#ffb935',working:'#22c886',after:'#57abea'}[p.state];
  setText($('percent'),p.state==='rest'?'':pct+'%');
  const timer=$('countdown');
  if(p.state==='rest'){
    timer.classList.add('words');timer.removeAttribute('data-digits');
    setText(timer,'今日休息');
  }else{
    timer.classList.remove('words');
    pixelDigits(timer,payroll.formatClock(p.remaining));
  }
  setText($('formula'),(p.begin.getMonth()+1)+'月排班 '+p.workdays+' 天'+(hidden?'':'，日薪 ¥'+income(p.daily))+(config===sample?'（示例）':''));
  const mask=hidden?'显示金额':'隐藏金额';
  $('privacy').setAttribute('aria-label',mask);
  $('privacy').title=mask;
  $('privacy').setAttribute('aria-pressed',String(hidden));
  const scene=[p.state,now.getSeconds()%6===0&&!matchMedia('(prefers-reduced-motion: reduce)').matches].join();
  if(scene!==lastScene){
    drawDesk(p.state,scene.endsWith('true'));
    lastScene=scene;
  }
}
function tick(){update();setTimeout(tick,1010-Date.now()%1000)}
tick();
window.addEventListener('pageshow',update);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()});
$('privacy').onclick=()=>{
  hidden=!hidden;
  try{localStorage.setItem('niuma.masked',hidden?'yes':'no')}catch{}
  update();
};
$('how').onclick=()=>{update();$('details').showModal()};
const mode=()=>Number(form.elements.mode.value);
function drawDays(){
  setText($('offLabel'),'每周休息日（选'+mode()+'天）');
  for(const btn of daysEl.children)btn.setAttribute('aria-pressed',String(chosen.includes(Number(btn.value))));
}
for(const day of [1,2,3,4,5,6,0]){
  const btn=document.createElement('button');btn.type='button';
  btn.textContent=weekdays[day];btn.value=day;
  btn.setAttribute('aria-label','周'+weekdays[day]);
  btn.onclick=()=>{
    if(chosen.includes(day))chosen=chosen.filter(d=>d!==day);
    else chosen=chosen.slice(1-mode()||chosen.length).concat(day);
    choiceByMode[mode()]=chosen;
    drawDays();preview();
  };
  daysEl.append(btn);
}
for(const radio of form.elements.mode)radio.addEventListener('change',()=>{
  chosen=[...choiceByMode[mode()]];
  drawDays();preview();
});
function read(){
  const str=salary.value.trim().replace(/，/g,',');
  const valid=/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(str);
  return {salary:valid?Number(str.replace(/,/g,'')):0,start:start.value,end:end.value,days:[...chosen]};
}
function preview(){
  $('error').hidden=true;
  const c=read(),now=new Date();
  const n=payroll.month(now,c.days);
  const valid=payroll.validate(c)&&c.days.length===mode();
  const hint=c.end&&c.start&&c.end<c.start?'次日下班 · ':'';
  setText($('estimate'),c.days.length===mode()?hint+'本月排班 '+n+' 天'+(valid?' · 日薪 ¥'+income(c.salary/n):''):'请选择 '+mode()+' 个休息日');
}
form.oninput=preview;
$('settings').onclick=()=>{
  salary.value=config===sample?'':String(config.salary);
  salary.placeholder=config===sample?'例如 10000':'请输入月工资';
  start.value=config.start;end.value=config.end;
  chosen=[...config.days];
  choiceByMode={1:[0],2:[6,0],[chosen.length]:chosen};
  form.elements.mode.value=String(chosen.length);
  drawDays();preview();
  if(!storage)setText($('storageNote'),'浏览器存储不可用，本次设置仅在当前页面生效');
  $('config').showModal();$('config').scrollTop=0;
  salary.focus();salary.select();
};
document.querySelectorAll('[data-dismiss]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
for(const dlg of document.querySelectorAll('dialog'))dlg.addEventListener('click',ev=>{
  if(ev.target===dlg){
    const r=dlg.getBoundingClientRect();
    if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)dlg.close();
  }
});
let toastTimeout;
function toast(message){
  setText($('toast'),message);$('toast').hidden=false;
  clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>$('toast').hidden=true,3100);
}
const year=$('birthYear'), month=$('birthMonth'), category=$('category');
for(let y=new Date().getFullYear();y>=1900;y--)year.add(new Option(y+' 年',String(y)));
for(let m=1;m<=12;m++)month.add(new Option(m+' 月',String(m)));
const readProfile=()=>({year:Number(year.value),month:Number(month.value),base:Number(category.value)});
function previewRetirement(){
  $('retireError').hidden=true;
  const p=payroll.retirement(readProfile());
  setText($('retireEstimate'),p?
    '预计退休时间为 '+monthText(p)+'，届时 '+ageText(p)+'。'+(p.days?'距退休月还有 '+bare(p.days)+' 天（'+remainingText(p)+'）。':'已到预计退休月份。')
    :'填写后自动计算退休年月和退休年龄。');
}
$('retireForm').onchange=previewRetirement;
$('editRetire').onclick=()=>{
  year.value=profile?.year||'';
  month.value=profile?.month||'';
  category.value=profile?.base||'';
  $('clearRetire').hidden=!profile;
  previewRetirement();
  $('retireDialog').showModal();
  $('retireDialog').scrollTop=0;
};
function applyRetirement(next){
  let message=next?'退休倒计时已更新':'退休设置已清除';
  try{
    if(next)localStorage.setItem(retireKey,JSON.stringify(next));
    else localStorage.removeItem(retireKey);
  }catch{message='浏览器存储不可用，更改仅在当前页面生效'}
  profile=next;
  $('retireDialog').close();
  update();
  toast(message);
}
$('clearRetire').onclick=()=>applyRetirement(null);
$('retireForm').onsubmit=ev=>{
  ev.preventDefault();
  const fail=(msg,el)=>{setText($('retireError'),msg);$('retireError').hidden=false;el.focus()};
  if(!year.value||!month.value)return fail('请填写完整的出生年月。',year.value?month:year);
  if(!category.value)return fail('请选择适用的职工类别。',category);
  const next=readProfile();
  if(!payroll.retirement(next))return fail('出生年月不能晚于本月。',year);
  applyRetirement(next);
};
form.onsubmit=ev=>{
  ev.preventDefault();
  const c=read();
  const fail=(msg,el)=>{setText($('error'),msg);$('error').hidden=false;el.focus()};
  if(!(c.salary>0&&c.salary<1e8))return fail('请输入大于 0 且小于 1 亿元的月工资，最多两位小数。',salary);
  if(c.days.length!==mode())return fail('请选择 '+mode()+' 个休息日。',daysEl.firstChild);
  if(!c.start||!c.end)return fail('请填写完整的上下班时间。',c.start?end:start);
  if(!payroll.validate(c))return fail('上下班时间不能相同。',end);
  config=c;
  try{localStorage.setItem(key,JSON.stringify(config));storage=true}catch{storage=false}
  $('config').close();update();
  toast(storage?'设置已保存':'仅本次生效，浏览器未允许保存设置');
};
})();
