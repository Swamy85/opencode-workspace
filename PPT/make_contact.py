from PIL import Image, ImageDraw, ImageFont, ImageOps
import os, glob, math
files = sorted(glob.glob('assets/*.jpg'))
cols, thumbw, thumbh, pad, labelh = 5, 300, 210, 12, 28
rows = math.ceil(len(files)/cols)
sheet = Image.new('RGB',(cols*(thumbw+pad)+pad, rows*(thumbh+labelh+pad)+pad),'white')
d = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 16)
except: font = ImageFont.load_default()
for i,f in enumerate(files):
    im = Image.open(f).convert('RGB')
    im = ImageOps.fit(im,(thumbw,thumbh),Image.Resampling.LANCZOS)
    x = pad+(i%cols)*(thumbw+pad); y=pad+(i//cols)*(thumbh+labelh+pad)
    sheet.paste(im,(x,y))
    d.text((x+2,y+thumbh+3), os.path.basename(f).replace('.jpg',''), fill='black', font=font)
sheet.save('preview/contact_sheet.jpg', quality=90)
print(sheet.size)
