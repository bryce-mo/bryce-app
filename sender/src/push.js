/* Web Push using only built-in crypto: RFC 8291 (encryption) and RFC 8292 (proof of sender). */
const te=new TextEncoder(),EC={name:'ECDH',namedCurve:'P-256'},SIGN={name:'ECDSA',namedCurve:'P-256'};
export const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const join=(...a)=>{const o=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let i=0;for(const x of a){o.set(x,i);i+=x.length}return o};
const hkdf=async(salt,secret,info,n)=>new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},await crypto.subtle.importKey('raw',secret,'HKDF',false,['deriveBits']),n*8));

export async function makeKeys(){
  const k=await crypto.subtle.generateKey(SIGN,true,['sign','verify']);
  return{pub:b64(await crypto.subtle.exportKey('raw',k.publicKey)),jwk:await crypto.subtle.exportKey('jwk',k.privateKey)};
}
export async function encrypt(text,keys){
  const theirs=unb64(keys.p256dh),me=await crypto.subtle.generateKey(EC,true,['deriveBits']),mine=new Uint8Array(await crypto.subtle.exportKey('raw',me.publicKey)),salt=crypto.getRandomValues(new Uint8Array(16));
  const shared=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:await crypto.subtle.importKey('raw',theirs,EC,false,[])},me.privateKey,256));
  const ikm=await hkdf(unb64(keys.auth),shared,join(te.encode('WebPush: info\0'),theirs,mine),32);
  const key=await crypto.subtle.importKey('raw',await hkdf(salt,ikm,te.encode('Content-Encoding: aes128gcm\0'),16),'AES-GCM',false,['encrypt']),iv=await hkdf(salt,ikm,te.encode('Content-Encoding: nonce\0'),12);
  const body=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,join(te.encode(text),new Uint8Array([2]))));
  return join(salt,new Uint8Array([0,0,16,0,mine.length]),mine,body);
}
export async function proof(endpoint,{pub,jwk},contact){
  const enc=o=>b64(te.encode(JSON.stringify(o))),head=enc({typ:'JWT',alg:'ES256'})+'.'+enc({aud:new URL(endpoint).origin,exp:Math.floor(Date.now()/1000)+12*3600,sub:contact});
  const sig=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},await crypto.subtle.importKey('jwk',jwk,SIGN,false,['sign']),te.encode(head));
  return`vapid t=${head}.${b64(sig)}, k=${pub}`;
}
export async function push(sub,message,keys,contact){
  return fetch(sub.endpoint,{method:'POST',headers:{authorization:await proof(sub.endpoint,keys,contact),'content-encoding':'aes128gcm','content-type':'application/octet-stream',ttl:'3600',urgency:'high'},body:await encrypt(JSON.stringify(message),sub.keys)});
}
