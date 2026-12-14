'use strict';
// Compact bitmap numerals keep the timer aligned as each second changes.
const digitShapes={
 '0':['3e','7f','63','63','63','63','63','63','7f','3e'],
 '1':['0c','1c','3c','0c','0c','0c','0c','0c','3f','3f'],
 '2':['3e','7f','63','03','0f','3e','78','60','7f','7f'],
 '3':['7e','7f','03','03','1e','1f','03','03','7f','7e'],
 '4':['06','0e','1e','36','66','7f','7f','06','06','06'],
 '5':['7f','7f','60','60','7e','7f','03','63','7f','3e'],
 '6':['1e','3e','70','60','7e','7f','63','63','7f','3e'],
 '7':['7f','7f','03','07','0e','1c','18','18','18','18'],
 '8':['3e','7f','63','63','3e','7f','63','63','7f','3e'],
 '9':['3e','7f','63','63','7f','3f','03','07','3e','3c'],
 '¥':['00','63','63','36','1c','3e','08','3e','08','08'],
 '.':['0','0','0','0','0','0','0','0','3','3'],
 ',':['0','0','0','0','0','0','0','0','3','3','2'],
 ':':['0','0','3','3','0','0','3','3','0','0'],
 '•':['0','0','0','6','f','f','6','0','0','0']
};
function pixelDigits(el,value,gold=false){
  if(el.dataset.digits===value)return;
  el.dataset.digits=value;
  let x=0,path='';
  for(const c of value){
    const width=c==='•'?4:'.,:'.includes(c)?2:7;
    const yen=c==='¥',unit=yen?.79:1;
    digitShapes[c].forEach((bits,y)=>{
      const row=parseInt(bits,16).toString(2).padStart(width,'0');
      for(const run of row.matchAll(/1+/g)){
        const w=run[0].length*unit;
        path+='M'+(x+run.index*unit)+' '+(yen?2.1+y*unit:y)+'h'+w+'v'+(unit+.013)+'h-'+w+'Z';
      }
    });
    x+=unit*width+(gold?1.45:1)+(yen?.32:0);
  }
  const w=x-(gold?1.45:1),id='paint-'+el.id;
  const size=gold?[-.5,-.6,w+1,11.6]:[0,0,w,10];
  el.innerHTML='<span class="sr">'+value+'</span><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="'+size.join(' ')+'" preserveAspectRatio="xMidYMid meet">'+(gold?
    '<defs><linearGradient id="'+id+'" x2="0%" y2="100%"><stop stop-color="#fff7ae"/><stop offset=".14" stop-color="#fff7ae"/><stop offset=".14" stop-color="#ffdc49"/><stop offset=".53" stop-color="#ffdc49"/><stop offset=".53" stop-color="#ffc236"/><stop offset=".84" stop-color="#ffc236"/><stop offset=".84" stop-color="#ff9d27"/></linearGradient></defs><path d="'+path+'" fill="#27304a" stroke="#22283e" stroke-width="1" transform="translate(0 .5)"/><path d="'+path+'" paint-order="stroke fill" stroke="#22283e" stroke-width=".98" fill="url(#'+id+')"/>':'<path d="'+path+'" fill="#232a41"/>')+'</svg>';
}
const ink='#22283e',milk='#fffcf3',navy='#393e57',rose='#ff9391',sun='#ffcc38';
function pen(canvas){
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
  const box=(x,y,w,h,c=ink)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  function line(x,y,X,Y,c=ink,w=1){
    const dx=X-x,dy=Y-y,n=Math.max(Math.abs(dx),Math.abs(dy),1);
    for(let i=0;i<=n;i++)box(Math.round(x+dx*i/n),Math.round(y+dy*i/n),w,w,c);
  }
  function oval(x,y,rx,ry,c=ink){
    for(let i=-ry;i<=ry;i++){
      const s=Math.round(Math.sqrt(1-(i/(ry+.35))**2)*rx);
      box(x-s,y+i,s*2+1,1,c);
    }
  }
  function rect(x,y,w,h,r,c=ink){
    box(x+r,y,w-2*r,h,c);box(x,y+r,w,h-2*r,c);
    if(r>1)box(x+1,y+1,w-2,h-2,c);
  }
  function sprite(x,y,rows,palette){
    rows.forEach((s,j)=>Array.from(s).forEach((k,i)=>{if(palette[k])box(x+i,y+j,1,1,palette[k])}));
  }
  return {ctx,box,line,oval,rect,sprite};
}
const canvas=id=>document.getElementById(id);
function wordmark(){
  const {box,line}=pen(canvas('wordmark'));
  let origin=0;
  function glyph(strokes){
    for(const [x,y,w,h] of strokes)box(origin+x,y,w,h);
    origin+=31;
  }
  glyph([[5,1,4,4],[4,4,4,4],[2,7,4,3],[0,9,4,3],[6,5,19,4],[12,0,4,28],[0,14,27,4]]);
  glyph([[2,1,21,4],[19,4,4,4],[18,8,4,5],[5,7,4,4],[4,11,4,4],[4,12,23,4],[23,15,4,5],[22,20,4,6],[16,24,9,4],[0,19,20,4]]);
  // 计
  glyph([[2,0,4,3],[4,2,4,3],[6,4,3,3],[0,9,8,4],[4,12,4,15],[7,21,3,4],[9,19,3,4],[10,10,17,4],[16,0,4,28]]);
  // 算
  glyph([[3,0,4,3],[2,2,11,2],[0,4,4,2],[7,4,3,2],[16,0,4,3],[15,2,12,2],[13,4,4,2],[21,4,3,2],
    [3,7,21,2],[3,7,3,13],[21,7,3,13],[6,10,15,2],[6,13,15,2],[3,17,21,2],[0,21,27,3],[7,19,4,6],[6,24,4,2],[3,26,5,2],[17,19,4,9]]);
  const squares=[];
  for(const x of [1,16])for(const y of [0,19])squares.push([x,y,10,3],[x,y+6,10,3],[x,y,3,9],[x+7,y,3,9]);
  glyph([...squares,[12,8,4,4],[0,11,27,3],[9,14,5,2],[6,15,5,2],[1,16,6,2],[14,14,5,2],[17,15,5,2],[21,16,6,2],[20,9,3,2]]);
}
function cowFace(target,sleep=false){
  const {box,oval,rect,line,sprite}=pen(target);
  const pink='#ffb0a7',shadow='#c7cbdb',dark='#464962';
  for(const side of [0,1]){
    const mirror=x=>side?42-x:x;
    const X=mirror(6);
    oval(X,12,6,5);oval(X,12,4,3,dark);oval(X,13,3,2,rose);box(X-1,13,3,2,'#dc6b7f');
    const horn=['..###......','.##y##.....','.##yy#.....','.##yy##....','.##yyy##...','.##yyyo###.','..#yooo###.','..##oo##...','...####....'];
    sprite(side?26:6,0,side?horn.map(s=>[...s].reverse().join('')):horn,{'#':ink,y:'#ffe294',o:'#eea150'});
  }
  rect(11,4,21,30,4);rect(8,6,27,26,4);rect(6,10,31,21,4);rect(5,15,33,14,3);
  rect(12,6,19,26,3,milk);rect(10,8,23,22,2,milk);rect(8,11,27,18,3,milk);rect(7,16,29,11,2,milk);
  box(8,25,27,3,shadow);box(10,28,23,2,shadow);box(12,30,19,2,shadow);
  box(7,21,1,5,shadow);box(35,21,1,5,shadow);
  rect(10,7,8,6,2,navy);box(12,5,7,5,navy);box(9,10,5,5,navy);box(8,12,4,5,navy);
  box(8,11,1,4);box(10,7,2,1);box(12,5,2,1);
  rect(26,10,8,5,2,navy);box(29,9,3,3,navy);box(29,13,6,3,navy);
  for(const x of [14,28]){
    if(sleep){
      line(x-2,18,x,16,ink,2);line(x,16,x+2,18,ink,2);
    }else{
      rect(x-1,15,3,5,1);box(x,16,1,1,'white');
    }
    box(x+(x<20?-5:1),20,5,2,rose);
  }
  rect(11,21,21,12,4);rect(10,23,23,8,2);rect(13,23,17,8,2,pink);rect(12,24,19,6,2,pink);
  box(14,29,15,2,'#f78787');box(12,27,2,2,'#f78787');
  box(15,23,5,1,'#ffe0cb');box(16,25,2,3);box(25,25,2,3);
  box(20,32,3,1);
}
function coinArt(target){
  const {oval,box}=pen(target);
  oval(8,9,8,8);oval(10,9,7,8);oval(9,9,7,7,'#dd7621');oval(8,9,6,7,sun);
  oval(8,9,5,6,'#fff296');oval(8,9,4,5,'#de7724');oval(9,10,4,5,sun);box(7,6,2,7,'#fff695');box(9,6,1,6,'#d5701f');box(4,4,3,1,'white');
}
function clockArt(){
  const {box,oval,line,sprite}=pen(canvas('clock'));
  const red='#ff5c55',darkRed='#bb3846';
  box(17,3,6,3);box(19,6,2,4);
  for(const s of [-1,1]){
    let x=20+s*11;
    line(x,30,x+s*2,36,ink,3);
    line(x,7,x-s*4,13,ink,3);
    oval(x,8,7,6);oval(x,8,5,4,red);box(x-3,6,4,1,'#ffedb5');
    line(x-s*6,4,x+s*5,12,ink,2);
    for(let i=0;i<5;i++)line(x-s*5,6+i,x+s*2,11+i,'#fffdf3',2);
    line(x-s*6,4,x+s*5,12,ink,2);
  }
  oval(20,21,16,16);oval(20,21,14,14,darkRed);oval(20,20,14,13,red);
  oval(20,21,12,12);oval(20,21,11,11,'#d4dce6');oval(20,22,11,10,'#fff9de');
  for(const [x,y] of [[19,11],[28,20],[10,20],[19,29]])box(x,y,2,2,navy);
  line(20,20,20,15,ink,2);line(20,20,24,23,ink,2);
  oval(20,21,2,2);box(20,20,2,2,red);
  box(10,11,3,1,'#ffdb99');box(8,13,2,2,'#ffdb99');
}
function moneyArt(){
  const {box,rect,oval,line,sprite}=pen(canvas('bag'));
  const orange='#f7a131',lite='#ffef8a';
  sprite(10,1,['.......######........','......##yyyy##.......','..#####byyyybb######.','.##yyybbyyyybbyyyy##.','.##oyyybyyyybyyyyo##.','..##oyybyyyybyyyo##..','...##oybyyyyybyo##...','....##oyyyyyyyo##....','.....##ooooooo##.....'],{'#':ink,b:'#d98224',y:sun,o:orange});
  rect(12,9,16,5,2);box(14,11,12,1,'#e44936');
  const widths=[6,8,9,10,11,12,13,14,14,15,15,16,16,16,17,17,17,17,17,17,16,16,15,14,12,9];
  widths.forEach((w,i)=>{
    const y=13+i;box(20-w,y,2*w+1,1);
    if(i>0&&i<24){
      box(22-w,y,2*w-3,1,orange);
      if(i<21)box(22-w,y,2*w-4-(i>11?2:0),1,sun);
    }
  });
  line(15,16,10,21,lite,2);box(9,22,2,3,lite);box(7,26,2,3,lite);
  box(28,28,3,3,orange);box(27,31,3,2,orange);
  sprite(15,18,['##.......##','###.....###','.###...###.','..###.###..','...#####...','.#########.','.#########.','....###....','.#########.','.#########.','....###....','....###....','....###....'],{'#':'#743e2f'});
}
function drawDesk(state,variation){
  const target=canvas('scene'),{ctx,box,rect,line,oval,sprite}=pen(target);
  ctx.clearRect(0,0,130,80);
  const happy=state==='rest'||state==='after',edge='#2b2b40',wood='#ce7146',desk='#ffbf72',light='#fff8c8';
  const shine=(x,y,s=1)=>{
    box(x-s*3,y,s*7,s,'#f49820');box(x,y-3*s,s,s*7,'#f49820');
    box(x-s,y-s,3*s,3*s,'#ffc52e');box(x,y,s,s,'#fff594');
  };
  // Office chair, shirt and bell.
  rect(33,29,45,37,5);rect(35,31,41,32,4,'#58688c');rect(35,33,38,28,3,'#8093b4');box(36,36,2,13,'#aec4df');
  rect(40,43,38,24,7);rect(42,45,34,20,5,'#96cbf2');
  line(48,48,56,57,ink,2);line(65,48,59,56,ink,2);
  line(47,49,54,55,milk,3);line(64,49,60,55,milk,3);
  rect(55,52,7,11,1);box(57,53,3,10,'#fe6e58');
  rect(36,54,16,11,4);rect(38,56,12,7,3,'#addaff');
  // Little worker and laptop.
  ctx.drawImage(canvas('heroFace'+(happy?1:0)),26,4,63,53);
  // Solid wooden desktop.
  rect(5,74,119,4,2,'#d7cab2');rect(8,77,113,2,1,'#ebe5d4');
  rect(4,61,122,14,3,edge);box(6,63,118,10,wood);box(6,63,118,5,desk);box(6,63,118,1,light);
  box(6,68,118,1,'#894038');box(7,69,116,1,'#f6a35f');
  for(const [x,y,w] of [[10,71,10],[24,71,3],[58,72,15],[90,71,7],[101,71,3],[113,72,8],[26,66,8],[53,66,14],[98,66,12]])box(x,y,w,1,'#aa503c');
  for(const x of [9,118]){box(x,70,2,2,'#853e37');box(x,70,1,1,desk)}
  rect(43,58,12,8,3);rect(45,60,8,4,1,navy);box(47,60,3,1,'#647193');
  // Plant with leaves.
  function leaf(x,y,X,Y,c,h){
    line(x,y,X,Y,edge,5);line(x+1,y+1,X+1,Y+1,c,3);line(x+1,y+1,X+1,Y+1,h);
  }
  box(18,41,2,14);leaf(16,46,8,38,'#37b777','#83e57a');leaf(18,46,24,36,'#42b26e','#a2ee7d');
  leaf(17,39,15,31,'#55c263','#b2ed71');leaf(19,47,28,43,'#1e9862','#65dc74');leaf(15,47,6,45,'#2eb276','#83e591');
  rect(11,50,17,16,2);rect(13,52,13,12,1,'#ec7751');box(14,53,2,10,'#ffa472');box(24,55,2,9,'#bd5360');
  rect(9,49,21,7,1);box(11,51,17,3,'#ff9151');box(11,51,17,1,'#ffd07a');box(12,54,14,1,'#bc4e50');
  // Coffee mug with rising steam.
  rect(115,52,10,10,3);rect(117,54,6,6,2,'#b5d2e3');rect(118,55,4,4,1,'#fffdf3');
  rect(103,49,16,17,3);rect(105,51,12,13,2,'#cedbea');box(105,52,9,11,milk);box(105,51,12,2,'#9a5444');box(106,51,8,1,'#e5a275');
  box(108,56,2,3,rose);box(111,56,2,3,rose);box(109,58,3,2,rose);box(110,60,1,1,rose);
  for(const [x,y] of [[107,39],[113,36]]){
    let d=variation?-1:0;
    box(x,y+d,2,5,'#bac9d6');box(x+1,y+4+d,2,4,'#bac9d6');
  }
  rect(49,61,46,6,2);box(51,63,42,2,'#8795b2');box(52,63,25,1,'#e9f0ff');
  for(let j=0;j<27;j++){
    const x=64-Math.floor(j/5);
    box(x,39+j,40,1);
    if(j>1&&j<25){
      box(x+2,39+j,36,1,'#798aab');box(x+3,39+j,34,1,'#a7bad6');
      if(j<4)box(x+3,39+j,34,1,'#d8eafd');
      if(j===24)box(x+2,39+j,36,1,'#7787a7');
    }
  }
  sprite(76,49,['.###..###.','##########','##ww######','##########','.########.','..######..','...####...','....##....'],{'#':'#fffdf5',w:'#fffdf5'});
  // Coin and glints.
  ctx.drawImage(canvas('coin'),95,variation?10:12,15,15);
  shine(15,19,1);shine(118,29);shine(92,6);
  box(23,26,2,2,'#fca928');box(8,27,1,1,'#ffd040');
  if(!variation)shine(87,31);
}
function islandArt(){
  const {box,oval,line,rect}=pen(canvas('island'));
  const leaf='#2abe7a',lime='#8be561',shade='#159166';
  oval(37,12,8,8);oval(37,12,6,6,'#ff9d39');oval(37,11,6,5,'#ffe15d');
  box(34,8,4,1,'#fff9bb');box(29,18,17,1,'#ffab40');
  rect(1,30,48,7,3);rect(3,32,44,3,1,'#48ceed');box(9,36,28,2,'#179adc');box(4,33,6,1,milk);
  oval(24,30,19,5);oval(24,30,16,3,'#fbac4c');oval(24,29,14,2,'#ffe082');
  line(26,25,20,28,ink,2);line(26,26,32,29,ink,2);box(32,30,2,1,'#cc7642');
  for(let j=0;j<17;j++){
    const x=15+Math.floor(Math.sin(j/11)*8);
    box(x,12+j,7,1);box(x+2,12+j,3,1,j%4===0?'#ab573d':'#ef9950');
  }
  const frond=(x,y,dx,dy,c)=>{
    for(let j=0;j<2;j++){
      let s=j?3:6;
      line(15+j,10+j,x+j,y+j,j?c:ink,s);
      line(x+j,y+j,dx+j,dy+j,j?c:ink,s);
    }
  };
  frond(9,9,4,15,leaf);frond(20,10,24,16,shade);
  frond(11,4,5,4,lime);frond(21,3,27,4,leaf);
  frond(12,15,12,20,leaf);
  oval(17,13,3,3);oval(17,13,1,1,'#ec9657');
  oval(21,12,3,3);oval(21,12,1,1,'#b4704b');
  box(10,34,7,1,'#fff4bc');box(31,34,6,1,'#fff4bc');
}
wordmark();cowFace(canvas('cow'));coinArt(canvas('coin'));clockArt();moneyArt();islandArt();
for(let i=0;i<2;i++){
  const face=document.createElement('canvas');
  face.width=43;face.height=36;face.id='heroFace'+i;
  face.hidden=true;document.body.append(face);cowFace(face,i===1);
}
pen(canvas('gear')).sprite(0,0,[
'......####......','......####......','..##.######.##..','.##############.','..############..','..####....####..','#####......#####','#####......#####','#####......#####','#####......#####','..####....####..','..############..','.##############.','..##.######.##..','......####......','......####......'
],{'#':ink});
document.querySelector('link[rel=icon]').href=canvas('cow').toDataURL();
