from playwright.sync_api import sync_playwright
import base64,sys,subprocess,time
H=int(sys.argv[1]); fps=int(sys.argv[2])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page();p.on('pageerror',lambda e:print(e,flush=True));p.goto('http://localhost:8000')
 if fps:
  out=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate',str(fps),'-i','pipe:0','-i','score.m4a','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart','film.mp4'],stdin=subprocess.PIPE)
 start=time.time()
 for i in range(150*fps if fps else len(sys.argv)-3):
  t=i/fps if fps else float(sys.argv[i+3])
  data=base64.b64decode(p.evaluate(f'frame({t},{H})'))
  if fps:out.stdin.write(data)
  else:open('/tmp/f%g.jpg'%t,'wb').write(data)
  if i%25==0:print(i,time.time()-start,flush=True)
 if fps:out.stdin.close();assert out.wait()==0
 print(time.time()-start)
