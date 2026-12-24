// Every host, including the native transparent panel, draws the same 512-point rig.
const isQingwa = s => typeof s==='string' && s.length===@@RIGLEN@@ && s.slice(1024,1112)==='@@MARK@@' && s.slice(-240,-160)==='@@TAIL@@';
const originals=@@ORIGINALS@@;
const makeCanvas=(w,h)=>{const el=document.createElement('canvas');el.width=w;el.height=h;return el};
let loadOnce;
async function loadQingwa() {
 if(!loadOnce)loadOnce=Promise.all(Object.entries(originals).map(async ([key,src])=>{
  const image=new Image();image.src=src;await image.decode();
  if(!image.width)throw Error('未能解码 '+key);
  // Let WebKit prepare the large gait texture while the character loads, before paw contact.
  if(key==='stride'){
   const preview=makeCanvas(480,400);
   preview.getContext('2d').drawImage(image,0,0,480,400,0,0,480,400);
  }
  return [key,image];
 })).then(entries=>({qingwa:true,images:Object.fromEntries(entries)})).catch(e=>{loadOnce=null;throw e});
 return loadOnce;
}
const scenes=new WeakMap();
function getScene(ctx,parts){
 let s=scenes.get(ctx);
 if(!s){
  s={desk:makeDeskPoses(parts.images,makeCanvas),swing:0,lastTime:0,lastPose:'',prior:null,lastAction:'',changed:-10};
  scenes.set(ctx,s);
 }
 return s;
}
function poseFor(a,e){
 if(a==='sit'||a==='tilt'||a==='pet'||a==='gaze')return 'gaze';
 if(a==='stretch')return 'knead';
 if(a==='wake')return e<.19?'nap':e<2.07?'hiss':'ears';
 if(a==='hiss')return e<2.13?'hiss':'ears';
 if(a==='walk'||a==='walkRight'){
  if(e<.14||e>5.05)return 'gaze';
  if(e>2.44&&e<2.74)return 'gaze';
  return (e>2.59)!==(a==='walkRight')?'right':'left';
 }
 if(a==='jump' && (e<.18||e>.86))return 'gaze';
 return a;
}
function drawQingwa(ctx,parts,t,a,e,p,last,scale,filt,still){
 const w=ctx.canvas.width, s=getScene(ctx,parts);
 const pose=poseFor(a,e);
 const dt=Math.max(0,t-s.lastTime);s.lastTime=t;
 s.swing*=Math.exp(-dt*3.65);
 const swing=s.swing;
 if(pose!==s.lastPose){
  // Capture one departure sample; transitions never recursively render old timelines.
  if(pose==='lick'||s.lastPose==='lick'){
   // Grooming animates from the seated skeleton. No second silhouette, even on a rapid cut.
   s.prior=null;s.changed=-10;
  }else if(s.lastPose && !still){
   s.prior ||= makeCanvas(512,512);
   const buf=s.prior.getContext('2d');
   buf.clearRect(0,0,512,512);buf.drawImage(ctx.canvas,0,0,512,512);
   s.changed=t;
   s.fade=(a==='wake'||a==='jump')?.095:/^walk/.test(a)?.125:.162;
  }
  s.lastPose=pose;
 }
 ctx.save();ctx.clearRect(0,0,w,w);ctx.scale(w/512,w/512);
 const part=still||!s.prior?1:smooth((t-s.changed)/s.fade);
 if(part<1){
  ctx.save();ctx.globalAlpha=1-part;
  const sinking=pose==='nap'||pose==='roll'||pose==='knead';
  if(sinking){ctx.translate(0,484);ctx.scale(1+.04*part,1-.23*part);ctx.translate(0,-484)}
  ctx.drawImage(s.prior,0,0);ctx.restore();
 }
 ctx.globalAlpha=part;
 ctx.filter=cssFilter(filt);
 const {sin,cos,PI}=Math;
 const look={x:p.x,y:p.y};
 const arc=(x,b,c)=>{const k=clamp((x-b)/(c-b),0,1);return 4*k*(1-k)};
 if(pose==='gaze'){
  if(a==='tilt'){
   const q=ease(e,.02,.52,1.68,2.28);
   look.roll=q*(.254+.034*sin(e*4.1));look.y=-.33*q;
  }else if(a==='pet'){
   const q=ease(e,0,.26,.98,1.63);
   look.roll=-.119*q;look.blink=.99*q;look.y=-.53*q;look.x=.28*sin(e*4.4)*q;
  }else if(a==='gaze'&&p.x*p.x+p.y*p.y<.01){
   const b=ease(e,0,.4,2.45,3.12);
   look.x=-.87*sin(e*2.44)*b;look.y=-.68*cos(e*3.17)*b;
  }else if(a==='jump'){
   const down=arc(e,0,.26)+.67*arc(e,.82,1.14);
   ctx.translate(243,484);ctx.scale(1+down*.064,1-down*.16);ctx.translate(-243,-484);
  }
  if(a==='sit'){
   look.roll=.108*ease(t%8.4,2.17,3.15,4.27,5.15)+.024*sin(t*1.7);
  }
 }
 if(['top','hang','type','gaze','lick'].includes(pose)){
  if(pose==='lick'){
   look.lick=e;
   look.roll=.108*ease(t%8.4,2.17,3.15,4.27,5.15)+.024*sin(t*1.7);
  }
  s.desk.draw(ctx,pose,t,look,swing);
 }else if(pose==='right'||pose==='left'){
  // Foot contact travel is 219.2 px per cycle on the 480px atlas; match WalkPath.
  const u=clamp(e-(e>2.6?2.85:.35),0,2);
  const frame=Math.floor(u*.47*480/219.2*56)%56;
  const width=512;
  if(pose==='right'){ctx.translate(512,0);ctx.scale(-1,1)}
  ctx.drawImage(parts.images.stride,(frame%8)*480,Math.floor(frame/8)*400,480,400,0,81.0667,width,width*5/6);
 }else{
  s.desk.motionPose(ctx,pose,t,e,look,a==='wake'||a==='hiss',a==='stretch');
 }
 ctx.filter='none';
 if(a==='pet'){
  const x=ease(e,.06,.41,.99,1.61);
  if(x>0)drawHeart(ctx,373+sin(6*e)*7,130-57*e,21,x*part);
 }
 ctx.restore();
 return {pose};
}
