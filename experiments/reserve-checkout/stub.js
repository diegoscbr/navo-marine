const http=require('http'),crypto=require('crypto');const R=process.env.REPO;const Stripe=require(R+'/node_modules/stripe');const st=new (Stripe.default||Stripe)('sk_x');
const [,,PORT,PGRST,APP]=process.argv;let S={},mails=[],cfg={delay:0,times:1,parallel:false},rejected=[];
const body=q=>new Promise(r=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>r(b))});
const un=b=>{const o={};for(const[k,v]of new URLSearchParams(b)){const p=k.replace(/\]/g,'').split('[');let c=o;p.forEach((x,i)=>{if(i===p.length-1)c[x]=v;else c=c[x]??={}})}return o};
const hook=async s=>{const ev={id:'evt_'+crypto.randomBytes(8).toString('hex'),object:'event',type:'checkout.session.completed',data:{object:s}};const p=JSON.stringify(ev);
 const go=()=>fetch(`http://localhost:${APP}/api/webhooks/stripe`,{method:'POST',body:p,headers:{'stripe-signature':st.webhooks.generateTestHeaderString({payload:p,secret:'whsec_test'})}}).then(r=>r.status);
 await new Promise(r=>setTimeout(r,cfg.delay));if(cfg.parallel)await Promise.all(Array.from({length:cfg.times},go));else for(let i=0;i<cfg.times;i++)await go()};
http.createServer(async(q,r)=>{const u=new URL(q.url,'http://x');const J=(o,c=200)=>{r.writeHead(c,{'content-type':'application/json'});r.end(JSON.stringify(o))};
 if(u.pathname.startsWith('/rest/v1')){const p=http.request({host:'127.0.0.1',port:PGRST,method:q.method,path:q.url.slice(8),headers:q.headers},x=>{r.writeHead(x.statusCode,x.headers);x.pipe(r)});q.pipe(p);return}
 const b=await body(q);
 if(u.pathname==='/_reset'){S={};mails=[];rejected=[];cfg={delay:0,times:1,parallel:false};return J({})}
 if(u.pathname==='/_cfg'){Object.assign(cfg,JSON.parse(b));return J(cfg)}
 if(u.pathname==='/_state')return J({S,mails,rejected});
 if(u.pathname.endsWith('/token'))return J({access_token:'x',expires_in:3600,token_type:'Bearer'});
 if(u.pathname.includes('/messages/send')){const raw=Buffer.from(JSON.parse(b).raw,'base64url').toString();const to=/^To: (.*)$/m.exec(raw)?.[1]??'';const sb=/Subject: =\?UTF-8\?B\?(.*?)\?=/.exec(raw)?.[1];mails.push({to:to.trim(),subject:Buffer.from(sb,'base64').toString(),code:/code is (\d{6})/.exec(raw)?.[1]});return J({id:'m'})}
 if(u.pathname==='/v1/checkout/sessions'&&q.method==='POST'){
  const chk=await fetch('http://127.0.0.1:12111'+u.pathname,{method:'POST',body:b,headers:{authorization:'Bearer sk_test_123','content-type':'application/x-www-form-urlencoded'}});
  if(!chk.ok){const e=await chk.json();rejected.push(e);return J(e,chk.status)}
  const p=un(b);const id='cs_test_'+crypto.randomBytes(24).toString('hex');S[id]={id,object:'checkout.session',status:'open',payment_status:'unpaid',payment_intent:null,customer_email:p.customer_email||null,customer_details:null,metadata:p.metadata,amount_total:+p.line_items[0].price_data.unit_amount,success_url:p.success_url,cancel_url:p.cancel_url,url:`http://localhost:${PORT}/pay/${id}`};return J(S[id])}
 let m;if(m=/^\/v1\/checkout\/sessions\/(\w+)(\/expire)?$/.exec(u.pathname)){const s=S[m[1]];if(!s)return J({error:{type:'invalid_request_error',message:'No such session'}},404);if(m[2]){if(s.status!=='open')return J({error:{type:'invalid_request_error',message:'not open'}},400);s.status='expired';s.url=null}return J(s)}
 if(m=/^\/pay\/(\w+)$/.exec(u.pathname)){const s=S[m[1]];r.setHeader('content-type','text/html');if(s.status!=='open')return r.end('<h1>This payment page has expired</h1>');
  if(q.method==='POST'){const p=un(b);Object.assign(s,{status:'complete',payment_status:'paid',payment_intent:'pi_'+s.id.slice(8,24),url:null,customer_details:{email:s.customer_email||p.email,name:p.name}});hook({...s});r.writeHead(303,{location:s.success_url.replace('{CHECKOUT_SESSION_ID}',s.id)});return r.end()}
  return r.end(`<h1>Stand-in for Stripe</h1><form method=post><label>Email<input name=email type=email required ${s.customer_email?`value="${s.customer_email}" readonly`:''}></label><label>Name<input name=name></label><button>Pay</button></form><a href="${s.cancel_url.replace(/&/g,'&amp;')}">Back</a>`)}
 J({error:{message:'unhandled '+u.pathname}},404)}).listen(+PORT);
