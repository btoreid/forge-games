// Tester at spilleren velger hvilke kategorier forsiden viser, at valget huskes, og at dagens oppgaver er borte
const {chromium}=require('playwright');const D=process.cwd()+'/';(async()=>{const b=await chromium.launch();const err=[];const krev=(t,v)=>{console.log(v?'ja ':'NEI',t);if(!v)throw Error(t)};
for(const[w,h]of[[320,568],[360,640],[412,915]]){const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,serviceWorkers:'block'});c.setDefaultTimeout(7000);const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));
await p.addInitScript(()=>{localStorage['forgegames.favs']??='["march"]';localStorage['forgegames.dag']??='{"2026-12-26":{"duko":"3:12"}}';localStorage['forgegames.filter']??='action'});
await p.goto(process.env.URL||'http://localhost:8123/');await p.waitForSelector('#hub .tile:visible');const ser=g=>p.locator(`#hub .tile[data-go=${g}]`).isVisible(),knapp=k=>p.locator(`.filter [data-k="${k}"]`).isVisible(),av=k=>p.click(`#katListe [data-k="${k}"]`);
krev(w+': ingen dagens oppgaver',!await p.locator('#dag,[data-dag]').count()&&!/dagens oppgaver/i.test(await p.innerText('#hub')));
const r=await p.locator('.velg').boundingBox();krev('knappen er synlig uten å sveipe',r.x>=0&&r.x+r.width<=w&&r.height>=44);await p.click('.velg');
krev('seks kategorier, og kortet får plass',await p.locator('#katListe .sw').count()===6&&await p.evaluate(()=>{const k=document.querySelector('#katSetOv .card').getBoundingClientRect();return k.top>=0&&k.bottom<=innerHeight&&document.documentElement.scrollWidth<=innerWidth}));await p.screenshot({path:D+`kategori-${w}.png`});
await av('action');await av('barn');await av('sammen');await p.click('#katFerdig');
krev('valgt kategori som skrus av, gir Alle',await p.getAttribute('.filter [data-k=""]','aria-pressed')==='true');krev('knappene er borte',!await knapp('action')&&!await knapp('barn')&&await p.locator('.tvk').isHidden()&&await knapp('hjerne'));
krev('spillene er borte',!await ser('frost')&&await ser('hundre')&&!await ser('art'));krev('favoritt vises alltid',await ser('march'));krev('spill i to kategorier står igjen',await ser('slide')&&await ser('shapes'));
await p.screenshot({path:D+`kategori-hub-${w}.png`});await p.reload();await p.waitForSelector('#hub .tile:visible');krev('valget huskes',!await ser('frost')&&await ser('duko')&&!await knapp('barn'));
await p.click('.velg');await av('kort');await av('quiz');krev('den siste kan ikke skrus av',await p.locator('#katListe [data-k=hjerne]').isDisabled());for(const k of['action','barn','sammen','kort','quiz'])await av(k);await p.keyboard.press('Escape');krev('Escape lukker',await p.locator('#katSetOv').isHidden());
krev('alt er tilbake',await ser('frost')&&await ser('hundre')&&await ser('art')&&await p.locator('.barn [data-go=shapes]').count()===1);await c.close()}
if(err.length)throw Error(err);await b.close()})().catch(e=>{console.log('STOPP',e.message.slice(0,500));process.exit(1)})
