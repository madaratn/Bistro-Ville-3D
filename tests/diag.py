import asyncio, re, sys, runpy
sys.path.insert(0,'tests')
s=open('tests/t_bandeau.py',encoding='utf-8').read()
s=re.sub(r"(?m)^R = Resultats\(.*$", lambda m:m.group(0)+'\n_ok=R.ok\ndef _p(n,c,i=""): print("·",n,bool(c),flush=True); return _ok(n,c,i)\nR.ok=_p',s)
s=s.replace("    async def t(k, X=None): await","    ET[id(pg)]=[pg,'debut']\n    async def t(k, X=None):\n        ET[id(pg)][1]=(k,X); await").replace("async def doigt(","ET={}\nasync def doigt(")
assert 'ET[id(pg)][1]' in s
s=s.replace("asyncio.run(main())","""
async def garde():
    t=asyncio.create_task(main())
    d,_=await asyncio.wait([t],timeout=170)
    if not d:
        print('BLOQUÉ',flush=True)
        for x in asyncio.all_tasks():
            for f in x.get_stack():
                if 't_bandeau' in f.f_code.co_filename: print(x.get_name(),f.f_code.co_name,f.f_lineno,{k:v for k,v in f.f_locals.items() if k in('langue','w','x','d','y','i','nom')},flush=True)
        for pg,e in list(ET.values()):
            async def q(c):
                try: return await asyncio.wait_for(pg.evaluate(c),8)
                except BaseException as x: return repr(x)[:80]
            print('ETAT',e,'js',await q('1+1'),'raf',await q("new Promise(r=>requestAnimationFrame(()=>r('oui')))"),'vis',await q("document.visibilityState+' '+document.hasFocus()"),flush=True)
        import os; os._exit(3)
    d.pop().result()
asyncio.run(garde())""")
exec(compile(s,'tests/t_bandeau.py','exec'),{'__name__':'__main__','__file__':'tests/t_bandeau.py'})
