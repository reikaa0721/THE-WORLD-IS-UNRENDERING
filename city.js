// The Meridian district. All distances are in metres. The same construction
// stream supplies the opaque pass, triangulated shells and the particle pass.
export function city(box) {
  let state = 1883
  const rand = () => ((state = Math.imul(1664525,state)+1013904223 >>> 0)/4294967296)
  const B = (x,y,z,w,h,d,m=1,s=.5) => box(x,y,z,w,h,d,m,s)
  const mast = (x,y,z,h) => {
    B(x,y+h*.36,z,.32,h*.72,.32,2)
    B(x,y+h*.86,z,.115,h*.28,.115,2)
    B(x,y+h,z,.29,.31,.29,4)
  }
  // A series of individual blocks keeps the near road in the same
  // coordinate range as the buildings during disassembly.
  for(let i=-10;i<=4;i++){
    const z=i*104
    B(0,-.51,z,26,1.02,104,6)
    for(const side of [-1,1]) B(side*507,-1.03,z,988,2.04,104,6)
  }
  for(const side of [-1,1]){
    const S=(x,y,z,...rest)=>B(x*side,y,z,...rest)
    for(let i=-5;i<=1;i++){
      const z=i*104
      S(15.5,.115,z+52,5,.25,88)
      S(13.09,.17,z+52,.18,.24,88,7)
      S(12.65,.012,z+52,.14,.021,88,7)
      S(.13,.012,z+52,.106,.021,78,7)
      for(let k=0;k<10;k++)
        for(const x of [4.333,8.666])S(x,.012,z+16+k*8,.116,.021,3.35,7)
      // Pedestrian crossings and painted stop lines.
      for(let k=0;k<13;k++)S(.61+k*.98,.012,z+10,.53,.021,3.5,7)
      S(6.38,.012,z+side*12.8,12.2,.021,.36,7)
      for(let j=0;j<4;j++){
        const a=z+13+j*26
        S(13.64,.65,a,.4,1,.4,2)
        S(13.64,4.4,a,.146,8.4,.146,2)
        S(12.07,8.52,a,3.26,.134,.2,2)
        S(10.65,8.44,a,1.59,.19,.42,2)
        S(10.65,8.335,a,1.51,.07,.362,3)
        S(13.65,4.9,a+.58,.07,2.65,1,2)
        S(13.65,3.73,a+.58,.088,.13,1.025,3)
      }
      S(13.47,3,z+side*8.6,.17,5.9,.17,2)
      S(11.1,5.8,z+side*8.6,4.8,.127,.11,2)
      S(9.15,5.55,z+side*8.6,1.24,.51,.34,2)
      S(9.55,5.55,z+side*8.77,.24,.24,.07,side>0?4:5)
      S(13.18,1.35,z+side*8.6,.48,1,.4,2)
      // Tram shelter with a lit timetable, bench and a cantilevered roof.
      S(15.56,3.22,z+51,3.8,.21,10,2)
      S(13.69,3.17,z+51,.07,.114,9.94,5)
      S(16.97,1.69,z+51,.18,2.87,9.5,2)
      S(16.7,.72,z+51,.77,.159,6.8,1)
      S(14.39,1.65,z+55.32,.99,2.8,.2,2)
      S(14.39,1.96,z+55.43,.79,1.72,.04,3)
      for(let k=0;k<12;k++)S(13.53,.65,z+16+6.4*k,.135,.85,.135,2)
    }
    for(let row=0;row<7;row++){
      for(let i=-6;i<=2;i++)for(let j=0;j<2;j++){
        if(side===-1 && row<2 && i===-2)continue
        const z=i*104+31+j*42, x=37+row*48
        const s=rand(), style=Math.floor(rand()*5)
        const width=23+rand()*12, depth=24+rand()*13
        const H=26+Math.pow(rand(),1.65)*(row?149:100)
        const podium=6+Math.floor(rand()*4)*3.5
        const T=(dx,y,dz,w,h,d,m=0)=>S(x+dx,y,z+dz,w,h,d,m,s)
        T(0,.045,0,38,.33,41,1)
        T(0,podium/2,0,37.6,podium,40)
        T(0,podium,0,37.88,.57,40.45,1)
        let w=width, d=depth
        const levels=style===1?3:style===3?2:1
        for(let k=0;k<levels;k++){
          const h=(H-podium)/levels, base=podium+k*h
          T(0,base+h*.5,0,w,h,d)
          if(row<4){
            T(0,base+h-.32,0,w+.39,.72,d+.39,2)
            if(style===2 || style===4){
              for(let a=-1;a<=1;a+=2){
                T(-w*.5,base+h*.5,a*(d/2-.58),1,h,1.19,1)
                T(w*.5-.58,base+h*.5,a*d*.5,1.19,h,1,1)
              }
            }
            if(style===0){
              T(w*.325,base+h*.5,0,w*.22,h+3,d+2,1)
              T(w*.287,base+h*.5,d/2+1,.35,h,.14,3)
            }
            if(style===4)for(let a=1;a<h/11;a++)
              T(0,base+a*11,0,w+.75,.55,d+.75,1)
          }
          if(k<levels-1){w-=4;d-=5}
        }
        T(0,H+1.92,0,w*.61,3.85,d*.59,1)
        if(row<4){
          if(H>97 || rand()<.24)mast(side*x,H+3.85,z,7+rand()*19)
          for(let a=0;a<4;a++)
            T((a-1.5)*3.68,H+.77,d*.399,2.94,1.55,3.95,2)
        }
        if(row>1)continue
        if(style===2||style===0){
          for(let a=1;a<8;a++)
            T(-width*.5,(H+podium)*.5,depth*(a/8-.5),.87,H-podium,.23,style===0?1:2)
        }
        if(style===3||style===1)T(0,H-.75,0,w+.05,.14,d+.06,3)
        if(row>0)continue
        T(-18.9,4.9,0,3.19,.47,39,2)
        T(-20.47,4.81,0,.086,.125,38.9,s<.74?3:5)
        T(-18.84,.58,0,.23,.76,39.78,1)
        for(let a=-4;a<=4;a++){
          T(-18.8,2.5,a*4.7,.68,4.72,.54,1)
          if(a<4 && rand()<.7)T(-18.83,4.04,(a+.5)*4.7,.15,.25,3.89,3)
        }
        T(-18.9,8.38,14.7,1.27,6.3,.53,2)
        for(let a=0;a<5;a++)T(-19.1,6.42+a*.91,14.7,.65,.65,.59,s<.6?3:5)
      }
    }
    // A lower-density horizon visible from the aerial reverse.
    for(let i=-11;i<=5;i++)for(let j=0;j<12;j++){
      if(j<6 && i>=-8 && i<=3)continue
      const x=40+j*61+rand()*8,z=i*77+36+rand()*9
      const h=24+rand()*142
      S(x,h/2,z,29+rand()*21,h,35+rand()*23,0,rand())
      S(x,h+2,z,19,4,20,1)
    }
  }
  // Meridian Gate. A continuous illuminated reveal outlines empty space.
  const G=(x,y,z,w,h,d,m=0)=>B(x-51,y,z-171,w,h,d,m,.72)
  G(-7,9,15,78,18,76)
  G(-7,18,15,79,1,77,1)
  for(const side of [-1,1]){
    G(side*21,111,0,17,186,36)
    G(side*29.5,117,-3,3,198,22,1)
    G(side*12.42,127,0,.23,146,36.1,3)
    for(let j=0;j<6;j++)G(side*(14+j*2.63),111,18,.43,186,2,1)
    for(let j=0;j<9;j++)G(side*29.7,110,-16+j*4,.82,184,.49,2)
    mast(-51+side*29.5,216,-171,14)
  }
  for(const y of [46,204]){
    G(0,y,0,55,12,36.23)
    G(0,y,0,55,6,37,2)
    G(0,y+(y<100?6:-6),0,25,.27,36.1,3)
  }
  for(let j=0;j<8;j++)G(0,210.37+j*.76,0,55-j*3,.77,34-j*3,1)
}
