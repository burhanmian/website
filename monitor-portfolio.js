import {projectsReady,openProject,isProjectOpen} from './project-view.js?v=74';
import * as T from './assets/three.module.js';

// Monitor boots into a quiet desktop OS, then eases into the portfolio gallery.
export function createMonitorPortfolio({screen,camera,canvas}) {
  const surface=document.createElement('canvas');surface.width=1400;surface.height=800;
  const ctx=surface.getContext('2d');
  const texture=new T.CanvasTexture(surface);texture.encoding=T.sRGBEncoding;
  screen.material.map=texture;screen.material.toneMapped=false;
  const controls=document.createElement('nav');controls.className='project-controls';controls.hidden=true;
  controls.setAttribute('aria-label','Monitor portfolio');
  controls.innerHTML='<button type="button" aria-label="Previous project">←</button><a href="#project">Loading projects…</a><button type="button" aria-label="Next project">→</button><span aria-live="polite"></span>';
  document.querySelector('.stage').append(controls);
  const [previous,next]=controls.querySelectorAll('button'),link=controls.querySelector('a'),status=controls.querySelector('span');
  let projects=[],images=[],index=0,position=0,active=false,dirty=true,drag=null,lastWheel=0,station='Computer',hover=0,hoverTarget=0;
  let mode='os',modeT=0,wasActive=false,clock=0;
  const ray=new T.Raycaster(),point=new T.Vector2();
  const hit=e=>{const r=canvas.getBoundingClientRect();point.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(point,camera);return ray.intersectObject(screen,false)[0];};
  function sync(){const p=projects[index];if(!p)return;link.textContent=p.title+' ↗';link.href='#project-'+p.id;status.textContent=`${index+1} / ${projects.length}`;previous.disabled=index===0;next.disabled=index===projects.length-1;canvas.dataset.project=p.title;}
  function enterPortfolio(){if(mode==='portfolio')return;mode='enter';modeT=0;dirty=true;}
  link.addEventListener('click',e=>{e.preventDefault();if(mode!=='portfolio'){enterPortfolio();return;}if(projects[index])openProject(projects[index].id);});
  function move(by){if(mode!=='portfolio')return;index=Math.max(0,Math.min(projects.length-1,index+by));sync();dirty=true;}
  previous.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
  canvas.addEventListener('pointerdown',e=>{if(!active||isProjectOpen()||!hit(e))return;drag={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointerup',e=>{
    if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;
    if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
    if(mode!=='portfolio'){if(Math.abs(dx)<20&&Math.abs(dy)<20&&hit(e))enterPortfolio();return;}
    if(Math.abs(dx)>28)move(dx<0?1:-1);
    else if(Math.abs(dy)<12&&hit(e)&&projects[index]){const u=hit(e).uv.x;if(u<.15)move(-1);else if(u>.85)move(1);else openProject(projects[index].id);}
  });
  canvas.addEventListener('pointercancel',()=>{drag=null;});
  canvas.addEventListener('pointermove',e=>{const h=active&&!isProjectOpen()&&hit(e);canvas.style.cursor=h?'pointer':'';hoverTarget=h?(h.uv.x-.5)*2:0;});
  canvas.addEventListener('wheel',e=>{if(!active||isProjectOpen()||!hit(e)||mode!=='portfolio')return;e.preventDefault();const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(delta)>8&&performance.now()-lastWheel>360){move(delta>0?1:-1);lastWheel=performance.now();}},{passive:false});
  window.addEventListener('keydown',e=>{
    if(!active||isProjectOpen()||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select,[contenteditable]'))return;
    if(mode!=='portfolio'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();enterPortfolio();return;}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}
  });
  function wrap(text,x,y,width){let line='',row=0;for(const word of text.split(' ')){const test=line+word+' ';if(ctx.measureText(test).width>width&&line){ctx.fillText(line,x,y+row*68);row++;line=word+' ';}else line=test;}ctx.fillText(line,x,y+row*68);}
  function easeInOut(t){const x=Math.min(1,Math.max(0,t));return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;}

  function drawOs(alpha=1){
    ctx.save();ctx.globalAlpha=alpha;
    const g=ctx.createLinearGradient(0,0,0,800);
    g.addColorStop(0,'#1a2a24');g.addColorStop(.55,'#121c19');g.addColorStop(1,'#0c1411');
    ctx.fillStyle=g;ctx.fillRect(0,0,1400,800);
    // Soft window light
    const glow=ctx.createRadialGradient(1100,120,40,1100,120,520);
    glow.addColorStop(0,'rgba(180,210,190,.18)');glow.addColorStop(1,'rgba(180,210,190,0)');
    ctx.fillStyle=glow;ctx.fillRect(0,0,1400,800);
    // Menu bar
    ctx.fillStyle='rgba(14,22,19,.82)';ctx.fillRect(0,0,1400,42);
    ctx.fillStyle='#d7ddd4';ctx.font='500 18px Arial';ctx.fillText('StudioOS',28,28);
    ctx.fillStyle='#9aa79c';ctx.font='16px Arial';
    ['File','Edit','View','Go'].forEach((label,i)=>ctx.fillText(label,130+i*70,28));
    const now=new Date();
    ctx.textAlign='right';ctx.fillText(now.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}),1372,28);ctx.textAlign='left';
    // Desktop icons
    const icons=[['Work',48,90],['Projects',48,210],['Notes',48,330],['Hardware',48,450]];
    icons.forEach(([label,x,y],i)=>{
      ctx.fillStyle=i===0?'#2d463a':'#24362e';
      roundRect(x,y,88,72,10);ctx.fill();
      ctx.strokeStyle='rgba(185,205,190,.22)';ctx.stroke();
      ctx.fillStyle='#e8ebe2';ctx.font='17px Arial';ctx.textAlign='center';ctx.fillText(label,x+44,y+96);
    });
    ctx.textAlign='left';
    // Open window preview
    ctx.fillStyle='rgba(20,32,27,.92)';roundRect(340,110,780,520,14);ctx.fill();
    ctx.strokeStyle='rgba(170,190,175,.18)';ctx.stroke();
    ctx.fillStyle='#1a2822';roundRect(340,110,780,44,14);ctx.fill();
    ctx.fillStyle='#e4e8de';ctx.font='20px Arial';ctx.fillText('Selected work',364,138);
    ctx.fillStyle='#8fa093';ctx.font='18px Arial';ctx.fillText('Double-click Work, or press Enter',364,210);
    ctx.fillStyle='#e9ecdf';ctx.font='42px Arial';ctx.fillText('Inside the work.',364,290);
    ctx.fillStyle='#a8b9ad';ctx.font='22px Arial';ctx.fillText('A quiet desktop before the portfolio opens.',364,340);
    // Dock
    ctx.fillStyle='rgba(18,28,24,.88)';roundRect(430,700,540,64,18);ctx.fill();
    ['Finder','Work','Mail','Terminal','Settings'].forEach((label,i)=>{
      const x=470+i*96;
      ctx.fillStyle=i===1?'#9fc7b8':'#31453c';
      roundRect(x,712,52,40,10);ctx.fill();
      ctx.fillStyle=i===1?'#15201b':'#c5d0c6';ctx.font='12px Arial';ctx.textAlign='center';ctx.fillText(label,x+26,770);
    });
    ctx.textAlign='left';
    ctx.fillStyle='#b7c4b8';ctx.font='18px Arial';ctx.fillText('Click anywhere on the display to open work',48,772);
    ctx.restore();
  }

  function roundRect(x,y,w,h,r){
    ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
  }

  function drawPortfolio(alpha=1){
    ctx.save();ctx.globalAlpha=alpha;
    ctx.fillStyle='#101d19';ctx.fillRect(0,0,1400,800);
    ctx.fillStyle='#9bb1a1';ctx.font='22px Arial';ctx.fillText('Burhan’s studio',48,54);
    ctx.textAlign='right';ctx.fillText('Selected work',1352,54);ctx.textAlign='left';
    ctx.fillStyle='#e9ecdf';ctx.font='46px Arial';ctx.fillText('Inside the work.',48,122);
    if(!projects.length){ctx.font='25px Arial';ctx.fillText('Opening the portfolio…',48,400);ctx.restore();return;}
    ctx.save();ctx.beginPath();ctx.rect(0,155,1400,550);ctx.clip();
    for(let i=Math.max(0,Math.floor(position)-1);i<=Math.min(projects.length-1,Math.ceil(position)+1);i++){
      const x=250+(i-position)*940,im=images[i],focused=1-Math.min(1,Math.abs(i-position));
      ctx.save();ctx.translate(x,170);ctx.fillStyle='#294034';ctx.fillRect(0,0,900,510);
      ctx.save();ctx.beginPath();ctx.rect(0,0,900,510);ctx.clip();
      if(im?.complete&&im.naturalWidth){const scale=Math.max(900/im.naturalWidth,510/im.naturalHeight)*(1+.025*focused),w=im.naturalWidth*scale,h=im.naturalHeight*scale;ctx.drawImage(im,(900-w)/2+hover*8*focused,(510-h)/2,w,h);}
      const shade=ctx.createLinearGradient(0,190,0,510);shade.addColorStop(0,'rgba(6,17,12,0)');shade.addColorStop(1,'rgba(6,17,12,.97)');ctx.fillStyle=shade;ctx.fillRect(0,0,900,510);ctx.restore();
      ctx.fillStyle='#e3edce';ctx.font='22px Arial';ctx.fillText(projects[i].category,30,42);
      ctx.font='38px Arial';ctx.fillText('↗',837,48);
      ctx.font='44px Arial';ctx.fillStyle='#fffdf2';wrap(projects[i].title,30,425,800);
      ctx.restore();
    }
    ctx.restore();
    ctx.font='23px Arial';ctx.fillStyle='#afc2b2';ctx.fillText('←  Explore sideways  →',48,754);
    ctx.textAlign='right';ctx.fillText(`${String(index+1).padStart(2,'0')} / ${projects.length}    ·    Open project ↗`,1352,754);ctx.textAlign='left';
    ctx.restore();
  }

  function draw(){
    if(mode==='os'){drawOs(1);}
    else if(mode==='enter'){
      const t=easeInOut(modeT/1.15);
      drawOs(1-t*.85);
      drawPortfolio(t);
    }else drawPortfolio(1);
    texture.needsUpdate=true;
  }

  projectsReady.then(all=>all.filter(p=>p.station==='computer')).then(data=>{
    projects=data;images=data.map(p=>{const im=new Image();im.onload=()=>{dirty=true;};im.src=p.image;return im;});sync();dirty=true;
  }).catch(()=>{
    link.textContent='Visit the portfolio ↗';link.href='https://burhanaftabmian.com/portfolio/';
    ctx.fillStyle='#101d19';ctx.fillRect(0,0,1400,800);ctx.fillStyle='#f0eee4';ctx.font='48px Arial';ctx.fillText('Explore my portfolio ↗',80,400);texture.needsUpdate=true;dirty=false;
  });

  return {
    setScreen(target,label='Computer'){
      station=label;controls.setAttribute('aria-label',label+' portfolio');dirty=true;screen=target;
      screen.material.map=texture;screen.material.toneMapped=false;
    },
    update(dt,enabled,reduced){
      active=enabled;clock+=dt;
      if(enabled&&!wasActive){mode='os';modeT=0;dirty=true;draw();dirty=false;}
      if(!enabled&&wasActive){mode='os';modeT=0;dirty=true;}
      wasActive=enabled;
      canvas.dataset.monitor=mode;
      // Only advance the OS / transition clock while the visitor is at the display.
      if(enabled){
        if(mode==='os'){modeT+=dt;if(modeT>4.5)enterPortfolio();if(Math.floor(clock*2)!==Math.floor((clock-dt)*2))dirty=true;}
        if(mode==='enter'){modeT+=dt;dirty=true;if(modeT>=1.25){mode='portfolio';modeT=1;}}
      }
      const nextHover=reduced?0:hover+(hoverTarget-hover)*(1-Math.exp(-dt*8));
      if(Math.abs(nextHover-hover)>.0001){hover=nextHover;dirty=true;}
      controls.hidden=!enabled||mode!=='portfolio';
      if(!enabled)canvas.style.cursor='';
      if(mode==='portfolio'){
        const distance=index-position;
        if(Math.abs(distance)>.0005){position=reduced?index:position+distance*(1-Math.exp(-dt*10));dirty=true;}
        else if(position!==index){position=index;dirty=true;}
      }
      if(dirty){draw();dirty=false;}
    }
  };
}
