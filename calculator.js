'use strict';
const payroll=(()=>{
  const minutes=s=>{const [h,m]=s.split(':').map(Number);return h*60+m};
  function validate(c){
    if(!c || !(typeof c.salary==='number'&&c.salary>=0.01&&c.salary<100000000))return false;
    if(![c.start,c.end].every(s=>/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s))||c.start===c.end)return false;
    return Array.isArray(c.days)&&[1,2].includes(c.days.length)&&new Set(c.days).size===c.days.length&&c.days.every(n=>Number.isInteger(n)&&n>=0&&n<=6);
  }
  function month(date,days) {
    const cursor=new Date(date.getFullYear(),date.getMonth(),1,12);
    let count=0;
    while(cursor.getMonth()===date.getMonth()){
      if(!days.includes(cursor.getDay()))count++;
      cursor.setDate(cursor.getDate()+1);
    }
    return count;
  }
  function calculate(config,now){
    const {salary,start,end,days}=config, from=minutes(start),to=minutes(end);
    const overnight=to<from;
    const dateAt=(offset,t)=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+offset,Math.floor(t/60),t%60);
    const carry=overnight && now<dateAt(0,to) && !days.includes(dateAt(-1,from).getDay());
    const begin=dateAt(carry?-1:0,from), finish=dateAt(overnight&&!carry?1:0,to);
    const workdays=month(begin,days), daily=salary/workdays;
    const rest=days.includes(begin.getDay());
    const state=rest?'rest':now<begin?'before':now>=finish?'after':'working';
    const ratio=rest?0:Math.min(1,Math.max(0,(now-begin)/(finish-begin)));
    const remaining=rest?0:Math.max(0,Math.ceil((finish-now)/1000));
    return {state,workdays,ratio,earned:daily*ratio,daily,remaining,begin,finish,overnight,carry};
  }
  function formatClock(seconds){
    return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
  }
  function retirement(profile,now=new Date()){
    if(!profile)return null;
    const {year,month,base}=profile;
    if(!Number.isInteger(year)||year<1900||year>now.getFullYear()||
      !Number.isInteger(month)||month<1||month>12||![50,55,60].includes(base))return null;
    const birth=year*12+month-1;
    if(birth>now.getFullYear()*12+now.getMonth())return null;
    // Original statutory retirement month relative to January 2025, zero based.
    const offset=birth+base*12-2025*12;
    const step=base===50?2:4, cap=base===50?60:36;
    const extra=Math.min(cap,Math.max(0,Math.floor(offset/step)+1));
    const age=base*12+extra;
    const target=birth+age;
    const y=Math.floor(target/12), m=target%12;
    // Convert local calendar dates to day indices so DST never adds a day.
    const today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
    const end=Date.UTC(y,m,1);
    const days=Math.max(0,(end-today)/86400000);
    // Count whole calendar years first, then days since the last anniversary.
    const anniversary=year=>Date.UTC(year,now.getMonth(),now.getDate());
    const lastYear=anniversary(y)>end?y-1:y;
    const remainingYears=Math.max(0,lastYear-now.getFullYear());
    const remainingDays=remainingYears?(end-anniversary(lastYear))/86400000:days;
    return {year:y,month:m+1,years:Math.floor(age/12),months:age%12,days,remainingYears,remainingDays};
  }
  return {validate,calculate,formatClock,month,retirement};
})();
if(typeof module==='object')module.exports=payroll;
