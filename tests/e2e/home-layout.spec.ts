import {test,expect} from '@playwright/test'
test('home actions fit the viewport without the redundant banner',async({page},info)=>{
 for(const [width,height] of [[1470,800],[1440,900],[1024,768],[390,844],[390,667]]){
  await page.setViewportSize({width,height})
  await page.goto('/')
  await expect(page.getByRole('button',{name:'Report a water issue',exact:true})).toBeVisible()
  await expect(page.locator('.environment-note')).toHaveCount(0)
  const intro=await page.locator('.cinematic-intro').boundingBox()
  expect(intro!.y).toBeGreaterThanOrEqual(width>900?80:104)
  expect(intro!.y+intro!.height).toBeLessThanOrEqual(height)
  for(const name of ['Report a water issue','Track my reports','View water problems map']){
   const box=await page.locator('.cinematic-intro').getByRole(name.startsWith('View')?'link':'button',{name,exact:true}).boundingBox()
   expect(box!.y+box!.height).toBeLessThanOrEqual(height)
   expect(box!.x+box!.width).toBeLessThanOrEqual(width)
  }
  await page.screenshot({path:info.outputPath(`home-${width}-${height}.png`)})
 }
})
