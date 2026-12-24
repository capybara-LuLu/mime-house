// The anchored shoulder, forearm and digits use the same coat UVs as the sitting pose.
// Positions are in rest-model units, positive Z towards the viewer. The tongue root
// is sampled from the moving muzzle, never placed at a fixed screen coordinate.
const strokes=[
 [.71,.51,1], [1.23,.46,.93], [1.73,.53,1],
 [2.58,.54,.96], [3.17,.57,1]
];
function groomTiming(s,e){
 const lift=band(e,.13,.77,3.93,4.64),focus=band(e,.02,.69,3.88,4.75);
 if(!focus)return;
 let dip=0,extend=0,release=0;
 for(const [when,duration,weight] of strokes){
  const q=(e-when)/duration;
  if(q<0||q>1)continue;
  dip=weight*band(q,0,.31,.46,1);
  extend=band(q,.105,.38,.66,.9);
  release=band(q,.36,.68,.75,.97);
 }
 const turnPaw=band(e,2.04,2.48,3.81,4.19);
 const pause=band(e,2.19,2.42,2.48,2.77);
 const intent=band(e,.22,.69,3.82,4.42);
 const g=s.wash={
  lift,focus,extend,release,dip,turnPaw,
  pitch:-.24*focus-.064*dip+.042*pause,
  yaw:-.296*intent-.027*turnPaw,
  roll:.248*intent+.031*dip-.066*pause+.033*turnPaw,
  shift:9*focus,lean:-65*intent-8*dip-6*turnPaw,
  bow:73*focus+44*dip-16*pause,
  toeX:431-94*lift-13*turnPaw+7*release-4*dip,
  toeY:1340-659*lift+6*dip+17*pause-7*turnPaw-6*release
 };
 s.ex=s.ex*(1-focus)-.42*focus;s.ey=s.ey*(1-focus)+.72*focus;
 s.headX*=1-focus;s.headY*=1-focus;s.roll*=1-focus;
 s.blink=max(s.blink*(1-focus),band(e,.30,.615,3.88,4.30));
 g.close=S(.48,.86,s.blink);
}
function groomingSurface(){
 const base=new Skin(features[1].box,13);
 const index=Array.from(base.index);
 const lidNX=26,lidNY=18,lidLen=6*(lidNX+1)*(lidNY+1);
 let end=base.vertices.length+6+2*lidLen;
 function patch(nx,ny){
  const offset=end;
  for(let j=1;j<=ny;j++)for(let i=1;i<=nx;i++){
   const a=offset+6*((j-1)*(nx+1)+i-1),b=a+6,d=a+6*(nx+1);
   index.push(a,b,d+6,a,d+6,d);
  }
  end+=6*(nx+1)*(ny+1);
  return {offset,nx,ny};
 }
 const lidStart=end;
 const upper=patch(40,32),fore=patch(44,34),paw=patch(28,24);
 const vertices=new Float32Array(end);
 vertices.set(base.vertices);
 const m=base.vertices.length;
 vertices[m+3]=489;vertices[m+4]=478;
 // The relaxed eyelids are two local shells on the same skull, using the
 // closed-eye coat detail of Qingwa's original grooming study.
 const lids={vertices:new Float32Array(2*lidLen),index:[]};
 let n=0;
 for(const [x,y,tu,tv] of [[395,346,272,190],[574,347,355,231.5]]){
  for(let j=0;j<=lidNY;j++)for(let i=0;i<=lidNX;i++,n+=6){
   const u=(2*i/lidNX-1)*72,v=(2*j/lidNY-1)*55;
   const z=m+6+n;
   vertices[z+3]=x+u;vertices[z+4]=y+v;
   lids.vertices[n+3]=tu+(.917*u-.398*v)/2.02;
   lids.vertices[n+4]=tv+(.398*u+.917*v)/2.02;
   lids.vertices[n+5]=-max(.0001,S(1,.4,oval(u,v,72,55)));
   if(i&&j){
    const a=n-6*(lidNX+2),b=a+6,d=n-6;
    lids.index.push(a,b,n,a,n,d);
   }
  }
 }
 lids.index=Uint32Array.from(lids.index);
 return {vertices,index:Uint32Array.from(index),body:vertices.subarray(0,lidStart),m,upper,fore,paw,lids};
}
function poseGroom(mesh,s){
 const g=s.wash,p=mesh.vertices,k=s.scale;
 makePose(1,s,mesh.body);
 const mx=p[mesh.m],my=p[mesh.m+1];
 g.mouth=[mx,my];
 if(g.close>.01){
  const lv=mesh.lids.vertices;
  for(let i=0;i<lv.length;i+=6){
   const j=mesh.m+6+i;
   lv[i]=p[j];lv[i+1]=p[j+1];lv[i+2]=p[j+2];
  }
 }
 const L=g.lift,F=S(.001,.052,L);
 // The thigh, belly and hind paw are occluded in the rest stance. Reveal the
 // inner pelt as the wrist comes up. Keep the opposite leg and tail planted.
 for(let i=0;i<mesh.m;i+=6){
  const u=p[i+3],v=p[i+4];
  if(v<724 || u<=222 || u>=505)continue;
  const open=F*S(724,975,v),h=S(780,1280,v);
  const seam=288+72*h,upper=487;
  const exposed=clamp((u-221)/(seam-221));
  const patchX=221+(upper-221)*exposed;
  if(u<upper){
   p[i]+=k*open*(patchX-u);
   p[i+1]-=k*open*(S(1275,1385,v)*22*S(303,seam,u));
   p[i+5]*=1-open*(.12+.29*exposed)*S(235,seam,u);
  }
 }
 const put=(i,x,y,z,u,v,b)=>{
  p[i]=s.x+(x-s.ox)*k;p[i+1]=s.y+(y-s.oy)*k;p[i+2]=z;
  p[i+3]=u;p[i+4]=v;p[i+5]=b;
 };
 const x0=g.toeX-30*sin(pi*L),y0=g.toeY;
 const ex=382-62*L-37*sin(pi*L)+4*g.dip,ey=1010-127*L+6*g.release;
 const A=[366+g.shift,750+g.bow*.60,22],B=[ex,ey,185+58*L];
 const C=[x0-5,y0-55+89*L,210+135*sin(pi*L)+159*L];
 g.paw=[s.x+(x0-s.ox)*k,s.y+(y0-s.oy)*k];
 function bone(grid,a,b,r0,r1,v0,v1,fore){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  const d=max(.01,hypot(dx,dy)),len=hypot(d,dz);
  const tx=dx/d,ty=dy/d;
  let i=grid.offset;
  for(let j=0;j<=grid.ny;j++){
   const q=j/grid.ny,h=clamp((q-.14)/.72);
   const cap=(q-.14-h*.72)*pi/.28;
   const r=mix(r0,r1,h),radius=r*cos(cap),along=r*sin(cap);
   const v=mix(v0,v1,q),mid=335+98*S(685,1345,v);
   for(let m=0;m<=grid.nx;m++,i+=6){
    const theta=(m/grid.nx-.5)*tau;
    const nx=sin(theta),nz=cos(theta);
    const turnAway=along*d/len-nz*radius*dz/len;
    const x=mix(a[0],b[0],h)+ty*nx*radius+tx*turnAway;
    const y=mix(a[1],b[1],h)-tx*nx*radius+ty*turnAway;
    const z=mix(a[2],b[2],h)+nz*radius*d/len+along*dz/len;
    const light=.83+.17*max(0,nz)-.035*nx-(fore?.055*(1-h)*L:0);
    put(i,x,y,z,mid+nx*r*.69,v,light);
   }
  }
 }
 bone(mesh.upper,A,B,87,68,722,1010,false);
 bone(mesh.fore,B,C,76+4*L,53+9*L,966,1302,true);
 // Distal joint curls toward the chin while the carpus lifts. Keep the digits
 // on top of the wrist even at maximum foreshortening of the forearm.
 const paw=mesh.paw,twist=-.17*L-.15*g.turnPaw+.078*g.dip;
 let i=paw.offset;
 for(let j=0;j<=paw.ny;j++){
  const b=sin((j/paw.ny-.5)*pi/1.045);
  for(let m=0;m<=paw.nx;m++,i+=6){
   const a=sin((m/paw.nx-.5)*pi/1.06);
   const X=a*59*sqrt(1-.72*b*b),Y=b*53*sqrt(1-.5*a*a);
   const Z=sqrt(max(0,1-a*a))*sqrt(max(0,1-b*b));
   const x=x0+(1+.21*L)*(X*cos(twist)-Y*sin(twist)),y=y0+(1+.13*L)*(Y*cos(twist)+X*sin(twist));
   put(i,x,y,C[2]+36+62*Z,430+X,1332+Y,.92+.11*Z-.18*g.extend*S(-8,-44,Y));
  }
 }
 if(F<1){
  for(let j=mesh.upper.offset;j<p.length;j+=6) p[j+2]-=330*(1-F);
 }
}
function drawTongue(c,g){
 if(g.extend<.015)return;
 const [x,y]=g.mouth,[tx,ty]=g.paw;
 const dx=tx+.4+8*g.release-x,dy=ty-13-y,d=hypot(dx,dy);
 const len=min(27,d+3.4-2*g.release)*g.extend;
 const w=9.4*(.42+.58*sqrt(g.extend)),tip=min(w,len*.45);
 c.save();
 c.translate(x,y);c.rotate(-Math.atan2(dx,dy));
 const shade=c.createLinearGradient(0,-2,0,len);
 shade.addColorStop(0,'#6b3230');shade.addColorStop(.27,'#a54f50');shade.addColorStop(.72,'#d87f81');shade.addColorStop(1,'#e49895');
 c.fillStyle=shade;
 c.shadowColor='rgba(78,30,23,.31)';c.shadowBlur=2.2;c.shadowOffsetY=1.2;
 c.beginPath();c.moveTo(-w*.87,1.4);
 c.quadraticCurveTo(-w*.27,-2.5,w*.9,1.2);
 c.bezierCurveTo(w*.98,len*.22,w,len-tip*.4,w*.75,len-tip*.27);
 c.bezierCurveTo(w*.4,len+1.3,-w*.61,len+1.2,-w*.76,len-tip*.28);
 c.quadraticCurveTo(-w*1.02,len*.48,-w*.87,1.4);c.fill();
 c.shadowColor='transparent';
 c.beginPath();c.moveTo(0,.4);c.quadraticCurveTo(-1,len*.44,-.6,len*.74);
 c.lineWidth=.84;c.strokeStyle='rgba(123,48,53,.43)';c.stroke();
 c.restore();
}
