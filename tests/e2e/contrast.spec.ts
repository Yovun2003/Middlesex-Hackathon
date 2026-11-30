import {test,expect} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
test('text has readable contrast across resident and staff screens',async({page},info)=>{
 await page.emulateMedia({reducedMotion:'reduce'})
 const failures:unknown[]=[]
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:1000})
  for(const [role,route] of [['resident','/'],['resident','/#/user'],['resident','/#/map'],['resident','/#help'],['coordinator','/#/coordinator'],['crew','/#/workers'],['driver','/#/workers']]){
   await page.goto('/')
   await page.request.post('/api/demo-login',{data:{role}})
   await page.goto(route)
   await page.reload()
   await expect(page.locator('.world-app')).not.toContainText('A different account is required')
   await expect(page.locator('.demo-roles')).toBeVisible()
   const audit=await new AxeBuilder({page}).withRules(['color-contrast']).analyze()
   if(audit.violations.length)failures.push({width,role,route,nodes:audit.violations.flatMap(v=>v.nodes.map(n=>({target:n.target,reason:n.failureSummary})))})
   if(route==='/')await page.screenshot({path:info.outputPath(`home-${width}.png`)})
  }
 }
 expect(failures).toEqual([])
})
