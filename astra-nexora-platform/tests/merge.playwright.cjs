const { chromium } = require('playwright');
const B='http://localhost:3100';
(async()=>{const br=await chromium.launch();const c=await br.newContext({extraHTTPHeaders:{'x-forwarded-for':'10.55.'+Math.floor(Math.random()*200)+'.1'}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url())});
// header/footer identical across static + platform pages
const hs=new Set(),fs=new Set();
for(const u of ['/','/solutions/','/about/','/contact/','/login','/register','/freelancers','/projects/submit']){await p.goto(B+u);hs.add(await p.$eval('header.nx-header',e=>e.outerHTML.replace(/ class="is-active" aria-current="page"/g,'')));fs.add(await p.$eval('footer.nx-footer',e=>e.outerHTML))}
console.log('distinct headers',hs.size,'footers',fs.size);
// contact form
await p.goto(B+'/contact/');
await p.fill('#fullName','Test Person');await p.fill('#email','tp@example.com');await p.fill('#phone','9999999999');
await p.selectOption('#service',{index:1}).catch(()=>{});
await p.fill('#message','I need an SEO plan for my clinic website please.');
for(const s of await p.$$('#contactForm select[required]')){await s.selectOption({index:1})}
const chk=await p.$$('#contactForm input[type=checkbox]');for(const k of chk)await k.check();
await p.click('#contactForm button[type=submit]');await p.waitForTimeout(1500);
console.log('contact status:',(await p.textContent('#formStatus')).trim().slice(0,90));
// newsletter
await p.goto(B+'/insights/');await p.fill('#newsletterForm input[type=email]','news@example.com');await p.click('#newsletterForm button');await p.waitForTimeout(1200);
console.log('newsletter:',(await p.textContent('#newsletterStatus')).trim().slice(0,70));
// developer form
await p.goto(B+'/developers/');
for(const f of await p.$$('#developerForm input:not([type=checkbox]):not([type=hidden]),#developerForm textarea')){const n=await f.getAttribute('name');const t=await f.getAttribute('type');if(n==='email')await f.fill('dev@example.com');else if(t==='url')await f.fill('https://example.com');else await f.fill('Sample value for '+n)}
for(const s of await p.$$('#developerForm select')){await s.selectOption({index:1})}
for(const k of await p.$$('#developerForm input[type=checkbox]'))await k.check();
await p.click('#developerForm button[type=submit]');await p.waitForTimeout(1500);
console.log('developer:',(await p.textContent('#formStatus')).trim().slice(0,70));
console.log('errors',errs);await br.close()})()
