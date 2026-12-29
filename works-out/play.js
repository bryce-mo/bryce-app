/* Works Out, the game itself, VERSION='1.0.6'
   Just a window onto the real web app, so there is only ever one copy to look after. */
App.add({id:'works-out',name:'Works Out',folder:'works-out',order:1,
theme:{bg:'#ffffff',ink:'#2b161b',soft:'#75636a',line:'#e6dfe0',card:'#ffffff'},
icon:`<svg viewBox="0 0 100 100"><path fill="#fff" d="M0 0h100v100H0z"/><rect x="12.9" y="17.0" width="48.8" height="11.3" rx="5.7" fill="#f6c9d0"/><rect x="19.2" y="30.7" width="48.8" height="11.3" rx="5.7" fill="#ee9fac"/><rect x="25.6" y="44.3" width="48.8" height="11.3" rx="5.7" fill="#e26d82"/><rect x="31.9" y="58.0" width="48.8" height="11.3" rx="5.7" fill="#c9334f"/><rect x="38.3" y="71.7" width="48.8" height="11.3" rx="5.7" fill="#86192f"/></svg>`,
note:()=>'Play today’s puzzle',
css:`.wo-frame{position:absolute;inset:8px 0 -12px;width:100%;height:calc(100% + 4px);border:0;background:#fff}.wo-off{padding:30px 20px}`,
open(kit){
  if(navigator.onLine===false){kit.stage.innerHTML='<p class="wo-off">Works Out needs a connection. Try again when you’re online.</p>';return{}}
  const f=document.createElement('iframe');f.className='wo-frame';f.title='Works Out';f.allow='clipboard-write; web-share';f.src=new URL('../Works-Out/',document.baseURI).href;kit.stage.append(f);
}});
