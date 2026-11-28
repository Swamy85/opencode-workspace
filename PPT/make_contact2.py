import requests
S=requests.Session(); S.headers.update({"User-Agent":"PPTResearch/1.0 (contact: educational)"})
urls={
 "ewaste_agbog":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Agbogbloshie%2C_Ghana_2019.jpg/1280px-Agbogbloshie%2C_Ghana_2019.jpg",
 "ewaste_agbog2":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Electronic_waste_at_Agbogbloshie%2C_Ghana.jpg/1280px-Electronic_waste_at_Agbogbloshie%2C_Ghana.jpg",
 "ewaste_junk":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/Electronic_junk_separation_in_view_of_recycling.jpg/1280px-Electronic_junk_separation_in_view_of_recycling.jpg",
 "ewaste_2":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Electronic_waste_2.jpg/1280px-Electronic_waste_2.jpg",
}
for name,url in urls.items():
    r=S.get(url,timeout=40); r.raise_for_status(); open(f"assets/{name}.jpg","wb").write(r.content); print(name,len(r.content))
from PIL import Image, ImageDraw, ImageFont, ImageOps
import glob, math, os
files = sorted([f for f in glob.glob('assets/*.jpg') if any(k in f for k in ['repair_lab','wafer','containers','lithium','unboxing','ewaste_agbog','ewaste_junk','ewaste_2'])])
cols, thumbw, thumbh, pad, labelh = 4, 360, 250, 12, 28
rows=math.ceil(len(files)/cols)
sheet=Image.new('RGB',(cols*(thumbw+pad)+pad, rows*(thumbh+labelh+pad)+pad),'white')
d=ImageDraw.Draw(sheet); font=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',16)
for i,f in enumerate(files):
    im=ImageOps.fit(Image.open(f).convert('RGB'),(thumbw,thumbh),Image.Resampling.LANCZOS)
    x=pad+(i%cols)*(thumbw+pad); y=pad+(i//cols)*(thumbh+labelh+pad)
    sheet.paste(im,(x,y)); d.text((x+2,y+thumbh+3),os.path.basename(f).replace('.jpg',''),fill='black',font=font)
sheet.save('preview/contact_sheet2.jpg',quality=90); print(sheet.size)
