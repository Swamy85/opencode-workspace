import requests, json, os, re
S=requests.Session(); S.headers.update({"User-Agent":"PPTResearch/1.0 (educational presentation)"})
queries = ["electronic waste heap","smartphone repair","electronics factory assembly line","shipping containers port","tax calculator money","smartphone store customers","semiconductor wafer","lithium battery mining","data center servers","smartphone unboxing"]
os.makedirs('assets/commons', exist_ok=True)
for q in queries:
    params={"action":"query","format":"json","generator":"search","gsrsearch":f"filetype:bitmap {q}","gsrnamespace":6,"gsrlimit":6,"prop":"imageinfo","iiprop":"url|extmetadata","iiurlwidth":1200}
    r=S.get("https://commons.wikimedia.org/w/api.php",params=params,timeout=40)
    print("\n###",q,r.status_code)
    d=r.json()
    for i,(pid,p) in enumerate(d.get("query",{}).get("pages",{}).items()):
        ii=p["imageinfo"][0]
        print(pid, p["title"][:90], "|", ii["thumburl"][:150])
