from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(ignore_https_errors=True)
 p.on('pageerror',lambda e:print(e,flush=True))
 p.goto(sys.argv[1],timeout=60000)
 p.wait_for_function('typeof frame=="function"')
 print(p.evaluate('a.duration'), flush=True)
 p.click('#watch');p.wait_for_function('a.currentTime>1')
 p.evaluate('a.pause()')
 p.mouse.move(500,650);p.locator('#res').select_option('540p')
 p.locator('#seek').evaluate('(s)=>{s.value=76;s.dispatchEvent(new Event("input"))}')
 p.wait_for_function('Math.abs(a.currentTime-76)<.1')
 p.click('#lab')
 assert p.locator('aside input').count()==4
 for e in p.locator('aside input').all():e.evaluate('(s)=>{s.value=31;s.dispatchEvent(new Event("input"))}')
 p.click('#full')
 p.wait_for_function('!!document.fullscreenElement')
 print(p.evaluate('[a.currentTime,c.height,c.getContext("webgl2").getError()]'),flush=True)
 p.screenshot(path='/tmp/live.jpg')
