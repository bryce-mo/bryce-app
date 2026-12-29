/* Works Out, the game itself, VERSION='1.0.3'
   Just a window onto the real web app, so there is only ever one copy to look after. */
App.add({id:'works-out',name:'Works Out',folder:'works-out',order:1,
theme:{bg:'#ffe9eb',ink:'#3b0614',soft:'#86404e',line:'#f3c5cb',card:'#fff6f5'},
icon:`<svg viewBox="0 0 100 100"><path fill="#fff" d="M0 0h100v100H0z"/><rect x="29.3" y="14.8" width="46.9" height="12.500" rx="6.250" fill="#ffb8c4"/><rect x="12.1" y="29.3" width="46.9" height="12.500" rx="6.250" fill="#ff9dad"/><rect x="32.4" y="43.8" width="50.8" height="12.500" rx="6.250" fill="#fb6b7f"/><rect x="16.0" y="58.2" width="56.6" height="12.500" rx="6.250" fill="#dd2440"/><rect x="14.8" y="72.7" width="70.3" height="12.500" rx="6.250" fill="#8f0f2b"/></svg>`,
note:()=>'Play today’s puzzle',
css:`.wo-frame{position:absolute;inset:8px 0 -12px;width:100%;height:calc(100% + 4px);border:0;background:#ffe9eb}.wo-off{padding:30px 20px}`,
open(kit){
  if(navigator.onLine===false){kit.stage.innerHTML='<p class="wo-off">Works Out needs a connection. Try again when you’re online.</p>';return{}}
  const f=document.createElement('iframe');f.className='wo-frame';f.title='Works Out';f.allow='clipboard-write; web-share';f.src=new URL('../Works-Out/',document.baseURI).href;kit.stage.append(f);
}});
