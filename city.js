// The Meridian district. All distances are in metres. The same construction
// stream supplies the opaque pass, triangulated shells and the particle pass.
export function city(box) {
  // The main street carries the same stepped motif from the Gate to its
  // stations and shop fasciae. 9 is warm bronze, 10 is frosted glazing.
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
      S(13.09,.17,z+52,.19,.24,87.96,7)
      S(12.65,.012,z+52,.14,.021,88,7)
      S(.13,.012,z+52,.106,.021,78,7)
      for(let k=0;k<10;k++)
        for(const x of [4.333,8.666])S(x,.012,z+16+k*8,.116,.021,3.35,7)
      // Pedestrian crossings and painted stop lines.
      for(let k=0;k<13;k++)S(.61+k*.98,.016,z+10,.53,.022,3.5,7)
      S(6.38,.012,z+side*12.8,12.2,.021,.36,7)
      for(let j=0;j<4;j++){
        const a=z+13+j*26
        S(13.64,.65,a,.4,1,.4,2)
        S(13.64,4.4,a,.146,8.4,.146,2)
        S(12.07,8.52,a,3.26,.134,.2,2)
        S(10.65,8.44,a,1.59,.19,.42,2)
        S(10.65,8.335,a,1.51,.07,.362,3)
        // Bronze collar, cable channel and backlit wayfinding blade.
        S(13.64,1.28,a,.29,.31,.29,9)
        S(13.64,7.98,a,.28,.86,.27,9)
        S(12.77,8.34,a,1.68,.1,.15,2)
        S(13.65,4.9,a+.58,.07,2.65,1,2)
        S(13.602,5.06,a+.58,.046,2.14,.85,10)
        S(13.569,5.59,a+.58,.035,.16,.91,9)
        S(13.65,3.73,a+.58,.088,.13,1.025,3)
      }
      S(13.47,3,z+side*8.6,.17,5.9,.17,2)
      S(11.1,5.8,z+side*8.6,4.8,.127,.11,2)
      S(9.15,5.55,z+side*8.6,1.24,.51,.34,2)
      S(9.55,5.55,z+side*8.77,.24,.24,.07,side>0?4:5)
      S(13.18,1.35,z+side*8.6,.48,1,.4,2)
      // Three separate signal hoods face oncoming traffic.
      for(let k=0;k<3;k++){
        const lane=8.75+.4*k
        S(lane,5.72,z+side*8.87,.32,.048,.27,2)
        if(k<2)S(lane,5.55,z+side*8.8,.213,.217,.07,9)
      }
      // Tram shelter with a lit timetable, bench and a cantilevered roof.
      S(15.56,3.22,z+51,3.8,.21,10,2)
      S(13.69,3.17,z+51,.07,.114,9.94,5)
      S(16.97,1.69,z+51,.18,2.87,9.5,2)
      S(16.7,.72,z+51,.77,.159,6.8,1)
      S(14.39,1.65,z+55.32,.99,2.8,.2,2)
      S(14.39,1.96,z+55.43,.79,1.72,.04,3)
      S(15.56,3.36,z+51,3.54,.095,9.86,9)
      S(16.854,1.78,z+51,.055,2.29,9.24,10)
      for(let k=-2;k<=2;k++){
        S(16.79,1.67,z+51+k*2.18,.13,2.97,.132,9)
        S(15.5,3.03,z+51+k*2.18,2.68,.19,.136,2)
      }
      for(let k=0;k<12;k++){
        S(13.53,.65,z+16+6.4*k,.135,.85,.135,2)
        S(13.53,1.028,z+16+6.4*k,.15,.064,.15,9)
      }
      // Steel gratings and curbside drainage channel.
      S(12.948,.009,z+52,.087,.015,88,2)
      for(const dz of [15,36,68,89])S(12.83,.014,z+dz,.213,.022,1.2,2)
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
                T(-w*.5,base+h*.5,a*(d/2-.58),1,h-.19,1.19,1)
                T(w*.5-.58,base+h*.5,a*d*.5,1.19,h-.29,1,1)
              }
            }
            if(style===0){
              T(w*.325,base+h*.5,0,w*.22,h+3,d+2,1)
              T(w*.287,base+h*.5,d/2+1,.35,h-.09,.14,3)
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
            T((a-1.5)*3.68,H+.737,d*.399,2.94,1.55,3.95,2)
        }
        // Layered parapets protect the roof machinery. Recessed louvers
        // alternate with taller stepped crowns across the inner districts.
        if(row<4){
          T(0,H+3.91,0,w*.643,.29,d*.628,2)
          T(0,H+4.17,0,w*.59,.255,d*.585,9)
          if(style===1 || style===3){
            for(let band=0;band<3;band++){
              T(0,H+4.95+band*1.39,0,w*(.49-band*.09),1.398,d*(.48-band*.068),band===2?9:2)
            }
          }else{
            for(let k=0;k<3;k++)T(0,H+1.04+k*.96,0,w*.619,.209,d*.608,2)
          }
          // Vertical paired bronze frames follow each individual setback.
          for(let k=0;k<levels;k++){
            const kw=width-k*4,kd=depth-k*5,kh=(H-podium)/levels
            const top=podium+(k+1)*kh
            if(kh<3)continue
            T(0,top-1.24,0,kw+.38,.195,kd+.38,9)
            if(row>1)continue
            for(const a of [-1,1]){
              const offset=kd*.355
              T(-kw*.5-.16,top-kh*.5,a*offset,.48,kh-.31,1.07,style===0?9:1)
              T(-kw*.5-.421,top-kh*.5,a*offset,.083,kh-.32,.24,2)
              T(a*kw*.378,top-kh*.5,kd*.5+.16,.84,kh-.39,.48,9)
              if(style===1||style===3){
                T(a*kw*.378,top-kh*.5,kd*.5+.415,.155,kh-.56,.061,10)
                T(-kw*.5-.49,top-kh*.5,a*offset,.081,kh-.58,.121,10)
              }
            }
            if(style===1 || style===3){
              T(0,top-1.75,0,kw+.26,.084,kd+.26,10)
              T(0,top-.899,0,kw+.77,.31,kd+.77,2)
            }
          }
        }
        if(row>1)continue
        if(style===2||style===0){
          for(let a=1;a<8;a++)
            T(-width*.5,(H+podium)*.5,depth*(a/8-.5),.87,H-podium-.2,.23,style===0?1:2)
        }
        if(style===3||style===1)T(0,H-.75,0,w+.05,.14,d+.06,3)
        if(row>0)continue
        // Cornices wrap the full podium. Bays step inward and ground-level
        // glazing is broken up by transoms and pilasters at human scale.
        T(0,podium-.53,0,38.14,.29,40.31,2)
        T(0,podium-.76,0,38.32,.14,40.64,9)
        T(0,podium+.35,0,37.51,.35,40.15,2)
        if(podium>7){
          for(let tier=6.22;tier<podium-1;tier+=3.5){
            T(-18.89,tier,0,.52,.425,39.76,2)
            T(-19.175,tier-.08,0,.073,.113,39.7,9)
          }
        }
        if(z>-250&&z<110){
          T(-18.927,2.37,0,.181,3.31,39.55,10)
          T(-19.12,3.46,0,.258,.095,39.37,2)
          T(-19.136,1.17,0,.271,.202,39.395,9)
          for(let a=-4;a<4;a++){
            const dz=(a+.5)*4.7
            T(-19.056,2.28,dz,.113,3.29,.085,2)
            T(-19.104,2.48,dz-2.35,.133,4.15,.43,9)
            T(-19.19,.65,dz-2.35,.256,.77,.785,2)
            T(-19.176,4.43,dz-2.35,.244,.33,.745,2)
          }
          // Recessed entrance, double door and a four-piece stepped marquee.
          const entry=side*7.05
          T(-19.245,2.14,entry,.316,3.82,4,2)
          for(const a of [-1,1]){
            T(-19.438,2.02,entry+a*.902,.102,3.25,1.63,10)
            T(-19.552,1.51,entry+a*.182,.07,.83,.06,9)
          }
          for(let k=0;k<4;k++){
            T(-20.34-.309*k,4.78-.13*k,entry,.863,.121,8.68-.77*k,k===3?9:2)
          }
          T(-21.703,4.294,entry,.091,.084,6.02,10)
          // Blade signs seen in profile from a moving car. A staggered
          // three-line inlay echoes the monumental gateway at street scale.
          const blade=-15.5
          T(-20.04,7.57,blade,2.28,5.01,.36,2)
          T(-20.04,7.57,blade+.201,2.046,4.78,.074,9)
          T(-20.04,7.57,blade+.26,1.915,4.61,.083,2)
          for(let k=0;k<3;k++)T(-20.55+.51*k,7.98-.235*k,blade+.316,.19,2.43+.48*k,.055,10)
          T(-20.04,5.661,blade+.321,1.36,.157,.061,3)
        }
        T(-18.9,4.9,0,3.19,.47,39,2)
        T(-20.47,4.81,0,.086,.125,38.9,10)
        T(-20.482,5.077,0,.155,.107,38.94,9)
        T(-18.84,.58,0,.23,.76,39.78,1)
        for(let a=-4;a<=4;a++){
          T(-18.8,2.5,a*4.7,.68,4.72,.54,1)
          if(a<4 && rand()<.7)T(-19.052,4.22,(a+.5)*4.7,.165,.191,3.89,10)
        }
        T(-18.9,8.38,14.7,1.27,6.3,.53,2)
        for(let a=0;a<5;a++)T(-19.1,6.461+a*.91,14.7,.65,.65,.59,s<.6?3:5)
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
    G(side*29.5,117,-3,3,197.89,22,1)
    G(side*12.42,127,0,.23,146,36.1,9)
    for(let j=-3;j<=3;j++)G(side*12.248,127,j*5.54,.15,145.95,j===0?3.8:1.75,3)
    for(let j=0;j<6;j++)G(side*(14+j*2.63),111,18,.43,185.78,2,1)
    for(let j=0;j<9;j++)G(side*29.7,110,-16+j*4,.82,183.93,.49,2)
    // A three-storey rhythm and paired reveals on the Gate's shoulders.
    for(let j=0;j<13;j++){
      const y=25+j*14
      G(side*21,y,0,17.29,.41,36.62,9)
      G(side*21,y+.534,0,17.53,.45,36.33,2)
      G(side*31.15,y+4,-3,.52,.99,22.5,9)
    }
    for(let j=0;j<4;j++){
      G(side*(30.69+j*.49),112,-2,1.19,203-j*4.3,20.82-j*3.9,j%2===0?2:9)
      G(side*(12.99+j*.53),124,18.88,.349,153+j*3.12,.85,j===0?10:9)
      G(side*(29.57-j*.45),216+j*1.52,-3,3.11-j*.47,1.61,21-j*3.78,j%2===0?2:9)
    }
    G(side*32.789,115,-2,.142,169,1.5,10)
    mast(-51+side*29.5,216,-171,14)
  }
  for(const y of [46,204]){
    G(0,y,0,55,12,36.23)
    G(0,y,0,55.13,6,37,2)
    for(let j=-6;j<=6;j++)G(j*1.69,y,18.77,.39,9.57,.83,9)
    for(const sign of [-1,1])G(0,y+sign*4.83,18.45,22.67,.223,.98,10)
    G(0,y+(y<100?6:-6),0,25,.27,36.21,10)
  }
  for(let j=0;j<8;j++)G(0,210.37+j*.76,0,54.82-j*3,.77,34-j*3,1)
}
