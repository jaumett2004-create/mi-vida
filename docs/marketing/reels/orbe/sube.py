# ejecuta la última orden de subida que devolvió vidIQ para un uploadId
import sys,json,subprocess
U=sys.argv[1];c=None
def walk(o):
    global c
    if isinstance(o,dict):
        for v in o.values():walk(v)
    elif isinstance(o,list):
        for v in o:walk(v)
    elif isinstance(o,str) and U in o and '"command"' in o:
        try:
            j=json.loads(o)
            if j.get('uploadId')==U:c=j['command']
        except Exception:pass
for l in open('/root/.claude/projects/-home-user-mi-vida/41396ef0-9e0f-5da1-b988-f970558eca3c.jsonl'):
    if U in l:walk(json.loads(l))
r=subprocess.run(['bash','-c',c],capture_output=True,text=True);print(r.returncode,r.stdout[-300:],r.stderr[-300:])
