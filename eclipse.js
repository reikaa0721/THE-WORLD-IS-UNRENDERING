// A planetary shadow that breaks up along latitude lines.
export const eclipse=`
float clouds(vec2 p){
 vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(q),hash(q+vec2(1,0)),f.x),mix(hash(q+vec2(0,1)),hash(q+1.),f.x),f.y);
}
vec3 eclipseLight(vec3 c,vec2 q,float time){
 vec2 v=q-vec2(.414,.107);
 float a=atan(v.y,v.x),d=length(v);
 float plume=smoothstep(-.08,.18,v.x)*smoothstep(-.12,.19,v.y);
 float angle=a*57.;
 float grit=hash(floor(v*1350.));
 float smear=clouds(v*vec2(44.,280.)+time*.31)-.5;
 float displacement=plume*(smear*.21+(grit-.5)*.078+clouds(v*vec2(12.,68.))*.082);
 float r=d-.212-displacement;
 float rim=exp(-abs(r)*490.)*1.9+exp(-abs(r)*91.)*.19;
 float glow=exp(-abs(r)*12.)+.47*exp(-abs(v.y+.09)*75.);
 float broad=pow(max(0.,dot(normalize(v),normalize(vec2(-.9,-.47)))),8.);
 vec3 fire=vec3(1.,.38,.085);
 vec3 shadow=vec3(.006,.013,.019)+vec3(.02,.025,.034)*clouds(v*8.)*smoothstep(.06,.23,d);
 shadow+=fire*.013*pow(clouds(v*vec2(18.,500.)),6.);
 c=mix(shadow,c*.58+fire*glow*(.23+.56*broad),smoothstep(-.001,.001,r));
 c+=fire*rim*(.46+broad*1.9);
 c+=fire*broad*.26*exp(-abs(r)*38.);
 c+=vec3(1.,.68,.29)*step(.86,grit)*plume*exp(-abs(r)*8.)*grit;
 return c;
}
`
