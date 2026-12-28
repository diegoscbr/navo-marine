// Send the server's Stripe and Google calls to the local stand-in.
const http=require('http'),https=require('https');const PORT=+process.env.STUB_PORT;
const HOSTS=new Set(['api.stripe.com','gmail.googleapis.com','oauth2.googleapis.com','www.googleapis.com']);
const real=https.request;
https.request=function(o,...r){const h=(typeof o==='string'||o instanceof URL)?new URL(o).hostname:(o.hostname||o.host||'').split(':')[0];
 if(HOSTS.has(h)){const b=(typeof o==='string'||o instanceof URL)?{path:new URL(o).pathname+new URL(o).search}:o;const second=r[0]&&typeof r[0]==='object'?r.shift():{};const {agent,agents,...x}={...b,...second};const rq=http.request({...x,protocol:'http:',host:'127.0.0.1',hostname:'127.0.0.1',port:PORT},...r);/* Stripe waits for the TLS event */rq.once('socket',s=>s.connecting?s.once('connect',()=>s.emit('secureConnect')):0);return rq}
 return real.call(this,o,...r)};
const f=globalThis.fetch;globalThis.fetch=(u,i)=>{const s=typeof u==='string'?u:u.url||String(u);const x=new URL(s,'http://x');if(HOSTS.has(x.hostname)){return f(`http://127.0.0.1:${PORT}${x.pathname}${x.search}`,i)}return f(u,i)};
require('module').syncBuiltinESMExports();
