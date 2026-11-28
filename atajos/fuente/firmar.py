import plistlib,json,sys,urllib.request
src,dst,name=sys.argv[1:4]
p=plistlib.load(open(src,'rb'))
xml=plistlib.dumps(p,fmt=plistlib.FMT_XML).decode()
assert 'github_pat' not in xml and 'ghp_' not in xml
req=urllib.request.Request("https://hubsign.routinehub.services/sign",data=json.dumps({"shortcutName":name,"shortcut":xml}).encode(),headers={"Content-Type":"application/json","User-Agent":"cherri/2.0"})
r=urllib.request.urlopen(req,timeout=60)
b=r.read()
print(r.status,r.headers.get('Content-Type'),len(b),b[:4])
assert b[:4]==b'AEA1'
open(dst,'wb').write(b)
