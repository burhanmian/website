import {projectPresentation,bindPresentation,projectThumbnail} from './project-presentation.js?v=3';
let projects=[];
async function readContent(url){
 const response=await fetch(url,{signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw Error('Content unavailable');
 const data=await response.json();
 if(!Array.isArray(data)||!data.length)throw Error('Content is empty');
 return data;
}
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const list=document.querySelector('#projects'),filters=document.querySelector('.filters'),dialog=document.querySelector('dialog'),body=dialog.querySelector('.case');let focus;
function render(category='All'){list.innerHTML=projects.filter(p=>category==='All'||p.category===category).map(p=>`<article class="project"><button data-project="${p.id}" aria-label="Explore ${escape(p.title)}">${projectThumbnail(p)}<h3>${escape(p.title)} ↗</h3></button><span class="category">${escape(p.category)}</span><p>${escape(p.summary)}</p></article>`).join('');filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===category)));}
async function loadProjects(){
 list.setAttribute('aria-busy','true');
 list.innerHTML='<p role="status">Loading projects…</p>';
 try{
  projects=await readContent('./portfolio-projects.json?v=omegax1');
  filters.replaceChildren();
  for(const category of ['All',...new Set(projects.map(p=>p.category))]){const button=document.createElement('button');button.textContent=category;button.onclick=()=>render(category);filters.append(button);}
  render();
 }catch{
  list.innerHTML='<p role="status">Projects couldn’t load. Please try again.</p><button type="button" class="action">Retry loading projects</button>';
  list.querySelector('button').onclick=loadProjects;
 }finally{list.setAttribute('aria-busy','false');}
}
loadProjects();
list.addEventListener('click',e=>{const id=e.target.closest('[data-project]')?.dataset.project;const p=projects.find(p=>p.id===id);if(!p)return;if(p.caseStudy){window.location.href=p.caseStudy;return;}focus=document.activeElement;
body.innerHTML=`<span class="category">${escape(p.category)}</span><h1 tabindex="-1">${escape(p.title)}</h1><p class="intro">${escape(p.summary)}</p><img src="${p.images[0]}" alt="${escape(p.title)}">${projectPresentation(p)}`;bindPresentation(body);dialog.showModal();document.body.style.overflow='hidden';dialog.scrollTop=0;body.querySelector('h1').focus({preventScroll:true});});
dialog.querySelector('button').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{document.body.style.overflow='';focus?.focus({preventScroll:true});});

const story=document.createElement('dialog');story.className='story-dialog';story.setAttribute('aria-label','My Story');
// Story content and illustration paths live in one editable file.
async function loadStory(){
try{
const chapters=await readContent('./assets/story/story-outline.json?v=7');
story.innerHTML='<button class="overlay-close" aria-label="Close my story">×</button><div class="story-chapters" aria-label="Story chapters; scroll to continue">'+chapters.map(({title,text,image,alt,year},i)=>`<section class="story-chapter" aria-label="${escape(title)}"><div><span class="story-year">${escape(year)}</span><h2>${escape(title)}</h2><p>${escape(text)}</p></div><img src="${image}" alt="${escape(alt)}" loading="${i===0?'eager':'lazy'}"></section>`).join('')+'</div><button class="story-next" aria-label="Next story chapter">↓</button>';

}catch{
 story.innerHTML='<button class="overlay-close" aria-label="Close my story">×</button><div class="story-chapters"><section class="story-chapter"><p role="status">My story couldn’t load.</p><button class="action" data-retry-story>Try again</button></section></div><button class="story-next" aria-label="Back to portfolio">✓</button>';
 story.querySelector('[data-retry-story]').onclick=loadStory;
}
 wireStory();
}
story.innerHTML='<button class="overlay-close" aria-label="Close my story">×</button><div class="story-chapters"><section class="story-chapter"><p role="status">Loading story…</p></section></div><button class="story-next" aria-label="Back to portfolio">✓</button>';
document.body.append(story);
wireStory();
loadStory();
let overlayFocus;
function openOverlay(element){overlayFocus=document.activeElement;document.body.style.overflow='hidden';element.showModal();}
function restoreOverlay(){document.body.style.overflow='';overlayFocus?.focus({preventScroll:true});}
document.querySelectorAll('[data-story]').forEach(a=>a.onclick=e=>{e.preventDefault();openOverlay(story);const scroller=story.querySelector('.story-chapters');if(scroller){scroller.scrollTop=0;scroller.dispatchEvent(new Event('scroll'));}});
story.addEventListener('close',restoreOverlay);
function wireStory(){
story.querySelector('.overlay-close').onclick=()=>story.close();
const storyScroller=story.querySelector('.story-chapters'),storyNext=story.querySelector('.story-next');
function updateStoryArrow(){const last=storyScroller.scrollTop>=storyScroller.scrollHeight-storyScroller.clientHeight-8;storyNext.textContent=last?'✓':'↓';storyNext.setAttribute('aria-label',last?'Back to portfolio':'Next story chapter');}
storyScroller.addEventListener('scroll',updateStoryArrow,{passive:true});
storyNext.onclick=()=>{if(storyScroller.scrollTop>=storyScroller.scrollHeight-storyScroller.clientHeight-8){story.close();return;}const next=[...storyScroller.querySelectorAll('.story-chapter')].find(chapter=>chapter.offsetTop>storyScroller.scrollTop+8);storyScroller.scrollTo({top:next?.offsetTop??storyScroller.scrollHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};

updateStoryArrow();
}

const experience=document.createElement('dialog');experience.className='experience-dialog';experience.setAttribute('aria-label','3D Experience');experience.innerHTML='<button class="experience-back" aria-label="Close experience">← Back to portfolio</button><iframe title="Interactive 3D studio" allow="fullscreen"></iframe>';document.body.append(experience);
document.querySelectorAll('[data-experience]').forEach(a=>a.onclick=e=>{e.preventDefault();openOverlay(experience);experience.querySelector('iframe').src='experience.html?embedded=1&v=74';});
experience.querySelector('button').onclick=()=>experience.close();experience.addEventListener('close',()=>{experience.querySelector('iframe').removeAttribute('src');restoreOverlay();});
