function chalk(n,j){
 let s='',caption='',title=''
 const ink='#243958',blue='#2862e8',green='#087b6c',gold='#db742e',muted='#59708c',pale='#dfebff',ice='#eef3fa',white='#fff'
 const line=(x,y,a,b,col=muted,w=2,dash=false)=>s+='<path d="M'+x+' '+y+'L'+a+' '+b+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round" '+(dash?'stroke-dasharray="6 6"':'')+'/>'
 const dot=(x,y,col=blue,r=5)=>s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>'
 const box=(x,y,w,h,fill,stroke='none',rx=8)=>s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2"/>'
 const label=(x,y,t,col=ink,size=17,weight=550)=>s+='<text text-anchor="middle" x="'+x+'" y="'+y+'" fill="'+col+'" font-size="'+size+'" font-weight="'+weight+'" dominant-baseline="middle">'+t+'</text>'
 const arrow=(x,y,a,b,col=blue,w=2.6)=>{line(x,y,a,b,col,w);let th=Math.atan2(b-y,a-x);for(let d of [-.5,.5])line(a,b,a-10*Math.cos(th+d),b-10*Math.sin(th+d),col,w)}
 function row(a,x,y,size,paint=(v)=>v?blue:ice,color=v=>v?white:ink){
 a.forEach((v,i)=>{box(x+i*size,y,size-3,size-3,paint(v,i),'none',5);label(x+i*size+size/2-1.5,y+size/2,v,color(v,i),size<39?14:18)})}
 const grid=(a,x,y,d)=>a.forEach((t,i)=>row(t,x,y+i*d,d))
 const key=n+'.'+(j+1)
 switch(key){
 case '2.1':{
 title='沿着墙走，还是跨过门框？'
 for(let r=0;r<4;r++)row([30,30,30,180,180,180],38,20+r*42,42,v=>v===30?ink:pale,v=>v===30?white:ink)
 box(365,20,125,165,ink,'none',0);box(490,20,125,165,pale,'none',0)
 arrow(444,101,545,101,gold,4);arrow(444,101,444,43,'#60e2bf',4);dot(444,101,white,4)
 label(548,125,'向右',ink);label(409,48,'向上','#98ebd7')
 caption='左图是亮度表，右图是同一块区域。试着沿两根箭头各走一步，比较起点和终点的读数。';break}
 case '2.3':
 title='两个 8，看上去一样强'
 ;[12,8,7,11].forEach((v,i)=>{let x=70+i*100;if(i)line(x-100,90,x,90,muted,3);dot(x,90,v>=10?blue:'#a4c5ff',29);label(x,91,v,v>=10?white:ink,22)})
 dot(569,90,'#a4c5ff',29);label(569,91,'8',ink,22);label(221,157,'沿同一笔画依次读到的强度');label(569,157,'远处的孤点')
 caption='只按强弱判断会把两个 8 一起保留或一起删除。看看哪一个能沿着线回到可靠的强点。';break
 case '2.4':
 title='从上往下走，每次最多偏一列'
 grid([[1,9,2],[1,9,2],[9,9,1]],60,25,52)
 
 label(433,50,'从左列连走两次 1',ink,19);arrow(320,104,320,161,blue,3);arrow(320,104,388,161,blue,3);dot(320,104);dot(467,161,gold);label(529,161,'能到吗？',gold)
 caption='右图画的是第二行左边那格允许的两种下一步。先检查走法，再比较总代价。';break
 case '3.1':
 title='没有重叠，能不能算很像？'
 ;['图中边缘','模板位置'].forEach((t,r)=>{label(80,59+r*83,t);row([1,2,3,4,5,6,7,8,9],150,34+r*83,50,v=>[3+r,7+r].includes(v)?r?green:blue:ice,v=>[3+r,7+r].includes(v)?white:muted)})
 caption='格子标的是位置编号。把整排绿色格子向左挪一格，看看会发生什么。';break
 case '3.4':case '3.2':
 if(key==='3.4'){
 title='第一遍扫到末行前，先别急着数块数'
 grid([[1,0,1],[1,0,1],[1,1,1]],67,27,51)
 line(45,125,239,125,gold,2.5,true);label(431,64,'先读上面两行',blue,20);label(431,112,'再把最下面一行接上',ink,18);label(431,157,'只许上、下、左、右走',muted,16)
 caption='蓝色为前景。试着从左上角走到右上角，途中只能踩蓝格。'
 }else{
 title='把三个格子的探针水平滑动'
 row([0,0,0,1,0,0,0],111,43,60);box(229,39,181,64,'none',gold,6);arrow(318,118,318,155,gold);label(318,181,'把结果写在探针中心')
 caption='橙框是一次能够看到的范围。下一次把橙框向右挪一格，原图保持不变。'
 }break
 case '4.1':
 title='相同的 4 黑 4 白，两种完全不同的排列'
 ;[[0,0,0,0,1,1,1,1],[0,1,0,1,0,1,0,1]].forEach((xs,r)=>{label(68,58+r*86,r?'乙':'甲');row(xs,107,29+r*86,56,v=>v?pale:ink,v=>v?ink:white)})
 caption='先上下比总数，再从左向右逐格读。每逢黑变白或白变黑，就在纸上记一笔。';break
 case '5.1':
 title='左边是照片，右边是候选答案'
 ;[48,380].forEach((x,i)=>{arrow(x,165,x+205,165,muted);arrow(x,165,x,23,muted);label(x+214,165,i?'m':'x');label(x,13,i?'b':'y')})
 ;[0,1,2].forEach((m,i)=>{let col=[gold,blue,green][i];line(48,165-(3-m)*32,48+116,165-(3+m)*32,col,2.5);dot(380+m*85,165-(3-m)*37,col,6);label(412+m*85,153-(3-m)*37,'('+m+','+(3-m)+')',col,15)})
 dot(106,69,ink,5);label(102,37,'(1,3)');label(150,194,'图像位置');label(470,194,'斜率与截距')
 caption='左图三条线都通过同一个点。右图每一颗点对应一条同色的线，横坐标是斜率，纵坐标是截距。';break
 case '5.4':
 title='圆上的一个点能告诉你多少？'
 for(let i=0;i<3;i++){let a=i*2.0944,x=315+79*Math.cos(a),y=108+79*Math.sin(a);line(315,108,x,y,[green,blue,gold][i]);dot(x,y,[green,blue,gold][i],7)}
 dot(315,108,ink);label(338,90,'P');label(120,85,'绳长固定为 5',muted,18);label(510,111,'三个可能的圆心',ink,17)
 caption='三根绳子只有方向不同。想象把其中一根绕 P 旋转一圈，另一端会留下什么轨迹？';break
 case '6.2':case '6.3':{
 let first=key==='6.2';title=first?'先把亮度排到一条数轴上':'一个窗口只看见附近的样本'
 const xy=v=>50+v*49
 line(40,113,600,113,muted)
 for(let i=0;i<12;i++){line(xy(i),108,xy(i),119,muted);label(xy(i),143,i,muted,14)}
 const pts=first?[1,2,9,10]:[1,2,3,6]
 pts.forEach(i=>dot(xy(i),113,blue,8))
 if(first){label(xy(1.5),37,'1 和 2 的中点',green,16);arrow(xy(1.5),54,xy(1.5),95,green);label(469,55,'再看右边这组',muted,16)}
 else{box(xy(1)-10,82,314,81,'none',blue);label(xy(4),38,'窗口中心 4',green);arrow(xy(4),52,xy(4),96,green)}
 caption='蓝点是参与计算的原始数据。注意人们常说的中心，可以落在两个真实样本之间。';break}
 case '7.1':
 title='用手指挡住窗外，想象在三个地方各挪一格'
 for(let i=0;i<3;i++){
 let x=25+i*212
 box(x,15,166,139,pale,'none',2)
 if(i)box(x,15,83,i===1?139:70,ink,'none',0)
 box(x+46,50,74,69,'none',gold,1)
 label(x+83,181,['墙面','直边','窗角'][i])
 }
 caption='橙框表示看到的范围。先水平挪，再竖直挪。哪种情况下，原来的图案最难重新定位？';break
 case '8.1':
 title='一条射线，两个相似三角形'
 line(75,172,560,172,muted);line(75,172,560,27,blue,3)
 line(560,27,560,172,blue,3);line(233,125,233,172,green,3)
 dot(75,172,ink);dot(233,125,green);dot(560,27,blue)
 label(74,192,'光心');label(151,153,'f',green);label(254,149,'x',green);label(580,101,'X',blue);label(554,12,'空间点',blue,15)
 label(320,194,'深度 Z',muted);label(199,109,'投影点',green,15)
 caption='相机朝右看。小三角形的两条直角边是 f、x，大三角形的是 Z、X。这里把横向偏移画在纸面的竖直方向。';break
 case '8.4':
 title='有一只眼睛看不到 B'
 ;[['A','B','C'],['A','','C']].forEach((xs,i)=>{label(76,54+99*i,i?'右图':'左图');xs.forEach((v,t)=>{if(v){box(148+t*160,27+i*99,109,52,v==='B'?'#ffead6':pale);label(203+t*160,54+i*99,v)}})})
 ;[203,523].forEach(x=>line(x,79,x,126,green,3));label(363,150,'被遮挡',muted,15)
 caption='若不允许空缺，右图中原本应该留给 C 的位置就会被占用。';break
 case '9.3':
 title='多数局部匹配支持怎样的平移？'
 ;[5,5,5,41].forEach((v,i)=>{let y=34+i*46;label(77,y,'匹配 '+(i+1),muted,15);dot(151,y,ink);arrow(151,y,151+v*9,y,i===3?gold:blue,3);label(190+v*9,y,'+'+v,i===3?gold:blue)})
 caption='从左向右画每个点的位移。若要让尽可能多的箭头接受同一种解释，应如何看待长度异常的那根？';break
 case '10.2':
 title='先把一维的区间求和想透'
 label(91,53,'原始读数');label(91,154,'到此为止的和')
 ;[2,5,1,4].forEach((v,i)=>{box(270+80*i,24,76,58,i?pale:ice);label(308+80*i,54,v);arrow(308+80*i,87,308+80*i,116,muted,1.5)})
 ;[0,2,7,8,12].forEach((v,i)=>{box(190+80*i,124,76,58,ice);label(228+80*i,154,v)})
 caption='浅蓝色区间是想保留的部分。把左端之前的总和去掉，右端就只剩我们要的数。';break
 case '11.3':
 title='先从左往右计算，再从右往左追问'
 ;['权重','预测','损失'].forEach((t,i)=>{box(20+i*235,73,130,66,pale);label(85+i*235,107,t,ink,20)})
 ;[0,1].forEach(i=>{let x=156+i*235;arrow(x,93,x+91,93,blue);arrow(x+91,123,x,123,green);label(x+45,54,i?'局部斜率 2':'局部斜率 3',muted,16)})
 label(320,169,'预测变化 3 倍，再传到损失，两段合起来约 6 倍。',green,16)
 caption='蓝色是正向计算，绿色是沿依赖关系往回传递影响。';break
 case '12.1':
 title='匹配时看的线索，与取回来的内容'
 ;['查询 Q','两个候选的键 K','候选提供的值 V'].forEach((t,i)=>label([100,323,540][i],28,t,ink,16))
 box(23,84,159,58,pale);label(102,113,'找汽车',blue)
 ;['车身','树叶'].forEach((v,i)=>{let yy=78+i*73;box(258,yy-25,130,50,ice);label(323,yy,v);arrow(182,113,252,yy,blue);arrow(395,yy,475,yy,muted);box(485,yy-25,110,50,i?'#c9ecda':'#f9d1d2');label(540,yy,i?'绿色':'红色')})
 caption='这里用词语代替向量。匹配分数决定取用多少，右侧的值提供要拿回来的信息。';break
 case '1.21':{
 title='第 3 格收到了哪两份光'
 label(65,36,'原位置',muted);label(65,176,'落点',muted)
 for(let i=0;i<4;i++){
   const x=174+124*i
   for(const r of [0,1]){
     const on=r?i===2:(i===1||i===2)
     box(x-46,13+r*141,92,44,on?(r?green:pale):ice)
     label(x,36+r*141,'第 '+(i+1)+' 格',on?(r?white:blue):muted,17)
   }
   if(i!==2)arrow(x-8,61,x-8,149,'#bac9dc',1.8)
   if(i!==1&&i<3)arrow(x+12,61,x+109,149,'#bac9dc',1.8)
 }
 arrow(310,61,405,149,blue,3);arrow(430,61,430,149,green,3)
 label(343,121,'½',blue,22);label(449,104,'½',green,22)
 caption='顺着蓝箭头看，光从第 2 格向右散。按住下方第 3 格再逆着箭头看，来源就在左邻和自己。';break}
 case '2.21':{
 title='沿梯度比较时，比较点恰好落在两格中间'
 const data=[[8,3,2],[6,10,8],[3,5,14]]
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const x=201+116*j,y=40+65*i
   box(x-35,y-23,70,46,i===1&&j===1?pale:ice)
   label(x,y,data[i][j],ink,20)
 }
 line(201,73,433,137,blue,2.8,true)
 box(289,80,56,50,pale)
 label(317,105,'10',blue,21,730)
 dot(201,72.5,green,5);dot(433,137.5,gold,5)
 label(123,72,'(8 + 6) / 2 = 7',green,17);label(525,138,'(8 + 14) / 2 = 11',gold,17)
 caption='从中心往右一列，沿同一条斜线还要向下半行。橙点的幅值是 11，因此中心的 10 不能保留。';break}
 case '4.21':{
 title='右边的图决定左边哪些格要参与比较'
 const x=[115,377]
 ;[[[0,5,'?'],[4,'?','?'],['?','?','?']],[[1,1,0],[1,0,0],[0,0,0]]].forEach((arr,k)=>{
   arr.forEach((r,i)=>row(r,x[k],14+i*49,49,(v,j)=>i<2&&i+j<2?pale:ice,(v,j)=>i+j<2?blue:muted))
   box(x[k]-1,13,48,48,'none',gold,6)
   label(x[k]+72,187,k?'掩码 M':'待填窗口 P')
 })
 arrow(272,38,361,38,gold);label(317,77,'真正的 0',gold,15)
 caption='橙框里的灰度是 0，表示黑色。它已经确定，掩码要写 1。灰度未知的地方用问号标出，掩码才写 0。';break}
 case '5.21':{
 title='P、Q 到原点远近不同，在法向上却有同一个影子'
 const ox=184,oy=112,d=46
 const pos=(x,y)=>[ox+x*d,oy-y*d]
 const segment=(a,b,...r)=>line(...pos(...a),...pos(...b),...r)
 const foot=[1.2,1.6]
 arrow(92,oy,558,oy,'#b1c0d4',1.8);arrow(ox,203,ox,12,'#b1c0d4',1.8)
 label(565,oy,'x',muted);label(166,16,'y',muted)
 segment([1.2-.56,1.6+.42],[6.35,-2.2625],green,3)
 segment([0,0],[2,1],'#b1c0d4',2,true);segment([0,0],[6,-2],'#b1c0d4',2,true)
 segment([0,0],foot,blue,3)
 arrow(ox,oy,...pos(.6,.8),blue,3)
 segment([1.068,1.424],[1.244,1.292],blue,1.7);segment([1.244,1.292],[1.376,1.468],blue,1.7)
 dot(...pos(...foot),blue,5);dot(...pos(2,1),green,5);dot(...pos(6,-2),green,5)
 label(163,128,'O');label(112,53,'法向投影 2',blue,16);label(324,51,'P (2, 1)',green)
 label(519,184,'Q (6, −2)',green);label(310,20,'垂足',blue,16);line(284,23,249,37,blue,1.5)
 caption='绿色直线与蓝色法向垂直。把 P 或 Q 垂直投到蓝色方向，都会落在同一个垂足上。图中 y 轴向上。';break}
 case '7.21':{
 title='把三张差分图并排，数清中间格要比较的邻居'
 for(let k=0;k<3;k++){
   let x=36+k*205
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
     let chosen=k===1&&i===1&&j===1
     box(x+j*53,11+i*51,48,46,chosen?gold:pale)
     if(chosen)label(x+77,86,'我',white,17)
     else dot(x+j*53+24,34+i*51,blue,4)
   }
   label(x+77,187,['较小尺度 · 9 格','当前尺度 · 8 格','较大尺度 · 9 格'][k],ink,16)
 }
 caption='三层中心压着同一个空间位置。中间层不和自己比，另外两层的中心都要比。蓝点共 9 + 8 + 9 个。';break}
 case '8.21':{
 title='从左图出发，再从右图反查'
 label(60,44,'左图');label(60,161,'右图')
 for(let j=0;j<2;j++){
   let y=44+117*j
   line(105,y,565,y,muted,1.5)
   for(let k=86;k<=102;k++){
     let x=135+(k-86)*25;line(x,y-4,x,y+4,muted,1.5)
     if([88,92,100].includes(k))label(x,y+(j?25:-25),k,ink)
   }
 }
 arrow(481,47,188,157,blue,3);arrow(185,153,280,49,gold,3)
 dot(485,44,blue,6);dot(185,161,blue,6);dot(285,44,gold,6)
 label(410,103,'向左 12 格',blue,17);label(172,92,'向右 4 格',gold,17)
 line(293,34,478,34,gold,2,true);label(385,18,'相差 8 格',gold,16)
 caption='两行都从左往右编号。蓝箭头由 100 找到 88，橙箭头却由 88 找回 92。前后差 8 格，这对匹配需要重新检查。';break}
 case '11.21':{
 title='长度 8、核宽 3、步长 2，最后一格为什么用不上'
 for(let r=0;r<3;r++){
   label(83,36+65*r,'起点 '+r*2,muted)
   row([0,1,2,3,4,5,6,7],154,11+r*65,53,(_,i)=>i>=2*r&&i<=2*r+2?pale:ice,(_,i)=>i>=2*r&&i<=2*r+2?blue:muted)
   box(152+r*106,9+r*65,160,54,'none',blue,7)
 }
 caption='方格里写的是从 0 开始的位置编号。下一个起点若为 6，需要同时用到 6、7、8，而最右边只有 7。';break}
 case '12.21':{
 title='每一行权重只负责一次查询'
 for(let i=0;i<2;i++){
   let y=62+85*i
   label(66,y,'查询 '+(i+1))
   box(130,y-23,328,46,pale,'none',0)
   let w=328*(i?.804:.196)
   box(130,y-23,w,46,green,'none',0)
   label(130+w/2,y,i?'80.4%':'19.6%',white,15)
   label(294+w/2,y,i?'19.6%':'80.4%',blue,15)
   arrow(472,y,513,y);label(562,y,i?'≈ 4.17':'≈ 7.83',ink,18)
 }
 label(180,16,'树 · 值为 3',green,16);label(401,16,'车 · 值为 9',blue,16);label(561,16,'加权结果',muted,16)
 label(299,196,'每一行都加到 100%',muted,15)
 caption='两个查询面对同样的 3 和 9。第一行更偏向车，结果接近 9。第二行更偏向树，结果接近 3。';break}

 default:return ''
 }
 return '<figure class="conceptFig"><figcaption>'+title+'</figcaption><button class="drawzoom" data-act="drawzoom" aria-label="点击放大示意图"><svg role="img" aria-label="'+title+'" viewBox="0 0 640 213">'+s+'</svg></button><p>'+caption+'</p></figure>'
}
