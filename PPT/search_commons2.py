import requests, os
S=requests.Session(); S.headers.update({"User-Agent":"PPTResearch/1.0 (educational presentation)"})
queries = ["Agbogbloshie electronic waste","e-waste dump","discarded mobile phones","electronic circuit board waste","phone repair technician","smartphone factory workers","electronics recycling"]
for q in queries:
    params={"action":"query","format":"json","generator":"search","gsrsearch":f"filetype:bitmap {q}","gsrnamespace":6,"gsrlimit":8,"prop":"imageinfo","iiprop":"url|extmetadata","iiurlwidth":1200}
    r=S.get("https://commons.wikimedia.org/w/api.php",params=params,timeout=40)
    print("\n###",q,r.status_code)
    d=r.json()
    for pid,p in d.get("query",{}).get("pages",{}).items():
        ii=p["imageinfo"][0]
        print(pid, p["title"][:100], "|", ii["thumburl"][:140])
