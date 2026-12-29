function initLab(n){
 const root=document.getElementById('lab')
 if(!root)return
 root.innerHTML='<div id="ctrl"></div><canvas id="plot" width="1360" height="600"></canvas><div id="readout" aria-live="polite"></div><button class="again link" type="button">↺　恢复初始设置</button><button class="link zoomlab" data-act="biglab">放大实验图</button>'
 const ctrl=root.querySelector('#ctrl'),cv=root.querySelector('canvas'),g=cv.getContext('2d'),out=root.querySelector('#readout')
 cv.setAttribute('aria-label',c(n).lab)
 const blue='#2363eb',orange='#ee853c',green='#0b987c',purple='#8653d5',ink='#263d60',dim='#667894',gray='#e4ebf6',white='#fff',pi=Math.PI
 const {floor,abs,sqrt,min,max,round,cos,sin,exp,hypot}=Math
 const seq=(k,f)=>Array.from({length:k},(_,i)=>f(i)),sum=v=>v.reduce((t,x)=>t+x,0)
 const arr=(h,w,f)=>seq(h,r=>seq(w,k=>f(r,k))),circ=(x,y,r,col)=>{g.beginPath();g.arc(x,y,r,0,2*pi);g.fillStyle=col;g.fill()}
 const txt=(s,x,y,col=ink,size=17,align='left')=>{g.fillStyle=col;g.font='550 '+size+'px "Segoe UI", "Microsoft YaHei",sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y)}
 function rect(x,y,w,h,col,border=0){if(border){g.lineWidth=border;g.strokeStyle=col;g.strokeRect(x,y,w,h)}else{g.fillStyle=col;g.fillRect(x,y,w,h)}}
 function path(pts,col,w=2){g.beginPath();for(let p of pts)g.lineTo(...p);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
 const line=(x,y,X,Y,col=dim,w=2)=>path([[x,y],[X,Y]],col,w)
 let rerender=()=>{},click,reset=()=>initLab(n)
 const slide=(name,start,end,step,initial,change)=>{
  const label=document.createElement('label')
  label.innerHTML='<span>'+name+'</span><input type="range" min="'+start+'" max="'+end+'" step="'+step+'" value="'+initial+'"><b>'+initial+'</b>'
  ctrl.append(label)
  const inp=label.querySelector('input')
  inp.oninput=()=>{label.lastChild.textContent=inp.value;change?.();draw()}
  return ()=>+inp.value
 }
 function choose(names,def=0){
 let pos=def
 const box=document.createElement('div');box.className='filters';ctrl.append(box)
 names.forEach((s,j)=>{
 let button=document.createElement('button');button.textContent=s;if(j===def)button.className='selected'
 button.onclick=()=>{box.children[pos].className='';button.className='selected';pos=j;draw()};box.append(button)
 })
 return ()=>pos
 }
 function draw(){g.setTransform(2,0,0,2,0,0);rect(0,0,680,300,'#f7f9fd');rerender()}
 if(n===1){
 const mode=choose(['均值','高斯','中值','锐化'],1),rad=slide('半径（像素）',1,5,1,2),noise=slide('椒盐噪声 %',0,25,1,8)
 let im=new Image(),w=312,h=220,raw
 im.onload=()=>{const temp=document.createElement('canvas');temp.width=w;temp.height=h
 const ctx=temp.getContext('2d');ctx.drawImage(im,0,0,w,h)
 let rgba=ctx.getImageData(0,0,w,h).data
 raw=seq(w*h,i=>.3*rgba[4*i]+.59*rgba[4*i+1]+.11*rgba[4*i+2]);draw()}
 im.src=photos[12]
 rerender=()=>{
 if(!raw)return
 let k=rad(),m=mode(),seed=1763
 const A=raw.map(v=>{seed=seed*16807%2147483647;let t=seed/2147483647;return t<noise()/200?0:t<noise()/100?255:v})
 let tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;const ctx=tmp.getContext('2d')
 const show=(v,x)=>{let field=ctx.createImageData(w,h);v.forEach((a,i)=>{let j=4*i;field.data[j]=field.data[j+1]=field.data[j+2]=a;field.data[j+3]=255});ctx.putImageData(field,0,0);g.drawImage(tmp,x,49,w,h)}
 show(A,18)
 const wt=seq(2*k+1,i=>m===0?1:exp(-((i-k)**2)/(2*(k*.55)**2))),W=sum(wt)
 let B=[]
 if(m===2){
 const count=new Uint16Array(256)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 count.fill(0)
 for(let dy=-k;dy<=k;dy++)for(let dx=-k;dx<=k;dx++)count[round(A[max(0,min(h-1,y+dy))*w+max(0,min(w-1,x+dx))])]++
 let half=((2*k+1)**2+1)/2,j=0;while((half-=count[j])>0)j++;B.push(j)
 }
 }else{
 const tmp1=A.map((_,i)=>{let z=0,x=i%w;for(let s=-k;s<=k;s++)z+=wt[s+k]*A[i-x+min(w-1,max(x+s,0))];return z/W})
 B=tmp1.map((_,i)=>{let z=0,y=floor(i/w);for(let s=-k;s<=k;s++)z+=wt[s+k]*tmp1[i%w+w*min(h-1,max(y+s,0))];return m===3?2*A[i]-z/W:z/W})
 }
 show(B,350)
 txt('输入 · 加噪后',18,26);txt('输出 · '+['均值','高斯','中值','锐化'][m]+'滤波',350,26,blue)
 out.innerHTML='<b>窗口 '+(2*k+1)+' × '+(2*k+1)+'</b>　'+['所有邻居平权。噪点被摊开，山脊的反差也随之降低。','近处的权重大。增大半径时，这里也同步增大了高斯核的标准差。','每个窗口取排序的中间值。只要极端值占少数，黑白点通常很快消失。','原图加上原图与高斯平滑图的差。看看噪点也变得多明显。'][m]
 }
 }
 if(n===2){
 const noise=slide('噪声幅度',0,90,1,25),width=slide('平滑半径',0,12,1,3)
 rerender=()=>{
 const k=width(),v=seq(100,i=>(i<50?55:186)+noise()*(sin(i*10.23)+.63*cos(i*7.91))*.6)
 const weights=seq(2*k+1,i=>exp(-((i-k)**2)/(2*(.5+k*.46)**2)))
 const b=v.map((_,i)=>sum(weights.map((w,j)=>w*v[max(0,min(99,i-k+j))]))/sum(weights))
 const diff=b.slice(1).map((p,j)=>abs(p-b[j])),peak=max(...diff),ix=diff.indexOf(peak)
 for(let j=0;j<2;j++){let y=133+j*139;line(34,y,650,y,gray);line(34,y-99,34,y,gray)}
 txt('原始亮度',34,19,dim,16);txt('平滑后',144,19,blue,16)
 path(v.map((q,j)=>[35+j*6.2,133-q*.37]),'#b3bfd2',1.7);path(b.map((q,j)=>[35+j*6.2,133-q*.37]),blue,2.5)
 txt('相邻差分的绝对值',34,160,green,16)
 path(diff.map((q,j)=>[38+j*6.2,272-q*min(.65,88/peak)]),green,2.2)
 g.setLineDash([4,4]);line(345,34,345,274,orange,1.5);g.setLineDash([])
 circ(38+ix*6.2,272-peak*min(.65,88/peak),5,orange)
 txt('真实台阶在 49 与 50 之间',356,155,orange,15)
 out.innerHTML='<b>最大变化在 '+ix+' 和 '+(ix+1)+' 之间。</b>　'+(abs(ix-49)<=1?'定位接近真实边缘。继续加大平滑，注意峰会变宽、变低。':'此时一次噪声跳变盖过了真正的边。把平滑半径调大一些试试。')
 }
 }
 if(n===3){
 const op=choose(['膨胀','腐蚀','开运算','闭运算'],2),shape=choose(['十字形','正方形'],1)
 const H=11,W=13,B=arr(H,W,(r,j)=>+(r>1&&r<9&&j>1&&j<9))
 B[4][5]=0;B[1][11]=1;B[8][11]=1;B[7][9]=B[7][10]=1
 const step=(A,f)=>arr(H,W,(r,j)=>{
 let z=[];for(let i=-1;i<2;i++)for(let k=-1;k<2;k++)if(shape()||!i||!k)z.push(A[r+i]?.[j+k]||0)
 return f(...z)
 })
 function grid(A,x,col){A.forEach((row,r)=>row.forEach((z,j)=>rect(x+21*j,47+r*21,19.7,19.7,z?col:'#e2e9f4')))}
 rerender=()=>{
 let A=[step(B,max),step(B,min),step(step(B,min),max),step(step(B,max),min)][op()]
 grid(B,32,blue);grid(A,375,green);txt('原图 · 点格子修改',32,23);txt('输出 · '+['膨胀','腐蚀','开运算','闭运算'][op()],375,23);txt('→',340,160,dim,29,'center')
 out.innerHTML='<b>前景格数　'+sum(B.flat())+' → '+sum(A.flat())+'</b>　'+['探针只要碰到一个蓝格就亮。','探针覆盖的点必须全亮。','先腐蚀再膨胀，孤点失去种子。','先膨胀再腐蚀，小黑洞被填平。'][op()]+' 图外每一步按 0 处理。'
 }
 click=(x,y)=>{let i=floor((x-32)/21),j=floor((y-47)/21);if(B[j]?.[i]!==undefined)B[j][i]=1-B[j][i]}
 }
 if(n===4){
 const angle=slide('条纹转角 °',0,180,5,25),freq=slide('条纹周期数',2,16,1,6)
 rerender=()=>{
 let a=angle()*pi/180,im=arr(96,96,(r,k)=>.5+.5*sin(2*pi*freq()*(k*cos(a)+r*sin(a))/96)),xx=0,yy=0
 im.forEach((row,r)=>row.forEach((z,k)=>{let t=round(z*220)+15;rect(24+k*2.6,24+r*2.6,2.7,2.7,'rgb('+t+','+t+','+t+')')
 if(r<95&&k<95){xx+=(row[k+1]-z)**2;yy+=(im[r+1][k]-z)**2}
 }))
 ;[xx,yy].forEach((v,i)=>{let t=v/(95*95);txt((i?'纵向':'横向')+'均方差分　'+t.toFixed(4),320,75+i*106);rect(320,102+i*106,318,21,gray);rect(320,102+i*106,min(318,t*2400),21,i?orange:blue)})
 out.innerHTML='<b>沿 x 的能量占 '+round(100*xx/(xx+yy))+'%。</b>　角度从竖直条纹算起。竖纹要左右走才能跨过，横纹要上下走才能跨过。'
 }
 }
 if(n===5){
 const sign=choose(['课件写法　−','另一写法　+']),count=slide('共线点个数',1,5,1,3),extra=slide('离群点个数',0,4,1,0)
 rerender=()=>{
 let pts=seq(count(),i=>[1+2*i,1+i]),noise=[[2,6],[5,1],[7,8],[9,2]].slice(0,extra())
 const X=x=>37+x*23,Y=y=>266-y*22,U=a=>338+1.73*a,V=r=>161-r*8
 for(let i=0;i<=10;i++){line(X(i),Y(0),X(i),Y(10),gray,1);line(X(0),Y(i),X(10),Y(i),gray,1)}
 for(let i=0;i<=180;i+=30){line(U(i),V(-13),U(i),V(14),gray,1);txt(i+'°',U(i),282,dim,13,'center')}
 line(338,V(0),650,V(0),dim,1);txt('图像平面   (x, y)',34,22);txt(sign()?'投票空间   (θ, ρ)':'投票空间   (θ, d)',337,22)
 if(count()>1)line(X(0),Y(.5),X(10),Y(5.5),blue,1.5)
 ;[...pts,...noise].forEach(([x,y],i)=>{
 let col=i<count()?[blue,green,orange,purple,'#b44865'][i]:'#abb4c3'
 circ(X(x),Y(y),5,col);txt([x,y].join(','),X(x),Y(y)-14,col,13,'center')
 path(seq(181,j=>[U(j),V(x*cos(j*pi/180)+(sign()?1:-1)*y*sin(j*pi/180))]),col,i<count()?2.2:1.4)
 })
 if(count()>1){g.beginPath();g.arc(U(sign()?116.565:63.435),V((sign()?1:-1)/sqrt(5)),9,0,2*pi);g.lineWidth=2;g.strokeStyle=ink;g.stroke()}
 out.innerHTML=count()===1?'一个点能被无数条直线穿过，因此右侧是一条曲线。':'<b>共同交点 '+(sign()?'θ ≈ 116.6°，ρ ≈ 0.45':'θ ≈ 63.4°，d ≈ −0.45')+'。</b>　代回去是 y = 0.5x + 0.5。切换写法后直线不变。'
 }
 }
 if(n===6){
 let iter=0
 const left=slide('初始中心 A',0,11,1,2,()=>iter=0),right=slide('初始中心 B',1,12,1,6,()=>iter=0)
 const button=document.createElement('button');button.className='secondary';button.innerText='再迭代一轮 →';button.onclick=()=>{iter++;draw()};ctrl.append(button)
 rerender=()=>{
 let pts=[.5,1,1.6,2,4.7,5.1,5.9,9,10,10.8,11.5],mu=[left(),right()],z
 const split=()=>z=pts.map(t=>abs(t-mu[0])<=abs(t-mu[1])?0:1)
 const next=()=>mu.map((t,i)=>{let g=pts.filter((_,j)=>z[j]===i);return g.length?sum(g)/g.length:t})
 split();for(let i=0;i<iter;i++){mu=next();split()}
 const X=x=>40+x*50,cut=X(sum(mu)/2),cols=[blue,orange],r=+(mu[0]>mu[1])
 rect(40,60,cut-40,152,r?'#fff0e2':'#dfecff');rect(cut,60,640-cut,152,r?'#dfecff':'#fff0e2')
 line(cut,50,cut,219,dim,1.5);line(40,177,640,177,dim,1)
 pts.forEach((x,j)=>circ(X(x),177,7,cols[z[j]]))
 for(let i=0;i<=12;i++)txt(i,X(i),235,dim,14,'center')
 mu.forEach((v,i)=>{let x=X(v),h=86+i*38;txt('AB'[i]+' '+v.toFixed(2),x,h,cols[i],16,'center');line(x,h+12,x,166,cols[i],2);rect(x-6,157,12,12,cols[i])})
 let err=sum(pts.map((v,j)=>(v-mu[z[j]])**2))
 let done=next().every((v,i)=>abs(v-mu[i])<1e-7)
 txt('第 '+iter+' 轮',38,25);txt('平方误差和 J = '+err.toFixed(2),638,25,ink,17,'right')
 button.disabled=done;button.innerText=done?'已收敛':'再迭代一轮 →'
 out.innerHTML=mu[0]===mu[1]?'初始中心重合时平局归 A，空组暂时保留原中心。':done?'中心不再移动。换成 5 和 11 试试，比较最终误差。':'竖线是两中心的中点。每个色块内的小圆点将共同决定下一次中心的位置。'
 }
 }

 if(n===7){
 const mode=choose(['平面','竖边','角点'],2),u=slide('水平移动 u',-4,4,1,0),v=slide('竖直移动 v',-4,4,1,3)
 rerender=()=>{
 const val=(r,j)=>mode()===0?0:mode()===1?+(j>=8):+(r>=8&&j>=8),t=15
 for(let r=0;r<17;r++)for(let j=0;j<17;j++)rect(26+j*t,23+r*t,14.8,14.8,val(r,j)?'#eef3ff':'#304366')
 rect(86,83,135,135,orange,3);rect(86+t*u(),83+t*v(),135,135,'#44dcb3',3)
 let err=0
 for(let r=0;r<9;r++)for(let j=0;j<9;j++){
 let mismatch=abs(val(r+4,j+4)-val(r+4+v(),j+4+u()));err+=mismatch
 rect(390+j*20,56+r*20,18,18,mismatch?orange:'#dce6f6')
 }
 txt('两窗口逐格比较',480,30,ink,17,'center');txt('橙色为变化的格子',480,262,ink,16,'center')
 out.innerHTML='<b>共 '+err+' / 81 格改变。</b>　橙框为原位，绿框为移动后。'+['平面沿任意方向移动都一样。','竖边沿竖直方向移动，差异仍为零。','角点无论往哪边挪，都会有部分像素变化。'][mode()]
 }
 }
 if(n===8){
 const B=slide('基线（厘米）',5,30,1,10),Z=slide('距离（米）',1,10,.5,2)
 rerender=()=>{
 let d=800*B()/100/Z(),base=B()*5.6,y=184-15.4*Z()
 txt('俯视示意 · 横向放大',27,23,dim,15);line(26,187,324,187,gray,1)
 ;[-1,1].forEach((dir,i)=>{let x=175+dir*base/2;line(x,187,175,y,i?orange:blue,2);circ(x,187,6,i?orange:blue);txt(i?'右':'左',x,205,ink,15,'center')})
 circ(175,y,7,green);txt('物体',190,y,green,15)
 line(175-base/2,231,175+base/2,231,dim,1);txt('B = '+B()+' cm',175,253,dim,16,'center')
 for(let i=0;i<2;i++){
 let yy=61+i*101,x=506+(i?-1:1)*d/2
 rect(370,yy,272,65,white);rect(370,yy,272,65,'#d5dfee',1.2);line(506,yy,506,yy+65,gray,2)
 txt((i?'右图':'左图')+'   x = '+((i?-1:1)*d/2).toFixed(1),373,yy-16,ink,15)
 circ(x,yy+32.5,7,i?orange:blue)
 g.setLineDash([3,4]);line(x,yy+38,x,246,i?orange:blue,1.1);g.setLineDash([])
 }
 line(506-d/2,246,506+d/2,246,ink,2);txt('d = '+d.toFixed(1)+' 像素',506,269,ink,17,'center')
 out.innerHTML='<b>视差 = 800 × '+(B()/100).toFixed(2)+' ÷ '+Z()+' = '+d.toFixed(1)+' 像素。</b>　以主点为原点。若把视差少测 1 像素，估计距离会变成 '+(800*B()/100/(d-1)).toFixed(2)+' 米。'
 }
 }
 if(n===9){
 const k=slide('取回前 k 张',1,10,1,4)
 rerender=()=>{
 const correct=[1,1,0,1,0,0,1,0,1,0],tp=sum(correct.slice(0,k()))
 txt('按相似度排序　·　绿色为相关，灰色为无关',32,29)
 correct.forEach((v,i)=>{let x=32+62*i
 rect(x,66,54,59,v?'#cbf2e5':gray)
 txt(v?'✓':'×',x+27,95,v?green:dim,25,'center')
 txt(i+1,x+27,143,dim,14,'center')})
 rect(28,62,k()*62,67,blue,2.2)
 ;[tp/k(),tp/5].forEach((v,i)=>{let y=188+i*61;txt((i?'召回率':'精确率')+'  '+tp+' / '+(i?5:k()),33,y);rect(178,y-11,370,22,gray);rect(178,y-11,370*v,22,i?green:blue);txt((v*100).toFixed(1)+'%',567,y)})
 out.innerHTML='蓝框内有 <b>'+tp+' 张正确，'+(k()-tp)+' 张误报</b>，蓝框外漏了 '+(5-tp)+' 张。精确率看框内，召回率看全库的 5 张相关图。'
 }
 }
 if(n===10){
 let A=arr(5,5,(r,j)=>1+(5*r+j)%9),S=arr(6,6,()=>0),one=[1,1],two=[3,3],phase=0
 A.forEach((row,r)=>row.forEach((z,j)=>S[r+1][j+1]=S[r][j+1]+S[r+1][j]-S[r][j]+z))
 rerender=()=>{
 let r1=min(one[0],two[0]),r2=max(one[0],two[0])+1,j1=min(one[1],two[1]),j2=max(one[1],two[1])+1
 txt('原图 · 点选'+(phase?'另一':'一')+'个角',52,22);txt('积分图 · 首行首列补 0',380,22)
 let total=0
 A.forEach((row,r)=>row.forEach((z,j)=>{let on=r>=r1&&r<r2&&j>=j1&&j<j2;rect(52+j*45,51+r*45,43,43,on?'#c9ddff':gray);txt(z,73+j*45,72+r*45,on?blue:dim,17,'center');if(on)total+=z}))
 S.forEach((row,r)=>row.forEach((z,j)=>{let plus=(j===j2&&r===r2)||(j===j1&&r===r1),minus=(j===j1&&r===r2)||(j===j2&&r===r1)
 rect(380+j*39,45+r*39,37,37,plus?blue:minus?orange:gray);txt(z,398+j*39,63+r*39,plus||minus?white:ink,16,'center')}))
 out.innerHTML='<b>直接求和 = '+total+'。</b>　蓝色相加，橙色相减。查表得 '+S[r2][j2]+' − '+S[r1][j2]+' − '+S[r2][j1]+' + '+S[r1][j1]+' = '+total+'。'
 }
 click=(x,y)=>{let i=floor((x-52)/45),j=floor((y-51)/45);if(i<0||i>=5||j<0||j>=5)return
 if(!phase){one=[j,i];two=one}else two=[j,i];phase=1-phase}
 }
 if(n===11){
 const N=slide('输入边长 N',5,12,1,7),K=slide('核边长 K',1,5,2,3),S=slide('步长 S',1,4,1,2),P=slide('填充 P',0,2,1,1),pos=slide('输出位置',1,16,1,1)
 const loc=ctrl.lastChild.querySelector('input')
 rerender=()=>{
 let total=N()+2*P(),q=floor((total-K())/S())+1
 loc.max=q*q;loc.parentNode.lastChild.textContent=loc.value
 let idx=pos()-1,col=idx%q,row=floor(idx/q),d=222/total
 function grid(t,x,fill){let step=222/t;for(let i=0;i<t;i++)for(let j=0;j<t;j++)rect(x+j*step,51+i*step,step-1.6,step-1.6,fill(i,j))}
 grid(total,49,(i,j)=>min(i,j)<P()||max(i,j)>=N()+P()?'#f6dfc6':'#dce6f6')
 rect(49+col*S()*d,51+row*S()*d,K()*d-1,K()*d-1,'#2563eb35');rect(49+col*S()*d,51+row*S()*d,K()*d-1,K()*d-1,blue,2.5)
 grid(q,405,(i,j)=>i===row&&j===col?blue:gray)
 txt('输入和填充 · '+total+' × '+total,49,24);txt('输出 · '+q+' × '+q,405,24);txt('→',337,160,dim,34,'center')
 out.innerHTML='<b>⌊('+N()+' + 2×'+P()+' − '+K()+') / '+S()+'⌋ + 1 = '+q+'。</b>　橙格是补的零。末尾有 '+((total-K())%S())+' 格不够再走一步，直接舍掉。'
 }
 }
 if(n===12){
 const score=[slide('分数 A',-4,4,.5,1),slide('分数 B',-4,4,.5,2),slide('分数 C',-4,4,.5,0)]
 rerender=()=>{
 let v=[2,10,4],z=score.map(f=>exp(f())),w=z.map(q=>q/sum(z))
 ;['候选','缩放后分数','注意力权重','值 V'].forEach((s,i)=>txt(s,[26,103,296,570][i],34,dim,16))
 w.forEach((p,i)=>{let y=92+i*69;txt('ABC'[i],37,y);txt(score[i](),141,y);rect(226,y-13,238,26,gray);rect(226,y-13,p*238,26,[blue,orange,green][i]);txt((100*p).toFixed(1)+'%',475,y,ink,16);txt(v[i],580,y)})
 out.innerHTML='<b>输出约为 '+sum(w.map((p,i)=>p*v[i])).toFixed(3)+'。</b>　'+w.map((p,i)=>p.toFixed(3)+' × '+v[i]).join(' + ')+'。权重用指数除以指数之和，显示值经过四舍五入。'
 }
 }
 if(click){cv.classList.add('clickable');cv.onclick=e=>{let box=cv.getBoundingClientRect();click((e.clientX-box.left)*680/box.width,(e.clientY-box.top)*300/box.height);draw()}}
 root.querySelector('.again').onclick=reset
 draw()
}

