// The work-companion sketches and the desktop pet use the same fur UVs and joint constraints.
function makeDeskPoses(images, create) {
'use strict';
const W=512,H=512,pi=Math.PI,tau=pi*2,{sin,cos,sqrt,abs,hypot,min,max,exp}=Math;
const clamp=(x,l=0,h=1)=>min(h,max(l,x)), mix=(a,b,k)=>a+(b-a)*k;
function S(a,b,x){x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
function band(t,a,b,c,d){return S(a,b,t)*S(d,c,t)}
const sq=x=>x*x,oval=(x,y,w,h)=>sq(x/w)+sq(y/h), dome=(x,y,w,h)=>sqrt(max(0,1-oval(x,y,w,h)));
function bell(x){return exp(-x*x)}

// Indexed skin surfaces in orthographic studio space. The fur, pupils and eyelids
// use local UVs. The two shoulders, head and tail have separate joint frames.
class Skin{
 constructor(box,density) {
  const [x0,y0,x1,y1]=box;
  const nx=Math.ceil((x1-x0)/density),ny=Math.ceil((y1-y0)/density),row=nx+1;
  this.vertices=new Float32Array(row*(ny+1)*6);
  const index=[];
  const p=this.vertices;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   let idx=(j*row+i)*6;
   p[idx+3]=mix(x0,x1,i/nx);p[idx+4]=mix(y0,y1,j/ny);
   if(i&&j){
    const a=idx-(row+1)*6,b=a+6,d=idx-6;
    index.push(a,b,idx,a,idx,d);
   }
  }
  this.index=Uint16Array.from(index);
 }
}

const eye=(x,y,w,h,a=0)=>[x,y,w,h,cos(a),sin(a)];
const features=[
 {box:[24,0,1111,1371],eyes:[eye(456,414,53,45,.2),eye(697,414,53,45,-.2)],skull:[573,431,335,283,226],joint:[573,632,42]},
 {box:[105,1,1052,1436],eyes:[eye(395,346,39.5,34,.18),eye(574,347,39.5,34,-.18)],skull:[486,360,242,213,154],joint:[485,485,25]},
 {box:[8,230,1020,890],eyes:[eye(204,507,23,16,-.06),eye(308,473,21,17,-.59)],skull:[240,499,161,133,104],joint:[296,550,31]},
 {box:[1033,0,1578,978],eyes:[eye(1196,216,20,16,.33),eye(1282,231,18,16,-.08)],skull:[1236,232,120,110,84],joint:[1239,320,14]}
];
// Resolve an elbow from a shoulder and a moving wrist with a forward flex pole.
function arm(side,s) {
 const active=side<0?s.left:s.right;
 const from=side<0?332:823;
 const dx=active.dx,dy=active.dy;
 const sx=576+side*207,sy=879+s.press*6;
 const wx=from+dx,wy=1271+dy;
 const ax=wx-sx,ay=wy-sy,len=hypot(ax,ay);
 const joint=sqrt(max(0,240*240-.25*len*len));
 const bx=(sx+wx)*.5+side*ay/len*joint*.69,by=(sy+wy)*.5-side*ax/len*joint*.69;
 return [from,dx,dy,bx-(side<0?258:899),by-1087,joint*.71];
}
function turn(v,cx,cy,cz,roll,yaw,pitch,w){
 if(w<.00001)return;
 let x=v[0]-cx,y=v[1]-cy,z=v[2]-cz;
 let u=cos(pitch*w),q=sin(pitch*w),j=y*u-z*q;z=y*q+z*u;y=j;
 u=cos(yaw*w);q=sin(yaw*w);j=x*u+z*q;z=z*u-x*q;x=j;
 u=cos(roll*w);q=sin(roll*w);
 v[0]=cx+x*u-y*q;v[1]=cy+x*q+y*u;v[2]=cz+z;
}
function makePose(r,s,p){
 const {t,breathe,headX:gx,headY:gy}=s;
 const [hx,hy,rw,rh,range]=features[r].skull,[nx,ny,nz]=features[r].joint;
 const beat=band(t%4.6,.89,.97,1.03,1.22)-.5*band(t%4.6,1.18,1.27,1.29,1.42);
 const left=r===0?arm(-1,s):null,right=r===0?arm(1,s):null;
 const v=[0,0,0];
 for(let i=0;i<p.length;i+=6){
  const x=p[i+3],y=p[i+4],rel=x-hx;
  let face=dome(rel,y-hy,rw*1.07,rh*1.13);
  let lock=r===0?S(846,566,y):r===1?S(647,456,y):r===2?S(1.46,.64,oval(x-225,y-442,214,167)):S(1.31,.71,oval(rel,y-222,131,153));
  let z=range*face+.21*range*dome(rel,y-hy-rh*.36,rw*.37,rh*.37);
  let dim=1,angle=0,tilt=0,yaw=0;
  v[0]=x;v[1]=y;v[2]=z;
  if(r===0){
    const [from,dx,dy,elbowX,elbowY,forward]=x<574?left:right;
    let side=x<574?-1:1;
    let limb=S(62,116,abs(x-576))*S(847,1097,y);
    let wrist=S(995,1219,y),elbow=S(825,1070,y)*(1-wrist);
    let belly=S(1234,739,y);
    v[2]+=112*dome(x-575,y-954,445,400)*(1-lock)+limb*(forward+150*wrist);
    v[1]+=limb*(dy*wrist+elbowY*.69*elbow)+(s.press*11-4*breathe)*belly*(1-limb);
    v[0]+=limb*(dx*wrist+elbowX*.49*elbow)-6*belly*s.balance;
    turn(v,from+dx,1245+dy,216,.046*side*dy/84,0,-.08*dy/74,wrist*limb);
    angle=.018*sin(2.5*t)-.031*s.balance;tilt=-.075*s.press-.047*gy;yaw=.066*gx;
    dim-=.035*elbow*s.press;
  } else if(r===1){
    let chest=dome(x-492,y-858,310,450);
    let tail=S(691,861,x)*S(1381,1175,y);
    v[2]+=chest*155*(1-lock)+90*tail;
    let upper=S(1220,549,y);
    v[1]+=(-8*breathe+19*gy)*upper;
    v[0]+=21*gx*upper+6*breathe*chest*(x-490)/260;
    turn(v,801,1306,49,.21*sin(t*2.53-.76)+.07*sin(4.73*t),.38*sin(t*1.84),0,tail);
    angle=.116*gx+.023*sin(1.93*t)+(s.roll||0);yaw=.362*gx;tilt=-.269*gy;
    if(s.wash) {
     const g=s.wash;
     const whisker=(rel<0?S(207,249,-rel):S(180,223,rel))*S(656,591,y)*S(370,424,y);
     const neck=S(646+S(72,164,rel)*56,448,y);
     v[2]=mix(v[2],53,whisker*g.focus);
     lock=mix(lock,mix(neck,1,whisker),g.focus);
     angle+=g.roll;yaw+=g.yaw;tilt+=g.pitch;
     v[0]+=g.shift*upper+g.lean*lock;
     v[1]+=g.bow*S(1130,520,y);
     dim*=1-g.lift*.22*bell((x-308)/114)*bell((y-827)/187);
    }
    v[0]+=12*gx*lock;
    dim+=.065*gx*lock*rel/rw;
  } else if(r===2){
    let hang=S(565,765,y)*S(215,316,x)*S(585,490,x);
    let side=S(239,549,x)*S(617,412,y);
    v[2]+=102*dome(x-630,y-477,391,182)+96*hang;
    v[1]-=(7*breathe+2)*side;
    turn(v,454,594,66,.12*sin(t*2.11)+.46*s.swing,.1*sin(t*2),0,hang);
    let flick=S(523,578,y)*S(613,762,x);
    turn(v,889,596,40,.049*sin(2.8*t),.1*sin(2.24*t),0,flick);
    angle=.026*sin(1.7*t)+.054*gx;tilt=-.093*gy;yaw=.114*gx;
    v[1]+=lock*(3.1*breathe-3);
  }else{
    let lower=S(72,198,y),body=sin(3.55*t)*.058+s.swing;
    let leg=S(653,821,y),side=2*S(1191,1273,x)-1;
    let tail=S(1364,1474,x)*band(y,412,513,613,807);
    v[2]+=82*dome(x-1240,y-510,163,349)+leg*40;
    turn(v,1238,41,0,body,.1*sin(t*2),.035*sin(3*t),lower);
    turn(v,1231+side*85,699,19,side*.1*sin(4.3*t+side*.6)-body*.2,.12*sin(t*4),side*.29*sin(t*4.1),leg*(1-tail));
    turn(v,1380,732,21,.26*sin(t*3.19+.4)-body*.43,.26*cos(3.55*t),0,tail);
    v[1]+=lower*(4.3*breathe+5.6*sin(t*3.55+.2)-s.spring*18);
    v[0]+=leg*side*11*sin(t*3.44)*(1-tail);
    angle=sin(t*1.83)*.071;tilt=-.13*gy;yaw=.166*gx;
  }
  if(r<2){
   let earL=S(hy-rh*.24,hy-rh,y)*S(hx,hx-rw*.54,x);
   turn(v,hx-rw*.7,hy-rh*.58,24,-.137*beat,.165*beat,0,earL);
  }
  turn(v,nx,ny,nz,angle,yaw,tilt,lock);
  p[i]=s.x+(v[0]-s.ox)*s.scale;p[i+1]=s.y+(v[1]-s.oy)*s.scale;
  p[i+2]=v[2];p[i+5]=dim;
 }
}

function rect(c,x,y,w,h,r,fill){c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function ellipse(c,x,y,w,h,fill){c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()}
function text(c,str,x,y,px=22,bold=false,align='left'){
 c.fillStyle='#000';c.font=(bold?'600 ':'')+px+'px "Times New Roman",SimSun,"Songti SC",serif';c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)
}
function shade(c,x,y,w,h,amount=.2,color='67,43,20'){
 c.save();c.translate(x,y);c.scale(w,h);
 const g=c.createRadialGradient(0,0,.01,0,0,1);
 g.addColorStop(0,'rgba('+color+','+amount+')');g.addColorStop(1,'rgba('+color+',0)');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
const keyX=(i,y)=>540+(i-5.5)*(41.6+y*1.56);
function keyboard(c,s){
 const {left:L,right:R}=s;
 shade(c,540,613,338,61,.27);
 shade(c,540,641,328,25,.25);
 function slab(y,top,bottom,col){
  let l=540-top/2,r=540+top/2,b=540+bottom/2,a=540-bottom/2;
  c.fillStyle=col;c.beginPath();c.moveTo(l+22,y);c.lineTo(r-22,y);
  c.quadraticCurveTo(r,y,r+4,y+19);c.lineTo(b,y+131);
  c.quadraticCurveTo(b+5,y+154,b-24,y+154);c.lineTo(a+24,y+154);
  c.quadraticCurveTo(a-5,y+154,a,y+131);c.lineTo(l-4,y+19);
  c.quadraticCurveTo(l,y,l+22,y);c.fill();
 }
 slab(502,526,590,'#697c71');slab(499,526,590,'#9fb8a8');slab(486,526,590,'#fbfff4');
 let g=c.createLinearGradient(0,487,0,637);g.addColorStop(0,'#c4d4c2');g.addColorStop(1,'#dfeade');
 slab(488,526,590,g);
 const labels=['1234567890−=','QWERTYUIOP[]','ASDFGHJKL;↵↑','⇧ZXCVBNM,←↓→'];
 for(let j=0;j<4;j++){
  const pitch=41.6+j*1.56;
  for(let i=0;i<12;i++){
    if(j===3&&i>2&&i<9)continue;
    let w=pitch-4,x=keyX(i,j)-w/2,y=505+34*j,space=j===3&&i===2;
    if(space)w+=5*pitch;
    const contact=max(L.index===i&&L.row===j?L.depth:0,R.index===i&&R.row===j?R.depth:0);
    let acc=(i===0&&j===0)||(i===10&&j===2);
    let leaf=i===11||j===3&&!space;
    let h=23,offset=7*contact;
    rect(c,x-1,y-4,w+2,h+9,8,'#8a9f8c');
    rect(c,x,y-4+offset,w,h+7-offset,7,contact>.75?'#b27c3f':acc?'#ce9356':leaf?'#88a990':'#c4c0ad');
    rect(c,x,y-7+offset,w,h+1,7,contact>.5?'#efb363':acc?'#f4cf96':leaf?'#c1d7c1':'#fffefa');
    if(space)rect(c,x+w*.37,y+9,w*.26,1.7,1,'#c7cbbc');
    else {
      const key=labels[j][i];
      if(key==='⇧'||key==='↵'){
       c.save();c.translate(x+w/2,y+4+offset);c.lineJoin='round';c.strokeStyle='#000';c.lineWidth=1.4;
       c.beginPath();
       if(key==='⇧'){c.moveTo(-6,0);c.lineTo(0,-5);c.lineTo(6,0);c.lineTo(3,0);c.lineTo(3,5);c.lineTo(-3,5);c.lineTo(-3,0);c.closePath()}
       else{c.moveTo(6,-5);c.lineTo(6,2);c.lineTo(-6,2);c.moveTo(-2,-2);c.lineTo(-6,2);c.lineTo(-2,6)}
       c.stroke();c.restore()
      }else text(c,key,x+w/2,y+5+offset,14,false,'center');
    }
  }
 }
 for(const a of [L,R]){
   const x=a.from+a.dx*.353;
   shade(c,x,547+21*a.depth,85,19,.28);
   if(a.depth>.02){
    const y=540+a.depth*17;
    for(let k=0;k<3;k++)ellipse(c,x+(k-1)*13,y,8,7,'rgba(203,154,96,'+a.depth*.42+')')
   }
 }
}
function pressMark(time,id){
 const side=id%2?1:-1;
 const row=[1,2,2,1,1,2,1,2][id%8];
 let index=(side===-1?[3,3,4,3,3,3,4]:[8,7,8,7,8,7,8])[id%7];
 return {time,id,row,index}
}
function hit(side,event,t){
 const since=t-event.time;
 const depth=band(since,0,.084,.126,.261),touch=band(since,.043,.084,.128,.176);
 const ready=band(since,0,.06,.23,.42);
 const from=540+((side<0?332:823)-576)*.353;
 const x=keyX(event.index,event.row);
 const dy=depth*(event.row===1?29:113)-26*band(since,.14,.229,.247,.34);
 return {depth:touch,index:event.index,row:event.row,from,dx:(x-from)*ready/.353,dy,force:depth}
}
const offKey=pressMark(-100,0);

// The same posed vertex buffer can go to a transparent WebGL surface or the CPU path.
function accelerated() {
 if (typeof WebGL2RenderingContext === 'undefined') return null;
 const canvas=create(W,H);
 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,
  depth:true,stencil:false,powerPreference:'low-power'});
 if(!gl)return null;
 const program=gl.createProgram();
 function shader(type,source){
  const sh=gl.createShader(type);
  gl.shaderSource(sh,source);
  gl.compileShader(sh);gl.attachShader(program,sh);gl.deleteShader(sh);
 }
 shader(gl.VERTEX_SHADER,`#version 300 es
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 fur;
 out vec3 material;
 void main(){
  material=fur;
  gl_Position=vec4((position.xy+0.5)/vec2(256.,-256.)+vec2(-1.,1.),-position.z/1024.,1.);
 }`);
 shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 uniform sampler2D atlas;
 uniform vec2 invSize;
 uniform vec4 orbits[2];
 uniform vec2 axes[2];
 uniform vec2 look;
 uniform float blink;
 uniform float rim;
 in vec3 material;
 out vec4 color;
 void main(){
  vec2 uv=material.xy;
  float liner=0.;
  for(int i=0;i<2;++i){
   vec4 eye=orbits[i];vec2 axis=axes[i];
   vec2 offset=uv-eye.xy;
   if(any(greaterThan(abs(offset),eye.zw*2.15)))continue;
   mat2 rot=mat2(axis,vec2(-axis.y,axis.x));
   vec2 p=(offset*rot)/eye.zw;
   float r=dot(p,p);
   if(r>4.5)continue;
   float mobility=1.-smoothstep(.55,.993,r);
   if(blink>.015){
    // Slide the pale fur along the original eye rim toward a single curved seam.
    float brow=max(.0,1.-.58*p.x*p.x);
    float seam=.18*brow*blink;
    float gap=1.065*(1.-blink)*sqrt(max(0.,1.-.87*p.x*p.x));
    float edge=gap-abs(p.y-seam);
    float falloff=p.x*p.x+.62*p.y*p.y;
    float amount=(1.-smoothstep(-.095,.085,edge))*(1.-smoothstep(1.40,2.32,falloff))*smoothstep(.015,.30,blink);
    float rimFur=sqrt(max(.06,1.-.51*p.x*p.x))*1.29;
    float yfur=(p.y<seam?-1.:1.)*(rimFur-.25*edge);
    vec2 furSample=vec2(p.x,yfur);
    uv=mix(uv,eye.xy+rot*(eye.zw*furSample),amount);
    float delta=edge/.125;
    liner=exp(-delta*delta)*smoothstep(.03,.32,blink)*(1.-smoothstep(1.,1.67,p.x*p.x));
    mobility*=1.-amount;
   }
   uv-=look*vec2(.39,.36)*eye.zw*mobility;
  }
  vec2 tc=(uv+.5)*invSize;
  vec4 ink=texture(atlas,tc);
  float fade=smoothstep(.036,.15,ink.a);
  if(material.z<=0.){
   color=ink*fade*clamp(-material.z,0.,1.);
   return;
  }
  if(rim<512.){
   float y=511.5-gl_FragCoord.y;
   fade*=mix(1.,smoothstep(113.,127.,abs(uv.x-576.)),smoothstep(rim,rim+5.,y));
  }
  if(ink.a*fade<.008)discard;
  color=vec4(mix(ink.rgb*material.z,vec3(49.,36.,23.)*(ink.a/255.),liner),ink.a)*fade;
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 const at=name=>gl.getUniformLocation(program,name);
 const eyePos=at('orbits[0]'),eyeAxis=at('axes[0]'),look=at('look'),blink=at('blink');
 const rim=at('rim'),invSize=at('invSize');
 gl.useProgram(program);
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 gl.enable(gl.CULL_FACE);gl.frontFace(gl.CW);
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 const imagesGPU=new Map();
 function upload(image) {
  let texture=imagesGPU.get(image);
  if(!texture){
   texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
   gl.generateMipmap(gl.TEXTURE_2D);
   if(gl.getError()!==gl.NO_ERROR)throw Error('Texture unavailable');
   imagesGPU.set(image,texture);
  } else gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.uniform2f(invSize,1/image.naturalWidth,1/image.naturalHeight);
 }
 const buffers=new Map();
 function draw(c,rig,state,mesh,image){
  if(gl.isContextLost())return false;
  let buffer=buffers.get(mesh);
  if(!buffer){
   buffer={v:gl.createBuffer(),ix:gl.createBuffer()};
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer.ix);
   // CPU triangle indices are float offsets. GL indices must address complete six-float vertices.
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,Uint16Array.from(mesh.index,index=>index/6),gl.STATIC_DRAW);
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer.v);
   gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices.byteLength,gl.DYNAMIC_DRAW);
   buffers.set(mesh,buffer);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer.v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer.ix);
  gl.bufferSubData(gl.ARRAY_BUFFER,0,mesh.vertices);
  for(let a=0;a<2;a++){
   gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,12*a);
  }
  upload(image);
  const f=features[rig];
  gl.uniform4fv(eyePos,f.centers);gl.uniform2fv(eyeAxis,f.axes);
  gl.uniform2f(look,state.ex,state.ey);gl.uniform1f(blink,state.blink);gl.uniform1f(rim,state.rim);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.drawElements(gl.TRIANGLES,mesh.index.length,gl.UNSIGNED_SHORT,0);
  if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)return false;
  c.drawImage(canvas,0,0);
  return true;
 }
 return draw;
}

