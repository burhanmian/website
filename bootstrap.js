import {openArchive} from './project-view.js?v=68';
let loading;
export async function startStudio(station='desk'){
 if(document.body.dataset.studio==='unavailable')throw Error('Reload this page to restart the 3D room, or browse the projects without it.');
 if(!loading){
  document.body.dataset.studio='loading';
  loading=(async()=>{
   const ready=new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{cleanup();reject(Error('The room is taking longer to load. You can view the projects now.'));},45000);
    function cleanup(){clearTimeout(timer);document.removeEventListener('studio-ready',success);document.removeEventListener('studio-error',failure);}
    function success(){cleanup();resolve();}
    function failure(){cleanup();reject(Error('The 3D room could not load on this device. You can still view all the projects.'));}
    document.addEventListener('studio-ready',success,{once:true});document.addEventListener('studio-error',failure,{once:true});
   });
   // Attach a handler immediately so a module failure cannot leave an unhandled ready promise.
   ready.catch(()=>{});
   try{await import('./studio.js?v=68');}catch(error){document.dispatchEvent(new Event('studio-error'));throw error;}await ready;
   document.body.dataset.studio='ready';
  })().catch(error=>{document.body.dataset.studio='unavailable';throw error;});
 }
 await loading;
 document.querySelector(`[data-zone="${station}"]`)?.click();
}
// Keep the regular portfolio independent of WebGL and the character download.
export {openArchive};
document.addEventListener('studio-context-lost',()=>{
 document.body.dataset.studio='unavailable';
 document.dispatchEvent(new CustomEvent('show-entry',{detail:'The 3D view was interrupted. Your projects are still available below.'}));
});
document.querySelector('.intro a').addEventListener('click',e=>{
 if(document.body.dataset.studio!=='ready'){e.preventDefault();document.dispatchEvent(new Event('show-entry'));}
});
