import {motor} from './motor.js'
import {icon,setup,sync} from './ui.js'
import {eclipse} from './eclipse.js'
import {camera,edit} from './camera.js'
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
 let roof=.41+.18*s,base=2.95+.42*s
 car(0,.58,0,1.96,.69,4.7,8)
 car(0,.925+roof*.5,-dir*.18,1.78,roof,base,2)
 car(0,.936+roof,-dir*.18,1.49,.049,base-1.37,8)
 car(0,.38,-dir*2.35,1.83,.14,.06,2)
 car(0,.59,-dir*2.36,.46,.12,.025,7)
 for(let b of [-1,1]){
 car(.64*b,.74,dir*2.34,.51,.083,.06,5);car(.62*b,.77,-dir*2.34,.59,.082,.065,4)
 for(let d of [-1,1])car(.925*b,.338,d*1.53,.225,.678,.678,2)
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
const instances=g.getParameter(g.ARRAY_BUFFER_BINDING)
const original=new Float32Array(data),visible=new Float32Array(data.length)
let filtered=false
// Conservative camera-space box test. Never discard a displaced vertex.
function cull(x,y,z,r,b,f,F,T,detail,all){
 if(all){
  if(filtered){g.bindBuffer(g.ARRAY_BUFFER,instances);g.bufferSubData(g.ARRAY_BUFFER,0,original)}
  filtered=false;return original.length/9
 }
 let used=0
 for(let i=0;i<original.length;i+=9){
  const speed=original[i+8],dx=original[i]-x,dy=original[i+1]-y
  const dz=(speed?((original[i+2]+T*speed+682)%682)-510:original[i+2])-z
  if(speed&&detail&&Math.abs(dz)<63.9)continue
  const d=dx*f[0]+dy*f[1]+dz*f[2]
  const radius=(original[i+3]+original[i+4]+original[i+5])*.5+3
  if(d< -radius||Math.abs(dx*r[0]+dy*r[1]+dz*r[2])>(d+radius)*.90/F+radius||
     Math.abs(dx*b[0]+dy*b[1]+dz*b[2])>(d+radius)*.51/F+radius)continue
  for(let j=0;j<9;j++)visible[used++]=original[i+j]
 }
 filtered=true;g.bindBuffer(g.ARRAY_BUFFER,instances)
 if(used)g.bufferSubData(g.ARRAY_BUFFER,0,visible,0,used)
 return used/9
}
const head=`#version 300 es
precision highp float;
uniform float t,F,T,M,L,W,P,D,cover;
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
`+sky+eclipse+`
void main(){
vec2 q=(uv-.5)*vec2(1.77778,1.);
vec3 r=normalize(B*vec3(q,F));
vec3 c=vec3(.002,.005,.009);
if(L>.001)c=mix(c,skyColor(r,T),L);
if(cover>.5)c=eclipseLight(c,q,0.);
else if(t<10.8)c=mix(c,eclipseLight(c,q+vec2(.08+.011*t,-.103+.015*t),t),.83*(1.-smoothstep(5.,10.,t)));
float d=length(q);
c+=vec3(1.,.54,.22)*(.001/max(.0001,d)+4.*exp(-abs(q.y)*700.-abs(q.x)*11.))*smoothstep(124.7,125.5,t)*(1.-smoothstep(127.,131.,t));
col=vec4(c,smoothstep(25.,29.,t)*(1.-smoothstep(32.,35.,t)));}`)
const vs=head+`
layout(location=0) in vec3 corner;layout(location=1) in vec3 norm;layout(location=2) in vec3 center;layout(location=3) in vec3 dims;layout(location=4) in vec3 info;
out vec3 local;flat out vec3 dim;out vec3 pos,bary;flat out vec3 N,attr;out float dist,rnd;
uniform float mode,H,detail;
void main(){
 local=corner;dim=dims;
 vec3 p=center+corner*dims*.5;
 if(info.z!=0.)p.z+=mod(center.z+T*info.z,682.)-center.z-510.;
 if(info.z!=0.){
 if(info.x==2.&&center.y>1.&&corner.y>0.)p.xz-=corner.xz*vec2(.145,.685);
 if(info.x==8.&&dims.y>.5&&corner.y<0.)p.xz-=corner.xz*vec2(.075,.13);
 }
 attr=info;N=norm;bary=vec3(gl_VertexID%3==0,gl_VertexID%3==1,gl_VertexID%3==2);
 float id=float(gl_InstanceID);
 rnd=mode<2.?hash(center.xz+vec2(center.y,info.y)):hash(vec2(id,info.y));
 if(mode==1.)rnd=hash(p.xy+p.z*.37);
 float release=clamp(.33*(1.-smoothstep(0.,200.,center.y))+.21*rnd+.16*smoothstep(0.,350.,length(center.xz+vec2(0.,171.))),0.,.68);
 float u=smoothstep(release,1.,P);
 float drift=smoothstep(release,release+.19,P);
 if(mode<2.){
 p.x+=smoothstep(32.,44.,t)*(1.-smoothstep(60.,70.,t))*sin(center.z*.06+center.y*.03+t*.39)*min(dims.y,9.)*.24;
 if(mode==0.)p-=corner*dims*.5*drift;
 vec3 axis=vec3(0,94,-171);
 vec3 v=p-axis;
 float angle=u*(1.9+rnd*3.3)+.46*sin(v.y*.026+u*4.)*u;
 v.xz+=u*vec2(41.,27.)*sin(vec2(3.,4.)*rnd+u*8.);
 
 v.xz=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*v.xz;
 v.y+=u*(rnd*340.-132.)+sin(u*3.14159)*(74.+rnd*29.);
 p=axis+v*(1.+u*.58)*(1.-smoothstep(.55,1.,P));
 }else{
 float h=hash(vec2(id,72.)),z=hash(vec2(id,46.));
 p=eye+vec3((rnd-.5)*33.,mod(h*18.-T*12.,18.)-9.,-z*19.-.6);
 p-=smoothstep(24.,28.,t)*(1.-smoothstep(34.,36.,t))*(eye-vec3(.1,1.35,-43.));
 p.y+=float(gl_VertexID)*(.034+.31*(1.-smoothstep(24.,30.,t)+smoothstep(134.,137.,t)));
 }
 pos=p;vec3 q=(p-eye)*B;dist=q.z;
 gl_Position=vec4(q.xy*vec2(1.125,2.)*F,q.z*1.00008-.08,q.z);
 gl_PointSize=clamp(H*.002*(.55+240./max(1.,q.z)),1.,H*.012);if(mode==3.)gl_PointSize=clamp(H*.045/max(q.z,1.),1.,H*.024);
 if(mode==0.&&info.z!=0.&&detail>.5&&abs(p.z-eye.z-corner.z*dims.z*.5)<64.)gl_Position=vec4(2,2,2,1);
 if(mode==0.&&drift>.999)gl_Position=vec4(2,2,2,1);
}`
const geo=program(vs,head+`
in vec3 local;flat in vec3 dim;in vec3 pos,bary;flat in vec3 N,attr;in float dist,rnd;
out vec4 col;
uniform float mode;
void main(){
 vec3 gold=vec3(1.,.42,.11),ice=vec3(.46,.83,1.);
 if(mode==3.){vec2 v=gl_PointCoord-.5;float d=length(v);col=vec4(D*ice*(.065+1.3*exp(-dot(v+.14,v+.14)*95.)+.43*smoothstep(.3,.47,d))*step(d,.5),0.);return;}
 if(mode==2.){col=vec4(ice*.12*D,0.);return;}
 if(mode==1.){vec2 q=gl_PointCoord-.5;col=vec4(mix(ice,gold,step(.55,rnd))*exp(-dot(q,q)*14.)*(.08+.44*P)*smoothstep(.018,.29,P),1.);return;}
 vec3 r=normalize(pos-eye),sun=normalize(vec3(-.32,.14,-1.));
 float k=attr.x,s=attr.y;
 vec2 v=vec2(dot(pos.xz,abs(N.zx)),pos.y);
 float light=max(0.,dot(N,sun)),facing=pow(1.-abs(dot(N,r)),4.);
 float ao=.32+.68*smoothstep(0.,110.,pos.y);
 vec3 c=vec3(.12,.17,.21)*(.5+N.y*.5)+light*gold*.24;
 if(k==0.&&N.y==0.){
 vec2 a=v/vec2(1.35+s,3.45);
 vec2 b=abs(fract(a)-.5);
 float footprint=clamp(max(fwidth(a.x),fwidth(a.y)),0.,1.);
 float pane=mix(1.-smoothstep(.34,.48,max(b.x,b.y*1.12)),.59,footprint);
 float h=hash(floor(a)+s);
 vec3 refl=reflect(r,N);
 float shine=pow(max(0.,dot(refl,sun)),65.);
 c=mix(c*(.4+s),vec3(.035,.085,.12)*(.45+h*.4+s)+(.23+facing)*vec3(.3,.42,.5)*smoothstep(-.15,.5,refl.y)+gold*shine*2.,pane);
 float lamp=step(.91,h)*step(.38,hash(vec2(floor(a.y),s)));
 c+=pane*mix(lamp,.055,footprint)*gold*(.35+h);
 float veil=.5+.5*sin(v.x*.26+sin(v.y*.044+s*31.)*1.9);
 c*=.69+.38*veil;
 c+=vec3(.065,.109,.12)*pane*pow(veil,3.)*smoothstep(-.31,.6,refl.y);
 }
 if(k==2.)c*=.11;
 if(attr.z!=0.){
  if(k==2.&&dim.x<.3){
   float radius=length(local.yz);
   if(radius>1.)discard;
   float spokes=pow(abs(cos(atan(local.z,local.y)*5.+T*attr.z*2.95*5.)),5.);
   c=vec3(.014+.03*radius)+vec3(.31,.4,.48)*(1.-smoothstep(.54,.62,radius))*(.35+spokes);
  }else if(k==2.&&pos.y>.9){
   float pillar=1.-smoothstep(.035,.065,abs(local.z-.06));
   c=vec3(.055,.095,.125)*(.5+smoothstep(-1.,1.,local.y)*1.7);
   c*=1.-.75*max(pillar*abs(N.x),smoothstep(.86,1.,abs(local.y)));
  }else if(k==8.){
   float rim=smoothstep(.78,1.,abs(local.x*local.z));
   if(rim>.57)discard;
   vec3 paint=mix(vec3(.034,.062,.083),vec3(.63,.62,.56),pow(s,3.));
   if(s>.61&&s<.7)paint=vec3(.39,.085,.038);
   c=paint*(.6+.38*local.y)+vec3(.13,.22,.29)*(.12+rim+pow(max(0.,local.y),9.)+max(N.y,0.));
   c*=1.-.78*smoothstep(.6,.91,-local.y);
  }
 }
 c*=ao;
 if(k>=3.&&k<=5.)c=k==3.?gold*4.:k==4.?vec3(6.,.06,.01):ice*6.;
 if(k==6.){
 float h=.42+.065*hash(floor(pos.xz*vec2(35,15)));
 c=vec3(.025,.043,.062)+vec3(.2,.28,.32)*pow(1.-abs(r.y),6.)*(.5+h)*exp(-abs(pos.x)*.1);
 c+=gold*.39*exp(-abs(abs(pos.x)-11.+h*2.)*1.4)*pow(1.-abs(r.y),5.);
 }
 // Project light streaks along the wet avenue
 if(k==6.&&abs(pos.x)<13.){
 float ripple=(hash(floor(pos.xz*vec2(3.,49.)))-.5)*.61;
 for(int j=0;j<6;j++){
 float dir=j<3?1.:-1.,lane=mod(float(j),3.);
 float dx=pos.x+dir*(2.2+4.3*lane)+ripple*.75;
 float i=floor((pos.z+510.-float(j)*43.-T*dir*(8.+lane*2.)+9.)/31.);
 float dz=pos.z+510.-float(j)*43.-T*dir*(8.+lane*2.)-31.*i-9.*sin(mod(i,22.)*74.+float(j));
 c+=(j<3?ice:vec3(1.,.044,.008))*exp(-abs(dz)*.24-abs(abs(dx)-.69)*4.)*(.54+ripple);
 c*=1.-.86*(1.-smoothstep(.79,1.54,abs(dx)))*(1.-smoothstep(1.76,3.36,abs(dz)));
 }
 float shadow=sin(pos.z*.0604+smoothstep(25.,35.,t)*5.);
 c*=.55+.45*smoothstep(-.4,.22,shadow);
 }
 if(k==9.)c=vec3(.34,.192,.091)*(.36+.78*light+facing*1.3+.12*sin(pos.y*47.));
 if(k==10.){
  vec2 glass=fract(v/vec2(1.65,3.4));
  float shade=hash(floor(v/vec2(1.65,3.4)));
  c=vec3(.19,.12,.07)+gold*(.21+.41*shade)*(.43+glass.y*.72);
  c*=.35+.65*smoothstep(.012,.04,glass.x);
  c+=gold*exp(-abs(glass.y-.85)*67.);
 }
 if(k==7.)c=vec3(.39,.38,.29);
 float fog=1.-exp(-max(dist,0.)*(.0023+.0016*exp(-abs(pos.y)*.031)));
 vec3 haze=vec3(.36,.46,.49)+vec3(.64,.29,.09)*pow(max(0.,dot(r,sun)),12.);
 vec3 b=bary/max(fwidth(bary),vec3(.000001));
 float edge=1.-smoothstep(.15,1.15,min(b.x,min(b.y,b.z)));
 float band=.5+.5*sin(.025*pos.x+.017*pos.z+.89*sin(pos.y*.07));
 float wave=.4*(1.-smoothstep(0.,188.,pos.y))+.22*band+.11*s;
 float peel=smoothstep(wave,wave+.26,1.-M);
 float seam=pow(4.*peel*(1.-peel),3.);
 vec3 base=mix(c,haze,fog)*L;
 float pulse=pow(.5+.5*cos(pos.y*.057-t*1.3+pos.x*.013),17.);
 vec3 mesh=(.004+.29*edge)*mix(ice,gold,step(.76,s))*(1.-fog*.86)*(1.+pulse*1.9)+gold*seam*(.043+.82*edge);
 float rack=smoothstep(25.,29.,t)*(1.-smoothstep(32.,35.,t));
 col=vec4(mix(base,mesh*W,peel)+mesh*W*(1.-peel)*.15,rack*smoothstep(3.,28.,dist));
}`)
const drive=motor(g,program,buffer,head)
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
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),unit=v=>v.map(x=>x/Math.hypot(...v))
let cover=false,lab=false,timer,yaw=0,pitch=0
const surface=ctx.canvas
surface.style.touchAction='none'
surface.onpointerdown=e=>{if(lab)surface.setPointerCapture(e.pointerId)}
surface.onpointermove=e=>{
 if(!lab||!surface.hasPointerCapture(e.pointerId))return
 yaw+=e.movementX*.005;pitch=Math.max(-.8,Math.min(.8,pitch+e.movementY*.003))
 refresh()
}
const sliders=['材质','光照','网格','粒子'].map(n=>{let e=document.createElement('input');e.type='range';e.value=[38,72,89,0][$('panel').querySelectorAll('input').length]
 const label=document.createElement('label'),out=document.createElement('output')
 label.append(n,out,e);$('panel').append(label)
 function update(){out.textContent=e.value+'%';e.style.setProperty('--pct',e.value+'%')}
 update();e.oninput=()=>{update();refresh()};return e})
