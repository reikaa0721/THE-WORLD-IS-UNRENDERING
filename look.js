// Linear daylight. The atmosphere shares a low, westward key with the city.
export const sky = `
float lkHash(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
}
float lkNoise(vec2 p){
    vec2 a=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(lkHash(a),lkHash(a+vec2(1,0)),f.x),
               mix(lkHash(a+vec2(0,1)),lkHash(a+1.),f.x),f.y);
}
float lkCloud(vec2 p){
    mat2 r=mat2(1.84,1.02,-1.02,1.84);
    float n=.51*lkNoise(p);
    p=r*p+3.1; n+=.26*lkNoise(p);
    p=r*p+5.6; n+=.14*lkNoise(p);
    p=r*p+8.2; n+=.07*lkNoise(p);
    return n+.035*lkNoise(r*p);
}
vec3 skyColor(vec3 rd,float time){
    vec3 sun=normalize(vec3(-.32,.14,-1.));
    float h=max(rd.y,0.), mu=max(dot(rd,sun),0.);
    float glow=pow(mu,12.);
    vec3 air=vec3(.36,.46,.49)+vec3(.64,.29,.09)*glow;
    vec3 day=mix(vec3(.037,.101,.145),air,exp(-h*4.1));
    float d=length(rd-sun);
    day+=vec3(1.,.58,.27)*(.065/(d+.022)+.37*glow);
    if(h>.008){
        float wind=min(time,26.)+max(0.,time-130.);
        vec2 p=rd.xz*vec2(1.15,1.9)/(h+.12)+vec2(.011*wind,0.);
        float cloud=lkCloud(p+vec2(.3,-.7));
        float cover=smoothstep(.40,.71,cloud)*smoothstep(.008,.105,h);
        vec3 shade=mix(vec3(.046,.087,.105),air,.44*exp(-h*4.));
        shade+=vec3(1.,.54,.23)*glow*(.07+1.15*(1.-smoothstep(.39,.73,cloud)));
        day=mix(day,shade,cover*.89);
        day+=vec3(1.,.69,.39)*(1.-.91*cover)*(7.*(1.-smoothstep(.013,.0145,d))+1.8*exp(-d*36.));
    }
    if(rd.y<.15){
        vec2 p=rd.xz*5.5;
        float ridge=.162*lkCloud(p)-.026;
        float front=.11*lkCloud(2.1*p+10.)-.036;
        day=mix(day,air*.78,1.-smoothstep(ridge-.002,ridge+.002,rd.y));
        day=mix(day,air*.54,1.-smoothstep(front-.001,front+.001,rd.y));
        day=mix(day,air*.93,exp(-h*43.));
    }
    return day;
}
`;

// Optical scatter, weighted toward horizontal highlights. No history buffer:
// scrubbing and offline export reproduce the exact same frame.
export const post = `#version 300 es
precision highp float;
uniform sampler2D scene;
uniform float t,transition,cover;
in vec2 uv;
out vec4 rgba;
vec3 bright(vec2 p){
    vec3 v=texture(scene,clamp(p,.001,.999)).rgb;
    return min(v,vec3(5.))*smoothstep(.32,1.55,max(v.r,max(v.g,v.b)));
}
vec3 film(vec3 x){
    return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);
}
void main(){
    if(cover<.5&&(uv.y<.125||uv.y>.875)){rgba=vec4(0.,0.,0.,1.);return;}
    vec2 size=vec2(textureSize(scene,0));
    vec2 k=size.y/size;
    vec2 q=uv-.5;
    vec3 c=max(texture(scene,uv).rgb,vec3(0.));
    if((t>25.&&t<35.)||transition>0.){
        float radius=.011*texture(scene,uv).a+.009*transition*transition;
        vec3 blur=c;
        for(int j=1;j<=12;j++){
            float a=float(j)*2.39996;
            blur+=texture(scene,uv+k*radius*sqrt(float(j)/12.)*vec2(cos(a),sin(a))).rgb;
        }
        c=blur/13.;
    }
    // Refraction through a suspended bead. Sample the current rendered scene.
    if((t>25.&&t<36.)||(t>136.&&t<144.)){
        float focus=smoothstep(25.,29.5,t)*(1.-smoothstep(32.,35.,t));
        vec2 center=vec2(.59-.018*(t-28.),.51+.012*(t-29.)+.035*pow(max(t-32.,0.),2.));
        if(t>136.){
          focus=smoothstep(136.,138.,t)*(1.-smoothstep(140.,143.,t));
          center=vec2(.54-.009*(t-138.),.22+.077*(t-136.)+.013*pow(t-138.,2.));
        }
        vec2 v=(uv-center)/k/vec2(.044,.053)/(.39+.61*focus);
        float rr=dot(v,v);
        if(rr<1.){
          float z=sqrt(1.-rr);
          vec3 n=vec3(v,z);
          vec3 glass=texture(scene,clamp(.5-k*v*(.21+.17*z),.001,.999)).rgb;
          glass*=.56+.54*z;
          glass+=vec3(.95,.69,.41)*pow(1.-z,2.)*1.7;
          glass+=vec3(2.,1.51,.87)*pow(max(0.,dot(n,normalize(vec3(-.46,.69,.62)))),93.);
          glass+=vec3(.68,.88,1.)*smoothstep(.45,1.,-v.y)*z;
          c=mix(c,glass,focus*(1.-smoothstep(.91,1.,rr)));
        }
    }
    vec3 halo=vec3(0.);
    for(int i=0;i<4;i++){
        float r=.0025*exp2(float(i)*1.28);
        vec2 a=k*r, b=a*vec2(1.,-1.);
        halo+=bright(uv+a)+bright(uv-a)+bright(uv+b)+bright(uv-b);
        halo+=.9*(bright(uv+vec2(a.x*3.,0.))+bright(uv-vec2(a.x*3.,0.)));
    }
    c+=.009*halo;
    c*=1.-.45*smoothstep(.045,.545,dot(q,q));
    c=film(c*.84);
    c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.06);
    c=max(c,vec3(0.));
    c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
    vec2 pix=gl_FragCoord.xy+mod(floor(t*24.),119.)*vec2(13.17,7.23);
    vec3 seed=fract(pix.xyx*vec3(.1031,.1030,.0973));
    seed+=dot(seed,seed.yzx+33.33);
    float grain=fract((seed.x+seed.y)*seed.z)-.5;
    c+=grain*(.007+.026*c.g*(1.-c.g)*4.);
    rgba=vec4(c,1.);
}
`;
