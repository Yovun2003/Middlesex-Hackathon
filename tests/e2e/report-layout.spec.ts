import {test,expect} from '@playwright/test'

test('reports have one visible scrolling panel from home and resident entry points',async({page},info)=>{
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('/')
 await page.request.post('/api/demo-login',{data:{role:'resident'}})
 for(const [width,height] of [[390,844],[930,900],[1440,1000]]){
  await page.setViewportSize({width,height})
  for(const entry of ['home','workspace']){
   await page.goto(entry==='home'?'/':'/#/user')
   if(entry==='home'){
    await page.getByRole('button',{name:'Report a water issue',exact:true}).click()
    await page.getByRole('button',{name:'No water',exact:true}).click()
   }else await page.getByRole('button',{name:'Continue shortage report',exact:true}).click()
   const dialog=page.locator('dialog[open]')
   await expect(dialog).toBeVisible()
   await expect(page.locator('.persistent-world')).toBeVisible()
   await dialog.getByRole('combobox',{name:'What are you experiencing?',exact:true}).selectOption('Low pressure')
   await expect(page.locator('[data-world-canvas]')).toHaveAttribute('data-xray-flow','low')
   const scene=await page.locator('.persistent-world').boundingBox()
   const form=await dialog.boundingBox()
   expect(scene!.x>=form!.x+form!.width-1 || scene!.y+scene!.height<=form!.y+1).toBe(true)
   await expect(page.locator('.task-scroll')).toBeHidden()
   await expect(page.locator('.home-drawer-close')).toHaveCount(0)
   const rect=await dialog.boundingBox();expect(rect).not.toBeNull()
   expect(rect!.x).toBeGreaterThanOrEqual(-1);expect(rect!.x+rect!.width).toBeLessThanOrEqual(width+1)
   expect(rect!.y).toBeGreaterThanOrEqual(0);expect(rect!.y+rect!.height).toBeLessThanOrEqual(height+1)
   await dialog.getByRole('combobox',{name:'How long?',exact:true}).focus()
   const review=dialog.getByRole('button',{name:'Review report',exact:true})
   await review.scrollIntoViewIfNeeded()
   const button=await review.boundingBox();expect(button!.y+button!.height).toBeLessThanOrEqual(height)
   expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true)
   if(entry==='home')await page.screenshot({path:info.outputPath(`report-${width}.png`)})
   await dialog.getByRole('button',{name:'Close dialog',exact:true}).click()
   await expect(page.locator('.task-scroll')).toBeVisible()
  }
 }
})
