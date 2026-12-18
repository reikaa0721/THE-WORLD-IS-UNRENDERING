// Dimensions in metres. Local forward +Z, Y up. Each triangle vertex stores
// position, smooth normal and a material number. 0 saloon, 1 long-roof.
export function vehicle(variant=0) {
  const out=[],pi=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs
  const paint=0,glass=1,rubber=2,chrome=3,white=4,red=5,amber=6,gap=7,plate=8,gunmetal=9
  const Y=[0,1,0]
  const sub=(a,b)=>a.map((v,i)=>v-b[i])
  const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
  const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
  function vertex(p,n){let l=Math.hypot(...n)||1;return [...p,...n.map(v=>v/l)]}
  function tri(a,b,c,m){
    const n=cross(sub(b,a),sub(c,a))
    if(dot(n,n)<1e-18)return
    if(dot(n,a.slice(3))<0)[c,b]=[b,c]
    out.push(...a.slice(0,6),m,...b.slice(0,6),m,...c.slice(0,6),m)
  }
  // Average tangents across adjoining patches, leave seams hard.
  function surface(rows,normal,m){
    const grid=rows.map((row,i)=>row.map((p,j)=>{
      const u=sub(row[j+1]||p,row[j-1]||p)
      const v=sub((rows[i+1]||row)[j],(rows[i-1]||row)[j])
      let n=cross(u,v),hint=typeof normal==='function'?normal(i,j):normal
      if(dot(n,hint)<0)n=n.map(x=>-x)
      if(Math.hypot(...n)<1e-8)n=hint
      return vertex(p,n)
    }))
    for(let i=1;i<rows.length;i++)for(let j=1;j<rows[i].length;j++){
      const a=grid[i-1][j-1],b=grid[i-1][j],c=grid[i][j],d=grid[i][j-1]
      const k=typeof m==='function'?m(i,j):m
      tri(a,b,c,k);tri(c,d,a,k)
    }
  }
  function box(x,y,z,w,h,d,m){
    const p=[x,y,z],size=[w,h,d]
    for(let k=0;k<3;k++) for(const s of [-1,1]){
      const a=(k+1)%3,b=(k+2)%3,n=[0,0,0];n[k]=s
      const r=[-1,1].map(i=>[-1,1].map(j=>{
        let q=p.slice();q[k]+=s*size[k]/2;q[a]+=i*size[a]/2;q[b]+=j*size[b]/2;return q
      }))
      surface(r,n,m)
    }
  }
  function strip(path,width,m,n){
    surface(path.map(p=>[-.5,.5].map(s=>p.map((v,j)=>v+width[j]*s))),n,m)
  }
  const sample=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i))
  const wagon=variant%2===1
  const width=z=>.957+.024*cos((abs(z)-1.48)*2.2)-.124*(abs(z)/2.28)**12
  const belt=z=>.935-.034*z-.047*(abs(z)/2.28)**6
  const stations=[-2.28,-2.22,-2.1,-1.94,-1.878]
  for(const z of [-1.48,1.48]){
    stations.push(...sample(10,a=>z-.378*cos(a*pi)))
    if(z<0)stations.push(-1.083,-.95,-.65,-.25,.12,.54,.95,1.083)
  }
  stations.push(1.878,1.94,2.1,2.22,2.28)
  function sill(z){
    let dz=abs(abs(z)-1.48)
    return dz<.38?.34+Math.sqrt(Math.max(0,.378**2-dz*dz)):.175
  }
  function side(z,s){
    const w=width(z),y=belt(z),a=sill(z)
    return [[w-.048,a],[w-.011,a+(y-a)*.18],[w-.002,a+(y-a)*.54],
      [w,y-.082],[w-.016,y-.038],[w-.066,y-.005],[w-.13,y]].map(([x,h])=>[s*x,h,z])
  }
  for(const s of [-1,1]){
    surface(stations.map(z=>side(z,s)),(i,j)=>[s,j>=4?1:0,0],paint)
    surface(stations.map(z=>[side(z,s)[0],[s*.61,.16,z]]),[s,-1,0],gap)
    strip(stations.map(z=>[s*(width(z)+.002),belt(z)-.082,z]),[0,.01,0],gunmetal,[s,0,0])
    for(const z of [-1.48,1.48]){
      const arch=sample(16,a=>[z-.378*cos(pi*a),.34+.378*sin(pi*a)])
      surface(arch.map(([p,h])=>[[s*(width(p)-.046),h,p],[s*(width(p)-.005),h+.019,p]]),[s,0,0],gunmetal)
    }
    // Door cuts follow the curved sides.
    for(const z of [-1.04,-.22,1.01]){
      strip(side(z,s).map(([x,y,p])=>[x+s*.003,y,p]),[0,0,.009],gap,[s,0,0])
    }
    for(const z of [-.857,-.034])box(s*width(z),belt(z)-.131,z,.026,.028,.168,chrome)
    strip([-.999,-.55,0,.55,.999].map(z=>[s*(width(z)-.015),.219,z]),[0,.042,0],gunmetal,[s,0,0])
  }
  box(0,.169,0,1.31,.065,4.45,gap)
  const spans=[-1,-.87,-.74,-.56,0,.56,.74,.87,1]
  surface(stations.map(z=>spans.map(t=>[(width(z)-.13)*t,belt(z)+.037*(1-t*t),z])),Y,paint)
  // Glasshouse longitudinal sections. The tumblehome narrows at the roof.
  const roof=wagon?
    [[-2.19,.055],[-2.08,.215],[-1.91,.406],[-1.82,.446],[-1.21,.455]]:
    [[-1.88,.055],[-1.68,.169],[-1.21,.408],[-1.11,.439],[-.93,.454]]
  roof.push([-.72,.469],[-.37,.489],[-.28,.494],[-.145,.496],[.08,.48],[.33,.438],[.41,.409],[.82,.254],[1.23,.056])
  function frame(z,h,s){
    let w=width(z)-.129,x=w-.31*h,y=belt(z)+h
    return [[w,belt(z)+.004],[x+.016,y-.022],[x-.043,y+.005],[x-.134,y+.023],[0,y+.038]].map(([v,b])=>[s*v,b,z])
  }
  for(const s of [-1,1]){
    const profile=roof.map(([z,h])=>frame(z,h,s))
    surface(profile,(i,j)=>[s,j>1?1:.1,0],(i,j)=>{
      if(j===1)return [1,3,8,12,13].includes(i)?(i===8?gap:paint):glass
      return (i<3||i>=12)?glass:paint
    })
    for(const i of [0,profile.length-1]){
      const edge=profile[i],z=edge[0][2]
      surface([edge,edge.map(([x])=>[x,belt(z)-.016,z])],[0,0,i===0?-1:1],gap)
    }
    strip(profile.map(row=>row[0]),[0,.018,0],chrome,[s,0,0])
    strip(profile.map(row=>row[1]),[0,.017,0],gunmetal,[s,.1,0])
    // Mirror stalk and tapered housing.
    box(.862*s,.966,.831,.21,.038,.07,gap)
    surface([[-.102,.78],[-.071,1],[.032,.94],[.086,.52]].map(([dz,t])=>
      sample(8,a=>[s*(.991+.125*t*cos(a*2*pi)),1.012+.06*t*sin(a*2*pi),.84+dz])),
      (i,j)=>[s*cos(j*pi/4),sin(j*pi/4),0],(i,j)=>j>4?gap:paint)
    box(s*.995,1.013,.738,.153,.066,.01,gunmetal)
    box(s*1.041,1.002,.912,.077,.013,.017,amber)
  }
  // Fascia with a curved bumper, thin lamps, inset radiator and diffuser.
  for(const s of [-1,1]){
    const end=s*2.28,top=belt(end)
    const depth=(x,y)=>s*(2.28+.063*Math.max(0,1-(x/.819)**2)*(.78+.2*cos(4*y-2)))
    const rows=side(end,1)
    surface(rows.map(([w,y],i)=>sample(14,a=>{
      const x=(2*a-1)*w
      return [x,y+(i===rows.length-1?.037*(1-(2*a-1)**2):0),depth(x,y)]
    })),[0,0,s],(i,j)=>i===1?gap:paint)
    const cover=sample(14,a=>{
      const x=(2*a-1)*(width(end)-.13),y=top+.037*(1-(2*a-1)**2)
      return [[x,y,end],[x,y,depth(x,y)]]
    })
    surface(cover,Y,paint)
    function panel(x,y,w,h,m,bend=0,offset=.005){
      surface(sample(6,a=>{
        const u=x+(a-.5)*w
        return [-1,1].map(b=>{
          let v=y+h*b/2+bend*abs(u)
          return [u,v,depth(u,v)+s*offset]
        })
      }),[0,0,s],m)
    }
    panel(0,.32,1.47,.157,gap)
    for(let j=0;j<4;j++)panel(0,.272+.031*j,1.36,.007,gunmetal,0,.009)
    panel(0,.501,.53,.138,gap)
    panel(0,.503,.49,.109,plate,0,.012)
    panel(0,.504,.283,.029,gunmetal,0,.014)
    const h=s>0?.651:.717
    panel(0,h,1.54,.133,gap,.067)
    panel(0,h+.016,1.42,.018,s>0?chrome:red,.067,.012)
    for(const b of [-1,1]){
      panel(.567*b,h+.028,.381,.029,s>0?white:red,.067,.017)
      panel(.603*b,h-.019,.305,.025,s>0?white:red,.067,.017)
      panel(.755*b,h+.033,.024,.071,s>0?amber:red,.067,.018)
      panel(.629*b,.42,.215,.134,gap,.046)
      panel(.629*b,.451,.148,.018,s>0?chrome:red,.046,.014)
    }
    panel(0,h+.012,.081,.062,chrome,0,.02)
  }
  const wheelStart=out.length
  // Revolve each tire in cross section. The alloy spokes are swept tangentially.
  for(const s of [-1,1])for(const z of [-1.48,1.48]){
    const point=(x,r,a)=>[s*x,.34+r*sin(a),z+r*cos(a)]
    const rings=[[.708,.228],[.719,.315],[.76,.34],[.915,.34],[.967,.318],[.977,.248],[.973,.226],[.951,.207],[.949,.055],[.975,.055],[.975,0]]
    surface(rings.map(([x,r])=>sample(24,t=>point(x,r,2*pi*t))),
      (i,j)=>[s*(i<2?-1:i>3?1:0),sin(pi*j/12),cos(pi*j/12)],(i,j)=>i<6?rubber:i===8?gunmetal:chrome)
    for(let k=0;k<10;k++){
      const a=pi*k/5
      surface([[.055,.26,0],[.145,.111,.11],[.225,.079,.31]].map(([r,w,t])=>
        [-1,1].map(b=>point(.974,r,a+t+b*w))),[s,0,0],chrome)
    }
  }
  for(let i=wheelStart+6;i<out.length;i+=7)out[i]+=10
  return new Float32Array(out)
}
