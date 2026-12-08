"""Render editable HTML/CSS to PNG; no existing raster creative is loaded."""
import argparse, asyncio, base64, json
from pathlib import Path
import requests
from playwright.async_api import async_playwright
ROOT = Path(__file__).resolve().parents[2]
async def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--out', default='/tmp/teamup-creatives')
    parser.add_argument('--carousel-only', action='store_true')
    parser.add_argument('--profile-steps-only', action='store_true')
    parser.add_argument('--teammate-steps-only', action='store_true')
    parser.add_argument('--asset-origin', default='http://localhost:8080')
    args=parser.parse_args(); output=Path(args.out); output.mkdir(parents=True,exist_ok=True)
    rules=[]
    for pointer in sorted((ROOT/'src/assets/creative-fonts').glob('*.asset.json')):
        asset=json.loads(pointer.read_text()); response=requests.get(args.asset_origin+asset['url']); response.raise_for_status()
        family='Bebas' if asset['original_filename'].startswith('Bebas') else 'Barlow'
        weight=next((w for name,w in [('ExtraBold',800),('SemiBold',600),('Bold',700),('Medium',500)] if name in asset['original_filename']),400)
        data=base64.b64encode(response.content).decode()
        rules.append(f'@font-face{{font-family:{family};font-weight:{weight};src:url(data:font/ttf;base64,{data})}}')
    for label, filename in [('white','logo_final.svg.asset.json'),('dark','logo_final_dark_lime.svg.asset.json')]:
        asset=json.loads((ROOT/'src/assets/instagram'/filename).read_text())
        response=requests.get(args.asset_origin+asset['url']); response.raise_for_status()
        data=base64.b64encode(response.content).decode()
        rules.append(f':root{{--logo-{label}:url("data:image/svg+xml;base64,{data}")}}')
    async with async_playwright() as p:
        browser=await p.chromium.launch(headless=True)
        page=await browser.new_page(viewport={'width':1080,'height':1350},device_scale_factor=1)
        items=[('carousel_'+str(i).zfill(2)+'_v11',ROOT/'creative-source/carousel/index.html',f'?slide={i}',1350) for i in range(1,7)]
        if args.teammate_steps_only:
            items=[(f'teammate_carousel_{i+1:02d}_v2',ROOT/'creative-source/profile-steps/index.html',f'?series=teammates&step={i}',1350) for i in range(5)]
        elif args.profile_steps_only:
            items=[(f'profile_steps_carousel_{i+1:02d}_v8',ROOT/'creative-source/profile-steps/index.html',f'?step={i}',1350) for i in range(1,4)]
        elif not args.carousel_only: items += [(name+'_v8',ROOT/'creative-source/instagram/index.html','?creative='+name,1920 if name.startswith('story') else 1350) for name in ['post_introducing','post_how_it_works','post_built_by_athletes','story_teammates_wanted','story_ticket_available']]
        for name,template,query,height in items:
            await page.set_viewport_size({'width':1080,'height':height})
            await page.goto(template.as_uri()+query)
            await page.add_style_tag(content='\n'.join(rules)); await page.evaluate('document.fonts.ready')
            errors=await page.evaluate('''() => [...document.querySelectorAll('.heading h1,.hook h1,.hook h2,.closing h1,.handle,.step-title,.step-title h1')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)''')
            if errors: raise RuntimeError(f'{name}: overflow {errors}')
            await page.screenshot(path=str(output/(name+'.png')))
            print(name, '1080x'+str(height))
        await browser.close()
if __name__=='__main__': asyncio.run(main())
