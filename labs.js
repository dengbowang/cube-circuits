const fmt=(n,d=2)=>Number(n).toFixed(d);
const NS='http://www.w3.org/2000/svg';
function sx(tag,opts={},text){
 const e=document.createElementNS(NS,tag);
 for(const [k,v] of Object.entries(opts))e.setAttribute(k,v);
 if(text!=null)e.textContent=text;
 return e;
}
function node(tag,txt){
 const e=document.createElement(tag);if(txt!=null)e.textContent=txt;return e;
}
const line=(x1,y1,x2,y2,styles={})=>sx('line',{x1,y1,x2,y2,...styles});
const letter=(x,y,t,extra={})=>sx('text',{x,y,fill:'#243b53','font-size':15,...extra},t);
function plotBase(label,xlabel){
 const svg=sx('svg',{viewBox:'0 0 600 245',role:'img','aria-label':label});
 svg.append(sx('rect',{x:0,y:0,width:600,height:245,fill:'#fff',rx:8}));
 svg.append(line(56,199,568,199,{stroke:'#355571'}),line(56,20,56,199,{stroke:'#355571'}),letter(310,231,xlabel,{'text-anchor':'middle'}));
 return svg;
}
function rcPlot(box,end,vc,v,t,y){
 const s=plotBase('RC 理论电压曲线','时间（ms）');
 const xp=x=>56+512*x/end, yp=y=>199-179*y/v;
 const data=Array.from({length:121},(_,i)=>{const x=end*i/120;return `${xp(x)},${yp(vc(x))}`;});
 for (let i=0;i<=4;i++){
  const X=end*i/4, Y=v*i/4;
  s.append(letter(xp(X),218,fmt(X,end<10?2:0),{'text-anchor':'middle'}),letter(48,yp(Y)+5,fmt(Y,2),{'text-anchor':'end'}));
 }
 s.append(sx('polyline',{points:data.join(' '),fill:'none',stroke:'#00788f','stroke-width':3}));
 s.append(line(xp(t),199,xp(t),yp(y),{stroke:'#a56004','stroke-dasharray':'4 4'}),
  sx('circle',{cx:xp(t),cy:yp(y),r:6,fill:'#be6707'}));
 box.replaceChildren(s);
}
const calculators={
 5:({v,r1,r2,rl})=>{const r=rl?r2*rl/(r2+rl):r2,y=v*r/(r+r1);return `输出 ${fmt(y,3)} V · R₁ 电流 ${fmt((v-y)/r1,3)} mA · R₂ 电流 ${fmt(y/r2,3)} mA · 负载电流 ${fmt(rl?y/rl:0,3)} mA`;},
 6:({v,vf,i})=>v<=vf?'供电不高于假设的 LED 正向压降，不能按此模型达到目标电流。':`阻值 ${fmt(1000*(v-vf)/i)} Ω · 电阻功耗 ${fmt((v-vf)*i)} mW`,
 7:({v,r,c,t,mode},f)=>{const tau=r*c, vc=x=>mode?v*Math.exp(-x/tau):v*-Math.expm1(-x/tau), y=vc(t);rcPlot($('.rc-plot',f),Math.max(tau*5,t),vc,v,t,y);return `τ = ${fmt(tau,3)} ms · 所选时刻电压 ${fmt(y,3)} V`;},
 8:({r,c,f})=>{const fc=1e6/(2*Math.PI*r*c), a=1/Math.hypot(1,f/fc);return `截止频率 ${fmt(fc)} Hz · 幅度 ${fmt(a,3)} 倍（${fmt(20*Math.log10(a))} dB）`;},
 53:({i,vf,r})=>`二极管 ${fmt(i*vf,3)} W · MOSFET ${fmt(i*i*r/1000,3)} W`,
 71:({i,t,c,r})=>`电容放电 ${fmt(1000*i*t/c)} mV · ESR 跌落 ${fmt(i*r)} mV · 合计 ${fmt(1000*i*t/c+i*r)} mV`,
 72:({c,hi,lo,v,i,eta})=>{if(hi<=lo)return '起始电压必须高于截止电压。';const E=c*(hi*hi-lo*lo)/2;return `可释放储能 ${fmt(E)} J · 保持 ${fmt(E*eta*10/(v*i))} s`;},
 82:({v,r,c,t})=>`直接接通 ${fmt(v/r,3)} A · 线性上升 ${fmt(c*v/(1000*t),3)} A`,
 85:({is,r,rs})=>{const v=is*r,i=v/rs;return `门限 ${fmt(v)} mV · 理论触发 ${fmt(i,3)} A · 采样功耗 ${fmt(i*i*rs)} mW`;},
 91:({c,tol,v,i,t})=>{const min=t*i/v,k=1-tol/100;return `理论保持 ${fmt(c*k*v/i)} ms · 最低有效容量 ${fmt(min,1)} μF · 仅计容差的最低标称容量 ${fmt(min/k,1)} μF`;}
};
function initCalc(card){
 const f=$('form',card), out=$('output',f), run=()=>{
  const inputs=all('input,select',f);
  if(inputs.some(x=>!x.checkValidity()||x.value==='')){out.textContent='请在允许范围内输入参数。';return;}
  const x=Object.fromEntries(inputs.map(el=>[el.name,+el.value]));
  out.textContent=calculators[+card.dataset.lab](x,f);
 };
 f.addEventListener('input',run);f.addEventListener('reset',()=>setTimeout(run,0));
 f.addEventListener('submit',e=>{e.preventDefault();run();});run();
}
const C=['#00788f','#ad4a14','#7153a4','#28713f','#4465a4','#863752'];
function initChart(f){
 const c=JSON.parse(f.dataset.chart), rows=c.data, ss=c.series;
 if(!rows.length||!ss.length)return;
 const k=c.xKey;
 const values=rows.flatMap(o=>ss.map(s=>o[s.dataKey])).filter(v=>typeof v==='number'&&Number.isFinite(v));
 if(!values.length)return;
 let ymin=Math.min(c.yAxisMin??0,c.chartType==='bar'?0:Infinity,...values),ymax=Math.max(c.yAxisMax??0,...values);
 if(ymax===ymin)ymax=ymin+1;
 const nums=rows.map(o=>Number(o[k]));
 const continuous=c.chartType!=='bar'&&nums.every((x,i)=>Number.isFinite(x)&&(!i||x>nums[i-1]))&&nums.length>1;
 const xs=rows.map((o,i)=>continuous?68+485*(nums[i]-nums[0])/(nums.at(-1)-nums[0]):68+485*(i+.5)/rows.length);
 const yp=v=>199-(v-ymin)*174/(ymax-ymin);
 const s=plotBase(c.meta?.title??'原文图表',c.xAxisLabel??k);
 const xText=(x,y,val)=>letter(x,y,val,{'text-anchor':'middle','font-size':14});
 for(let i=0;i<=4;i++){
  const v=ymin+i*(ymax-ymin)/4, y=yp(v);
  s.append(line(56,y,568,y,{stroke:'#e5eef4'}),letter(50,y+4,Number(v.toPrecision(3)),{'text-anchor':'end','font-size':13}));
 }
 rows.forEach((o,i)=>{if(rows.length<9||i===0||i===rows.length-1||i%Math.ceil(rows.length/6)===0)
  s.append(xText(xs[i],217,String(o[k]).slice(0,11)));});
 ss.forEach((d,j)=>{
  const color=C[j%C.length], key=d.dataKey;
  if(c.chartType==='bar'){
   const group=485/rows.length*.8,bw=group/ss.length;
   rows.forEach((o,i)=>{
    if(typeof o[key]!=='number')return;
    s.append(sx('rect',{x:xs[i]-group/2+j*bw,y:Math.min(yp(0),yp(o[key])),width:Math.max(1,bw-1),height:Math.abs(yp(0)-yp(o[key])),fill:color}));
   });
  }else{
   let segment=[];
   const draw=()=>{if(segment.length)s.append(sx('polyline',{points:segment.join(' '),stroke:color,'stroke-width':3,fill:'none'}));segment=[];};
   rows.forEach((o,i)=>{if(typeof o[key]==='number')segment.push(`${xs[i]},${yp(o[key])}`);else draw();});draw();
  }
 });
 const marker=line(xs[0],19,xs[0],200,{stroke:'#152b45','stroke-dasharray':'4 4','stroke-width':2});s.append(marker);
 const under=$('details',f), ctrl=node('label','选择图上的点　'), inv=node('input'), read=node('div');
 ctrl.className='chart-control';inv.type='range';inv.min=0;inv.max=rows.length-1;inv.step=1;inv.value=0;inv.setAttribute('aria-label','选择图表采样点');
 read.className='readout';read.setAttribute('aria-live','polite');ctrl.append(inv);
 const update=()=>{const i=+inv.value;marker.setAttribute('x1',xs[i]);marker.setAttribute('x2',xs[i]);
  read.textContent=`${c.xAxisLabel??k}：${rows[i][k]} ｜ `+ss.map(d=>`${d.label??d.dataKey}：${rows[i][d.dataKey]??'—'}${rows[i][d.dataKey]==null?'':d.valueSuffix??''}`).join(' · ');
  inv.setAttribute('aria-valuetext',String(rows[i][k]));
 };
 s.addEventListener('pointerdown',e=>{const b=s.getBoundingClientRect(), x=(e.clientX-b.left)*600/b.width;
  inv.value=xs.reduce((best,v,i)=>Math.abs(x-v)<Math.abs(x-xs[best])?i:best,0);update();});
 inv.addEventListener('input',update);under.before(s,ctrl,read);update();
}
