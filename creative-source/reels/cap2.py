import shutil,sys,subprocess
from playwright.sync_api import sync_playwright
reel,mode=sys.argv[1],sys.argv[2]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('chromium'))
    pg=b.new_page(viewport={'width':1080,'height':1920})
    pg.goto(f'file:///tmp/reels-build/reel2.html?reel={reel}');pg.wait_for_timeout(600);pg.evaluate('document.fonts.ready')
    dur=pg.evaluate('DUR'); tag=reel.replace('&','_').replace('=','')
    if mode=='stills':
        for t in sys.argv[3].split(','):
            pg.evaluate(f'render({t})');pg.screenshot(path=f'/tmp/reels-build/s_{tag}_{t}.png')
    else:
        n=round(dur*30); out=sys.argv[3]
        ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-f','lavfi','-i','anullsrc=r=48000:cl=stereo',
          '-map','0:v','-map','1:a','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','-r','30','-c:a','libfdk_aac','-b:a','128k','-t',str(dur),'-movflags','+faststart',out],stdin=subprocess.PIPE)
        for i in range(n):
            pg.evaluate(f'render({i/30})'); ff.stdin.write(pg.screenshot(type='png'))
        ff.stdin.close();ff.wait()
    b.close()
