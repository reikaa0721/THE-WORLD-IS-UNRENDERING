from playwright.sync_api import sync_playwright
import base64,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page();p.on('pageerror',lambda e:print(e,flush=True));p.goto('http://localhost:8000')
 open('cover.jpg','wb').write(base64.b64decode(p.evaluate('poster('+sys.argv[1]+')')))
