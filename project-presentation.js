const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function projectPresentation(p){
 if(p.caseStudy)return `<div class="project-written"><p>${esc(p.paragraphs?.[0]||p.summary)}</p><p><a href="${esc(p.caseStudy)}" target="_top">Explore the full OmegaX case study ↗</a></p></div>`;
 const copy=p.sections?p.sections.map(s=>`<section class="project-copy-section"><h2>${esc(s.title)}</h2><p>${esc(s.text)}</p></section>`).join(''):(p.paragraphs||[]).map(t=>`<p>${esc(t)}</p>`).join('');
 const continuous=p.presentationLayout==='continuous';
 return `<div class="project-written">${copy}</div>${p.id==='undaunted'?'<p><a href="https://youtu.be/o6-6UaKVDLw" target="_blank" rel="noopener">Watch trailer ↗</a></p>':''}<div class="presentation-heading"><h2>Project presentation</h2><button type="button" data-presentation-zoom aria-pressed="false">Enlarge presentation</button></div><div class="presentation ${continuous?'presentation-continuous':''}" tabindex="0" aria-label="${esc(p.title)} presentation"><div class="presentation-pages">${(p.gallery||[]).map((im,i)=>`<figure><img src="${im.src}" ${im.width?`width="${im.width}" height="${im.height}"`:''} alt="${esc(p.title)} — presentation section ${i+1}" loading="lazy" decoding="async"></figure>`).join('')}</div></div>`;
}
export function bindPresentation(container){
 const button=container.querySelector('[data-presentation-zoom]'),gallery=container.querySelector('.presentation');
 button?.addEventListener('click',()=>{const expanded=gallery.classList.toggle('is-enlarged');button.setAttribute('aria-pressed',String(expanded));button.textContent=expanded?'Fit to screen':'Enlarge presentation';});
}

// Preserve each cover's composition and let the browser choose an appropriate file size.
export function projectThumbnail(p,sizes='(max-width: 1000px) calc(100vw - 48px), 704px'){
 const t=p.thumbnail;
 const source=t?.sources?.map(i=>`${i.src} ${i.width}w`).join(', ');
 return `<img src="${esc(t?.sources?.[1]?.src||p.cover||p.images[0])}" ${source?`srcset="${source}" sizes="${sizes}" width="${t.width}" height="${t.height}"`:''} alt="${esc(p.title)} — project visual" loading="lazy" decoding="async">`;
}
