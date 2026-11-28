import {startStudio,openArchive} from './bootstrap.js?v=74';
const guide=document.createElement('dialog');guide.className='entry-guide';guide.setAttribute('aria-labelledby','entry-title');
guide.innerHTML=`<div class="entry-top"><span>Burhan Aftab Mian</span><a href="index.html">Portfolio</a><button type="button" data-work>View work ↗</button><button type="button" class="entry-close" aria-label="Back to studio" hidden>×</button></div>
<div class="entry-layout"><div class="entry-copy"><p class="entry-role">Burhan’s interactive portfolio</p><h1 id="entry-title" tabindex="-1">A space for<br>curious minds.</h1><p class="entry-intro">Explore my work in game design, digital experiences and physical prototypes.</p><div class="entry-paths"><button type="button" data-enter="desk"><span>Explore digital work</span><span aria-hidden="true">↗</span><small>Computer studio</small></button><button type="button" data-enter="bench"><span>Explore hardware</span><span aria-hidden="true">↗</span><small>Prototype workbench</small></button></div><p class="entry-help">Choose a space. Move your mouse to look around.<br>On your phone, drag at the bench. Select a project to open it.</p><p class="entry-status" role="status" aria-live="polite"></p><button type="button" class="entry-skip" data-work>Browse all projects →</button></div><figure class="entry-scene"><img src="./assets/studio-preview.png" width="850" height="700" alt="Burhan’s character inside his interactive studio" fetchpriority="high"><figcaption>The studio. Step inside.</figcaption></figure></div>`;
document.body.append(guide);
let lastFocus,overflow,busy=false,request=0;
function show(message=''){if(!guide.open){lastFocus=document.activeElement;overflow=document.body.style.overflow;document.body.style.overflow='hidden';guide.showModal();guide.querySelector('#entry-title').focus({preventScroll:true});}guide.querySelector('.entry-close').hidden=document.body.dataset.studio!=='ready';guide.querySelector('.entry-status').textContent=message;}
function close(){guide.close();}
guide.addEventListener('cancel',e=>{if(document.body.dataset.studio!=='ready'){e.preventDefault();close();openArchive();}});
guide.addEventListener('close',()=>{document.body.style.overflow=overflow;lastFocus?.focus({preventScroll:true});});
guide.querySelector('.entry-close').addEventListener('click',close);
guide.querySelectorAll('[data-work]').forEach(b=>b.addEventListener('click',()=>{request++;close();openArchive();}));
guide.querySelectorAll('[data-enter]').forEach(button=>button.addEventListener('click',async()=>{
 if(busy)return;busy=true;const id=++request;guide.querySelectorAll('[data-enter]').forEach(b=>b.disabled=true);
 guide.querySelector('.entry-status').textContent='Opening the room… You can browse projects while it loads.';
 try{await startStudio(button.dataset.enter);if(id===request){close();document.querySelector('.studio-menu').open=false;}}
 catch(error){if(id===request)guide.querySelector('.entry-status').textContent=error.message;}
 finally{busy=false;guide.querySelectorAll('[data-enter]').forEach(b=>b.disabled=false);}
}));
document.querySelector('.show-guide').textContent='Studio entrance';document.querySelector('.show-guide').addEventListener('click',()=>show());
document.addEventListener('show-entry',e=>show(e.detail||''));
// The embedded experience opens directly into the room, with a lightweight loading state.
if(new URLSearchParams(location.search).has('embedded')){
 document.body.classList.add('embedded-studio');
 const status=document.createElement('div');status.className='studio-loading';status.setAttribute('role','status');status.innerHTML='<p>Opening the studio…</p><small>Preparing the room and character.</small>';document.body.append(status);
 startStudio().then(()=>status.remove()).catch(error=>{status.remove();show(error.message);});
}else show();

if(new URLSearchParams(location.search).has('embedded')){
 guide.querySelector('a[href="index.html"]')?.remove();
 document.querySelector('a[href="./index.html"]')?.remove();
}
