(() => {
  const T=window.THREE, M=window.RallyModels;
  if (!M) return;
  const {batch,basic,matte,group}=M;
  const palettes=[
    {sky:'#24adee',haze:'#defff8',land:0xffcb69,road:'#455172',verge:'#ff5656',edge:'#fffbe9',metal:0x234584,glow:0x67fff0},
    {sky:'#cc4789',haze:'#ffcf86',land:0xff9750,road:'#694259',verge:'#ffb328',edge:'#fff3b2',metal:0x752e46,glow:0xffde49},
    {sky:'#100b41',haze:'#9753e3',land:0x342759,road:'#231e50',verge:'#f948ba',edge:'#4df3ee',metal:0x261847,glow:0x53ffff}
  ];
  function texture(size,draw) {
    const c=document.createElement('canvas');
    c.width=c.height=size;
    draw(c.getContext('2d'),size);
    const map=new T.CanvasTexture(c);
    map.colorSpace=T.SRGBColorSpace;
    return map;
  }
  function sky(p,i) {
    return texture(512,(ctx,s)=>{
      const g=ctx.createLinearGradient(0,0,0,s*.6);
      g.addColorStop(0,p.sky); g.addColorStop(1,p.haze);
      ctx.fillStyle=g; ctx.fillRect(0,0,s,s);
      if(i===2){
        ctx.fillStyle='#fff';
        for(let j=1;j<165;j++) {
          ctx.globalAlpha=.33+(j%6)*.11;
          ctx.fillRect(j*131%511,j*j*79%246,1.2,j%3?2:4);
        }
      }
    });
  }
  function surface(p,i) {
    const map=texture(1024,(c,s)=>{
      c.fillStyle=p.road;c.fillRect(0,0,s,s);
      for(let j=0;j<16000;j++) {
        c.fillStyle=j%2?'#ffffff0c':'#08081715';
        c.fillRect((j*227.3)%s,(j*j*23.12)%s,1+j%3,1+j%6);
      }
      for(let x of [0,958]){
        for(let n=0;n<8;n++){
          c.fillStyle=n%2?p.verge:p.edge;c.fillRect(x,n*128,66,128);
        }
        c.fillStyle='#13112973'; c.fillRect(x,0,66,12);
        c.fillStyle=p.edge;c.fillRect(x===0?84:930,0,10,s);
      }
      for(let x of [203,311,707,815]){
        c.fillStyle='#16102f25';c.fillRect(x,0,27,s);
        c.fillStyle='#130f320c';c.fillRect(x-14,0,55,s);
      }
      for(let y=0;y<s;y+=512){
        c.fillStyle=i===2?'#77fff9':'#fffde2cc';
        c.fillRect(504,y+48,16,223);
      }
      for(let n=0;n<4;n++) {
        c.fillStyle='#ffffff30';
        c.fillRect(66,n*256,18,6);c.fillRect(940,n*256,18,6);
      }
    });
    map.anisotropy=4;
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.repeat.set(1,20);
    return map;
  }

  function palm(b,x,z,scale,dir){
    const h=5.8*scale;
    const cx=x-dir*.84*scale;
    b.rod([x,-.5,z],[x-dir*.62,h*.51,z],.31,.22,0x995347,7);
    b.rod([x-dir*.62,h*.51,z],[cx,h,z],.22,.16,0xb06b3f,7);
    for(let i=0;i<8;i++){
      const angle=i*2.4,x1=Math.cos(angle)*scale,z1=Math.sin(angle)*scale;
      const col=[0x00bc78,0x0b9355,0x84d837,0x069363][i%4];
      const high=h+scale*(i%2?.8:1.28);
      b.rod([cx,h,z],[cx+x1*1.24,high,z+z1*1.24],.1,.405,col,4);
      b.rod([cx+x1*1.24,high,z+z1*1.24],[cx+x1*2.87,h-(i%2?.95:.02),z+z1*2.87],.405,.035,col,4);
    }
    for(let j=-1;j<2;j++) b.ball(cx+j*.2,h-.08,z+.16,.18,.25,.18,0x6b3724,undefined,6);
  }

  function coastal(b,l,x,z,n,side) {
    if(n%2===0) palm(b,x,z,1+n*.047,side);
    else {
      const shade=n===1?0xff6254:0xffbf2d;
      b.rod([x,0,z],[x,2.1,z],.052,.052,0xfdf0bb);
      b.rod([x,1.95,z],[x,2.55,z],1.52,.035,shade,10);
      b.rod([x,1.85,z],[x,1.96,z],1.52,1.53,0xfffbdb,10);
      b.ball(x-side*.94,.23,z,.4,.4,.4,0x0080ee,undefined,8);
    }
    const boat=side*(15+n*5);
    if(n%2===0){
      b.rod([boat,-.42,z],[boat,.22,z],1,1.48,0xbb473c,6);
      b.rod([boat,0,z],[boat,4.6,z],.044,.044,0x714645);
      b.rod([boat,.42,z],[boat,4.44,z],1.58,.04,0xffffde,3);
      b.rod([boat,2,z],[boat,2.45,z],.98,.81,0xf84d40,3);
    }
    for(let j=0;j<6;j++){
      l.box(side*(11+j*2),-.352,z+(j%4)*.9,.97+j*.28,.036,.17,0x93fff8);
    }
    for(let j=0;j<5;j++){
      b.rod([x,-.1,z+.35],[x+(j-2)*.45,.47+(j%2)*.4,z+1.18],.36,.02,j%2?0x0c9c55:0x83d92b,4);
    }
  }
  function desert(b,l,x,z,n,side) {
    const height=2.8+n*.41;
    b.rod([x,0,z],[x,height,z],.29,.26,0x158768,7);
    b.ball(x,height,z,.26,.3,.26,0x209668,undefined,7);
    for(const s of [-1,1]) {
      const y=height*(s===1?.36:.53);
      b.rod([x,y,z],[x+s*.81,y+.28,z],.18,.18,0x178260,7);
      b.rod([x+s*.81,y+.22,z],[x+s*.81,y+1.1,z],.19,.135,0x249662,7);
      b.ball(x+s*.81,y+1.14,z,.145,.16,.145,0xff3970,undefined,6);
      b.ball(x+s*.4,0,z+.5,.84,.47,.82,0xbf583b,undefined,6);
    }
    const m=side*(14+n*3), y=5+((n*7+side)%5)*2;
    b.rod([m,-.3,z],[m,y*.55,z],6.5,3.7,0xbd4f41,7);
    b.rod([m,y*.55,z],[m,y*.7,z],3.7,3.42,0xff9b52,7);
    b.rod([m,y*.7,z],[m,y,z],3.42,2.78,0xe76841,7);
    b.rod([m,y,z],[m,y+.4,z],2.79,2.97,0xffb153,7);
  }
  function urban(b,l,x,z,n,side) {
    const neon=[0x3af9ff,0xff45c3,0xffba19][n%3];
    const h=6+(n*7%10);
    const tower=x*1.9;
    b.box(tower,h/2,z,5,h,6,0x2e225c);
    b.box(tower+side*5,h*.82,z+1,6,h*1.66,5,0x1f1444);
    l.box(tower,h,z,5.03,.15,6.03,neon);
    for(let j=0;j<h-2;j++){
      const c=j%3?0x6456cf:neon;
      l.box(tower-side*2.51,j+1,z,.05,.34,4.6,c);
      l.box(tower,j+1,z+3.01,3.9,.34,.04,c);
      l.box(tower,j+1,z-3.01,3.9,.34,.04,c);
      l.box(tower+side*5,2*j,z+3.55,4.71,.43,.04,j%2?0x6a3a93:0x583967);
    }
    b.rod([x,0,z],[x,5.5,z],.16,.11,0x21183d,6);
    b.rod([x,5.5,z],[x-side*1.9,5.9,z],.148,.135,0x372957,6);
    l.box(x-side*1.65,5.68,z,1.35,.16,.29,neon);
    l.box(5.23*side,.32,z,.16,.14,9,neon);
  }
  // Bend only scenery beyond the racers, using world-space distance. Adjacent
  // sections share their end points, even as the mesh pool wraps around.
  function curveMaterial(material,bend) {
    material.onBeforeCompile=shader=>{
      shader.uniforms.roadCurve=bend;
      shader.vertexShader='uniform float roadCurve;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
          float laneZ = (modelMatrix * vec4(position,1.0)).z;
          float away = max(0.0, abs(laneZ)-3.0);
          transformed.x += roadCurve * away * away;
        `);
    };
    return material;
  }
  function build(index) {
    const p=palettes[index], root=new T.Group(), world=group(root);
    const bend={value:0};
    const asphalt=surface(p,index);
    const road=new T.Mesh(new T.PlaneGeometry(10,200,1,160),curveMaterial(new T.MeshBasicMaterial({map:asphalt}),bend));
    road.rotation.x=-Math.PI/2; root.add(road);
    const ground=batch(root,matte);
    if(index===0){
      ground.box(0,-.48,0,200,.16,200,0x16bff0);
      const beach=new T.Mesh(new T.PlaneGeometry(19,200,1,160),curveMaterial(new T.MeshLambertMaterial({color:p.land}),bend));
      beach.position.y=-.035;
      beach.rotation.x=-Math.PI/2;
      root.add(beach);
    } else ground.box(0,-.12,0,200,.21,200,p.land);
    ground.finish();

    const tile=new T.Group();
    const b=batch(tile,curveMaterial(matte.clone(),bend)), lights=batch(tile,curveMaterial(basic.clone(),bend));
    const length=45;
    for (const side of [-1,1]){
      const x=5.02*side;
      for(let j=-21;j<=21;j+=3){
        b.box(x,.18,j,.20,.35,3.01,p.metal);
        lights.box(x,.375,j,.21,.055,3.01,p.glow);
      }
      for(let n=0;n<5;n++){
        const z=n*9-18;
        const spot=side===1 ? n : (n+3)%5;
        [coastal,desert,urban][index](b,lights,side*(6.46+.52*(n%3)),z,spot,side);
        // Roadside banners and stepped crash protection.
        b.box(x,.34,z,.37,.69,.52,p.metal);
        lights.box(x,.67,z,.42,.099,.55,p.glow);
        if(n%2===0) {
          b.rod([x,.3,z],[x,2.8,z],.044,.041,p.metal,6);
          const color=n===0?0xff3857:n===2?0xffbf12:0x6743f2;
          b.box(x+side*.49,2.37,z,.95,.74,.06,color,[0,side*.4,.06*side]);
          lights.box(x+side*.49,2.38,z,.74,.14,.08,0xfffbdd,[0,side*.4,.06*side]);
        }
      }
    }
    b.finish();lights.finish();
    const chunks=[];
    for(let i=-2;i<=2;i++) {
      const chunk=tile.clone(); world.add(chunk); chunks.push(chunk);
    }
    // A skyline at the fog line, with oversized sun and distant fluffy clouds.
    const distance=batch(root,basic);
    for(const side of [-1,1]){
      const z=side*53;
      if(index!==2){
        for(let i=0;i<7;i++){
          const x=i*13-36,y=6+(i*23%10);
          distance.ball(x,y,z,6,1.35,2,0xfffbeb,undefined,9);
          distance.ball(x-1,y+1.4,z,3,2.4,1.8,0xfffbeb,undefined,9);
          distance.ball(x+2,y+.76,z,2.7,1.99,1.8,0xfffbeb,undefined,9);
        }
      }
      distance.ball(-side*8,7,side*46,5,5,3,index===2?0xcdffff:0xffed80,undefined,28);
      if(index===0) for(let j=-3;j<=3;j++) {
        distance.rod([j*11,-1,z],[j*11,2+Math.abs(j)*2,z],10,1,0x3aa9a7,7);
      }
    }
    distance.finish();
    // The gantry is positioned only for the grid and the chequered finish.
    const gantry=group(root), arch=batch(gantry,matte), strip=batch(gantry,basic);
    for(const x of [-4.75,4.75]){
      arch.box(x,2.5,0,.43,5,.5,p.metal);
      strip.box(x,2.5,.269,.12,4.91,.09,p.glow);
    }
    arch.box(0,5.14,0,10.3,1.06,.61,p.metal);
    for(let row=0;row<2;row++) for(let j=0;j<22;j++) {
      strip.box((j-10.5)*.45,4.92+.45*row,0,.45,.45,.64,(row+j)%2===0?0xfffdeb:0x161532);
      strip.box((j-10.5)*.45,.012,row*.45,.45,.015,.45,(row+j)%2===0?0xffffff:0x171a35);
    }
    arch.finish();strip.finish();
    return {root,sky:sky(p,index),fog:new T.Fog(p.haze,22,85),move(z,gate){
      bend.value=gate===null ? .0068*Math.sin(z*.029+index+.5) : 0;
      asphalt.offset.y=-z/10;
      chunks.forEach((chunk,i)=>chunk.position.z=(i-2)*length-z%length);
      gantry.visible=gate!==null;
      if (gantry.visible) gantry.position.z=gate;
    }};
  }
  window.buildCourse=build;
})();
