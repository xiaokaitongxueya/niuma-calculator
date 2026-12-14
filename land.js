'use strict';
(()=>{
const land=canvas('land');
let prev='';
function landscape(){
  const device=land.getBoundingClientRect();
  const unit=Math.max(2,Math.min(5,Math.round(device.width/390)));
  const W=Math.ceil(device.width/unit),H=Math.ceil(device.height/unit);
  if(prev===W+'x'+H)return;
  prev=W+'x'+H;land.width=W;land.height=H;
  const {ctx,box,line,oval,rect,sprite}=pen(land);
  let seed=123456;
  const rand=(n=1)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
  const sky=ctx.createLinearGradient(0,0,0,.8*H);
  sky.addColorStop(0,'#81cafa');sky.addColorStop(.59,'#b5e9ff');sky.addColorStop(1,'#eff9ec');
  box(0,0,W,H,sky);
  function cloud(cx,y,w){
    const size=w/64;
    const puff=[[8,3,8,3],[17,6,9,6],[23,9,8,7],[34,12,10,11],[42,10,8,8],[48,7,5,5],[55,4,6,4],[60,2,4,2]];
    for(let j=0;j<3;j++){
      let col=['#97d8f8','#dcf4ff','#fffef6'][j],b=y-j*2;
      for(const [x,h,rx,ry] of puff){
        const left=Math.round(cx+(x-32)*size),height=Math.round(b-(h-j*.7)*size);
        const a=Math.round(rx*size),d=Math.round(ry*size);
        oval(left,height,a,d,col);box(left-a,height,2*a+1,b-height,col);
      }
      box(Math.round(cx-w/2),b-1,w,2,col);
    }
    box(cx-Math.round(w*.42),y+2,Math.round(w*.55),1,'#e4f8ff');
    box(cx+Math.round(w*.53),y-4,Math.ceil(w*.14),1,'#fffef8');
    box(cx-Math.round(w*.65),y-5,Math.ceil(w*.13),2,'#e3f7ff');
  }
  const small=W<280;
  const cl=(x,y,width)=>cloud(Math.round(x*W),Math.round(y*H),Math.round((small?.67:1)*width));
  cl(.02,.23,74);cl(.21,.067,36);cl(.42,.33,60);cl(.91,.19,68);cl(.98,.41,48);cl(.11,.47,56);cl(.7,.53,84);
  for(let i=0;i<18;i++){
    let x=rand(W),y=rand(Math.floor(H*.56))+10;
    if(rand(4)==0){box(x-1,y,3,1,'#e9fbff');box(x,y-1,1,3,'#e9fbff')}
    else box(x,y,rand(7)+1,1,'#ffffff72');
  }
  function bird(x,y){
    sprite(Math.floor(W*x),Math.floor(H*y),['##.....##','..##.##..','....#....'],{'#':'#5298c2'});
  }
  bird(.105,.29);bird(.142,.26);bird(.89,.35);
  // Layered hills, their ridges and patches of leafy forest.
  for(let i=0;i<3;i++){
    const colors=[['#94d5df','#83c7da','#b2e7e6'],['#74caca','#62bdc5','#92dcd3'],['#65c1a1','#51b9a1','#85d7ae']][i];
    for(let x=0;x<W;x++){
      const y=Math.round((.638+.072*i+.05*Math.sin((x+55*i)/23)+.024*Math.cos(x/12+i*2)+.01*Math.sin(x/5.1))*H);
      box(x,y,1,H-y,colors[0]);box(x,y+rand(3)+4,1,H-y,colors[1]);
      box(x,y,1,2,colors[2]);
      if(i===2&&rand(5)===0)oval(x,y+4,3,6,colors[0]);
    }
  }
  for(let x=-2;x<W+8;x+=rand(5)+3){
    let y=Math.round(H*(.792+.03*Math.sin(x/26))),r=rand(4)+3;
    oval(x,y,r,r+3,'#48af92');oval(x,y-2,r,r,'#74d59f');
  }
  const ground=(x)=>Math.round(H*(.86+.018*Math.cos(x/19)+.019*Math.sin(x/46)));
  for(let x=0;x<W;x++){
    const y=ground(x);
    box(x,y-6,1,H-y+6,'#6dc568');box(x,y-4,1,H-y+4,'#abe574');box(x,y+1,1,H-y,'#8bd45f');box(x,y+8+rand(2),1,H-y,'#80cd55');
    if(rand(3)===0)box(x,y+rand(7),rand(4)+1,1,'#cbf082');
  }
  function fence(x,n,y){
    for(let j of [0,6]){
      box(x,y+j,n,5,'#825549');box(x,y+j+1,n,3,'#eaa961');box(x,y+j+1,n,1,'#ffe59c');
    }
    for(let i=x;i<x+n;i+=15){
      rect(i,y-5,7,20,2,'#895445');box(i+1,y-4,5,18,'#e8a35a');box(i+1,y-3,2,17,'#ffce7b');
      box(i+2,y-4,3,1,'#ffeaa2');box(i+3,y+1,1,2,'#976044');box(i+3,y+8,1,2,'#976044');
    }
  }
  const edge=Math.round(H*.855);
  fence(2,Math.round(W*.28),edge-9);fence(Math.round(W*.72),Math.round(W*.28),edge-9);
  function tree(x,y,r){
    const trunk=Math.round(r/4);
    rect(x-trunk,y-r-3,trunk*2,2*r+3,2,'#805345');box(x-trunk+1,y-r,trunk*2-2,r*2+1,'#ab7046');
    box(x-trunk+1,y-3,2,r+3,'#da9157');box(x-trunk-3,y+r-1,trunk*2+6,2,'#8e6540');
    function puff(dx,dy,r1){
      let a=Math.round(r*r1),xx=x+Math.round(dx*r),yy=y+Math.round(dy*r);
      oval(xx,yy,a,a,'#379771');oval(xx,yy-2,a-1,a-1,'#48b66a');oval(xx-1,yy-4,a-2,a-3,'#73cf57');
      oval(xx-2,yy-Math.floor(a*.6),Math.floor(a*.55),Math.floor(a*.28),'#9ee360');
      for(let i=0;i<16;i++){
        let X=xx+rand(a*1.4)-Math.floor(a*.7),Y=yy+rand(a)-a+1;
        box(X,Y,2,1,rand(2)?'#92dd59':'#64c858');
      }
    }
    puff(-.7,-.3,.7);puff(.7,-.26,.68);puff(0,-.5,.99);puff(-.45,-1.06,.75);puff(.45,-1,.72);puff(0,-1.49,.68);
  }
  tree(W-4,edge-17,Math.min(26,Math.round(H*.098)));
  tree(3,edge-13,Math.min(22,Math.round(H*.09)));
  for(let x=0;x<W;x++){
    for(let i=0;i<2;i++){
      const y=ground(x)+rand(Math.max(1,H-ground(x)));
      if(rand(4))continue;
      const c=['#68bd52','#a6e956','#b7ef66','#70bd48'][rand(4)];
      box(x,y,2,1,c);box(x-1,y-1,1,1,c);box(x+2,y-2,1,2,c);
    }
  }
  for(let k=0;k<2;k++){
    let right=k===1;
    for(let i=0;i<5;i++){
      let x=right?W-i*7:i*7,y=edge+6+rand(4),r=rand(5)+6;
      oval(x,y,r,r,'#288f62');oval(x,y-1,r-1,r-1,'#53bd54');oval(x,y-4,r-2,r-4,'#8dd949');
      box(x-2,y-5,3,1,'#d5f875');
    }
  }
  const flower=(x,y,c)=>{
    box(x,y+1,1,4,'#419754');box(x-2,y+2,2,1,'#419754');box(x+1,y+3,2,1,'#419754');
    box(x-2,y-1,5,2,c);box(x-1,y-2,2,4,c);box(x-1,y-1,2,2,'#ffad2e');
  };
  for(let x=rand(8);x<W;x+=rand(21)+11){
    let y=H-6-rand(Math.max(1,Math.floor(.094*H)));
    flower(x,y,['#fffcda','#fff88a','#fffde8','#ff9099'][rand(4)]);
    if(rand(2))flower(x+6,y-2,'#fffce2');
  }
}
new ResizeObserver(landscape).observe(document.body);
landscape();
})();
