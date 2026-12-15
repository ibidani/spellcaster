// Three.js is a visual client of the same race. Time never decides a spelling result.
(() => {
  'use strict';
  const T=window.THREE, M=window.RallyModels;
  const frame=document.getElementById('scene'), canvas=document.getElementById('race3d');
  if (!T || !M || !canvas || location.hash==='#flat') return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=T.MathUtils.clamp, damp=T.MathUtils.damp;
  let renderer;
  try {
    const context=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
    if (!context) return;
    renderer=new T.WebGLRenderer({canvas,context,antialias:true});
    renderer.outputColorSpace=T.SRGBColorSpace;
  } catch {return;}
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(40,1,.12,150);
  const hemi=new T.HemisphereLight(0xfff8ff,0xffc9d2,1.74);
  const sun=new T.DirectionalLight(0xfff5dd,2.25);
  sun.position.set(-7,12,6);
  const rim=new T.DirectionalLight(0xbcecff,1.12);
  rim.position.set(4,6,-6);
  scene.add(hemi,sun,rim);
  const racers=[M.makeKart(scene,false),M.makeKart(scene,true)];
  // Rotate a halo of coins into a forward spray on a successful boost.
  // The effect never reveals whether a typed letter is correct.
  const sparks=new T.Group();
  racers[0].car.add(sparks);
  const starPath=new T.Shape();
  for(let i=0;i<10;i++){
    const a=Math.PI/2+i*Math.PI/5, r=i%2?.073:.145;
    if(!i) starPath.moveTo(Math.cos(a)*r,Math.sin(a)*r);
    else starPath.lineTo(Math.cos(a)*r,Math.sin(a)*r);
  }
  starPath.closePath();
  const sparkGeometry=new T.ExtrudeGeometry(starPath,{depth:.03,bevelThickness:.009,bevelSize:.007,bevelSegments:1});
  const sparkGold=new T.MeshBasicMaterial({color:0xffda29});
  const sparkWhite=new T.MeshBasicMaterial({color:0xfff6a6});
  for(let i=0;i<11;i++) sparks.add(new T.Mesh(sparkGeometry,i%3?sparkGold:sparkWhite));
  const environments=[];
  const look=new T.Vector3(), desired=new T.Vector3();
  const speedLines=new T.Group();
  scene.add(speedLines);
  const streaks=M.batch(speedLines,M.basic);
  for(let i=0;i<32;i++){
    const x=(i%2?1:-1)*(2.94+(i%5)*.37);
    streaks.box(x,.12+(i%8)*.19,-11+(i*5.24)%23,.023,.022,.72+i%3*.63,i%3?0xfff4be:0x5cf6ff);
  }
  streaks.finish();
  let course,index=-1,mode='grid',travel=0,elapsed=0,prev=0,lead=0,delta=0;
  let shot=0,pulse=0,turbo=false,charging=false,finish=false,finishGate=null;
  let target=0,tilt=0,steer=0,cameraAngle=0,active=true;
  let width=0,height=0,dirty=true,lastFrame=-1;
  let slowFrames=0, quality=1.75;
  const resize=()=>{
    const w=frame.clientWidth,h=frame.clientHeight;
    if(!w || !h || w===width && h===height) return;
    width=w;height=h;
    renderer.setPixelRatio(Math.min(devicePixelRatio,quality,1680/w));
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    dirty=true;
  };
  new ResizeObserver(resize).observe(frame);
  const observer=new IntersectionObserver(([entry])=>{ active=entry.isIntersecting;dirty=true; });
  observer.observe(frame);
  function courseAt(i) {
    if(i===index) return;
    if(course) scene.remove(course.root);
    index=i;
    course=environments[i] ||= window.buildCourse(i);
    scene.add(course.root);
    scene.background=course.sky;
    scene.fog=course.fog;
    hemi.color.set([0xe3faff,0xffdfca,0xe3dfff][index]);
    hemi.groundColor.set([0xf9c7ba,0xff987f,0x8c7bff][index]);
    sun.color.set([0xfff4e0,0xffdeba,0xffd4fb][index]);
    rim.color.set([0xbfe9ff,0xffb429,0x38ffff][index]);
    rim.intensity=i===2?2.7:1.1;
    dirty=true;
  }
  function update(track,view,player,byte,armed) {
    courseAt(track);
    if(mode!==view) {
      if(view==='grid'){travel=0;lead=0;finish=false;finishGate=null;}
      if(view==='race'){travel=0;shot=1.2;finish=false;finishGate=null;lead=0;}
      mode=view;
    }
    delta=player-byte;
    target=Math.tanh(delta*.24)*2.9;
    charging=armed;
    dirty=true;
  }
  const scorePops = [];
  function move(points,last) {
    const gains=['myGain','botGain'];
    for (let i=0;i<2;i++) {
      const pop=document.createElement('span');
      pop.setAttribute('aria-hidden','true');
      pop.className='popScore'+(!i && points>=4 ? ' gold' : '');
      pop.textContent=document.getElementById(gains[i]).textContent;
      scorePops[i]=pop;
      frame.append(pop);
      setTimeout(()=>pop.remove(),960);
    }
    pulse=1;
    turbo=points>=4;
    finish=last;
    charging=false;
    if(last) finishGate=14;
    dirty=true;
  }
  const projected=new T.Vector3();
  let chase=false, keyKick=0;
  function rev() { keyKick=1; dirty=true; }
  const motion=document.getElementById('motion');
  try {motion.checked=localStorage.getItem('spellcaster.motion')==='off';} catch{}
  motion.onchange=()=>{
    try {localStorage.setItem('spellcaster.motion',motion.checked?'off':'on');} catch{}
    dirty=true;
  };
  reduced.addEventListener('change',()=>{dirty=true;});
  const cameraButton=document.getElementById('camera');
  cameraButton.hidden=false;
  cameraButton.onclick=()=>{
    chase=!chase;
    cameraButton.setAttribute('aria-pressed',String(chase));
    cameraButton.title=chase?'Front camera':'Chase camera';
    dirty=true;
  };
  frame.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse') steer=clamp((e.clientX-frame.getBoundingClientRect().left)/width-.5,-.5,.5);
  });
  frame.addEventListener('pointerleave',()=>steer=0);
  function animate(now) {
    if(!course || !active || document.hidden || document.querySelector('dialog[open]')) return;
    const still=reduced.matches || motion.checked;
    const interval=still ? Infinity : pulse>0 || shot>0 ? 1000/60 : mode==='race' ? 1000/40 : 1000/28;
    if(!dirty && now-lastFrame<interval-.8) return;
    if(!width) resize();
    if(!width) return;
    // Decrease fill cost on machines that cannot keep up. Never change
    // spelling, speech or input timing as a function of the graphics speed.
    const frameMs=now-prev;
    if(!still && frameMs>80 && frameMs<700 && quality>.8 && ++slowFrames>=18){
      quality=Math.min(quality,renderer.getPixelRatio())*.78;
      width=0;
      slowFrames=0;
      resize();
    }
    const dt=clamp(frameMs/1000,0,.1);
    prev=lastFrame=now;
    elapsed+=dt;
    const t=still?0:elapsed;
    pulse=still?0:Math.max(0,pulse-frameMs*.00108);
    shot=still?0:Math.max(0,shot-dt*1.7);
    keyKick=still?0:Math.max(0,keyKick-dt*4.2);
    const dash=Math.sin(pulse*Math.PI);
    const racing=mode==='race', grid=mode==='grid';
    const speed=still?0:racing && !finish ? 3.8+keyKick*4+dash*(turbo?32:20) : 0;
    travel+=speed*dt;
    if(finish && racing) {
      const gate=14*pulse*pulse;
      travel+=Math.max(0,finishGate-gate);
      finishGate=gate;
    }
    course.move(travel,grid?null:finish?(racing?finishGate:0):null);
    lead=still || mode==='results' ? target : damp(lead,target,6,dt);
    tilt=still?0:damp(tilt,steer,4,dt);
    const rear=chase;
    frame.classList.toggle('rear',rear);
    const aspect=camera.aspect;
    const slim=aspect<1.4;
    const distance=Math.max(slim?9.6:6.9,10.1/aspect);
    const wide=aspect>2.35;
    const rise=grid?2.18:racing?2.68:1.72;
    // Look slightly over the vehicles on the grid to reserve room for the track name.
    const focusHeight=grid?(slim?1.94:1.66):racing?1.42:1.15;
    const orbit=grid ? -.18+.072*Math.sin(t*.55)+tilt*.35 :
      .12*Math.sin(t*.7)+tilt*.2+(lead>0?-.16:.16)*Math.min(1,Math.abs(lead))+(rear?-.11:.07)*dash;
    cameraAngle=still?0:damp(cameraAngle,orbit,3.2,dt);
    const radius=distance+(wide && racing?.46:0)+(grid?.33:0)+.35*shot+Math.abs(lead)*.6;
    desired.set(radius*Math.sin(cameraAngle),rise+.15*Math.sin(t*1.15)+dash*.28,
      (rear?-1:1)*radius*Math.cos(cameraAngle));
    camera.position.copy(desired);
    look.set(0,focusHeight,0);
    camera.lookAt(look);
    if(!still && racing) camera.rotateZ(.011*Math.sin(travel*.029) + .015*dash);
    camera.fov=(grid?39:racing?35:33)+(turbo?8:4)*dash;
    camera.updateProjectionMatrix();
    speedLines.visible=dash>.12;
    speedLines.position.z=-travel%3;
    const launch=turbo && dash>.03;
    sparks.visible=!still && (charging || launch);
    if(sparks.visible) sparks.children.forEach((spark,i)=>{
      const a=i*2.4+t*2.2;
      const radius=1.31+(launch?1.12*(1-pulse):0);
      spark.position.set(radius*Math.sin(a),.32+((i*7+t*1.9)%11)*.145+(launch?(1-pulse)*1.1:0),radius*Math.cos(a));
      spark.rotation.set(.15,a*1.7,t*.6);
      spark.scale.setScalar(launch?pulse+.18:.56+.22*Math.sin(i+t*4));
    });
    for(let i=0;i<2;i++){
      const {car,shell,head,tires,flames,eyes,glow}=racers[i];
      const blink=(t+i*1.7)%4.5;
      eyes.scale.y=blink>4.3 ? Math.max(.05,Math.abs(blink-4.4)*10) : 1;
      glow.opacity=(index===2?.46:.08)+(i===0 ? keyKick*.45+(charging?.59:.07)+dash*.39 : dash*.19);
      const sign=i===0?1:-1;
      const x=grid?1.44:racing?1.6:1.32;
      car.position.x=-sign*x+(racing?.14*Math.sin(t*1.45+i*2):0);
      car.position.z=sign*(grid?.14:lead*.5)+(i===0?dash*.33:0);
      car.rotation.y=(grid?sign*.26:.03*Math.sin(t*1.6+i))+(i===0?-.065*dash:0);
      shell.position.y=.013*Math.sin(t*9+i)+.007*Math.sin(t*4.3+i);
      shell.rotation.z=.014*Math.sin(t*2.16+i)+dash*.045*sign;
      shell.rotation.x=-dash*(i===0 && turbo?.135:.054)-(i===0?.048*keyKick:0);
      head.rotation.y=Math.sin(t*1.91+i)*.085+sign*(grid?.14:.055)+tilt*.3;
      const ahead=mode==='results' && delta*sign>0;
      head.rotation.x=.025*Math.sin(t*2.63+i)-.055*dash;
      head.rotation.z=ahead?.12*Math.sin(t*4.6):.032*Math.sin(t*2+i);
      if(ahead) shell.position.y+=Math.abs(Math.sin(t*4.6))*.095;
      for(const tire of tires) tire.rotation.x=travel/.352;
      flames.visible=i===0&&(charging || turbo && dash>.09 || keyKick>.3);
      flames.scale.z=(charging?.69:dash>.1?1.96:.45)*(.88+.12*Math.sin(t*42));
    }
    renderer.render(scene,camera);
    for(let i=0;i<scorePops.length;i++) {
      if(!scorePops[i].isConnected) continue;
      projected.copy(racers[i].car.position);
      projected.y=1.06;
      projected.x+=i===0?-1.42:1.42;
      projected.project(camera);
      scorePops[i].style.left=clamp((projected.x+1)*50-2,2,89)+'%';
      scorePops[i].style.top=clamp((1-projected.y)*50,29,85)+'%';
    }
    if(!frame.classList.contains('rendered')) {
      frame.classList.add('rendered');
      requestAnimationFrame(resize);
    }
    dirty=false;
  }
  function fallback(){
    renderer.setAnimationLoop(null);
    delete window.rally3D;
    frame.classList.remove('rendered','rear');
    cameraButton.hidden=true;
  }
  canvas.addEventListener('webglcontextlost',fallback);
  renderer.setAnimationLoop(now=>{
    try{animate(now);}catch(error){fallback();console.error(error);}
  });
  window.rally3D={update,move,rev};
})();
