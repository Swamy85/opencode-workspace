from pptx import Presentation
from pptx.util import Emu
p=Presentation('Mobile_Phone_High_Prices_Colorful.pptx')
W,H=p.slide_width,p.slide_height
issues=[]
for i,s in enumerate(p.slides,1):
    for sh in s.shapes:
        try:
            if sh.left is None: continue
            if sh.left < -10000 or sh.top < -10000 or sh.left+sh.width > W+10000 or sh.top+sh.height > H+10000:
                issues.append((i, sh.shape_type, sh.name, round(sh.left/914400,2), round(sh.top/914400,2), round((sh.left+sh.width)/914400,2), round((sh.top+sh.height)/914400,2)))
        except Exception: pass
print('out-of-bounds:',len(issues))
for x in issues[:30]: print(x)
