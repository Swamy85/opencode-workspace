from PIL import Image, ImageDraw, ImageFont
import glob, os, math
files=sorted(glob.glob('assets/gen/icons/*.png'))
cols,thumb,pad=6,180,16
rows=math.ceil(len(files)/cols)
sheet=Image.new('RGB',(cols*(thumb+pad)+pad,rows*(thumb+30+pad)+pad),'#111322')
d=ImageDraw.Draw(sheet); f=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',15)
for i,p in enumerate(files):
    im=Image.open(p).convert('RGBA').resize((thumb,thumb),Image.Resampling.LANCZOS)
    x=pad+(i%cols)*(thumb+pad); y=pad+(i//cols)*(thumb+30+pad)
    sheet.paste(im,(x,y),im)
    d.text((x,y+thumb+4),os.path.basename(p)[:-4],fill='white',font=f)
sheet.save('preview/icons.png')
print(sheet.size)
