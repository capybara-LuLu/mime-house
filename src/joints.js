// Local joint frames. Atlas coordinates remain fixed; rotation and depth are recomputed in seconds.
const shut=[eye(-500,-500,1,1), eye(-500,-500,1,1)];
const extra=[
 // animation, atlas, UV bounds, pivots at rest, surface scale, eye apertures
 ['nap','moods',[2,128,858,880],427,841,.55,shut],
 ['hiss','moods',[868,2,1773,878],1322,840,.50,[eye(1086,389,27,24,.18),eye(1213,388,28,24,-.13)]],
 ['lids','poses',[216,150,401,260],322,613,.715,shut],
 ['knead','poses',[660,12,1248,599],935,549,.868,[eye(876,273,24,7,-.04),eye(980,259,23,7,-.23)]],
 ['roll','poses',[2,643,626,1229],316,1126,.754,[eye(466,858,17,15,.42),eye(533,893,17,15,.43)]],
 ['ears','poses',[671,637,1251,1253],944,1241,.68,[eye(885,750,19.5,15,.22),eye(977,751,19.5,15,-.14)]],
 ['jump','jump',[139,3,841,875],475,797,.464,[eye(392,228,29,26,.13),eye(516,230,29,26,-.13)]],
 ['wave','jump',[948,1,1698,884],1329,861,.523,[eye(1267,270,28,25,-.15),eye(1376,226,26,24,-.52)]]
];
for(const [name,image,box,ox,oy,scale,eyes] of extra)features.push({name,image,box,ox,oy,scale,eyes});
const modes=Object.fromEntries(features.slice(4).map((f,i)=>[f.name,i+4]));
function bodyPose(r,s,p){
 const {name,ox,oy,scale}=features[r];
 const {t,e,breathe:b,headX:gx,headY:gy}=s;
 const v=[0,0,0], w=sin(e*5.4), breath=sin(t*1.93), beat=band(e%2.06,.24,.32,.37,.54);
 const air=clamp((e-.22)/.62), bound=4*air*(1-air);
 const startle=s.alarm?bound:0;
 const jump=name==='jump'?bound:0;
 const landing=band(e,.71,.875,.92,1.19);
 const roll=sin(e*3.41-.7);
 const k=name==='jump'?scale*(1-.14*jump):name==='hiss'?scale*(1-.19*startle):scale;
 const floor=484-116*jump-107*startle;
 const lift=name==='knead'?24:name==='jump'?18:0;
 const pulse=(sin(e*7.1-.65)+1)*.5;
 function region(x,y,a,b){return S(1,.13,oval(x,y,a,b))}
 for(let i=0;i<p.length;i+=6){
  const x=p[i+3],y=p[i+4];
  const upper=S(oy,oy-375,y);
  let dim=1;
  v[0]=x;v[1]=y;v[2]=0;
  if(name==='nap'){
   const chest=region(x-525,y-465,403,407);
   const face=region(x-264,y-522,281,276), ear=region(x-365,y-355,85,111);
   const tail=region(x-508,y-769,281,123);
   v[2]=125*chest+133*face+89*tail;
   v[1]-=(9.4*chest+3.1*face+1.1*tail)*breath;
   v[0]+=.034*chest*(x-435)*breath;
   turn(v,332,655,111,.017*breath,.018*breath,.02*b,face);
   turn(v,367,427,69,.14*beat,.13*beat,0,ear);
   turn(v,710,751,99,.014*b,0,.03*b,tail);
  } else if(name==='hiss'){
   const ridge=region(x-1336,y-200,252,235);
   const jaw=region(x-1151,y-526,90,65);
   const face=region(x-1161,y-427,332,294);
   const tail=S(1502,1648,x)*S(517,310,y);
   const a=band(e,.26,.50,1.93,2.47);
   const shiver=sin(e*33)*a;
   v[2]=113*ridge+183*face+54*tail;
   v[1]+=upper*(8*b+39*landing)-ridge*(34*a+3.2*shiver);
   v[0]+=face*(4.8*shiver+6*b);
   v[1]+=jaw*(8*sin(e*10.6)+19*(a-1));
   turn(v,1576,389,17,-.164*sin(t*5+.4)-.074*shiver,.23*w,0,tail);
   turn(v,1157,543,100,-.045*sin(e*5),.098*gx,-.094*a,face);
   for(const side of [-1,1]){
    const ear=region(x-(1155+side*209),y-294,133,81);
    turn(v,1150+side*141,332,74,side*(.088*sin(e*9)+.10*a),0,.1*w,ear);
   }
   v[1]+=startle*42*S(615,820,y)*-1;
  } else if(name==='knead'){
   const head=S(428,307,y);
   const side=x<934?-1:1;
   const pawDist=abs(x-934);
   // Keep the chest, collar and back feet continuous as the two forepaws alternate.
   const arm=S(356,493,y)*S(6,48,pawDist)*S(169,129,pawDist);
   const reach=s.stretch?band(e,0,.92,1.68,2.62):0;
   const press=s.stretch?reach:max(0,w*side),curl=s.stretch?0:max(0,-w*side);
   const shoulder=S(479,285,y)*S(205,329,y);
   v[2]=126*head+arm*(57+66*press)+shoulder*26;
   const shift=s.stretch?0:w,sideWeight=S(6,72,pawDist);
   v[1]+=(4*b+6*cos(e*10.8)*(s.stretch?0:1)+49*reach)*head+8*shoulder*press*sideWeight;
   v[0]+=11*shift*(1-arm)*S(520,260,y);
   v[1]-=arm*(38*curl-press*5);
   v[0]+=arm*(side*(9*curl+19*reach)+.08*press*(x-934-side*83));
   turn(v,932,347,89,.045*shift,-.06*shift,s.stretch?.29*reach:.085*cos(e*10.8),head);
   turn(v,934+side*83,478,80,-.078*side*curl,.075*press,-.23*curl,arm);
   dim-=.043*arm*curl;
  } else if(name==='roll'){
   const face=region(x-511,y-873,188,165);
   const torso=region(x-263,y-993,234,163);
   v[2]=111*face+100*torso;
   turn(v,289,1061,44,.114*roll,.08*b,.30*roll,1);
   turn(v,428,936,81,-.155*roll,.18*w,.05*b,face);
   for(const [ax,ay,bx,by,sign] of [[138,881,102,974,1],[164,1060,93,1070,-1],[352,877,330,940,-1],[485,1013,428,1040,1]]){
    const paw=region(x-ax,y-ay,89,94),swing=sin(e*6.38+sign*1.57);
    v[2]+=paw*(67+swing*30);
    turn(v,bx,by,105,.202*swing,.19*w,.28*swing,paw);
    v[1]+=paw*.09*(ay-by)*swing;
   }
   v[1]-=20*abs(roll);
  } else if(name==='ears'){
   const head=S(914,812,y),side=x<928?-1:1;
   const ear=region(x-930-147*side,y-711,96,59);
   v[2]=84*head;
   turn(v,933,829,57,.048*sin(t*2.8),.138*gx,-.11*gy,head);
   turn(v,931+side*101,725,42,side*(.15*beat+.07*w),.26*beat,0,ear);
   v[1]+=head*(4*b+8*sin(e*3.5));
   turn(v,1086,1204,0,.20*w,.17*b,0,S(1053,1134,x)*S(1243,1144,y));
  } else if(name==='jump'){
   const head=S(421,287,y),side=x<443?-1:1;
   const paw=region(x-449-92*side,y-388,100,116);
   const leg=region(x-445-side*76,y-645,109,121);
   v[2]=136*head+146*paw+105*leg;
   const stretch=sin(2*pi*air);
   turn(v,450,347,83,.056*stretch,.07*w,-.17*stretch,head);
   turn(v,448+side*94,448,87,side*.31*stretch,.16*w,.26*bound,paw);
   v[1]+=leg*(35*stretch-21*bound);
   turn(v,583,641,0,-.22*stretch,.16*bound,.16*stretch,S(599,661,x));
   v[1]+=landing*49*upper;
  } else if(name==='wave'){
   const head=region(x-1290,y-228,238,262),paw=region(x-1478,y-371,113,162);
   v[2]=145*head+179*paw;
   v[1]-=5*b*upper;
   turn(v,1332,400,62,.071*sin(t*2.81),.117*gx,-.11*gy,head);
   turn(v,1440,500,90,.246*sin(e*10.9),.18*w,.17*w,paw);
   v[1]-=paw*(21+20*sin(e*5.45));
  }
  p[i]=256+(v[0]-ox)*k;p[i+1]=floor+(v[1]-oy)*k;p[i+2]=v[2];p[i+5]=dim;
 }
 if(name==='jump'||startle)s.altitude=bound;
}
function motionPose(c,key,t,e,gaze,alarm,stretch){
 const mode=modes[key];
 const state={t,e,alarm,stretch,headX:gaze.x,headY:gaze.y,ex:gaze.x*.46,ey:gaze.y*.5,rim:512,
  breathe:sin(t*2.42),blink:key==='knead'?0:band(t%4.03,2.23,2.29,2.33,2.46)};
 const air=clamp((e-.22)/.62),h=key==='jump'||alarm?air*(1-air)*4:0;
 if(key==='knead'){
  shade(c,254,426,197,24,.24);
  for(const side of [-1,1]){
   const up=stretch?0:max(0,-sin(e*5.4)*side);
   const out=stretch?band(e,0,.92,1.68,2.62):0;
   shade(c,256+side*(72+17*out),482,81+11*up,11+6*up,.3-.2*up);
  }
 }else shade(c,256,482,174-h*75,14,.21-h*.13);
 render(c,mode,state);
}
