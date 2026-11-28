import os, requests
from concurrent.futures import ThreadPoolExecutor
ids = {
 "phone_hero": "photo-1511707171634-5f897ff02aa9",
 "phone_hand": "photo-1510557880182-3d4d3cba35a5",
 "phone_dark": "photo-1556656793-08538906a9f8",
 "phone_flatlay": "photo-1523206489230-c012c64b2b48",
 "phone_modern": "photo-1592899677977-9c10ca588bbd",
 "phone_samsung": "photo-1610945265064-0e34e5519bbf",
 "phone_camera": "photo-1512499617640-c74ae3a79d37",
 "phone_desk": "photo-1567581935884-3349723552ca",
 "circuit": "photo-1518770660439-4636190af475",
 "chip": "photo-1555617981-dac3880eac6e",
 "tech_dark": "photo-1518773553398-650c184e0bb3",
 "engineer": "photo-1581091226825-a6a2a5aee158",
 "repair": "photo-1591799264318-7e6ef8ddb7ea",
 "repair2": "photo-1601524909162-ae8725290836",
 "ewaste": "photo-1605600659908-0ef719419d41",
 "ewaste2": "photo-1611284446314-60a58ac0deb9",
 "retro": "photo-1550745165-9bc0b252726f",
 "money": "photo-1554224155-8d04cb21cd6c",
 "money2": "photo-1526304640581-d334cdbbf45e",
 "shopping": "photo-1556742049-0cfed4f6a45d",
 "store": "photo-1441986300917-64674bd600d8",
 "future": "photo-1451187580459-43490279c0fa",
 "robot": "photo-1485827404703-89b55fcc595e",
 "team": "photo-1519389950473-47ba0277781c",
 "students": "photo-1522202176988-66273c2fd55f",
 "family": "photo-1511895426328-dc8714191300",
 "city": "photo-1518709268805-4e9042af9f23",
 "data": "photo-1526628953301-3e589a6a8b74",
}
headers = {"User-Agent":"Mozilla/5.0"}
def get(item):
    name, pid = item
    url = f"https://images.unsplash.com/{pid}?auto=format&fit=crop&w=1600&q=82"
    try:
        r = requests.get(url, headers=headers, timeout=40)
        r.raise_for_status()
        ext = ".jpg"
        path = os.path.join("assets", name+ext)
        open(path, "wb").write(r.content)
        return name, len(r.content), "OK"
    except Exception as e:
        return name, 0, str(e)[:100]
with ThreadPoolExecutor(max_workers=8) as ex:
    results = list(ex.map(get, ids.items()))
for r in results: print(r)
