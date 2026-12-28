import re,subprocess,json,concurrent.futures as c
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36'
def g(u):
    return subprocess.run(['curl','-sL','-m','25','-A',UA,'-H','Accept-Language: es','-b','CONSENT=YES+1; SOCS=CAI',u],capture_output=True,text=True,errors='replace').stdout
h=g('https://www.youtube.com/channel/UCAby1YLHwi4rip03T3-llJA/shorts')
for m in re.finditer(r'"accessibilityText":"((?:[^"\\]|\\.)*)"',h): print('YT',m[1][:150])
T='7722839748087139617 7722947891391728929 7723210571369188647 7723318815307648295 7723582071439953191 7723644300680023329 7723691008399035687 7723953019666091297 7724014981582261537 7724061881324916007 7724387111779962145 7724432327643876641'.split()
def t(i):
    h=g('https://www.tiktok.com/@usadatum/video/'+i)
    f=lambda k:(re.search('"%s":"?(\\d+)'%k,h) or [None,'?'])[1]
    d=(re.search(r'"desc":"((?:[^"\\]|\\.)*)"',h) or [None,'?'])[1]
    return i,len(h),f('playCount'),f('diggCount'),f('commentCount'),f('shareCount'),d[:50]
with c.ThreadPoolExecutor(4) as e:
    for x in e.map(t,T): print('TT',*x,sep=' | ')
