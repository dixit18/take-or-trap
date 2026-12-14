from playwright.sync_api import sync_playwright
from pathlib import Path
import json,zipfile
import tempfile
temp=Path(tempfile.mkdtemp())
with sync_playwright() as w:
 b=w.chromium.launch(channel='msedge')
 def page(link,width=390,height=844):
  p=b.new_page(viewport={'width':width,'height':height})
  p.on('pageerror',lambda e: print('ERROR',e))
  p.set_default_timeout(3500)
  p.goto(Path('docs/index.html').resolve().as_uri()+'#'+link)
  return p
 p=page('classic',1200,630)
 p.wait_for_timeout(400)
 p.screenshot(path=temp/'cover.png')
 print(p.evaluate('db.length'))
 p.set_viewport_size({'width':360,'height':720})
 p.locator('#theme').click()
 p.wait_for_timeout(400)
 p.screenshot(path=temp/'night.png')
 p.locator('#trap').click()
 p.locator('.line button').last.click()
 p.locator('#next').click()
 p.reload()
 assert p.locator('#count').inner_text()=='02 / 10'
 p.locator('#mode').click()
 p.locator('#mblitz').click()
 p.wait_for_timeout(300)
 p.evaluate('active=performance.now()-46000')
 p.wait_for_selector('#restart')
 p.locator('#restart').click()
 assert p.locator('#clock').is_visible()
 p=page('duel-765')
 q=page('duel-765')
 assert p.evaluate('run.ids')==q.evaluate('run.ids')
 t=page('p-31')
 assert t.evaluate('run.ids')==[31]
 print('share and clock ok')
 p=page('daily')
 print(p.evaluate('run.ids'))
 print(p.evaluate("""()=>{
 data.sound=false
 for(let i=0;i<db.length;i++){
 run={ids:[i],hits:[],at:0};render()
 choose(db[i][3]);$('replay').click()
 if(phase!=='result'||score()!==1)throw Error(i)
 }
 enter('classic',true)
 for(let i=0;i<10;i++){choose(db[i][3]);$('replay').click();$('next').click()}
 return $('body').innerText
 }"""))
 p.locator('.recap button').first.click()
 p.locator('#back').click()
 p.screenshot(path=temp/'won.png')
 b.close()
