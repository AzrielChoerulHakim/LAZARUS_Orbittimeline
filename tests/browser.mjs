import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const url=process.env.PUBLIC_URL||'http://orbit.test/'
async function serve(page){
 if(process.env.PUBLIC_URL)return
 await page.route(url+'**',route=>{
   const path=new URL(route.request().url()).pathname.slice(1)||'index.html'
   return /^(index.html|src\/[\w.-]+)$/.test(path)?route.fulfill({path:path==='index.html'?'dist/index.html':path}):route.abort()
 })
 if(process.env.OFFLINE)await page.route('https://**',r=>r.abort())
}
const b=await chromium.launch(process.env.QA_BROWSER?{executablePath:process.env.QA_BROWSER,args:(await import('@sparticuz/chromium')).default.args}:{args:['--enable-unsafe-swiftshader']})
try{
 await mkdir('proof',{recursive:true})
 const p=await b.newPage()
 const errors=[]
 p.on('console',msg=>{if(msg.text().includes('Shader Error'))errors.push(msg.text())})
 p.on('pageerror',e=>errors.push(e.message))
 await serve(p)
 await p.goto(url)
 await p.waitForFunction(()=>document.querySelector('canvas')?.dataset.calls>0,null,{timeout:90000})
 console.log('Loaded',await p.title())
 await p.waitForFunction(()=>document.documentElement.classList.contains('live'),null,{timeout:90000})
 await p.addStyleTag({content:'html{scroll-behavior:auto}'})
 assert.equal(await p.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(8, 11, 16)')
 await p.evaluate(()=>document.fonts.ready)
 assert.ok(await p.evaluate(()=>document.fonts.check('500 40px "Bodoni Moda"')))
 const stops=p.locator('[data-step]')
 assert.equal(await stops.count(),12)
 for(const [width,height] of [[1440,900],[390,844],[320,640],[640,820],[768,1024],[1024,768],[844,390],[1920,1080]]){
   await p.setViewportSize({width,height})
   for(let j=0;j<12;j++){
     if(process.env.QUICK&&j!==2&&j!==3)continue
     await stops.nth(j).evaluate(e=>e.scrollIntoView())
     await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
     if([320,390,1440].includes(width)||j===2)await p.screenshot({timeout:120000,path:'proof/'+width+'-'+j+'.png'})
   }
   assert.ok(await p.locator('h1').evaluate(h=>h.clientHeight<2.2*parseFloat(getComputedStyle(h).lineHeight)), 'Title wraps beyond two lines at '+width)
   console.log('Rendered',width)
 }
 await stops.nth(0).evaluate(e=>e.scrollIntoView())
 await p.waitForFunction(()=>document.querySelector('#count').textContent==='I / VII')
 console.log('Render metrics',await p.locator('canvas').evaluate(c=>({...c.dataset})))
 assert.ok(await p.locator('canvas').evaluate(c=>Number(c.dataset.triangles)>1000))
 await p.locator('summary').click()
 await p.keyboard.press('Escape')
 assert.equal(await p.locator('details').getAttribute('open'),null)
 await p.locator('summary').click()
 await p.locator('nav a').nth(2).click()
 await p.waitForURL('**/#the-discovery')
 await p.waitForFunction(()=>document.querySelector('#count').textContent==='III / VII')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.locator('.still').first().waitFor()
 await p.setViewportSize({width:320,height:640})
 await p.addStyleTag({content:'html{font-size:200%}'})
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320)
 assert.deepEqual(errors,[])
 await p.setContent('<iframe src="'+url+'?embed=1"></iframe>')
 await p.frameLocator('iframe').locator('main').waitFor()
 assert.equal(await p.frameLocator('iframe').locator('footer').isVisible(),false)
 const plain=await b.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}})
 await serve(plain)
 await plain.goto(url+'#fragment-collapse')
 assert.ok(await plain.locator('#fragment-collapse .still').isVisible())
 console.log('Interaction and fallback checks passed')
}finally{await b.close()}