import {vehicle} from './cars.js'
export function motor(g,program,buffer,head){
 const p=program(head+`
 layout(location=0) in vec3 point;
 layout(location=1) in vec3 normal;
 layout(location=2) in float id;
 uniform vec4 model;
 out vec3 n,world;
 flat out float k;
 void main(){
 vec3 signFlip=vec3(model.z,1.,model.z);
 vec3 v=point;
 vec3 N=normal;
 if(id>=10.){
   float a=-T*model.w/.34;
   mat2 spin=mat2(cos(a),sin(a),-sin(a),cos(a));
   vec2 hub=vec2(.34,sign(point.z)*1.48);
   v.yz=hub+spin*(v.yz-hub);N.yz=spin*N.yz;
 }
 world=v*signFlip+vec3(model.x,0.,model.y);
 n=N*signFlip;k=mod(id,10.);
 vec3 q=(world-eye)*B;
 gl_Position=vec4(q.xy*vec2(1.125,2.)*F,q.z*1.00008-.08,q.z);
 }`,head+`
 in vec3 n,world;
 flat in float k;
 uniform vec3 paint;
 out vec4 col;
 void main(){
 vec3 r=normalize(world-eye),N=normalize(n),v=reflect(r,N);
 float d=distance(eye,world);
 float f=pow(1.-abs(dot(r,N)),4.);
 float road=smoothstep(-.03,.24,v.y);
 float street=smoothstep(-.22,.12,v.y-abs(v.x)*.9);
 vec3 sky=mix(vec3(.16,.245,.285),vec3(.91,.81,.66),street)*road;
 float band=.5+.5*sin(v.z*22.+world.z*.15+v.y*9.);
 sky*=.65+.35*band;
 sky+=vec3(.83,.64,.41)*smoothstep(.96,1.,band)*exp(-abs(v.y-.27)*12.);
 vec3 c=paint*(.44+.55*max(0.,N.y))+sky*(.28+f*.53);
 if(k==1.)c=vec3(.009,.023,.035)+sky*(.24+.65*f);
 if(k==2.)c=vec3(.009,.012,.014)+.036*sky;
 if(k==3.)c=vec3(.14,.16,.17)+sky*1.17;
 if(k==4.)c=vec3(6.,7.8,9.);
 if(k==5.)c=vec3(5.,.055,.009);
 if(k==6.)c=vec3(2.8,.88,.09);
 if(k==7.)c=vec3(.005,.008,.009);
 if(k==8.)c=vec3(.35,.38,.4);
 if(k==9.)c=vec3(.048,.054,.06)+sky*.26;
 c*=.35+.65*smoothstep(.02,.48,world.y);
 vec3 sun=normalize(vec3(-.32,.14,-1.));
 vec3 air=vec3(.36,.46,.49)+vec3(.64,.29,.09)*pow(max(0.,dot(r,sun)),12.);
 float rack=smoothstep(25.,29.,t)*(1.-smoothstep(32.,35.,t));
 col=vec4(mix(c,air,1.-exp(-.0038*d)),rack*smoothstep(3.,28.,d));
 }`)
 const models=[0,1].map(i=>{
  const vao=g.createVertexArray();g.bindVertexArray(vao)
  const data=vehicle(i);buffer(data,7,[[0,3],[1,3],[2,1]],0)
  g.bindVertexArray(null)
  return [vao,data.length/7]
 })
 const colors=[[.28,.32,.33],[.032,.063,.087],[.36,.11,.047],[.58,.55,.47],[.047,.056,.066],[.093,.17,.19]]
 return function(use,T,x,y,z,f){
  use(p,0)
  for(let j=0;j<6;j++)for(let i=0;i<22;i++){
   const dir=j<3?1:-1,cx=-dir*[2.2,6.5,10.8][j%3],speed=8+j%3*2
   const cz=(i*31+j*43+9*Math.sin(i*74+j)+T*dir*speed+682)%682-510
   if(Math.abs(cz-z)>=64||(cx-x)*f[0]+(cz-z)*f[2]-y*f[1]<-3)continue
   const [vao,n]=models[(i+j)%2]
   g.bindVertexArray(vao)
   g.uniform4f(g.getUniformLocation(p,'model'),cx,cz,dir,speed)
   g.uniform3fv(g.getUniformLocation(p,'paint'),colors[(i*5+j*3)%6])
   g.drawArrays(g.TRIANGLES,0,n)
  }
  g.bindVertexArray(null)
 }
}
