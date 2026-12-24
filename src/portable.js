function portableFile(spec, filterOpt) {
 const encoded = JSON.stringify({ ...spec, filter: filterOpt || { style: 'original', amount: 85 } })
  .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
 function mount(pet) {
  document.querySelector('h1').textContent = pet.name;
  document.title = pet.name + '的桌宠 · MiMepet咪咪之家';
  const cat = MiRig.create(document.querySelector('canvas'));
  if (pet.filter) cat.setFilter(pet.filter);
  const extra=MiRig.isQingwa(pet.sheet);
  if(extra)for (const [key,text] of [['lick','舔爪子'],['walk','走一走'],['roll','翻肚皮'],['knead','踩奶'],['ears','飞机耳'],['hiss','棘背龙哈气'],['type','同步敲键'],['gaze','追视鼠标'],['top','趴在窗上'],['hang','扒住窗沿'],['sit','坐好']]){
   const b=document.createElement('button'); b.dataset.motion=key;b.textContent=text;document.querySelector('nav').appendChild(b);
  }
  const life=MiRig.companion(cat);
  cat.set(pet.sheet).then(()=>life.start(extra));
  document.addEventListener('keydown',()=>life.tap());
  for (const b of document.querySelectorAll('button[data-motion]')) {
   b.onclick = () => {
    const m = b.dataset.motion;
    life.act(m === 'nap' && cat.currentAction() === 'nap' ? 'sit' : m);
   };
  }
  document.querySelector('canvas').onpointermove = e => {
   const r = e.target.getBoundingClientRect();
   cat.point((e.clientX - r.x) * 2 / r.width - 1, (e.clientY - r.y) * 2 / r.height - 1);
  };
 }
 return '<!DOCTYPE html><html lang="zh-CN"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; media-src data:; script-src \'unsafe-inline\'; style-src \'unsafe-inline\';"><title>我的桌宠</title>' +
  '<style>body{margin:0;background:#fdf5e9;font:18px "Times New Roman",SimSun,"Songti SC",serif;min-height:100svh;display:grid;place-items:center}main{text-align:center;width:min(98vw,640px);padding:20px 10px}h1{overflow-wrap:anywhere;font-size:30px;margin:10px}button{font:inherit;background:#fffcf8;border:1px solid #c1b6a2;padding:10px 15px;border-radius:30px;margin:4px;color:#000;cursor:pointer}button:hover{background:#b8e7d4}#pet,#pet:hover{display:block;padding:0;background:none;border:none;margin:auto;max-width:94vw}canvas{width:min(94vw,60vh,460px);height:auto}nav{margin-top:14px;display:flex;flex-wrap:wrap;justify-content:center;gap:6px}</style>' +
  '<main><h1></h1><button id="pet" data-motion="pet" aria-label="摸摸头"><canvas></canvas></button><nav>' +
  [['pet', '摸摸头'], ['wave', '招手'], ['tilt', '歪头'], ['stretch', '伸懒腰'], ['jump', '跳一跳'], ['nap', '打盹']].map(([k, v]) => '<button data-motion="' + k + '">' + v + '</button>').join('') +
  '</nav></main><script>' + document.getElementById('engine').textContent + '\n;(' + mount.toString() + ')(' + encoded + ');<\/script></html>';
}
