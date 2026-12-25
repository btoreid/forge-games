// Tester lagret runde fra før overlever nye spørsmål
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:360,height:640},hasTouch:true,isMobile:true});
await c.addInitScript(()=>{localStorage['forge100.v1']??=JSON.stringify({n:5,mode:'each',players:[{id:'a',name:'Anna'}],qs:['Hvor mange ribbein har et menneske vanligvis?','Hvor mange meter langt er Gokstadskipet, avrundet?','Et omskrevet spørsmål?'],used:[],qb:{'Et omskrevet spørsmål?':{q:'Et omskrevet spørsmål?',a:8,n:'',c:'Dyr',g:'dyr',l:1}},phase:'ask',i:0,g:{a:{0:20}}})});
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:8123/#forge-100');await p.waitForTimeout(600);console.log((await p.locator('#nhApp').innerText()).replace(/\n+/g,' ').slice(0,160));
console.log(await p.evaluate(()=>{const s=JSON.parse(localStorage['forge100.v1']);return JSON.stringify([s.phase,s.i,s.qs,s.g])}));
for(let k=0;k<3;k++){if(k){for(const x of '20')await p.tap(`#nh [data-k="${x}"]`);await p.waitForTimeout(200)}await p.tap('#nh .go');await p.waitForTimeout(550);console.log(k,await p.locator('#nh .big').innerText());await p.tap('#nh .go');await p.waitForTimeout(550)}
console.log(await p.locator('.rank').first().innerText());await b.close()})().catch(e=>{console.log(e.message);process.exit(1)})
