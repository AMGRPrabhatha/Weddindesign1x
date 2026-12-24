import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
await mkdir('.qa',{recursive:true})
const url='http://127.0.0.1:4188'
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const desktop={viewport:{width:1440,height:810},deviceScaleFactor:1}
const mobile={viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true}
const hash=b=>createHash('sha256').update(b).digest('hex')
async function watch(page){
 await page.addInitScript(()=>{
  window.loadObservations=[]
  const observe=()=>{
   const intro=document.querySelector('.intro');if(!intro)return;
   const canvas=intro.querySelector('canvas')
   const state={status:intro.getAttribute('data-scene-status'),renderer:intro.getAttribute('data-renderer'),fallback:!!intro.querySelector('.fallback'),canvasVisible:!!canvas&&getComputedStyle(canvas).visibility==='visible'}
   const before=window.loadObservations.at(-1)
   if(JSON.stringify(state)!==JSON.stringify(before))window.loadObservations.push(state)
  }
  new MutationObserver(observe).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['data-scene-status','data-renderer','data-loading','aria-busy','class','style']})
 })
}
async function ready(page){await page.getByRole('button',{name:'Tap to open invitation'}).waitFor({timeout:24000});assert.equal(await page.locator('.intro').getAttribute('data-scene-status'),'ready');assert.equal(await page.locator('.intro').getAttribute('data-renderer'),'webgl');assert.equal(await page.locator('.fallback').count(),0);assert.equal(await page.locator('.scene-load-status').count(),0);assert.ok(await page.locator('canvas').isVisible())}
async function clean(page){const states=await page.evaluate(()=>window.loadObservations);assert.ok(states.length);assert.equal(states.some(s=>s.renderer==='webgl'&&s.fallback),false,JSON.stringify(states));assert.equal(states.some(s=>s.status==='loading'&&s.canvasVisible),false,JSON.stringify(states));assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);return states}
try{
 for(const [label,viewport] of [['desktop',desktop],['mobile',mobile]]){
  for(const delay of [0,1800]){
   const p=await browser.newPage(viewport);p.setDefaultTimeout(25000);await watch(p)
   if(delay){
    await p.route(/StationeryScene-.*\.js/,async r=>{await new Promise(resolve=>setTimeout(resolve,delay));await r.continue()})
    await p.route('**/wedding-royal-walk-poster.jpg',async r=>{await new Promise(resolve=>setTimeout(resolve,700));await r.continue()})
   }
   await p.goto(url+'/',{waitUntil:'domcontentloaded'})
   if(delay){
    await p.locator('.scene-load-status').waitFor()
    assert.equal(await p.locator('.fallback').count(),0)
    assert.equal(await p.locator('.royal-seal-target').isVisible(),false)
    await p.screenshot({path:'.qa/load-'+label+'-waiting.png',scale:'css'})
   }
   await ready(p)
   const observations=await clean(p)
   const prefix='.qa/load-'+label+'-'+(delay?'slow':'normal')
   const first=await p.screenshot({path:prefix+'-ready.png',scale:'css'})
   await p.waitForTimeout(500)
   const settled=await p.screenshot({path:prefix+'-settled.png',scale:'css'})
   assert.equal(hash(first),hash(settled),'first exposed complete frame differs from settled view')
   console.log(label,delay?'bundle+poster delay':'cold normal','stable rendered first frame',JSON.stringify(observations))
   if(delay){await p.getByRole('button',{name:'Silk Garden'}).click();await ready(p);await clean(p);assert.equal(await p.locator('.app').getAttribute('data-theme'),'silk');await p.getByRole('button',{name:'Royal Letter'}).click();await ready(p);await clean(p)}
   await p.close()
  }
 }
 const slow=await browser.newPage(mobile);await watch(slow)
 await slow.route(/StationeryScene-.*\.js/,async r=>{await new Promise(resolve=>setTimeout(resolve,10500));await r.continue()})
 await slow.goto(url+'/',{waitUntil:'domcontentloaded'});await slow.locator('.scene-load-status').waitFor();assert.equal(await slow.locator('.fallback').count(),0)
 await slow.locator('.intro[data-renderer=css]').waitFor({timeout:15000});assert.ok(await slow.locator('.fallback').isVisible());assert.equal(await slow.locator('.scene-load-status').count(),0);await slow.waitForTimeout(2300);assert.equal(await slow.locator('.intro').getAttribute('data-renderer'),'css');assert.equal(await slow.locator('canvas').count(),0)
 await slow.getByRole('button',{name:'Tap to open invitation'}).click();await slow.locator('[data-state=revealed]').waitFor({timeout:12000})
 console.log('slow-timeout: permanent CSS fallback, no late swap, usable reveal');await slow.close()
 const reject=await browser.newPage(mobile);await watch(reject);await reject.route(/StationeryScene-.*\.js/,r=>r.abort());await reject.goto(url+'/',{waitUntil:'domcontentloaded'});await reject.locator('.intro[data-renderer=css]').waitFor();assert.ok(await reject.locator('.fallback').isVisible());assert.equal(await reject.locator('.scene-load-status').count(),0);await reject.getByRole('button',{name:'Tap to open invitation'}).click();await reject.locator('[data-state=revealed]').waitFor({timeout:12000});console.log('scene chunk rejection: usable CSS fallback');await reject.close()
}finally{await browser.close()}
