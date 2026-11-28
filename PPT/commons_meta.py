import requests, json, re
S=requests.Session(); S.headers.update({"User-Agent":"PPTResearch/1.0 (contact: educational)"})
titles=["File:Agbogbloshie, Ghana 2019.jpg","File:Repair Lab (48115787881).jpg","File:A semiconductor wafer being removed from processing equipment.jpg","File:Shipping container stacks - Port of Rotterdam - 2014 - 2.jpg","File:Lithium Mining at Salar del Hombre Muerto, Argentina.jpg","File:IPhone 17 unboxing.jpg"]
params={"action":"query","format":"json","titles":"|".join(titles),"prop":"imageinfo","iiprop":"extmetadata"}
r=S.get("https://commons.wikimedia.org/w/api.php",params=params,timeout=40); print(r.status_code)
d=r.json()
for p in d["query"]["pages"].values():
    md=p["imageinfo"][0]["extmetadata"]
    def g(k):
        v=md.get(k,{}).get("value","")
        return re.sub('<[^>]+>','',v)[:160]
    print("\n",p["title"])
    print(" Artist:",g("Artist")); print(" License:",g("LicenseShortName")); print(" Credit:",g("Credit")); print(" Desc:",g("ImageDescription")[:200])
