// Small geometry workshop. Bake rigid assemblies into vertex-coloured meshes so
// the helmet, headlights, wheel hubs and every trackside detail share draws.
(() => {
  'use strict';
  const T = window.THREE;
  if (!T) return;
  const TAU = Math.PI*2;
  const basic = new T.MeshBasicMaterial({vertexColors:true, side:T.DoubleSide});
  const paint = new T.MeshPhongMaterial({vertexColors:true, shininess:44, specular:0x242238, side:T.DoubleSide});
  const matte = new T.MeshLambertMaterial({vertexColors:true, side:T.DoubleSide});
  const Y = new T.Vector3(0,1,0);
  const group = (parent,x=0,y=0,z=0) => {
    const g = new T.Group(); g.position.set(x,y,z); parent.add(g); return g;
  };
  function batch(parent, material=paint) {
    const points=[], normals=[], colors=[];
    const vertex=new T.Vector3(), normal=new T.Vector3(), s=new T.Vector3(1,1,1);
    function add(geo,x,y,z,color,rotation=[0,0,0]) {
      const quat=rotation.isQuaternion ? rotation : new T.Quaternion().setFromEuler(new T.Euler(...rotation));
      const mat=new T.Matrix4().compose(new T.Vector3(x,y,z),quat,s);
      const col=new T.Color(color);
      const pos=geo.attributes.position, n=geo.attributes.normal;
      const emit=i=>{
        vertex.fromBufferAttribute(pos,i).applyMatrix4(mat);
        normal.fromBufferAttribute(n,i).applyQuaternion(quat);
        points.push(vertex.x,vertex.y,vertex.z);
        normals.push(normal.x,normal.y,normal.z);
        colors.push(col.r,col.g,col.b);
      };
      if(geo.index) for(const i of geo.index.array) emit(i);
      else for(let i=0;i<pos.count;i++) emit(i);
      geo.dispose();
    }
    function box(x,y,z,w,h,d,c,r) {add(new T.BoxGeometry(w,h,d),x,y,z,c,r);}
    function rounded(x,y,z,w,h,d,rad,c,r) {
      const g=new T.BoxGeometry(w,h,d,4,4,4);
      const pos=g.attributes.position;
      const center=new T.Vector3();
      const max=new T.Vector3(w/2-rad,h/2-rad,d/2-rad);
      const min=max.clone().negate();
      for(let i=0;i<pos.count;i++){
        vertex.fromBufferAttribute(pos,i);
        center.copy(vertex).clamp(min,max);
        vertex.sub(center).normalize().multiplyScalar(rad).add(center);
        pos.setXYZ(i,vertex.x,vertex.y,vertex.z);
      }
      g.computeVertexNormals();
      add(g,x,y,z,c,r);
    }
    function ball(x,y,z,w,h,d,c,r,detail=12) {
      add(new T.SphereGeometry(1,detail,Math.max(5,Math.round(detail*.65))).scale(w,h,d),x,y,z,c,r);
    }
    function rod(a,b,bottom,top,c,detail=10) {
      const from=new T.Vector3(...a), to=new T.Vector3(...b);
      const diff=to.clone().sub(from);
      const mid=from.lerp(to,.5);
      add(new T.CylinderGeometry(top,bottom,diff.length(),detail),mid.x,mid.y,mid.z,c,new T.Quaternion().setFromUnitVectors(Y,diff.normalize()));
    }
    function pipe(path,r,c,detail=12) {
      add(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p))),detail,r,6,false),0,0,0,c);
    }
    function finish() {
      if(!points.length) return;
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
      geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      const mesh=new T.Mesh(geo,material);
      parent.add(mesh);
      return mesh;
    }
    return {box,rounded,ball,rod,pipe,add,finish};
  }
  function radial(color,alpha) {
    const cn=document.createElement('canvas');cn.width=cn.height=128;
    const c=cn.getContext('2d');
    const g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,color);g.addColorStop(.52,color);g.addColorStop(1,'transparent');
    c.fillStyle=g;c.fillRect(0,0,128,128);
    const texture=new T.CanvasTexture(cn);
    texture.colorSpace=T.SRGBColorSpace;
    return new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,opacity:alpha});
  }
  const shadow=radial('#100c26',.68);
  function makeKart(parent,rival) {
    const car=group(parent), shell=group(car), head=group(shell,0,1.39,-.16);
    const ink=0x171634, trim=0x373151, red=rival?0x7631e6:0xfc2938;
    const deep=rival?0x451db3:0xaf152d, accent=rival?0x34f6fd:0xffb90b;
    const rubber=0x161626, ivory=0xfff9dc;
    const contact=new T.Mesh(new T.PlaneGeometry(3.2,4.3),shadow);
    contact.rotation.x=-Math.PI/2;contact.position.y=.025;car.add(contact);
    const b=batch(shell);
    // A low chassis, twin crash bars, inset radiator, split fairings and a wing.
    b.rounded(0,.34,.02,1.54,.32,2.12,.11,ink);
    b.rounded(0,.48,.14,1.76,.36,1.64,.12,deep);
    b.rounded(0,.63,-.03,1.32,.45,1.98,.19,red);
    b.rounded(0,.69,.83,1.01,.40,.96,.16,red,[.13,0,0]);
    b.rounded(0,.905,.80,.26,.034,.79,.015,accent,[.13,0,0]);
    b.rounded(0,.64,1.29,.25,.26,.033,.015,accent);
    b.rounded(0,.34,1.29,1.77,.19,.29,.08,trim);
    b.rounded(0,.38,1.44,1.56,.075,.048,.02,accent);
    b.rounded(0,.51,1.30,.57,.18,.068,.031,ink);
    b.rounded(0,.9,-.6,.98,.78,.48,.15,ink);
    b.rounded(0,.89,-.17,.72,.65,.71,.16,red);
    b.rounded(0,1.06,-1.13,1.9,.12,.47,.048,red,[-.14,0,0]);
    b.box(0,1.10,-1.35,1.86,.059,.06,accent);
    b.rounded(0,.48,-1.17,1.23,.30,.25,.1,trim);
    const lit=batch(shell,basic);
    for(const side of [-1,1]) {
      const x=side;
      b.rounded(x*.63,.6,.03,.51,.45,.83,.12,red);
      b.rounded(x*.88,.57,.05,.04,.12,.65,.018,accent,[-.2,0,0]);
      b.rounded(x*.91,1.06,-1.14,.1,.31,.55,.04,deep,[-.14,0,0]);
      b.rod([x*.42,.53,-.83],[x*.44,1.02,-1.16],.052,.042,ink);
      b.rod([x*.36,.43,-1.15],[x*.36,.43,-1.47],.144,.118,0x7d7c9b,14);
      b.rod([x*.36,.43,-1.47],[x*.36,.43,-1.48],.087,.087,ink,14);
      lit.box(x*.43,.63,-1.23,.3,.105,.062,0xff3669);
      b.rounded(x*.51,.62,1.14,.37,.24,.31,.085,ink,[0,x*.23,x*.12]);
      lit.rounded(x*.532,.64,1.285,.275,.133,.065,.03,0xfff6b5,[0,x*.23,x*.12]);
      b.rod([x*.29,1,-.18],[x*.43,.87,.14],.155,.12,deep);
      b.rod([x*.43,.87,.14],[x*.31,1,.39],.12,.105,ivory);
      b.ball(x*.31,1.02,.39,.15,.14,.148,ivory);
    }
    b.rod([0,.65,.36],[0,1,.4],.052,.052,ink);
    b.add(new T.TorusGeometry(.29,.045,7,20),0,.975,.39,ink,[-.42,0,0]);
    b.finish();lit.finish();

    const eyes=group(head,0,.18,.61);
    const h=batch(head), lights=batch(head,basic), gaze=batch(eyes,basic);
    if(rival) {
      h.rounded(0,.13,0,1.24,.99,1.02,.25,0x9466ff);
      h.rounded(0,.13,.38,1.13,.77,.42,.20,0x5129b0);
      h.rounded(0,.13,.44,1.04,.675,.39,.185,0x100e29);
      h.rod([0,.6,-.13],[0,.86,-.19],.047,.033,ink);
      h.ball(0,.92,-.205,.117,.117,.117,0xff386f);
      h.ball(-.035,.97,-.125,.027,.034,.029,ivory);
      for(const side of [-1,1]){
        h.rod([.57*side,.15,-.02],[.684*side,.15,-.02],.22,.19,0x5930bf);
        h.rod([.68*side,.15,-.02],[.709*side,.15,-.02],.133,.133,accent);
        gaze.rounded(.227*side,0,.034,.113,.22,.043,.021,0x47fff1);
        h.box(side*.125,.082,-.522,.114,.055,.028,ink);
      }
      lights.pipe([[-.10,.048,.65],[0,-.005,.65],[.1,.048,.65]],.019,0x47fff1);
    } else {
      // Fox pilot, with triangular ears, flight goggles, cheeks and scarf.
      h.ball(0,.11,-.015,.586,.517,.535,0xff7624,[0,0,0],20);
      h.ball(0,-.248,-.03,.447,.127,.445,0xf72d34);
      h.ball(0,-.081,.366,.38,.199,.22,ivory);
      for(const side of [-1,1]){
        const x=side;
        h.rod([x*.319,.342,-.075],[x*.508,.88,-.135],.261,.032,0xff7423,4);
        h.rod([x*.362,.43,.086],[x*.496,.79,-.045],.154,.012,0x823238,3);
        h.ball(x*.29,-.054,.292,.289,.178,.204,ivory,[0,x*.15,x*.19]);
        h.rod([x*.39,.01,.248],[x*.673,.104,.173],.15,.006,0xff9d31,5);
        h.rod([x*.4,-.06,.18],[x*.651,-.029,.083],.154,.006,ivory,5);
        h.ball(x*.25,.214,.396,.286,.226,.159,ink,[0,x*.25,x*.075],16);
        h.ball(x*.258,.217,.434,.255,.206,.154,accent,[0,x*.25,x*.075],16);
        h.ball(x*.261,.222,.457,.226,.166,.159,0x162147,[0,x*.25,x*.075],16);
        gaze.ball(x*.255,.035,0,.032,.065,.016,0xfffeea);
        lights.pipe([[x*.26-.112,.246,.596],[x*.26-.055,.308,.595]],.012,0x59e9fa,4);
      }
      h.add(new T.TorusGeometry(.517,.07,6,26),0,.209,-.015,ink,[Math.PI/2,0,0]);
      h.rounded(0,.21,.5,.17,.105,.09,.043,0xf47412);
      h.ball(0,-.015,.579,.093,.063,.061,ink);
      h.pipe([[-.108,-.094,.573],[0,-.132,.572],[.108,-.094,.573]],.014,0x542338,8);
      h.pipe([[-.35,-.21,-.18],[-.65,-.107,-.7],[-.51,-.08,-1.22],[-.78,.08,-1.51]],.093,0xef253d);
    }
    h.finish();lights.finish();gaze.finish();
    const tires=[];
    for(const x of [-.83,.83]) for(const z of [-.79,.785]) {
      const wheel=group(car,x,.352,z), w=batch(wheel);
      const side=Math.sign(x);
      w.rod([-.183,0,0],[.183,0,0],.35,.35,rubber,22);
      w.rod([.182*side,0,0],[.203*side,0,0],.312,.276,trim,20);
      w.rod([.202*side,0,0],[.217*side,0,0],.236,.236,accent,20);
      w.rod([.216*side,0,0],[.23*side,0,0],.17,.17,ink,18);
      w.rod([.23*side,0,0],[.246*side,0,0],.085,.085,ivory,8);
      for(let i=0;i<12;i++) {
        const a=i*TAU/12;
        w.box(0,.35*Math.sin(a),.35*Math.cos(a),.292,.064,.014,0x29283a,[-a,0,0]);
        if(i%3===0)w.box(side*.235,.125*Math.sin(a),.125*Math.cos(a),.024,.052,.114,accent,[-a,0,0]);
      }
      w.finish();tires.push(wheel);
    }
    const flames=group(shell,0,.433,-1.48);
    const fire=batch(flames,basic);
    for(const x of [-.36,.36]) {
      fire.rod([x,0,0],[x,0,-.93],.14,.002,0xff701a);
      fire.rod([x,0,0],[x,0,-.67],.156,.005,0xffde2e);
      fire.rod([x,0,0],[x,0,-.42],.159,.01,0xfffcba);
    }
    fire.finish(); flames.visible=false;
    const glow=radial(rival?'#8546ff':'#ffac31',.6);
    glow.blending=T.AdditiveBlending;
    const halo=new T.Mesh(new T.PlaneGeometry(3.7,4.2),glow);
    halo.rotation.x=-Math.PI/2;
    halo.position.set(0,.041,-.1);
    car.add(halo);
    return {car,tires,shell,head,flames,eyes,glow};
  }
  window.RallyModels={batch,group,basic,paint,matte,makeKart};
})();
