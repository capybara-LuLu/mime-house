// Desktop state, shared between the native AppKit panel and the interactive page.
function companion(player, opt = {}) {
 let enabled=false, dock='', suspended=false, timer, due=0, step=0, expectedWalk=0;
 let autoplay=true;
 let typingUntil=0, lockedUntil=0, restoreAt=0, taps=[], sound=null, ignoreTapUntil=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const now=()=>performance.now()/1000;
 const quiet=()=>reduced.matches || !!opt.quiet?.();
 const schedule=[['lick',6],['walk',6.3],['nap',33],['stretch',4],['knead',7],['roll',6.2],['tilt',6]];
 function hiss(){
  if(opt.sound && !opt.sound())return;
  try{
   sound ||= new Audio('@@SOUND@@');
   sound.volume=.65;sound.currentTime=0;
   sound.play()?.catch(()=>{});
  }catch{}
 }
 function anchor(key){opt.anchor?.(key==='top'||key==='hang'?key:'ground')}
 function play(key,manual=false){
  const prev=player.currentAction();
  if(!/^(walk|walkRight)$/.test(key)&& /^(walk|walkRight)$/.test(prev)) opt.stop?.();
  if(key==='wake'||key==='hiss')hiss();
  anchor(key);
  player.perform(key,manual);
 }
 function interact(key) {
  if(!player.special()){player.perform(key);return}
  const t=now(),walk=/^(walk|walkRight)$/.test(key);
  if(key==='pet') {
   taps=taps.filter(a=>t-a<=1.35);
   taps.push(t);
   if(taps.length>=5){key='hiss';taps=[]}
   else if(t<lockedUntil)return;
   else if(player.currentAction()==='nap')key='wake';
  } else taps=[];
  const automated=walk&&expectedWalk>t;
  // Ignore the trailing Return pulse from selecting the grooming menu item.
  ignoreTapUntil=key==='lick'?t+.48:0;
  expectedWalk=0; typingUntil=0;
  lockedUntil=(key==='wake'||key==='hiss')?t+2.65:0;
  if(!automated){step=0;due=t+(key==='nap'?40:9)}
  restoreAt=dock?t+Math.max(1,Number.isFinite(actions[key])?actions[key]+.16:5):0;
  if(key==='nap')restoreAt=0;
  play(key,true);
 }
 function advance(){
  if(!enabled||suspended||document.hidden||!player.special())return;
  const t=now();
  if(typingUntil && t>=typingUntil){
   typingUntil=0;
   if(player.currentAction()==='type')play(dock||'sit');
  }
  if(t<lockedUntil||typingUntil)return;
  if(restoreAt&&t>=restoreAt){restoreAt=0;if(dock)play(dock)}
  if(!autoplay||t<due||quiet()||opt.interacting?.())return;
  if(dock){
   due=t+13;
   if(dock==='top'&&opt.walk){expectedWalk=t+1;restoreAt=t+5.3;opt.walk()}
   else if(player.currentAction()!==dock)play(dock);
   return;
  }
  const [key,dt]=schedule[step++%schedule.length];due=t+dt;
  if(key==='walk'&&opt.walk){expectedWalk=t+1;opt.walk()}else play(key);
 }
 return {
  act:interact,
  auto(on){ autoplay=!!on; if(on){step=0;due=now()+6} },
  start(on){
   if(enabled===on)return;
   enabled=on;clearInterval(timer);typingUntil=0;expectedWalk=0;taps=[];lockedUntil=0;restoreAt=0;
   if(on){due=now()+6;step=0;timer=setInterval(advance,65)}
   else{dock='';opt.stop?.();sound?.pause()}
  },
  tap(){
   const t=now();
   if(!enabled||suspended||document.hidden||quiet()||opt.interacting?.()||t<lockedUntil||t<ignoreTapUntil||!player.special())return;
   const entering=player.currentAction()!=='type';
   if(entering)play('type');
   player.strike(entering?.092:0);typingUntil=t+.94;due=t+7;step=0;restoreAt=0;
  },
  perch(mode) {
   if(!player.special())return;
   dock=['top','hang'].includes(mode)?mode:'';
   typingUntil=restoreAt=expectedWalk=0;step=0;
   if(now()>=lockedUntil)play(dock||'sit');
   else restoreAt=lockedUntil+.06;
   due=now()+(dock==='top'?4:8);
  },
  suspend(flag) {suspended=!!flag;if(flag)sound?.pause();else due=now()+6}
 };
}
