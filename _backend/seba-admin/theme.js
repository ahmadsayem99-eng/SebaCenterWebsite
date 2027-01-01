const storageKey='seba-admin-theme';
const getTheme=()=>localStorage.getItem(storageKey)==='deep'?'deep':'soft';
function applyTheme(value){
  document.documentElement.dataset.theme=value;
  localStorage.setItem(storageKey,value);
  const button=document.querySelector('#theme-toggle');
  if(button){
    const english=document.documentElement.lang==='en';
    button.textContent=value==='deep'?(english?'◑ Soft':'◑ কোমল'):(english?'◐ Deep':'◐ গভীর');
    button.title=value==='deep'?(english?'Switch to soft theme':'কোমল থিমে যান'):(english?'Switch to deep theme':'গভীর থিমে যান');
  }
}
applyTheme(getTheme());
document.addEventListener('seba-language-change',()=>applyTheme(getTheme()));
document.addEventListener('DOMContentLoaded',()=>document.querySelector('#theme-toggle')?.addEventListener('click',()=>applyTheme(getTheme()==='soft'?'deep':'soft')));
