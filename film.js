import {city} from './city.js'
import {sky,post} from './look.js'
const $=id=>document.getElementById(id),c=$('c'),g=c.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true}),a=$('a'),ctx=$('type').getContext('2d')
const hdr=g.getExtension('EXT_color_buffer_float')
const data=[]
function box(...args){data.push(...args,0)}
city(box)
const count=data.length/9
console.log(count)
for(let j=0;j<6;j++)for(let i=0;i<22;i++){
 let dir=j<3?1:-1,x=-dir*[2.2,6.5,10.8][j%3],z=i*31+j*43+9*Math.sin(i*74+j),s=(i*17+j)%13/13
 function car(dx,y,dz,w,h,d,k){data.push(x+dx,y,z+dz,w,h,d,k,s,dir*(8+j%3*2))}
 car(0,.59,0,1.96,.72,4.7,8);car(0,1.16,-dir*.18,1.72,.52,2.8,2);car(0,1.44,-dir*.18,1.7,.06,2.76,8)
 for(let b of [-1,1]){
 car(.71*b,.73,dir*2.36,.44,.12,.05,5);car(.63*b,.8,-dir*2.36,.66,.11,.05,4)
 for(let d of [-1,1])car(.91*b,.31,d*1.5,.24,.62,.75,2)
 }
}
const cube=[]
for(let i=0;i<3;i++)for(let s of [-1,1])for(let k of [0,1,2,2,3,0]){
 let p=[0,0,0],n=[0,0,0];p[i]=n[i]=s;p[(i+1)%3]=k==0||k==3?-1:1;p[(i+2)%3]=k<2?-1:1;cube.push(...p,...n)
}
function buffer(arr,size,attrs,div){
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(arr),g.STATIC_DRAW)
 let off=0;for(let [i,n] of attrs){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,size*4,off);g.vertexAttribDivisor(i,div);off+=4*n}
}
buffer(cube,6,[[0,3],[1,3]],0);buffer(data,9,[[2,3],[3,3],[4,3]],1)
const head=`#version 300 es
precision highp float;
uniform float t,F,T,M,L,W,P,D;
uniform vec3 eye;
uniform mat3 B;
float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
`
function program(v,f){
 let p=g.createProgram()
 for(let [src,k] of [[v,g.VERTEX_SHADER],[f,g.FRAGMENT_SHADER]]){
 let s=g.createShader(k);g.shaderSource(s,src);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));g.attachShader(p,s)}
 g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));return p
}
const quad=head+`out vec2 uv;void main(){uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(uv*2.-1.,0.,1.);}`
const back=program(quad,head+`in vec2 uv;out vec4 col;
`+sky+`
void main(){
vec2 q=(uv-.5)*vec2(1.77778,1.);
vec3 r=normalize(B*vec3(q,F));
vec3 c=vec3(.002,.005,.009);
if(L>.001)c=mix(c,skyColor(r,T),L);
float d=length(q);
c+=vec3(1.,.54,.22)*(.001/max(.0001,d)+4.*exp(-abs(q.y)*700.-abs(q.x)*11.))*smoothstep(124.7,125.5,t)*(1.-smoothstep(127.,131.,t));
col=vec4(c,smoothstep(25.,29.,t)*(1.-smoothstep(32.,35.,t)));}`)
const vs=head+`
layout(location=0) in vec3 corner;layout(location=1) in vec3 norm;layout(location=2) in vec3 center;layout(location=3) in vec3 dims;layout(location=4) in vec3 info;
out vec3 pos,N,bary,attr;out float dist,rnd;
uniform float mode,H;
void main(){
 vec3 p=center+corner*dims*.5;
 if(info.z!=0.)p.z+=mod(center.z+T*info.z,682.)-center.z-510.;
 if(info.z!=0.){
 if(dims.y==.52&&corner.y>0.)p.xz-=corner.xz*vec2(.08,.40);
 if(dims.y==.06)p.xz-=corner.xz*vec2(.08,.40);
 }
 attr=info;N=norm;bary=vec3(gl_VertexID%3==0,gl_VertexID%3==1,gl_VertexID%3==2);
 float id=float(gl_InstanceID);
 rnd=hash(vec2(id,info.y));
 if(mode==1.)rnd=hash(p.xy+p.z*.37);
 float u=smoothstep(rnd*.54,rnd*.54+.46,P);
 if(mode<2.){
 p.x+=smoothstep(32.,44.,t)*(1.-smoothstep(60.,70.,t))*sin(floor(center.y*.3)+id)*min(dims.y,9.)*.38;
 vec3 axis=vec3(0,94,-171);
 vec3 v=p-axis;
 float angle=u*(1.8+rnd*3.8);
 v.xz=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*v.xz;
 v.y+=u*(rnd*360.-130.);
 p=axis+v*(1.+u*.58)*(1.-smoothstep(.55,1.,P));
 }else{
 float h=hash(vec2(id,72.)),z=hash(vec2(id,46.));
 p=eye+vec3((rnd-.5)*33.,mod(h*18.-T*12.,18.)-9.,-z*19.-.6);
 p-=smoothstep(24.,28.,t)*(1.-smoothstep(34.,36.,t))*(eye-vec3(.1,1.8,-43.));
 p.y+=float(gl_VertexID)*(.034+.31*(1.-smoothstep(24.,30.,t)+smoothstep(134.,137.,t)));
 }
 pos=p;vec3 q=(p-eye)*B;dist=q.z;
 gl_Position=vec4(q.xy*vec2(1.125,2.)*F,q.z*1.00008-.08,q.z);
 gl_PointSize=clamp(H*.002*(.55+240./max(1.,q.z)),1.,H*.012);if(mode==3.)gl_PointSize=clamp(H*.045/max(q.z,1.),1.,H*.024);
 if(mode==0.&&u>.19)gl_Position=vec4(2,2,2,1);
}`
const geo=program(vs,head+`
in vec3 pos,N,bary,attr;in float dist,rnd;
out vec4 col;
uniform float mode;
void main(){
 vec3 gold=vec3(1.,.42,.11),ice=vec3(.46,.83,1.);
 if(mode==3.){vec2 v=gl_PointCoord-.5;float d=length(v);col=vec4(D*ice*(.065+1.3*exp(-dot(v+.14,v+.14)*95.)+.43*smoothstep(.3,.47,d))*step(d,.5),0.);return;}
 if(mode==2.){col=vec4(ice*.12*D,0.);return;}
 if(mode==1.){vec2 q=gl_PointCoord-.5;col=vec4(mix(ice,gold,step(.55,rnd))*exp(-dot(q,q)*14.)*(.095+.41*P),1.);return;}
 vec3 r=normalize(pos-eye),sun=normalize(vec3(-.32,.14,-1.));
 float k=attr.x,s=attr.y;
 vec2 v=vec2(dot(pos.xz,abs(N.zx)),pos.y);
 float light=max(0.,dot(N,sun)),facing=pow(1.-abs(dot(N,r)),4.);
 float ao=.32+.68*smoothstep(0.,110.,pos.y);
 vec3 c=vec3(.12,.17,.21)*(.5+N.y*.5)+light*gold*.24;
 if(k==0.&&N.y==0.){
 vec2 a=v/vec2(1.35+s,3.45);
 vec2 b=abs(fract(a)-.5);
 float pane=1.-smoothstep(.36,.45,max(b.x,b.y*1.12));
 float h=hash(floor(a)+s);
 vec3 refl=reflect(r,N);
 float shine=pow(max(0.,dot(refl,sun)),65.);
 c=mix(c*(.4+s),vec3(.035,.085,.12)*(.45+h*.4+s)+(.23+facing)*vec3(.3,.42,.5)*smoothstep(-.15,.5,refl.y)+gold*shine*2.,pane);
 c+=pane*step(.91,h)*gold*(.35+h)*step(.38,hash(vec2(floor(a.y),s)));
 }
 if(k==2.)c*=.11;
 if(attr.z!=0.&&k==2.){
 if(pos.y<.64){
 
 c=vec3(.009,.012,.016);
 }else c+=vec3(.08,.12,.16)*smoothstep(.99,1.44,pos.y);
 }
 if(k==8.)c*=.2+s*s*2.;
 c*=ao;
 if(k>=3.&&k<=5.)c=k==3.?gold*4.:k==4.?vec3(6.,.06,.01):ice*6.;
 if(k==6.){
 float h=.42+.16*hash(floor(pos.xz*vec2(35,15)));
 c=vec3(.025,.043,.062)+vec3(.2,.28,.32)*pow(1.-abs(r.y),6.)*(.5+h)*exp(-abs(pos.x)*.1);
 c+=gold*.39*exp(-abs(abs(pos.x)-11.+h*2.)*1.4)*pow(1.-abs(r.y),5.);
 }
 // Project light streaks along the wet avenue
 if(k==6.&&abs(pos.x)<13.){
 float ripple=hash(floor(pos.xz*vec2(3.,49.)))-.5;
 for(int j=0;j<6;j++){
 float dir=j<3?1.:-1.,lane=mod(float(j),3.);
 float dx=pos.x+dir*(2.2+4.3*lane)+ripple*.75;
 float i=floor((pos.z+510.-float(j)*43.-T*dir*(8.+lane*2.)+9.)/31.);
 float dz=pos.z+510.-float(j)*43.-T*dir*(8.+lane*2.)-31.*i-9.*sin(mod(i,22.)*74.+float(j));
 c+=(j<3?ice:vec3(1.,.044,.008))*exp(-abs(dz)*.24-abs(abs(dx)-.69)*4.)*(.62+ripple);
 }
 float shadow=sin(pos.z*.0604+smoothstep(25.,35.,t)*5.);
 c*=.55+.45*smoothstep(-.4,.22,shadow);
 }
 if(k==7.)c=vec3(.39,.38,.29);
 float fog=1.-exp(-max(dist,0.)*.0036);
 vec3 haze=vec3(.36,.46,.49)+vec3(.64,.29,.09)*pow(max(0.,dot(r,sun)),12.);
 vec3 b=bary/max(fwidth(bary),vec3(.000001));
 float edge=1.-smoothstep(.15,1.15,min(b.x,min(b.y,b.z)));
 float peel=smoothstep(0.,.25,1.-M-.68*hash(floor(pos.xz/14.)+floor(pos.y*.12)));
 vec3 base=mix(c,haze,fog)*L;
 float pulse=exp(-abs(pos.y-mod(t*23.,240.))*.33);
 vec3 mesh=(.006+.36*edge)*mix(ice,gold,step(.76,s))*(1.-fog*.86)*(1.+pulse*6.);
 float rack=smoothstep(25.,29.,t)*(1.-smoothstep(32.,35.,t));
 col=vec4(mix(base,mesh*W,peel)+mesh*W*(1.-peel)*.33,rack*smoothstep(3.,28.,dist));
}`)
const finish=program(quad,post)
const fb=g.createFramebuffer(),tex=g.createTexture(),dep=g.createRenderbuffer()
function size(h){
 c.height=ctx.canvas.height=h;c.width=ctx.canvas.width=Math.round(h*16/9)
 g.viewport(0,0,c.width,h);g.bindTexture(g.TEXTURE_2D,tex);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)
 g.texImage2D(g.TEXTURE_2D,0,hdr?g.RGBA16F:g.RGBA8,c.width,h,0,g.RGBA,hdr?g.HALF_FLOAT:g.UNSIGNED_BYTE,null)
 g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,tex,0)
 g.bindRenderbuffer(g.RENDERBUFFER,dep);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT24,c.width,h)
 g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,dep)
}
const shots=[
 [0,[0,205,134,-51,113,-171,1.06],[6,159,33,-46,106,-171,.94]],
 [10,[0,4,90,0,9,-100,.82],[0,1.3,-33,0,11,-180,.8]],
 [19,[4,1.1,36,0,3,-30,1.2],[4,1.3,-43,0,3,-100,1.3]],
 [25,[.1,1.8,-43,1,4,-105,1.1],[1,2,-49,4,6,-110,1.45]],
 [35,[0,11,-55,-10,47,-121,.65],[0,21,-69,-16,101,-160,.73]],
 [45,[0,60,-80,-51,107,-171,.78],[0,92,-120,-51,136,-171,.73]],
 [53,[1,12,20,0,25,-150,.68],[1,36,-83,0,57,-200,.73]],
 [61,[15,257,24,-40,78,-170,.79],[54,308,-108,-51,32,-171,.8]],
 [70,[0,8,-90,0,22,-280,.76],[0,41,-218,0,25,-380,.81]],
 [82,[0,80,-120,-51,120,-171,.75],[0,143,-166,-51,122,-171,.62]],
 [95,[0,218,79,0,59,-171,.7],[0,293,145,0,70,-171,.72]],
 [103,[0,32,2,0,90,-171,.67],[0,79,-127,0,96,-171,.56]],
 [111,[80,305,249,0,94,-171,.72],[-210,177,269,0,94,-171,.8]],
 [125,[-210,177,269,0,94,-171,.8],[0,206,167,0,94,-171,.8]],
 [135,[0,2,72,0,12,-150,.78],[0,1,25,0,19,-150,.84]],[150]]
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),unit=v=>v.map(x=>x/Math.hypot(...v))
let lab=false,timer,yaw=0,pitch=0
const surface=ctx.canvas
surface.style.touchAction='none'
surface.onpointerdown=e=>{if(lab)surface.setPointerCapture(e.pointerId)}
surface.onpointermove=e=>{
 if(!lab||!surface.hasPointerCapture(e.pointerId))return
 yaw+=e.movementX*.005;pitch=Math.max(-.8,Math.min(.8,pitch+e.movementY*.003))
 refresh()
}
const sliders=['材质','光照','网格','粒子'].map(n=>{let e=document.createElement('input');e.type='range';e.value=50;$('panel').append(n,e);e.oninput=refresh;return e})
function render(t){
 let i=shots.findLastIndex(s=>s[0]<=Math.min(149.999,t)),[begin,A,Z]=shots[i],u=(t-begin)/(shots[i+1][0]-begin)
 let [x,y,z,X,Y,J,F]=A.map((v,j)=>v+(Z[j]-v)*u)
 if(lab){
 let dx=X-x,dz=J-z
 X=x+dx*Math.cos(yaw)-dz*Math.sin(yaw);J=z+dx*Math.sin(yaw)+dz*Math.cos(yaw);Y+=pitch*Math.hypot(dx,dz)
 }
 let f=unit([X-x,Y-y,J-z]),r=unit([-f[2],0,f[0]]),b=[-f[1]*r[2],f[0]*r[2]-f[2]*r[0],f[1]*r[0]]
 let S=(l,h)=>smooth((t-l)/(h-l))
 let M=1-S(44,69)+S(129,135),L=1-S(53,73)+S(128,135),W=S(43,54)-S(117,122)+S(126,130)-S(131,136),P=S(94,123)-S(126,134)
 if(lab)[M,L,W,P]=sliders.map(e=>e.value/100)
 let T=Math.min(t,25)+Math.min(Math.max(t-25,0),5)**1*.5*(2-clamp((t-25)/5))-Math.max(0,t-130)
 let D=(1-S(39,47)+S(134,139))*L
 function use(p,mode){
 g.useProgram(p);let loc=k=>g.getUniformLocation(p,k)
 for(let [k,v] of Object.entries({t,F,T,M,L,W,P,D,mode,H:c.height}))g.uniform1f(loc(k),v)
 g.uniform3f(loc('eye'),x,y,z);g.uniformMatrix3fv(loc('B'),false,[...r,...b,...f])
 }
 g.bindFramebuffer(g.FRAMEBUFFER,fb);g.clear(g.DEPTH_BUFFER_BIT);use(back,0);g.drawArrays(g.TRIANGLES,0,3)
 let n=data.length/9
 if(P<.99999){
 g.enable(g.DEPTH_TEST);use(geo,0);g.drawArraysInstanced(g.TRIANGLES,0,36,n)
 g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.depthMask(false)
 if(P>.001){use(geo,1);g.drawArraysInstanced(g.POINTS,0,12,n)}
 if(D>.01){use(geo,2);g.drawArraysInstanced(g.LINES,0,2,750);if(t>24&&t<36){use(geo,3);g.uniform1f(g.getUniformLocation(geo,"D"),S(24,29)-S(33,35));g.drawArraysInstanced(g.POINTS,0,1,750)}}
 g.depthMask(true);g.disable(g.BLEND);g.disable(g.DEPTH_TEST)
 }
 g.bindFramebuffer(g.FRAMEBUFFER,null);use(finish,0);g.drawArrays(g.TRIANGLES,0,3)
 let h=c.height,w=c.width
 ctx.setTransform(w/1920,0,0,h/1080,0,0);ctx.clearRect(0,0,1920,1080);ctx.fillStyle='black'
 ctx.fillRect(0,0,1920,135);ctx.fillRect(0,945,1920,135)
 // Project the actual camera axes and trace samples of the vertex stream.
 if(t>69&&t<96){
 ctx.save();ctx.beginPath();ctx.rect(0,135,1920,810);ctx.clip()
 ctx.globalAlpha=S(69,73)-S(92,96);ctx.strokeStyle='#f8c78a88';ctx.fillStyle='#ffda9d';ctx.font='16px monospace';ctx.textAlign='left';ctx.letterSpacing='1px'
 const dot=(a,b)=>a.reduce((s,x,j)=>s+x*b[j],0)
 function project(v){let q=[v[0]-x,v[1]-y,v[2]-z],d=dot(q,f);return d>1?[960+1080*F*dot(q,r)/d,540-1080*F*dot(q,b)/d]:null}
 for(let j=0;j<count;j+=17){
 let p=data.slice(j*9,j*9+3),q=project(p),e=project([p[0]+32,p[1]-14,p[2]+100])
 if(!q||!e||q[0]<0||q[0]>1920)continue
 let l=(t*.55+j*.023)%1
 ctx.beginPath();ctx.moveTo(...q);ctx.lineTo(...e);ctx.stroke()
 ctx.fillRect(q[0]+(e[0]-q[0])*l,q[1]+(e[1]-q[1])*l,4,4)
 }
 ctx.fillText('VIEW   /   03 × 03',107,747)
 ;[r,b,f].forEach((row,j)=>ctx.fillText('[ '+row.map(v=>v.toFixed(3).padStart(6)).join('   ')+' ]',107,786+27*j))
 ctx.restore()
 }
 ctx.globalAlpha=lab?0:Math.max(1-S(0,3),S(142,144),S(120,122)-S(124,125));ctx.fillRect(0,0,1920,1080)
 ctx.globalAlpha=lab?0:S(143,145)-S(148,150);ctx.textAlign='center';ctx.fillStyle='#ece5d4';ctx.font='56px serif';ctx.letterSpacing=(16+2*(t-143))+'px';ctx.fillText('世界正在取消渲染',960,521);ctx.font='18px sans-serif';ctx.letterSpacing='10px';ctx.fillText('THE WORLD IS UNRENDERING',960,591);ctx.globalAlpha=1
}
window.frame=(t,h)=>{if(h&&h!=c.height)size(h);render(t);ctx.globalCompositeOperation='destination-over';ctx.drawImage(c,0,0,1920,1080);ctx.globalCompositeOperation='source-over';return ctx.canvas.toDataURL('image/jpeg',.94).split(',')[1]}
function refresh(){render(a.currentTime);$('seek').value=a.currentTime;$('clock').textContent=new Date(a.currentTime*1000).toISOString().slice(14,19)}
function tick(){refresh();if(!a.paused)requestAnimationFrame(tick)}
function toggle(){$('start').hidden=true;a.paused?a.play():a.pause()}
a.onplay=()=>{$('play').textContent='Ⅱ';tick();wake()};a.onpause=()=>{$('play').textContent='▶';wake()}
$('start').onclick=$('play').onclick=toggle
$('seek').oninput=e=>{$('start').hidden=true;a.currentTime=+e.target.value;refresh()}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('res').onchange=()=>{size(parseInt($('res').value));refresh()}
$('lab').onclick=()=>{a.pause();$('start').hidden=true;lab=!lab;yaw=pitch=0;$('panel').hidden=!lab;$('lab').textContent=lab?'影片':'解构';refresh()}
function wake(){clearTimeout(timer);$('bar').style.opacity=1;if(!a.paused&&!lab)timer=setTimeout(()=>$('bar').style.opacity=0,2200)}
onpointermove=onpointerdown=wake
size(720);render(6)
