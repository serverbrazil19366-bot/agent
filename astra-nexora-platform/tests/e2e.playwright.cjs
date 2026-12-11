const { chromium } = require('playwright');
const B='http://localhost:3100'; const out=[]; const ok=(n,c)=>{out.push((c?'PASS ':'FAIL ')+n)};
(async()=>{
 const br=await chromium.launch(); const errs=[];
 const mk=async()=>{const c=await br.newContext({extraHTTPHeaders:{'x-forwarded-for':`10.${Math.floor(Math.random()*250)}.${Math.floor(Math.random()*250)}.${Math.floor(Math.random()*250)}`}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));return p};
 const stamp=Date.now();
 const cust=await mk(), fl=await mk(), adm=await mk(), anon=await mk(), other=await mk();
 // anon gates
 for(const u of ['/admin','/admin/projects','/freelancer','/dashboard']){await anon.goto(B+u);ok('anon gated '+u,/\/login/.test(anon.url()))}
 // customer register
 await cust.goto(B+'/register');
 await cust.fill('[name=name]','Cust One');await cust.fill('[name=email]',`c${stamp}@t.com`);await cust.fill('[name=password]','Passw0rd!long');
 await cust.click('form.stack button[type=submit]');await cust.waitForURL(/dashboard/);ok('customer registered',true);
 await cust.goto(B+'/admin');ok('customer blocked from admin',/forbidden/.test(cust.url()));
 // submit project
 await cust.goto(B+'/projects/submit');
 await cust.fill('[name=name]','Cust One');await cust.fill('[name=email]',`c${stamp}@t.com`);await cust.fill('[name=title]','Website for my clinic');
 await cust.selectOption('[name=category]',{index:1});await cust.fill('textarea[name=description]','I need a five page website for my dental clinic with booking via WhatsApp and good SEO.');
 await cust.check('[name=consent]');await cust.click('form.stack button[type=submit]');await cust.waitForURL(/submitted/);
 const ref=new URL(cust.url()).searchParams.get('ref');ok('project submitted '+ref,/^AN-/.test(ref));
 // tracking wrong email
 await anon.goto(`${B}/projects/track?ref=${ref}&email=wrong@x.com`);ok('track wrong email denied',(await anon.content()).includes('No project matches'));
 await anon.goto(`${B}/projects/track?ref=${ref}&email=c${stamp}@t.com`);ok('track right email works',(await anon.content()).includes('Website for my clinic'));
 // freelancer register+apply
 await fl.goto(B+'/register');await fl.fill('[name=name]','Free Lancer');await fl.fill('[name=email]',`f${stamp}@t.com`);await fl.fill('[name=password]','Passw0rd!long');
 await fl.click('form.stack button[type=submit]');await fl.waitForURL(/dashboard/);
 await fl.goto(B+'/become-a-freelancer');
 await fl.fill('[name=headline]','Web developer for clinics');await fl.selectOption('[name=category]',{index:1});
 await fl.fill('[name=about]','I build fast, accessible websites for small healthcare businesses and have done so for six years.');
 await fl.fill('[name=skills]','WordPress, SEO');await fl.fill('[name=experienceYears]','6');await fl.check('[name=consent]');
 await fl.click('form.stack button[type=submit]');await fl.waitForURL(/freelancer/);
 await anon.goto(B+'/freelancers');ok('pending freelancer hidden',!(await anon.content()).includes('Web developer for clinics'));
 // admin login
 await adm.goto(B+'/login');await adm.fill('[name=email]','admin@test.local');await adm.fill('[name=password]','TestAdmin#2026pw');await adm.click('form.stack button[type=submit]');await adm.waitForURL(/dashboard|admin/);
 await adm.goto(B+'/admin/freelancers');await adm.click('button:has-text("Approve")');await adm.waitForTimeout(1200);
 await anon.goto(B+'/freelancers');ok('approved freelancer visible',(await anon.content()).includes('Web developer for clinics'));
 // project flow
 await adm.goto(B+'/admin/projects');await adm.click(`a:has-text("${ref}")`);await adm.waitForURL(/admin\/projects\//);
 const pid=adm.url().split('/').pop();
 for(const s of ['Under review','Approved']){await adm.click(`button:has-text("${s}")`);await adm.waitForTimeout(1200)}
 await adm.selectOption('select[name=freelancerId]',{index:1});await adm.click('button:has-text("Send offer")');await adm.waitForTimeout(1200);
 // invalid transition by forged post is rejected: try completing from Approved
 // freelancer accepts
 await fl.goto(B+'/freelancer');await fl.click('button:has-text("Accept")');await fl.waitForTimeout(1200);
 ok('freelancer sees accepted',(await fl.content()).includes('ACCEPTED'));
 await fl.locator('textarea[name=message]').first().fill('Started work on the homepage');await fl.click('button:has-text("Save update")');await fl.waitForTimeout(1200);
 await fl.locator('textarea[name=message]').last().fill('All pages done');await fl.click('button:has-text("Submit work for review")');await fl.waitForTimeout(1200);
 await adm.goto(B+'/admin/projects/'+pid);ok('status pending review',(await adm.content()).includes('Pending review'));
 await adm.click('button:has-text("Completed")');await adm.waitForTimeout(1200);ok('completed',(await adm.content()).includes('Completed'));
 // customer sees non-internal updates only
 await adm.fill('textarea[name=message]','SECRET internal note');await adm.click('form:has(textarea) button[type=submit]');await adm.waitForTimeout(1200);
 await anon.goto(`${B}/projects/track?ref=${ref}&email=c${stamp}@t.com`);const t=await anon.content();
 ok('internal note hidden from customer',!t.includes('SECRET internal note'));
 // other freelancer cannot touch assignment (role gate)
 await other.goto(B+'/register');await other.fill('[name=name]','Other');await other.fill('[name=email]',`o${stamp}@t.com`);await other.fill('[name=password]','Passw0rd!long');await other.click('form.stack button[type=submit]');await other.waitForURL(/dashboard/);
 await other.goto(B+'/freelancer');ok('non-freelancer blocked',/forbidden/.test(other.url()));
 // login lockout/generic error
 await anon.goto(B+'/login');for(let i=0;i<6;i++){await anon.fill('[name=email]',`c${stamp}@t.com`);await anon.fill('[name=password]','wrongwrong'+i);await anon.click('form.stack button[type=submit]');await anon.waitForTimeout(1200)}
 ok('lockout after repeated failures',(await anon.content()).toLowerCase().match(/locked|too many|try again/)!==null);
 ok('no page errors',errs.length===0);
 console.log(out.join('\n'));if(errs.length)console.log(errs);
 await br.close();
})().catch(e=>{console.log(out.join('\n'));console.log('ERR',e.message.split('\n').slice(0,3).join(' | '));process.exit(1)});