@@JOINTS@@
@@GROOM@@
function backend(){
 const image=[images.type,images.gaze,images.ledge,images.ledge,...extra.map(row=>images[row[1]])];
 const meshes=features.map((f,i)=>{
  f.centers=new Float32Array(f.eyes.flatMap(e=>e.slice(0,4)));
  f.axes=new Float32Array(f.eyes.flatMap(e=>e.slice(4)));
  return new Skin(f.box,[24,23,14,13][i]||13);
 });
 let gpu=null;
 try { gpu=accelerated(); } catch { /* CPU fallback below also supports non-WebGL canvases. */ }
 let layer,layerCtx,pixels,depth,atlas;
 const cached=new Map();
 function filter(image) {
  const downsample=.5;
  const w=Math.ceil((image.naturalWidth||image.width)*downsample),h=Math.ceil((image.naturalHeight||image.height)*downsample);
  const cv=create(w,h),c=cv.getContext('2d',{willReadFrequently:true});
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.scale(downsample,downsample);c.drawImage(image,0,0);
  return {w,h,downsample,data:c.getImageData(0,0,w,h).data};
 }
  function rasterize(c,rig,state,mesh) {
  const p=mesh.vertices,indices=mesh.index,pix=pixels.data;
  depth.fill(-9999);pix.fill(0);
  const {w,h,data,downsample}=atlas;
  const eyes=features[rig].eyes;
  const close=state.blink,ex=state.ex,ey=state.ey;
  for(let n=0;n<indices.length;n+=3){
   const a=indices[n],b=indices[n+1],d=indices[n+2],ax=p[a],ay=p[a+1];
   const bx=p[b],by=p[b+1],cx=p[d],cy=p[d+1];
   const dx=bx-ax,dy=by-ay,tx=cx-ax,ty=cy-ay,det=dx*ty-dy*tx;
   if(det<=.0001)continue;
   const lowX=max(0,Math.ceil(min(ax,bx,cx))),hiX=min(W-1,max(ax,bx,cx))|0;
   const lowY=max(0,Math.ceil(min(ay,by,cy))),hiY=min(H-1,max(ay,by,cy))|0;
   const inv=1/det;
   for(let j=lowY;j<=hiY;j++)for(let i=lowX;i<=hiX;i++){
    const m=((i-ax)*ty-(j-ay)*tx)*inv,k=(dx*(j-ay)-dy*(i-ax))*inv,l=1-m-k;
    if(k<-.00001||m<-.00001||l<-.00001)continue;
    const idx=j*W+i,Z=p[a+2]*l+p[b+2]*m+p[d+2]*k;
    if(Z<=depth[idx])continue;
    let u=p[a+3]*l+p[b+3]*m+p[d+3]*k,v=p[a+4]*l+p[b+4]*m+p[d+4]*k;
    let shade=p[a+5]*l+p[b+5]*m+p[d+5]*k,liner=0;
    if(abs(v-eyes[0][1])<eyes[0][3]*4.6)for(let E=0;E<2;E++){
      const eye=eyes[E],du=u-eye[0],dv=v-eye[1],rx=eye[2],ry=eye[3];
      if(abs(du)>rx*2.15||abs(dv)>ry*2.15)continue;
      const x=(du*eye[4]+dv*eye[5])/rx,y=(dv*eye[4]-du*eye[5])/ry;
      const r=x*x+y*y;
      if(r>4.5)continue;
      // Look direction is independent of head yaw, constrained to the scleral rim.
      let odds=S(.993,.55,r),offx=ex*.39*rx,offy=ey*.36*ry;
      if(close>.015){
       const seam=.18*max(0,1-.58*x*x)*close;
       const gap=1.065*(1-close)*sqrt(max(0,1-.87*x*x)),edge=gap-abs(y-seam);
       const amount=S(.085,-.095,edge)*S(2.32,1.4,x*x+.62*y*y)*S(.015,.30,close);
       const height=sqrt(max(.06,1-.51*x*x))*1.29;
       const vx=rx*x,vy=ry*(y<seam?-1:1)*(height-.25*edge);
       u=mix(u,eye[0]+vx*eye[4]-vy*eye[5],amount);
       v=mix(v,eye[1]+vx*eye[5]+vy*eye[4],amount);
       liner=bell(edge/.125)*S(.03,.32,close)*S(1.67,1,x*x);
       odds*=1-amount;
      }
      u-=offx*odds;v-=offy*odds;
    }
    const mask=rig===0&&j>state.rim?mix(1,S(113,127,abs(u-576)),S(state.rim,state.rim+5,j)):1;
    u=clamp((u+.5)*downsample-.5,0,w-1.0001);v=clamp((v+.5)*downsample-.5,0,h-1.0001);
    const x0=u|0,y0=v|0,ix=4*(y0*w+x0),iy=ix+4*w,sx=u-x0,sy=v-y0;
    let f00=(1-sx)*(1-sy),f01=sx*(1-sy),f10=(1-sx)*sy,f11=sx*sy;
    let alpha=f00*data[ix+3]+f01*data[ix+7]+f10*data[iy+3]+f11*data[iy+7];
    // The chassis hides the underside of the chest, leaving the two wrists above it.
    alpha*=mask;
    if(alpha<9)continue;
    depth[idx]=Z;
    const out=idx*4;
    for(let channel=0;channel<3;channel++){
     let val=data[ix+channel]*f00+data[ix+4+channel]*f01+data[iy+channel]*f10+data[iy+4+channel]*f11;
     pix[out+channel]=mix(val*(shade<=0?1:shade),49-channel*13,liner)
    }
    pix[out+3]=alpha*S(9,38,alpha)*(shade<=0?clamp(-shade):1)
   }
  }
  layerCtx.putImageData(pixels,0,0);c.drawImage(layer,0,0);
 }

 function paint(c,rig,state,mesh){
  if(gpu){
   try { if(gpu(c,rig,state,mesh,image[rig]))return; } catch { /* lost context */ }
   gpu=null;
  }
  if(!layer){
   layer=create(W,H);layerCtx=layer.getContext('2d');pixels=layerCtx.createImageData(W,H);depth=new Float32Array(W*H);
  }
  if(!cached.has(image[rig]))cached.set(image[rig],filter(image[rig]));
  atlas=cached.get(image[rig]);rasterize(c,rig,state,mesh);
 }
 let groomMesh;
 return function frame(c,rig,state){
  const mesh=state.wash?(groomMesh ||= groomingSurface()):meshes[rig];
  if(state.wash)poseGroom(mesh,state);
  else if(rig<4)makePose(rig,state,mesh.vertices);else bodyPose(rig,state,mesh.vertices);
  paint(c,rig,state,mesh);
  if(state.wash && state.wash.close>.01){
   c.save();c.globalAlpha*=state.wash.close;paint(c,modes.lids,state,mesh.lids);c.restore();
  }
 };
}
// Use one reusable WebGL context per decoded set. Input histories stay local to each pet.
const cache=makeDeskPoses.cache || (makeDeskPoses.cache=new WeakMap());
if(!cache.has(images.type))cache.set(images.type,backend());
const render=cache.get(images.type);
let taps=[],counter=0;
function tap(time) {
 if(!Number.isFinite(time))return;
 const latest=taps[taps.length-1];
 if(latest && latest.time>time+.01)taps=taps.filter(p=>p.time<time-.06);
 const last=taps[taps.length-1];
 if(last && time-last.time<.065)return;
 taps.push(pressMark(time,counter++));
 if(taps.length>24)taps.shift();
}
function motion(side,t){
 let current=null,previous=null;
 for(let j=taps.length-1;j>=0;j--){
  const q=taps[j];
  if(q.time>t||(q.id%2?1:-1)!==side)continue;
  if(current){previous=q;break}
  current=q;
 }
 const p=hit(side,current||offKey,t);
 if(previous && t-current.time<.094){
  const prev=hit(side,previous,t),k=S(0,.087,t-current.time);
  for(const key of ['dx','dy','force'])p[key]=mix(prev[key],p[key],k);
 }
 return p;
}
const rigs={type:0,gaze:1,top:2,hang:3};
function draw(c,key,t,gaze={x:0,y:0},swing=0){
 const mode=rigs[key]??1;
 const gx=clamp(gaze.x||0,-1,1),gy=clamp(gaze.y||0,-1,1);
 const s={
  t,breathe:sin(t*2.35),swing:.22*clamp(swing,-1,1),spring:0,rim:W,
  headX:gx,headY:gy,ex:gx,ey:gy,
  blink:max(band(t%4.8,1.65,1.741,1.776,1.93),band(t%5.62,3.543,3.63,3.68,3.8))
 };
 c.save();
 if(mode===0){
  s.left=motion(-1,t);s.right=motion(1,t);
  s.balance=s.left.force-s.right.force;s.press=max(s.left.force,s.right.force);
  s.headX=-s.balance*.57+gx*.46;s.headY=.51+gy*.3;s.ex=s.headX*.48;s.ey=.38+gy*.36;
  const k=.752;
  Object.assign(s,{ox:576,oy:0,x:256,y:486+(64-656)*k,scale:.353*k,rim:486+(485-656)*k});
  c.save();c.translate(256,486);c.scale(k,k);c.translate(-540,-656);keyboard(c,s);c.restore();
 } else if(mode===1){
  Object.assign(s,{ox:486,oy:1387,x:243,y:484,scale:.332});
  s.blink=max(gaze.blink||0,band(t%4.25,1.992,2.056,2.101,2.206));s.roll=gaze.roll||0;
  if(key==='lick')groomTiming(s,gaze.lick);
  shade(c,255,480,167,18,.22);
  shade(c,245,483,82,7,.37);shade(c,333,469,67,11,.24);
 } else if(mode===2){
  Object.assign(s,{ox:523,oy:624,x:254,y:358,scale:.503});
  s.blink=max(s.blink,band(t%5.5,2.7,3.15,4.19,4.73));
  s.ex=gx*.62;s.ey=gy*.64;
  shade(c,254,359,226,10,.24);
 } else {
  Object.assign(s,{ox:1235,oy:43,x:232,y:30.72,scale:.486});
  s.ex=gx*.66;s.ey=gy*.64;
  for(const k of [-1,1])shade(c,s.x+k*57,s.y+6,38,18,.24);
 }
 render(c,mode,s);
 if(s.wash)drawTongue(c,s.wash);
 c.restore();
}
return {draw,tap,motionPose};

}
