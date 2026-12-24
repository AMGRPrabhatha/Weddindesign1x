import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
await mkdir('.qa/editorial',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,headless:true,args:['--no-sandbox','--disable-gpu','--disable-webgl']})
const url='http://127.0.0.1:4188'
const sections=['.welcome','.countdown','.gallery','.story','.schedule','.venue','.details','.rsvp','.invitation-footer']
try{
 for(const theme of ['royal','silk']){
  for(const width of [320,390,430,768,1440]){
   const p=await browser.newPage({viewport:{width,height:844},deviceScaleFactor:width<=430?3:1,isMobile:width<=430,hasTouch:width<=430,reducedMotion:'reduce',acceptDownloads:true})
   const errors=[];p.on('pageerror',e=>errors.push(String(e)))
   await p.goto(url+'/?renderer=css&theme='+theme);await p.getByRole('button',{name:'Tap to open invitation'}).press('Enter');await p.locator('[data-state=revealed]').waitFor()
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
   const observed=await p.locator(sections.join(',')).evaluateAll(nodes=>nodes.map(e=>({background:getComputedStyle(e).backgroundColor,width:e.getBoundingClientRect().width,scrollWidth:e.scrollWidth})))
   assert.equal(observed.length,9);for(const s of observed){assert.equal(s.background,'rgb(255, 255, 255)');assert.ok(s.scrollWidth<=Math.ceil(s.width)+1)}
   const fields=await p.locator('#rsvp input:not([type=radio]), #rsvp select, #rsvp textarea').evaluateAll(es=>es.map(e=>({font:getComputedStyle(e).fontSize,height:e.getBoundingClientRect().height})));for(const f of fields){assert.ok(parseFloat(f.font)>=16);assert.ok(f.height>=44)}
   if(theme==='royal'&&(width===390||width===1440)){
    for(const sel of sections){const el=p.locator(sel);await el.scrollIntoViewIfNeeded();await el.locator('img').evaluateAll(es=>Promise.all(es.map(async e=>{try{await e.decode()}catch{}})));await el.screenshot({path:'.qa/editorial/'+width+'-'+sel.substring(1)+'.png',scale:'css'})}
    await p.locator('.guest-shortcuts a[href="#schedule"]').click();assert.ok(await p.evaluate(()=>location.hash==='#schedule'))
    await p.locator('.guest-shortcuts a[href="#venue"]').click();assert.equal(await p.locator('.venue-actions a').getAttribute('href'),'https://www.google.com/maps/search/?api=1&query=Colombo%2C+Sri+Lanka')
    const d=p.waitForEvent('download');await p.getByRole('button',{name:'Add to calendar'}).click();assert.equal((await d).suggestedFilename(),'wedding-invitation-demo.ics')
    if(width===390){const next=p.getByRole('button',{name:'Scroll gallery right'});await next.click();await p.waitForFunction(()=>document.querySelector('.gallery-track').scrollLeft>4&&!document.querySelector('[aria-label="Scroll gallery left"]').disabled);await p.getByRole('button',{name:'Scroll gallery left'}).click();await p.waitForFunction(()=>document.querySelector('.gallery-track').scrollLeft<4)}
    await p.getByRole('button',{name:'View A place to gather'}).click();assert.ok(await p.locator('dialog[open]').isVisible());await p.getByRole('button',{name:'Next'}).click();assert.ok(await p.locator('dialog[open] img').getAttribute('alt'));await p.keyboard.press('Escape');assert.equal(await p.locator('dialog[open]').count(),0)
    await p.locator('.guest-shortcuts a[href="#rsvp"]').click();await p.getByRole('button',{name:'Preview response'}).click();assert.ok(await p.getByText('Enter a name of 2–120 characters.').isVisible());await p.getByLabel('Guest name').fill('Amara Perera');await p.getByText('Joyfully accept',{exact:true}).click();await p.getByLabel('Number of guests').selectOption('2');await p.getByRole('button',{name:'Preview response'}).click();await p.getByText('Demo only: acceptance validated.',{exact:false}).waitFor()
    await p.getByText('Regretfully decline',{exact:true}).click();assert.equal(await p.getByLabel('Number of guests').count(),0);await p.getByRole('button',{name:'Preview response'}).click();await p.getByText('Demo only: decline validated.',{exact:false}).waitFor()
    assert.deepEqual(errors,[]);console.log(width,'Royal: all 8 white section screenshots + quick links, map, ICS, gallery scroll/dialog, invalid/accept/decline RSVP passed')
   }
   assert.deepEqual(errors,[]);console.log(theme,width,'white backgrounds, responsive sections and 16px fields verified');await p.close()
  }
 }
}finally{await browser.close()}
