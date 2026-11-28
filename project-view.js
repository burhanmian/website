import {projectPresentation,bindPresentation,projectThumbnail} from './project-presentation.js?v=3';
export const projectsReady=fetch('./portfolio-projects.json?v=omegax1').then(r=>{if(!r.ok)throw Error('Project catalogue unavailable');return r.json();}).then(all=>all.map(p=>({...p,image:p.cover||p.images[0],station:p.category==='Hardware & Design'?'hardware':'computer'})));
const dialog=document.createElement('dialog');dialog.className='project-dialog';dialog.setAttribute('aria-label','Portfolio');
dialog.innerHTML='<div class="project-toolbar"><button type="button" data-back>← Back to studio</button><button type="button" data-all>All work</button></div><div class="project-body"></div>';
document.body.append(dialog);
const content=dialog.querySelector('.project-body');let lastFocus=null,previousOverflow='',filter='All';
export const isProjectOpen=()=>dialog.open;
function show(){dialog.querySelectorAll('[data-back],.case-return').forEach(button=>{button.textContent=document.body.dataset.studio==='ready'?'← Back to studio':'← Back to entrance';});if(!dialog.open){lastFocus=document.activeElement;previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';dialog.showModal();document.dispatchEvent(new Event('projectviewchange'));}dialog.scrollTop=0;}
function close(){dialog.close();}
dialog.querySelector('[data-back]').addEventListener('click',close);
dialog.querySelector('[data-all]').addEventListener('click',()=>openArchive());
dialog.addEventListener('close',()=>{document.body.style.overflow=previousOverflow;lastFocus?.focus({preventScroll:true});document.dispatchEvent(new Event('projectviewchange'));if(document.body.dataset.studio!=='ready')document.dispatchEvent(new Event('show-entry'));});
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export async function openArchive(){dialog.setAttribute('aria-label','All projects');show();content.innerHTML='<p>Loading projects…</p>';try{const all=await projectsReady;
 content.innerHTML='<p class="project-eyebrow">Selected work</p><h1>Inside the work.</h1><p class="demo-notice">Games, digital experiences and hardware.</p><div class="project-filters" role="group" aria-label="Filter projects"></div><div class="project-grid"></div>';
 const filters=content.querySelector('.project-filters'),grid=content.querySelector('.project-grid');
 const render=()=>{grid.innerHTML=all.filter(p=>filter==='All'||p.category===filter).map(p=>`<button class="project-card" data-project="${p.id}">${projectThumbnail(p,'(max-width: 700px) calc(100vw - 44px), (max-width: 1100px) 44vw, 510px')}<span>${escapeHTML(p.category)}</span><h2>${escapeHTML(p.title)}</h2><span class="project-open">Explore project ↗</span></button>`).join('');filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===filter)));};
 ['All',...new Set(all.map(p=>p.category))].forEach(label=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',()=>{filter=label;render();});filters.append(b);});
 grid.addEventListener('click',e=>{const id=e.target.closest('[data-project]')?.dataset.project;if(id)openProject(id);});render();
 }catch{content.innerHTML='<h1>Projects could not load.</h1><p>Close this panel and try again.</p>';}}
export async function openProject(id){id=({signal:'irontwin',waypoint:'undaunted',echo:'volkron',mirror:'irontwin',form:'wallet',sense:'spectre',pulse:'cara'})[id]||id;show();content.innerHTML='<p>Opening project…</p>';try{const p=(await projectsReady).find(p=>p.id===id);if(!p){openArchive();return;}
 dialog.setAttribute('aria-label',p.title);
 content.innerHTML=`<p class="project-eyebrow">${escapeHTML(p.category)}</p><h1>${escapeHTML(p.title)}</h1><p>${escapeHTML(p.summary)}</p><img style="width:100%;height:auto" src="${p.image}" alt="${escapeHTML(p.title)}">${projectPresentation(p)}<button class="case-return" type="button">Back to studio</button>`;
 bindPresentation(content);
 content.querySelector('.case-return').addEventListener('click',close);
 }catch{content.innerHTML='<h1>Project could not load.</h1><p>Please try All work.</p>';}}
document.querySelectorAll('[data-open-work]').forEach(b=>b.addEventListener('click',openArchive));
