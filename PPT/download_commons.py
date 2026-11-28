import requests, os
S=requests.Session(); S.headers.update({"User-Agent":"PPTResearch/1.0 (contact: educational)"})
urls={
 "repair_lab1":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/Repair_Lab_%2848115787881%29.jpg/1280px-Repair_Lab_%2848115787881%29.jpg",
 "repair_lab2":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Repair_Lab_%2848115819418%29.jpg/1280px-Repair_Lab_%2848115819418%29.jpg",
 "repair_lab3":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Repair_Lab_%2848115819578%29.jpg/1280px-Repair_Lab_%2848115819578%29.jpg",
 "wafer":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/A_semiconductor_wafer_being_removed_from_processing_equipment.jpg/1280px-A_semiconductor_wafer_being_removed_from_processing_equipment.jpg",
 "containers":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Shipping_container_stacks_-_Port_of_Rotterdam_-_2014_-_2.jpg/1280px-Shipping_container_stacks_-_Port_of_Rotterdam_-_2014_-_2.jpg",
 "lithium":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Lithium_Mining_at_Salar_del_Hombre_Muerto%2C_Argentina.jpg/1280px-Lithium_Mining_at_Salar_del_Hombre_Muerto%2C_Argentina.jpg",
 "unboxing":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/IPhone_17_unboxing.jpg/1280px-IPhone_17_unboxing.jpg",
}
for name,url in urls.items():
    try:
        r=S.get(url,timeout=40); r.raise_for_status()
        open(f"assets/{name}.jpg","wb").write(r.content); print(name,len(r.content))
    except Exception as e: print(name,"ERR",e)
# e-waste search
for q in ["Agbogbloshie","electronic waste","e-waste"]:
    params={"action":"query","format":"json","generator":"search","gsrsearch":f"filetype:bitmap {q}","gsrnamespace":6,"gsrlimit":8,"prop":"imageinfo","iiprop":"url","iiurlwidth":1200}
    r=S.get("https://commons.wikimedia.org/w/api.php",params=params,timeout=40)
    print("\n###",q,r.status_code)
    if r.ok:
        for pid,p in r.json().get("query",{}).get("pages",{}).items():
            print(pid, p["title"][:100], "|", p["imageinfo"][0]["thumburl"][:150])
