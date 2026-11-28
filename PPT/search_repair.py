import requests
S=requests.Session(); S.headers.update({"User-Agent":"PPTResearch/1.0 (contact: educational)"})
q="Repair Lab"
params={"action":"query","format":"json","generator":"search","gsrsearch":f"filetype:bitmap {q}","gsrnamespace":6,"gsrlimit":10,"prop":"imageinfo","iiprop":"url|extmetadata","iiurlwidth":1200}
r=S.get("https://commons.wikimedia.org/w/api.php",params=params,timeout=40)
print(r.status_code, r.text[:200])
d=r.json()
for pid,p in d.get("query",{}).get("pages",{}).items():
    ii=p["imageinfo"][0]; print(pid, p["title"][:100], "|", ii["thumburl"][:160])
