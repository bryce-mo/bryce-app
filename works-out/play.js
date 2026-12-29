/* Works Out, the game itself, VERSION='1.0.2'
   Just a window onto the real web app, so there is only ever one copy to look after. */
App.add({id:'works-out',name:'Works Out',folder:'works-out',order:1,
theme:{bg:'#ffe9eb',ink:'#3b0614',soft:'#86404e',line:'#f3c5cb',card:'#fff6f5'},
icon:`<svg viewBox="0 0 100 100"><path fill="#ffc6cf" d="M0 0h100v20H0z"/><path fill="#ff9dad" d="M0 20h100v20H0z"/><path fill="#fb6b7f" d="M0 40h100v20H0z"/><path fill="#dd2440" d="M0 60h100v20H0z"/><path fill="#8f0f2b" d="M0 80h100v20H0z"/><path fill="#3b0614" d="M8 30h17l6 26 9-26h20l9 26 6-26h17L78 73H60l-10-27-10 27H22z"/></svg>`,
note:()=>'Play today’s puzzle',
css:`.wo-frame{position:absolute;inset:8px 0 -12px;width:100%;height:calc(100% + 4px);border:0;background:#ffe9eb}.wo-off{padding:30px 20px}`,
open(kit){
  if(navigator.onLine===false){kit.stage.innerHTML='<p class="wo-off">Works Out needs a connection. Try again when you’re online.</p>';return{}}
  const f=document.createElement('iframe');f.className='wo-frame';f.title='Works Out';f.allow='clipboard-write; web-share';f.src=new URL('../Works-Out/',document.baseURI).href;kit.stage.append(f);
}});
