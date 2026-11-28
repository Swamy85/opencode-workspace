from PIL import Image, ImageOps
for name,size in [('phone_camera',(1600,900)),('phone_desk',(1600,900)),('money',(1600,900)),('students',(1600,900)),('shopping',(1600,900)),('engineer',(1600,900)),('retro',(1600,900))]:
    im=Image.open(f'assets/{name}.jpg').convert('RGB')
    ImageOps.fit(im,size,Image.Resampling.LANCZOS).save(f'preview/crop_{name}.jpg',quality=90)
