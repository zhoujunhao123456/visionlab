'use strict'
const answerDest=r=>'read/'+r.n+'/'+r.j+'/'+r.id
const answerNode=r=>'answer-'+r.j+'-'+r.id
const byTopic=(u,v)=>u.j-v.j||u.pages[0]-v.pages[0]
const answerLabel=r=>'第 '+r.deck+' 讲 · 第 '+r.pp+' 页'
function installWorked(n){
 const list=pptAnswers.filter(x=>x.n===n).sort(byTopic)
 const base=$('.toc')
 base.querySelector('#partSel').insertAdjacentHTML('afterend',a('solutions/'+n,'本讲课件题解（'+list.length+'）','wpNav'))
 for(const r of list){
  const area=$('#chapter-'+r.j)
  const refs=r.pp.split('、').map(s=>btn('slide:'+r.deck+':'+parseInt(s),s,'wpPage','aria-label="打开课件第 '+s+' 页"')).join('、')
  const header='<div class="wpHead"><b>'+esc(r.kind)+'</b><span class="wpRefs">'+icon('presentation')+' 课件第 '+refs+' 页</span></div>'
  const body='<div class="workPpt" id="'+answerNode(r)+'">'+header+'<h3>'+esc(r.title)+'</h3>'+r.body+'</div>'
  area.insertAdjacentHTML('beforeend',body)
 }
 for(const canvas of $$('.wpTexture canvas')){
  const g=canvas.getContext('2d'),hex=canvas.dataset.grey
  for(let i=0;i<hex.length/2;i++){
   const v=hex.slice(2*i,2*i+2)
   g.fillStyle='#'+v+v+v;g.fillRect(i%canvas.width,Math.floor(i/canvas.width),1,1)
  }
 }
}
function answerList(list){
 return list.map(r=>a(answerDest(r),'<small>'+esc(r.kind)+'　·　第 '+r.pp+' 页</small><b>'+esc(r.title)+'</b><span>'+esc(bookName(r.n))+'　/　'+esc(r.topic)+'</span>','wpItem')).join('')
}
function solutionIndex(n){
 const valid=n!==undefined&&book[+n],i=valid?+n:-1
 const groups=book.map((b,k)=>'<option value="'+k+'" '+(k===i?'selected':'')+'>'+bookName(k)+'　'+esc(b.title)+'</option>').join('')
 page.innerHTML='<div class="wpIndex">'+a(valid?'read/'+i:'atlas',back+(valid?'回到本讲':'课程目录'),'link muted')+'<h1>课件题解</h1><p>点题目进入对应小节，再点题解上方的页码查看课件原图。</p><select id="wpFilter" aria-label="按讲次查看题解"><option value="">全部讲次</option>'+groups+'</select>'+
 book.map((b,k)=>!valid||k===i?'<h2>'+esc(bookName(k))+'　'+esc(b.title)+'</h2><div class="wpList">'+answerList(pptAnswers.filter(r=>r.n===k).sort(byTopic))+'</div>':'').join('')+'</div>'
 $('#wpFilter').onchange=e=>location.hash='solutions'+(e.target.value?'/' + e.target.value:'')
}
function slideAnswers(n,p){
 const rs=pptAnswers.filter(r=>r.deck===n&&r.pages.includes(p))
 if(!rs.length)return
 const head=$('.viewerhead'),actions=head.querySelector('.actions')
 actions.insertAdjacentHTML('afterbegin',rs.length===1?a(answerDest(rs[0]),'本页题解','wpTo'):btn('answerlist','本页题解 '+rs.length,'wpTo'))
 const multi=actions.querySelector('[data-act=answerlist]')
 if(multi)multi.onclick=()=>{modal('<div class="between pophead">第 '+n+' 讲 · 第 '+p+' 页'+closer()+'</div><div class="wpList">'+answerList(rs)+'</div>'+btn('slide:'+n+':'+p,'返回原页','link muted'),'wpChoices')}
}
function workedSearch(hit,snippet,row,res){
 for(const r of pptAnswers){
  const plain=answerLabel(r)+' '+r.kind+' '+r.title+' '+r.body.replace(/<pre>[\s\S]*?<\/pre>/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ')
  if(hit(plain)||hit('课件题解 '+r.title))res.push(a(answerDest(r),row('课件题解',r.title,answerLabel(r)+'　'+snippet(plain)),'result'))
 }
}
function focusAnswer(n,j,id){
 if(!id||!/^q\d+-\d+$/.test(id))return
 const target=document.getElementById('answer-'+j+'-'+id)
 if(!target)return
 const align=()=>{if(target.isConnected)target.scrollIntoView({block:'start',behavior:'instant'})}
 align()
 document.fonts.ready.then(()=>requestAnimationFrame(()=>{align();syncBook()}))
}
