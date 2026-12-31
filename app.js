'use strict'
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)], page=$('#page'), overlay=$('#overlay')
const icon=(s)=>'<i data-lucide="'+s+'"></i>', paint=()=>lucide.createIcons(), pad=n=>String(n).padStart(2,'0')
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(act,txt,cls='plain',attr='')=>'<button class="'+cls+'" data-act="'+act+'" '+attr+'>'+txt+'</button>'
const a=(r,t,cls='')=>'<a href="#'+r+'" class="'+cls+'">'+t+'</a>'
const c=n=>chapters[n-1], names=['低级视觉','中级视觉','高级视觉'], level=n=>names[Math.floor((n-1)/4)]
const navs={home:'课程正文',atlas:'课程目录',labs:'互动实验',quiz:'练习自测',guide:'速查手册',ppt:'课件库'}
const key='visionlab-cn-1'
let state={done:[],fav:[],answers:{},last:0,tab:0,place:{}},timer,player,route,params
try{Object.assign(state,JSON.parse(localStorage.getItem(key))||{})}catch{}
const persist=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{toast('浏览器未允许保存，进度仅在本次打开时有效')}}
function toast(s){$('#toast').textContent=s;$('#toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('show'),2300)}
function bookmark(id,cl=''){const on=state.fav.includes(id);return btn('fav:'+id,icon('bookmark'),'bm '+cl+(on?' on':''),'title="'+(on?'取消收藏':'加入收藏')+'" aria-pressed="'+on+'" aria-label="'+(on?'取消收藏':'加入收藏')+'"')}
const arrow=icon('arrow-right'), back=icon('chevron-left'), chevron=icon('chevron-right'), check=icon('check'), zap=icon('zap')
const math=(tex)=>'<div class="eq">'+katex.renderToString(tex,{throwOnError:false,displayMode:true,strict:false})+'</div>'
const wordsByName=new Map(words.map((w,i)=>[w[1].toLowerCase(),i]))
const re=new RegExp('(?<![A-Za-z0-9])('+words.map(w=>w[1]).sort((a,b)=>b.length-a.length).join('|')+')(?![A-Za-z0-9])','g')
function rich(t){return esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(re,x=>/^[QKV]$/.test(x)&&!(/查询|键的维|注意力|打分|参与加权|加权的|取回的内容/.test(t))?x:btn('term:'+wordsByName.get(x.toLowerCase()),x,'term','title="查看全称和读音"'))}
const jump=(n,j)=>a(unitLink(n,j),'回到讲解 '+arrow,'link')
function topblock(title,desc,up='课程目录',dest='atlas'){return '<div class="heading">'+a(dest,back+up,'link muted')+'<h1>'+title+'</h1><p>'+desc+'</p></div>'}
function filterBar(i){return '<div class="filters">'+['全部',...names].map((v,j)=>btn('filter:'+j,v,j===i?'selected':'')).join('')+'</div>'}
const pct=()=>state.done.length/12*100
function cards(){
$('#cards').innerHTML=chapters.filter(x=>!state.tab||level(x.n)===names[state.tab-1]).map(x=>{
 const n=x.n,dest=unitLink(n,0)
 return `<article class="card"><div class="cover"><img src="${photos[n-1]}" alt="${x.title}示例" class="ph ph${n}">${n>3?a(dest,'<span>'+x.title+'</span>','covergo'):''}${n<=3?'<div class="after"><canvas></canvas></div><div class="split">'+icon('chevrons-left-right')+'</div><input type="range" class="wipe" aria-label="左右拖动比较处理前后" min="5" max="95" value="52">':''}<b class="num">第 ${pad(n)} 讲</b>${bookmark('l-'+n)}</div>
 <a href="#${dest}" class="cardtext"><h3>${x.title}</h3><p>${x.q}</p><div class="meta">${icon('book-open')}${n===1?'上篇 · 成像　下篇 · 滤波':book[n].sections.length+' 节'}<i></i>阅读正文 ${arrow}</div></a></article>`
}).join('')
$$('.wipe').forEach(r=>{let parent=r.parentElement; r.oninput=()=>parent.style.setProperty('--pos',r.value+'%');const im=parent.querySelector('img');im.onload=()=>processPhoto(im,parent.querySelector('canvas'),Number(im.className.slice(5))); if(im.complete)im.onload()})
paint()
}
function processPhoto(im,cv,n){
let w=cv.width=im.naturalWidth,h=cv.height=im.naturalHeight,ctx=cv.getContext('2d')
if(n===1){ctx.filter='blur(5px)';ctx.drawImage(im,-6,-6,w+12,h+12);return}
ctx.drawImage(im,0,0)
try{
 let {data:d}=ctx.getImageData(0,0,w,h),y=Float32Array.from({length:w*h},(_,i)=>.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2]),o=ctx.createImageData(w,h)
 for(let i=0;i<y.length;i++){
  let g=n===2?Math.min(255,3*Math.hypot(y[i+1]-y[i-1],y[i+w]-y[i-w])):y[i]>122?255:0
  o.data.set([g,g,g,255],4*i)
 }
 ctx.putImageData(o,0,0)
}catch{cv.style.filter=n===2?'grayscale(1) contrast(1.6)':'grayscale(1) contrast(25)'}
}
function block(b){
 const [kind,t,d]=b
 if(kind==='=')return '<div class="formula">'+math(t)+'<p>'+rich(d)+'</p>'+btn('basics',icon('circle-help')+'查数学符号','help link')+'</div>'
 if(kind==='+')return '<div class="example"><h4>'+icon('lightbulb')+t+'</h4><p>'+rich(d)+'</p></div>'
 if(kind==='!')return '<div class="warning">'+rich(t)+'</div>'
 return '<p>'+rich(t)+'</p>'
}
function labview(x){return `<section class="lab panel" id="part-lab"><div class="over">${icon('flask-conical')}互动实验 · ${pad(x.n)}</div><h2>${x.lab}</h2><p>${x.task}</p><div id="lab"></div></section>`}
function labs(x){
 if(x){page.innerHTML=topblock(x.title,'调节参数，观察图像或数值的变化。','全部实验','labs')+labview(x)+'<div class="bottomline">'+a(unitLink(x.n,x.after-1),'学习原理 '+arrow,'primary')+a('labs/'+(x.n%12+1),'下一个实验 '+chevron,'secondary')+'</div>';initLab(x.n);return}
 page.innerHTML=topblock('互动实验','每讲一个实验，可以调节参数，观察图像或数值怎样变化。')+'<div class="cards">'+chapters.map(x=>a('labs/'+x.n,'<div class="mini"><img src="'+photos[x.n-1]+'" alt=""><span>实验 '+pad(x.n)+'</span></div><div class="cardtext"><h3>'+x.lab+'</h3><p>'+x.task+'</p><span class="link">打开实验 '+arrow+'</span></div>','card')).join('')+'</div>'
}
function exam(x){return `<div class="panel written"><div class="between">${btn('slide:'+x.n+':'+x.last,icon('presentation')+'第 '+x.n+' 讲 · '+(x.n===12?'课件延伸':'作业改编')+' · 第 '+x.last+' 页','link')}${bookmark('e-'+x.n,'border')}</div>
 <h3>${x.exam}</h3><details><summary>查看解题思路与步骤</summary><p>${rich(x.solution)}</p><pre>${esc(x.code.join('\n'))}</pre></details></div>`}
const allQuestions=chapters.flatMap(x=>x.quiz.map((q,j)=>x.n+'-'+j))
const wrong=()=>allQuestions.filter(id=>state.answers[id]>0)
function question(id,hide=false){
 const [n,j]=id.split('-').map(Number),q=c(n).quiz[j],v=state.answers[id],hit=!hide&&v!==undefined&&v!==null
 const ord=[[2,1,0],[0,2,1],[1,0,2],[2,0,1],[0,1,2],[1,2,0]][(n*3+j*5+n*j)%6]
 return `<div id="q${id}" class="panel question"><div class="between"><small>第 ${pad(n)} 讲　/　选择题 ${j+1}</small>${bookmark('q-'+id,'border')}</div><h3>${q[0]}</h3>
 ${ord.map((i,k)=>btn('answer:'+id+':'+i,'<b>'+'ABC'[k]+'</b>'+q[i+1]+(hit&&i===0?check:''),'option '+(hit?i===0?'yes':i===v?'no':'':''),hit?'disabled':'')).join('')}
 ${hit?`<div class="explain"><b class="${v===0?'ok':'bad'}">${v===0?'答对了':'再想一步'}</b>　${rich(q[4])}<div class="between">${btn('retry:'+id,icon('rotate-ccw')+'重做','link')}${route==='quiz'||route==='saves'?a(unitLink(+n,0),'本讲原理 '+arrow,'link'):''}</div></div>`:''}</div>`
}
function chapterOptions(m,all=true){return (all?'<option value="0">全部章节</option>':'')+chapters.map(x=>'<option value="'+x.n+'" '+(m==x.n?'selected':'')+'>'+pad(x.n)+' '+x.title+'</option>').join('')}
function switcher(dest,options,sel,n){return '<div class="bar"><div class="filters">'+Object.entries(options).map(([v,t])=>a(dest+'/'+v+'/'+n,t,sel===v?'selected':'')).join('')+'</div><select aria-label="筛选章节" data-route="'+dest+'/'+sel+'">'+chapterOptions(n)+'</select></div>'}
function score(){let count=allQuestions.filter(id=>state.answers[id]===0).length;return '已答对 '+count+' / 48 道选择题 · 选择题待订正 '+wrong().length+' 道'}
const empty=t=>'<div class="panel empty">'+icon('book-open')+'<h3>'+t+'</h3>'+a('atlas','浏览课程 '+arrow,'link')+'</div>'
function quiz(tab='test',n=0){
 const ids=(tab==='wrong'?wrong():allQuestions).filter(id=>!+n||id.startsWith(n+'-'))
 page.innerHTML=topblock('练习自测','先独立作答，再看推理过程。选择题答错后会自动进入错题本，订正后移出。')+switcher('quiz',{test:'选择题',exam:'综合题',wrong:'错题本'},tab,n)+'<div class="read"><div class="between status"><span id="score">'+score()+'</span>'+btn('reset:'+tab+':'+n,'重新练习','link')+'</div>'+(tab==='exam'?chapters.filter(x=>!+n||x.n==n).map(exam).join(''):ids.length?ids.map(id=>question(id,tab==='wrong')).join(''):empty('本范围暂无错题'))+'</div>'
 if(tab==='exam'||!ids.length)$('.status').remove()
}

function word(i){
 const w=words[i]
 return `<section class="word panel"><div class="between"><h3>${w[1]}</h3>${btn('say:'+i,icon('volume-2')+'听读音','sound')}</div><strong lang="en">${w[2]}</strong><small>读作　${w[3]}</small><p>${w[4]}</p>${a(unitLink(+w[0],0),'第 '+pad(w[0])+' 讲 '+chevron,'link')}</section>`
}
function guide(tab='form',n=0){
 let ws=tab==='words'
 page.innerHTML=topblock('速查手册','按章节查公式、英文全称和读音。点进原理页，可以从算例重新推一遍。')+switcher('guide',{form:'公式速查',words:'术语发音'},tab,n)+(ws?'<div class="hint">读音栏中，分开的字母逐个念，音节中的大写部分表示重读。音频为本地合成的美式英语，读法仅供参考。</div><div class="cards">'+words.map((w,i)=>!+n||+w[0]===+n?word(i):'').join('')+'</div>':'<div class="read">'+chapters.filter(x=>!+n||x.n==n).map(x=>'<h2>第 '+pad(x.n)+' 讲　'+x.title+'</h2>'+x.sections.map((s,j)=>s.body.filter(b=>b[0]==='=').map(b=>'<div class="panel fcard"><h3>'+s.t+'</h3>'+block(b)+jump(x.n,j)+'</div>').join('')).join('')).join('')+'</div>')
}
const src=(n,p)=>'slides/'+n+'-'+p+'.jpg'
function slideThumb(n,p){
 return `<article class="slideThumb"><button data-act="slide:${n}:${p}"><img loading="lazy" src="${src(n,p)}" alt="课件第 ${p} 页"><small>第 ${pad(n)} 讲　/　${p} · ${esc(ppt[n-1][p-1]||'图示')}</small></button>${bookmark('p-'+n+'-'+p)}</article>`
}
function deck(n='1'){
 page.innerHTML=topblock('课件库','12 份课件，共 1,024 页。点击放大，用左右方向键翻页，按 Esc 返回。')+'<div class="bar"><select data-route="ppt" aria-label="选择课件">'+chapterOptions(n,false)+'</select>'+btn('slide:'+n+':1',icon('presentation')+'从头浏览','secondary')+'</div><div class="thumbs">'+ppt[n-1].map((_,j)=>slideThumb(+n,j+1)).join('')+'</div>'
}
function saves(){
 let items=k=>state.fav.filter(f=>f.startsWith(k+'-')).map(f=>f.split('-').slice(1).map(Number))
 let ls=items('l'),pp=items('p'),ex=items('e'),qs=items('q')
 page.innerHTML=topblock('我的收藏','在课程封面、课件原页或练习题上点击书签，就能在这里接着看。')+(!state.fav.length?empty('还没有收藏'):'' )+(ls.length?'<h2>课程</h2><div class="savedgrid">'+ls.map(([n])=>'<div class="panel between">'+a(unitLink(n,0),pad(n)+'　'+c(n).title)+bookmark('l-'+n,'border')+'</div>').join('')+'</div>':'')+(pp.length?'<h2>课件原页</h2><div class="thumbs">'+pp.map(([n,p])=>slideThumb(n,p)).join('')+'</div>':'')+(ex.length+qs.length?'<h2>练习</h2><div class="read">'+ex.map(([n])=>exam(c(n))).join('')+qs.map(x=>question(x.join('-'))).join('')+'</div>':'')
}
function modal(content,style=''){
 overlay.className=style;overlay.innerHTML=content
 if(!overlay.open)overlay.showModal()
 paint()
}
const closer=()=>btn('close',icon('x'),'close','aria-label="关闭"')
let shown
function viewSlide(n,p){
 n=+n;p=+p
 if(!ppt[n-1]?.[p-1]&&ppt[n-1]?.[p-1]!=='' )return
 shown=[n,p];let max=ppt[n-1].length
 modal(`<div class="viewerhead between"><b>第 ${pad(n)} 讲　${c(n).title}</b><div class="actions">${bookmark('p-'+n+'-'+p,'border')}${btn('zoom',icon('zoom-in'),'close','aria-label="缩放课件"')}${closer()}</div></div><div class="slidebox"><img src="${src(n,p)}" alt="第 ${p} 页" data-act="zoom"></div>
 <div class="viewerfoot">${btn('slide:'+n+':'+(p-1),back+'上一页','plain',p===1?'disabled':'')}<label><input type="number" id="pageNum" aria-label="页码，回车跳转" min="1" max="${max}" value="${p}"> / ${max}</label>${btn('slide:'+n+':'+(p+1),'下一页'+chevron,'plain',p===max?'disabled':'')}</div>`,'viewer')
 slideAnswers(n,p)
 $('#pageNum').onchange=e=>{let t=Number(e.target.value);if(Number.isInteger(t)&&t>=1&&t<=max)viewSlide(n,t);else e.target.value=p}
}
function search(){
 modal('<div class="searchline">'+icon('search')+'<input id="query" type="search" placeholder="搜索原理、公式、英文缩写或课件原文" aria-label="搜索">'+closer()+'</div><div id="results"></div>','searchpanel')
 const field=$('#query');field.focus()
 field.oninput=()=>{
 let t=field.value.trim().toLowerCase(),res=[]
 if(!t){$('#results').innerHTML='<h4>试试这些关键词</h4><div class="actions">'+['高斯','Canny','霍夫','SIFT','视差','卷积','注意力'].map(s=>btn('lookup:'+s,s,'secondary')).join('')+'</div>';return}
 const hit=x=>x.toLowerCase().includes(t)
 const row=(label,title,part='')=>'<span class="type">'+esc(label)+'</span><div><b>'+esc(title)+'</b><small>'+esc(part)+'</small></div>'+chevron
 const snippet=s=>{let i=s.toLowerCase().indexOf(t);return (i>22?'…':'')+s.substring(Math.max(i-22,0),i+48)}
 if(basics.some(v=>hit(v[0])))res.push(btn('basics',row('基础','数学符号与例子',basics.filter(v=>hit(v[0])).map(v=>v[0]).join('、')),'result'))
 words.forEach((w,i)=>{if(hit(w.slice(1,5).join(' ')))res.push(btn('term:'+i,row('术语',w[1]+' · '+w[2],w[4]),'result'))})
 bookSearch(hit,snippet,row,res)
 for(let x of chapters){
  if(hit(x.title+x.q))res.push(a(unitLink(x.n,0),row('课程',x.title,x.q),'result'))

  if(hit(x.exam))res.push(a('lesson/'+x.n+'/exam',row('综合题',x.exam),'result'))
 }
 ppt.forEach((pp,i)=>pp.forEach((s,j)=>{if(hit(s))res.push(btn('slide:'+(i+1)+':'+(j+1),row('课件','第 '+(i+1)+' 讲 · 第 '+(j+1)+' 页',snippet(s)),'result'))}))
 $('#results').innerHTML='<h4>'+(res.length?'找到 '+res.length+' 条结果':'没有找到，试试更短的关键词')+'</h4>'+res.join('');paint()
 }
 field.oninput()
}

function render(){
 const bits=location.hash.slice(1).split('/');route=bits.shift()||'home';params=bits
 if(overlay.open)overlay.close()
 $('#nav').classList.remove('open')
 $('#nav').innerHTML=Object.entries(navs).map(([k,t])=>a(k,t,k===((route==='learn'||route==='read')?'home':route==='lesson'?'atlas':route)?'active':'')).join('')
 $('.booklink').classList.toggle('active',route==='saves')
 const x=c(+params[0])
 if(route==='lesson'&&x&&bits[1]==='lab')labs(x)
 else if(route==='lesson'&&x&&['exam','quiz'].includes(bits[1]))quiz(bits[1]==='exam'?'exam':'test',String(x.n))
 else if(route==='lesson'&&x){const [,m,j]=unitLink(x.n,+bits[1]||0).split('/');readBook(+m,+j||0)}
 else if(route==='labs')labs(x)
 else if(route==='quiz')quiz(...bits)
 else if(route==='guide')guide(...bits)
 else if(route==='ppt')deck(x?.n)
 else if(route==='saves')saves()
 else if(route==='sprint')learnMap()
 else if(route==='atlas')learnMap()
 else if(route==='learn'&&x){const [,m,j]=unitLink(x.n,+bits[1]||0).split('/');readBook(+m,+j||0)}
 else if(route==='solutions')solutionIndex(bits[0])
 else if(route==='read')readBook(+bits[0],+bits[1]||0,bits[2])
 else readBook(...(state.reading||[0,0]))
 paint()
 document.title=($('.book')?book[+$('.book').dataset.n].title:route==='solutions'?'课件题解':route==='lesson'&&x?x.title:navs[route]||({saves:'我的收藏',sprint:'课程回顾'})[route]||'机器视觉学习指南')+' · VisionLab'
 $$('select[data-route]').forEach(el=>el.onchange=()=>location.hash=el.dataset.route+'/'+el.value)
 if(!$('.book'))window.scrollTo(0,0)
}
window.addEventListener('hashchange',render)
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search()}
 if(e.key==='Escape')$('#nav').classList.remove('open')
 if(overlay.open&&overlay.className==='viewer'){
 if(e.target.id==='pageNum'&&e.key==='Enter')e.target.blur()
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();viewSlide(shown[0],shown[1]+(e.key==='ArrowLeft'?-1:1))}
 }
})
function mark(id){
 const on=state.fav.includes(id)
 if(on)state.fav=state.fav.filter(e=>e!==id);else state.fav.unshift(id)
 persist()
 $$('[data-act="fav:'+id+'"]').forEach(el=>{el.classList.toggle('on',!on);el.setAttribute('aria-pressed',!on);el.title=on?'加入收藏':'取消收藏';el.setAttribute('aria-label',el.title)})
 if(route==='saves'&&!overlay.open){let y=scrollY;saves();paint();scrollTo(0,y)}
 if(!overlay.open)toast(on?'已取消收藏':'已加入我的收藏')
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]')
 if(link){
 if(overlay.open)overlay.close()
 $('#nav').classList.remove('open')
 if(link.hash===location.hash){e.preventDefault();render()}
 return
 }
 if(e.target===overlay&&e.clientX!==0){let b=overlay.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)overlay.close()}
 const el=e.target.closest('[data-act]')
 if(!el)return
 const [act,id,v,u]=el.dataset.act.split(':')
 if(act==='search')search()
 if(act==='basics')showBasics()
 if(act==='drawzoom')modal('<div class="between pophead">示意图 · 可左右滑动'+closer()+'</div><div class="magnify">'+el.innerHTML+'</div>','biglabpop')
 if(act==='biglab'){modal('<div class="between pophead">实验图 · 可左右滑动'+closer()+'</div><div class="biglab"><img alt="实验图" src="'+$('#plot').toDataURL()+'"></div>','biglabpop')}
 if(act==='lookup'){$('#query').value=id;$('#query').oninput();$('#query').focus()}
 if(act==='close')overlay.close()
 if(act==='menu')$('#nav').classList.toggle('open')
 if(act==='slide')viewSlide(id,v)
 if(act==='zoom')$('.slidebox').classList.toggle('zoom')
 if(act==='term')modal('<div class="between pophead">术语卡片'+closer()+'</div>'+word(+id),'popup')
 if(act==='say'){
 player?.pause();player=new Audio('audio/'+id+'.mp3');player.play().catch(()=>{el.textContent='无法播放，请查看文字读音'})
 }
 if(act==='fav')mark(id)
 if(act==='filter'){state.tab=+id;persist();$('.catalog .filters').outerHTML=filterBar(+id);cards()}
 if(act==='answer'||act==='retry'){
 if(act==='answer')state.answers[id]=+v
 else if(state.answers[id]===0)delete state.answers[id]
 persist()
 const card=$('#q'+id);card.outerHTML=question(id,act==='retry');paint()
 if($('#score'))$('#score').textContent=score()
 if(act==='answer'&&$('#q'+id+' .explain').getBoundingClientRect().bottom>innerHeight)$('#q'+id+' .explain').scrollIntoView({block:'nearest',behavior:'smooth'})
 }
 if(act==='reset'){
 let list=$$('.question').map(t=>t.id.slice(1))
 if(!list.length){toast('当前范围暂无练习');return}
 if(id==='wrong'){for(const key of list)$('#q'+key).outerHTML=question(key,true);paint();return}
 modal('<div class="panel"><h3>重新练习当前范围？</h3><p>将清除此范围的选择题记录。收藏和阅读位置会保留。</p><div class="actions">'+btn('clear','重新练习','primary')+btn('close','取消','secondary')+'</div></div>','popup')
 }
 if(act==='clear'){$$('.question').forEach(t=>delete state.answers[t.id.slice(1)]);persist();render()}
 if(act==='done'){
 let n=+id,complete=!state.done.includes(n)
 if(complete)state.done.push(n);else state.done=state.done.filter(i=>i!==n)
 persist();el.innerHTML=complete?icon('circle-check')+'已读笔记':check+'标为已读';el.className=complete?'secondary done':'primary';paint()
 toast('笔记已读 '+state.done.length+' / 12 讲')
 }
})
overlay.addEventListener('close',()=>player?.pause())
render()

function labelFormulas(){
 $$('.eq').forEach(item=>item.classList.toggle('more',item.scrollWidth>item.clientWidth+2))
}
new ResizeObserver(labelFormulas).observe(page)
window.addEventListener('resize',labelFormulas)
document.fonts.ready.then(labelFormulas)