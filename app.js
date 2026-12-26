const el=id=>document.getElementById(id),q=el('q'),modal=el('detail'),groups=['全部','基础电路','三极管与 MOSFET','开关电源','电源管理与保护','系统监控与保护','进阶应用'],cat=i=>[14,28,49,70,91,100].findIndex(n=>i<n)+1,num=i=>String(i+1).padStart(3,'0'),icon=d=>'<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>',mark=icon('M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z')
const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)],post=el('post'),group=el('group'),view=el('viewer'),fav=el('fav')
let i=0,only=false,desc=false,saved=new Set(),seq=0
try{saved=new Set(JSON.parse(localStorage.cubeFav||'[]'))}catch{}
group.innerHTML=groups.map((x,n)=>'<option value="'+n+'">'+x+'</option>').join('')
const norm=x=>x.toLowerCase().replace(/\s/g,'')
function render(){
 let qv=norm(q.value),ids=data.map((_,k)=>k).filter(k=>(!only||saved.has(k))&&(!+group.value||cat(k)==group.value)&&(/^(第)?\d{1,3}集?$/.test(qv)?k+1===+qv.replace(/\D/g,''):norm(data[k].join('')).includes(qv)))
 if(desc)ids.reverse()
 el('label').textContent=(only?'我的收藏':'文章目录')+' · '+ids.length
 el('order').textContent=desc?'倒序 ↑':'正序 ↓'
 fav.innerHTML=mark+(only?'全部文章':'我的收藏')
 el('list').innerHTML=ids.map(k=>'<a class="'+(k===i?'active':'')+'" href="#ep-'+num(k)+'"><span>'+num(k)+'</span>'+data[k][0]+'</a>').join('')||'<p>'+(only?'没有匹配的收藏':'没有匹配的文章')+'</p><button id="clear">显示全部文章</button>'
 if(el('clear'))el('clear').onclick=()=>{only=false;q.value='';group.value=0;render()}
}
q.oninput=group.onchange=render
el('order').onclick=()=>{desc=!desc;render()}
function hide(){all('aside').forEach(e=>e.classList.remove('open'))}
function drawer(id){let open=el(id).classList.contains('open');hide();if(!open)el(id).classList.add('open')}
fav.onclick=()=>{only=!only;q.value='';group.value=0;hide();if(innerWidth<=800)drawer('side');el('side').scrollTop=0;render()}
el('catalog').onclick=()=>drawer('side')
el('contents').onclick=()=>drawer('right')
el('list').onclick=hide
el('top').onclick=()=>{hide();scrollTo(0,0)}
document.onkeydown=e=>{if(e.key=='Escape')hide()}
function star(){el('save').innerHTML=mark+(saved.has(i)?'已收藏':'收藏');el('save').className=saved.has(i)?'on':''}
let heads=[]
function highlight(){
 let active=Math.max(0,heads.findLastIndex(h=>h.getBoundingClientRect().top<150))
 all('#toc button').forEach((b,k)=>b.classList.toggle('active',k===active))
}
window.addEventListener('scroll',highlight,{passive:true})
async function loadPost(){
 hide();let token=++seq;i=Math.max(0,Math.min(99,(Number(location.hash.slice(4))||1)-1));if(!Number.isInteger(i))i=0
 const [title,lead,design,note]=data[i]
 render();const a=$('#list .active');if(a)el('side').scrollTop=a.offsetTop-220
 document.title=title+' · Cube电路局'
 let res=await fetch('posts/'+num(i)+'.html');let html=await res.text();if(token!==seq)return
 let link=(k,txt)=>data[k]?'<a href="#ep-'+num(k)+'">'+txt+'<br>'+data[k][0]+'</a>':'<span></span>'
 post.innerHTML='<div class="meta"><strong>第 '+num(i)+' 集</strong> / '+groups[cat(i)]+'<button id="save"></button></div><h1>'+title+'</h1><p class="lead">'+lead+'</p><div class="tags"></div>'+html+'<h2>设计小结</h2><p>'+design+'</p><p>'+note+'</p><footer>'+link(i-1,'← 上一篇')+link(i+1,'下一篇 →')+'</footer>'
 star();el('save').onclick=()=>{saved.has(i)?saved.delete(i):saved.add(i);try{localStorage.cubeFav=JSON.stringify([...saved])}catch{}star();render()}
 all('.lab',post).forEach(initCalc);all('.data-chart',post).forEach(initChart)
 heads=all('h2',post)
 function jump(target,label,root){if(!target)return;let b=document.createElement('button');b.textContent=label;b.onclick=()=>{hide();target.scrollIntoView()};root.append(b)}
 el('toc').replaceChildren();heads.forEach(h=>jump(h,h.textContent,el('toc')))
 jump($('.diagram'),'示意图 ↓',$('.tags'));jump($('.eq'),'计算公式 ↓',$('.tags'));jump($('.lab')?.previousElementSibling,'计算器 ↓',$('.tags'))
 scrollTo(0,0);highlight()
}
post.onclick=e=>{hide();const img=e.target.closest('.zoom')?.querySelector('img');if(img){view.className='';$('img',view).src=img.src;view.showModal()}}
view.onclick=e=>{if(e.target.tagName==='IMG')view.classList.toggle('big');else view.close()}
window.onhashchange=loadPost;loadPost()
