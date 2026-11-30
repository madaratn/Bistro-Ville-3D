import asyncio,json,sys,os
from playwright.async_api import async_playwright
SAVE=os.environ.get('SAVE','/tmp/aud/save98.json'); OUT=sys.argv[2]; JS=open(sys.argv[1]).read()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=await b.new_context(viewport={'width':360,'height':684},device_scale_factor=1,has_touch=True,is_mobile=True)
    pg=await ctx.new_page()
    sv=open(SAVE).read() if SAVE!='none' else None
    await pg.add_init_script("if(!sessionStorage.getItem('x')){ localStorage.clear(); "+os.environ.get('LS','')+" localStorage.setItem('bv_lite','1'); "+("localStorage.setItem('bistroville_v2',%s);"%json.dumps(sv) if sv else "")+" sessionStorage.setItem('x','1'); }")
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    await pg.goto('file:///tmp/dbg.html'); await pg.wait_for_timeout(7000)
    r=await pg.evaluate("c=>window.__dbg(c)",JS)
    open(OUT,'w').write(r if isinstance(r,str) else json.dumps(r))
    print('errors:',errs[:5])
    await b.close()
asyncio.run(main())
