'use strict'
book[0].sections=opening
const bookName=n=>n===0?'第一讲（上）':n===1?'第一讲（下）':'第 '+n+' 讲'
const unitLink=(n,j=0)=>+n===1&&+j===0?'read/0':'read/'+n+'/'+(book[n]?.refs?.[+j-(+n===1)]??(+n===1?[0,0,2,5][+j]:+j)??0)
function learnMap(){
 const [n,j]=state.reading||[0,0]
 page.innerHTML='<section class="hero"><div class="over"><span></span> MACHINE VISION</div><h1>机器视觉原理课</h1><p>从光照到图像，从像素到识别。</p><div class="actions">'+a('read/'+n+'/'+j,(state.reading?'继续阅读':'从第一讲开始')+arrow,'primary')+a('read/1','第一讲（下） · 线性滤波 '+chevron,'secondary')+'</div></section><div class="catalog"><h2>课程目录</h2>'+a('solutions','全部课件题解','wpTop')+''+filterBar(state.tab)+'</div><div class="cards" id="cards"></div>'
 cards()
}
function contrast(){
 const el=$('#contrast')
 if(!el)return
 el.innerHTML='<div class="compareRow">'+['采样 · 9 × 9','采样 · 81 × 81','量化 · 8 位，256 级','量化 · 2 位，4 级'].map((s,i)=>'<div><canvas width="486" height="'+(i<2?297:100)+'" aria-label="'+s+'"></canvas><span>'+s+'</span></div>').join('')+'</div>'
 $$('#contrast canvas').forEach((canvas,i)=>{
  let ctx=canvas.getContext('2d')
  if(i<2){
   ctx.fillStyle='#eff3f8';ctx.fillRect(0,0,486,297);ctx.fillStyle='#1e304b'
   let w=i?81:9,d=270/w
   for(let y=0;y<w;y++)for(let x=0;x<w;x++)if(Math.hypot(x-(w-1)/2,y-(w-1)/2)<w*.46)ctx.fillRect(108+Math.round(d*x),14+Math.round(d*y),Math.round(d*(x+1))-Math.round(d*x),Math.round(d*(y+1))-Math.round(d*y))
  }else for(let k=0;k<486;k++){let v=i===2?Math.round(k*255/485):85*Math.round(k*3/485);ctx.fillStyle='rgb('+[v,v,v]+')';ctx.fillRect(k,0,1,100)}
 })
}
function addDefinitions(el){
 const nodes=[],walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
 while(walker.nextNode())if(!walker.currentNode.parentNode.closest('.workPpt,button,script,svg,.katex,.bmath,.enline,pre,code,table,h2,h3,h4,.figure,.eq,.term,a'))nodes.push(walker.currentNode)
 const once=new Set([...el.querySelectorAll('table tbody td:first-child')].map(x=>wordsByName.get(x.textContent.toLowerCase())).filter(x=>x!==undefined))
 nodes.forEach(t=>{const s=t.data;re.lastIndex=0;if(!re.test(s))return
  let h=document.createElement('span')
  h.innerHTML=rich(s)
  for(let e of h.querySelectorAll('.term')){
   let id=+e.dataset.act.split(':')[1],w=words[id]
   if(!w)continue
   if(!once.has(id)&&/^[a-zA-Z][A-Za-z0-9-]*$/.test(w[1])&&w[1].length>1&&w[1]!==w[2]&&!s.includes(w[2])&&!s.includes('读作')&&!el.querySelector('#contrast')&&/[A-Z].*[A-Z]/.test(w[1])){
    let hint=document.createElement('span');hint.className='inlineMeaning';hint.textContent='（'+w[2]+'，读作 '+w[3]+'）';e.after(hint)
   }
   once.add(id)
  }
  t.replaceWith(h)
 })
}
function readBook(n,j,answer){
 if(!book[n])n=0
 if(!book[n].sections[j])j=0
 const x=book[n],ch=c(n||1),opts=book.map((y,k)=>'<option value="'+k+'" '+(n===k?'selected':'')+'>'+bookName(k)+' '+y.title+'</option>').join('')
 const nav=x.sections.map(([t],i)=>a('read/'+n+'/'+i,'<small>'+pad(i+1)+'</small>'+t,'tocRow')).join('')
 page.innerHTML='<div class="layout readerPage"><aside class="toc">'+a('atlas',back+'课程目录','link muted')+'<select id="chapterSel" aria-label="换讲">'+opts+'</select><div class="tocItems">'+nav+'</div><select aria-label="本讲目录" id="partSel">'+x.sections.map(([t],i)=>'<option value="'+i+'">'+pad(i+1)+' '+t+'</option>').join('')+'</select><div class="tocLinks">'+btn('basics',icon('sigma')+'数学符号与例子','link muted')+a('guide/words/'+ch.n,icon('volume-2')+'术语读音与释义','link muted')+btn('slide:'+ch.n+':'+(n===0?26:n===1?43:1),icon('presentation')+'本讲课件','link muted')+'</div></aside><article class="book" data-n="'+n+'"><div class="bookhead"><div class="between"><span class="tag">'+bookName(n)+(n<=1?'　·　课件第 '+(n===0?'26–42、92':'43–91')+' 页':'　·　'+level(n))+'</span>'+bookmark('l-'+ch.n,'border')+'</div><h1>'+x.title+'</h1><div class="sub">'+x.sub+'</div><p>'+rich(x.intro)+'</p></div>'+x.sections.map(([,body],i)=>'<section id="chapter-'+i+'" class="chapterPart">'+body+'</section>').join('')+'<div class="previousNext">'+(n===0?a('atlas',back+'课程目录','link muted'):a('read/'+(n-1),back+'上一篇','link muted'))+(n<12?a('read/'+(n+1),'接着读 · '+book[n+1].title+arrow,'link'):a('atlas','回到课程目录 '+arrow,'link'))+'</div></article></div>'
 installWorked(n)
 $('#chapterSel').onchange=e=>location.hash='read/'+e.target.value
 $('#partSel').onchange=e=>location.hash='read/'+n+'/'+e.target.value
 $$('.chapterPart').forEach((el,i)=>{
   const s=ch.sections[i]
   const text=el.querySelector('.srcbody')
   if(text)text.outerHTML=s.body.map(block).join('')
   const drawing=el.querySelector('.illustration')
   if(drawing)drawing.outerHTML=chalk(n,+(drawing.dataset.i||i))
   el.querySelectorAll('.plate').forEach(f=>{
     const p=+f.dataset.p,cap=p?f.textContent:s.cap
     f.outerHTML='<figure class="original"><button aria-label="放大课件原图" data-act="slide:'+ch.n+':'+(p||s.p)+'"><img loading="lazy" src="'+src(ch.n,p||s.p)+'" alt="'+esc(cap)+'"></button><figcaption><b>课件第 '+(p||s.p)+' 页</b>'+esc(cap)+'</figcaption></figure>'
   })
 })
 $$('.book .bmath').forEach(t=>katex.render(t.textContent,t,{displayMode:!!t.dataset.display,strict:false,throwOnError:false}))
 addDefinitions($('.book'));contrast()
 if(n>0)$$('.book table').forEach(table=>{
   if(!table.tHead?.textContent.includes('英文全称或名称'))return
   table.querySelectorAll('tbody td:first-child').forEach(td=>{
     const text=td.textContent, id=wordsByName.get(text.toLowerCase())
     if(id!==undefined)td.innerHTML=btn('term:'+id,esc(text),'term','title="查看释义和听读音"')
   })
 })
 if(j!==0)window.scrollTo(0,window.scrollY+$('#chapter-'+j).getBoundingClientRect().top-$('header').offsetHeight-15)
 else window.scrollTo(0,0)
 syncBook()
 focusAnswer(n,j,answer)
}
function syncBook(){
 const article=$('.book')
 if(!article)return
 const n=+article.dataset.n,sec=$$('.chapterPart'),j=Math.max(0,sec.findLastIndex(x=>x.getBoundingClientRect().top<=142))
 if(state.reading?.join('-')!==[n,j].join('-')){state.reading=[n,j];persist()}
 const menu=$$('.tocRow');if(!menu[j].classList.contains('reading')){
  menu.forEach((a,k)=>a.classList.toggle('reading',k===j));$('#partSel').value=j
  const el=menu[j],par=el.parentNode
  if(el.offsetTop<par.scrollTop||el.offsetTop+el.offsetHeight>par.scrollTop+par.clientHeight)par.scrollTop=el.offsetTop-60
 }
}
window.addEventListener('scroll',syncBook,{passive:true})
function bookSearch(hit,snippet,row,res){
 workedSearch(hit,snippet,row,res)
 book.forEach((x,n)=>x.sections.forEach(([t,v],j)=>{
  const s=t+' '+v.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ')
  if(hit(s))res.push(a('read/'+n+'/'+j,row(bookName(n),t,snippet(s)),'result'))
 }))
}