function render(t){
 const [index,mix]=edit(t)
 if(!lab&&mix>0){
   draw(t,index+1)
   ctx.globalCompositeOperation='destination-over'
   ctx.drawImage(c,0,0,1920,1080)
   ctx.globalCompositeOperation='source-over'
   ctx.canvas.style.opacity=mix
   draw(t,index,true)
 }else{
   ctx.canvas.style.opacity=1
   draw(t,index+(mix>=.5?1:0))
 }
}
function draw(t,index,under=false){
 let [x,y,z,X,Y,J,F,roll]=camera(t,index)
 if(cover){x=-179;y=184;z=244;X=x;Y=195;J=144;F=1.1;roll=0}
 if(lab){
 let dx=X-x,dz=J-z
 X=x+dx*Math.cos(yaw)-dz*Math.sin(yaw);J=z+dx*Math.sin(yaw)+dz*Math.cos(yaw);Y+=pitch*Math.hypot(dx,dz)
 }
 let f=unit([X-x,Y-y,J-z]),r=unit([-f[2],0,f[0]]),b=[-f[1]*r[2],f[0]*r[2]-f[2]*r[0],f[1]*r[0]]
 const R=r.map((v,j)=>v*Math.cos(roll)+b[j]*Math.sin(roll))
 b=b.map((v,j)=>v*Math.cos(roll)-r[j]*Math.sin(roll));r=R
 let S=(l,h)=>smooth((t-l)/(h-l))
 let M=1-S(44,69)+S(129,135),L=1-S(53,73)+S(128,135),W=S(43,54)-S(117,122)+S(126,130)-S(131,136),P=S(92,123)-S(126,135)
 if(lab)[M,L,W,P]=sliders.map(e=>e.value/100)
 let T=Math.min(t,24)+1.7*(1-Math.exp(-Math.max(0,t-24)/1.7))-Math.max(0,t-130)*S(130,134)
 let D=cover?0:(1-S(39,47)+S(134,139))*L
 const detail=!lab&&!cover&&y<18&&(t<45||t>134)?1:0
 function use(p,mode){
 g.useProgram(p);let loc=k=>g.getUniformLocation(p,k)
 for(let [k,v] of Object.entries({t,F,T,M,L,W,P,D,detail,cover:+cover,mode,H:c.height}))g.uniform1f(loc(k),v)
 g.uniform3f(loc('eye'),x,y,z);g.uniformMatrix3fv(loc('B'),false,[...r,...b,...f])
 }
 g.bindFramebuffer(g.FRAMEBUFFER,fb);g.clear(g.DEPTH_BUFFER_BIT);use(back,0);g.drawArrays(g.TRIANGLES,0,3)
 let n=cull(x,y,z,r,b,f,F,T,detail,P>0||lab||cover)
 if(P<.99999){
 g.enable(g.DEPTH_TEST);if(detail)drive(use,T,x,y,z,f);use(geo,0);g.drawArraysInstanced(g.TRIANGLES,0,36,n)
 g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.depthMask(false)
 if(P>.018){use(geo,1);g.drawArraysInstanced(g.POINTS,0,12,n)}
 if(D>.01){use(geo,2);g.drawArraysInstanced(g.LINES,0,2,Math.min(n,750));if(t>24&&t<36){use(geo,3);g.uniform1f(g.getUniformLocation(geo,"D"),S(24,29)-S(33,35));g.drawArraysInstanced(g.POINTS,0,1,Math.min(n,750))}}
 g.depthMask(true);g.disable(g.BLEND);g.disable(g.DEPTH_TEST)
 }
 g.bindFramebuffer(g.FRAMEBUFFER,null);use(finish,0);g.uniform1f(g.getUniformLocation(finish,"transition"),lab?0:Math.sin(Math.PI*edit(t)[1]));g.drawArrays(g.TRIANGLES,0,3)
 if(under)return
 let h=c.height,w=c.width
 ctx.setTransform(w/1920,0,0,h/1080,0,0);ctx.clearRect(0,0,1920,1080);ctx.fillStyle='black'
 ctx.fillRect(0,0,1920,135);ctx.fillRect(0,945,1920,135)
 // Project the actual camera axes and trace samples of the vertex stream.
 if(t>69&&t<96){
 ctx.save();ctx.beginPath();ctx.rect(0,135,1920,810);ctx.clip()
 ctx.globalAlpha=.75*(S(69,74)-S(91,96));ctx.strokeStyle='#f8c78a88';ctx.fillStyle='#ffda9d';ctx.font='16px monospace';ctx.textAlign='left';ctx.letterSpacing='1px'
 const dot=(a,b)=>a.reduce((s,x,j)=>s+x*b[j],0)
 function project(v){let q=[v[0]-x,v[1]-y,v[2]-z],d=dot(q,f);return d>1?[960+1080*F*dot(q,r)/d,540-1080*F*dot(q,b)/d]:null}
 for(let j=0;j<count;j+=17){
 let p=data.slice(j*9,j*9+3),q=project(p),e=project([p[0]+32,p[1]-14,p[2]+100])
 if(!q||!e||q[0]<-400||q[0]>2320)continue
 ctx.globalAlpha=.66*(S(69,74)-S(91,96))*smooth((q[0]+400)/400)*smooth((2320-q[0])/400)
 let l=(t*.55+j*.023)%1
 ctx.beginPath();ctx.moveTo(...q);ctx.lineTo(...e);ctx.stroke()
 ctx.fillRect(q[0]+(e[0]-q[0])*l,q[1]+(e[1]-q[1])*l,4,4)
 }
 ctx.globalAlpha=.85*(S(71,75)-S(90,94))
 ctx.fillText('VIEW   /   03 × 03',107,747)
 ;[r,b,f].forEach((row,j)=>ctx.fillText('[ '+row.map(v=>v.toFixed(3).padStart(6)).join('   ')+' ]',107,786+27*j))
 ctx.restore()
 }
 ctx.globalAlpha=lab?0:Math.max(1-S(0,3),S(142,144),S(120,122)-S(124,125));ctx.fillRect(0,0,1920,1080)
 ctx.globalAlpha=lab?0:S(143,145)-S(148,150);ctx.textAlign='center';ctx.fillStyle='#ece5d4';ctx.font='56px serif';ctx.letterSpacing=(16+2*(t-143))+'px';ctx.fillText('世界正在取消渲染',960,521);ctx.font='18px sans-serif';ctx.letterSpacing='10px';ctx.fillText('THE WORLD IS UNRENDERING',960,591);ctx.globalAlpha=1
}
window.poster=(h=1080)=>{size(h);cover=true;draw(6,0);cover=false;return c.toDataURL('image/jpeg',.96).split(',')[1]}
const output=document.createElement("canvas")
window.frame=(t,h)=>{if(h&&h!=c.height)size(h);render(t)
 output.width=c.width;output.height=c.height
 const out=output.getContext('2d')
 out.drawImage(c,0,0);out.globalAlpha=+ctx.canvas.style.opacity;out.drawImage(ctx.canvas,0,0)
 return output.toDataURL('image/jpeg',.94).split(',')[1]}
function refresh(){sync();render(a.currentTime);$('seek').value=a.currentTime;$('clock').textContent=new Date(a.currentTime*1000).toISOString().slice(14,19)}
let animation
function tick(){cancelAnimationFrame(animation);refresh();if(!a.paused)animation=requestAnimationFrame(tick)}
function toggle(){if(lab)toggleLab();a.paused?a.play():a.pause()}
a.onplay=()=>{$('play').innerHTML=icon('pause');tick();wake()};a.onpause=()=>{$('play').innerHTML=icon('play');wake()}
$('play').onclick=toggle
$('seek').oninput=e=>{a.currentTime=+e.target.value;refresh()}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('res').onchange=()=>{size(parseInt($('res').value));refresh()}
function toggleLab(){a.pause();lab=!lab;yaw=pitch=0;$('panel').hidden=!lab;$('lab').textContent=lab?'返回影片':'解构';wake();refresh()}
$('lab').onclick=toggleLab
function wake(){clearTimeout(timer);document.body.classList.remove('silent');if(!a.paused&&!lab)timer=setTimeout(()=>document.body.classList.add('silent'),2400)}
onpointermove=onpointerdown=wake
setup(refresh,toggleLab,()=>{if(lab)toggleLab()})
size(720)
