"""Generate backgrounds, photo crops and a custom icon set for the deck."""
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageOps, ImageChops
import os, math, random

ROOT = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(ROOT, "assets")
GEN = os.path.join(ASSETS, "gen")
ICONS = os.path.join(GEN, "icons")
os.makedirs(ICONS, exist_ok=True)

W, H = 2560, 1440


def hx(value):
    value = value.lstrip("#")
    return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4))


def blend(a, b, t):
    return tuple(round(a[i] * (1 - t) + b[i] * t) for i in range(3))


def vertical_gradient(size, top, bottom):
    w, h = size
    t, b = hx(top), hx(bottom)
    strip = Image.new("RGB", (1, h))
    px = strip.load()
    for y in range(h):
        px[0, y] = blend(t, b, y / max(1, h - 1))
    return strip.resize(size, Image.Resampling.BILINEAR)


def add_glow(img, center, radius, color, opacity):
    w, h = img.size
    mask = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(mask)
    cx, cy = center
    d.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(radius * 0.55))
    mask = mask.point(lambda v: int(v * opacity))
    layer = Image.new("RGBA", (w, h), hx(color) + (255,))
    layer.putalpha(mask)
    img.alpha_composite(layer)


def add_grain(img, strength=10):
    noise = Image.effect_noise(img.size, strength).convert("L")
    noise_rgb = Image.merge("RGB", (noise, noise, noise)).convert("RGBA")
    noise_rgb.putalpha(12)
    img.alpha_composite(noise_rgb)


def make_backgrounds():
    light = vertical_gradient((W, H), "#FFFDF8", "#F5EFE7").convert("RGBA")
    add_glow(light, (2230, 120), 900, "#FF3D8D", 0.115)
    add_glow(light, (250, 1270), 930, "#FFD23F", 0.16)
    add_glow(light, (120, 50), 700, "#00D9E8", 0.075)
    add_glow(light, (1880, 1390), 860, "#8A5CFF", 0.085)
    add_glow(light, (1180, 690), 700, "#FF8A00", 0.025)
    add_grain(light, 8)
    light.convert("RGB").save(os.path.join(GEN, "bg_light.jpg"), quality=95)

    dark = vertical_gradient((W, H), "#060819", "#10122D").convert("RGBA")
    add_glow(dark, (2150, 120), 900, "#FF2E88", 0.32)
    add_glow(dark, (250, 1360), 920, "#7B2FFF", 0.34)
    add_glow(dark, (2380, 1280), 760, "#00D9E8", 0.20)
    add_glow(dark, (1280, 690), 680, "#3D5AFE", 0.11)
    add_grain(dark, 11)
    dark.convert("RGB").save(os.path.join(GEN, "bg_dark.jpg"), quality=95)

    # A rich sunset gradient for the closing slide
    sunset = vertical_gradient((W, H), "#2A073D", "#0B0B1F").convert("RGBA")
    add_glow(sunset, (1900, 180), 1000, "#FF6A00", 0.46)
    add_glow(sunset, (600, 1300), 980, "#FF2E88", 0.38)
    add_glow(sunset, (2350, 1250), 760, "#FFD23F", 0.22)
    add_grain(sunset, 10)
    sunset.convert("RGB").save(os.path.join(GEN, "bg_sunset.jpg"), quality=95)


def make_overlay(name, color, direction, a1, a2):
    """Directional transparent overlay, 2560x1440, for text over photography."""
    w, h = W, H
    alpha = Image.new("L", (w, h))
    px = alpha.load()
    for y in range(h):
        for x in range(w):
            if direction == "left":
                t = min(1.0, x / (w * 0.78))
            elif direction == "right":
                t = min(1.0, (w - x) / (w * 0.72))
            elif direction == "bottom":
                t = min(1.0, (h - y) / (h * 0.78))
            elif direction == "top":
                t = min(1.0, y / (h * 0.75))
            else:
                t = 0.0
            a = a1 + (a2 - a1) * (t ** 0.85)
            px[x, y] = max(0, min(255, int(a * 255)))
    layer = Image.new("RGBA", (w, h), hx(color) + (255,))
    layer.putalpha(alpha)
    layer.save(os.path.join(GEN, name + ".png"))


def make_overlays():
    make_overlay("ov_left_dark", "#050617", "left", 0.94, 0.02)
    make_overlay("ov_right_dark", "#050617", "right", 0.88, 0.00)
    make_overlay("ov_bottom_dark", "#050617", "bottom", 0.90, 0.00)
    make_overlay("ov_top_dark", "#050617", "top", 0.75, 0.00)
    make_overlay("ov_left_purple", "#1A0633", "left", 0.92, 0.03)
    make_overlay("ov_bottom_navy", "#071022", "bottom", 0.94, 0.00)
    make_overlay("ov_right_red", "#3B0710", "right", 0.85, 0.00)
    make_closing_overlay()


def make_closing_overlay():
    """Heavy left-side shade with a long feather, used on the closing slide."""
    w, h = W, H
    alpha = Image.new("L", (w, h))
    px = alpha.load()
    for y in range(h):
        for x in range(w):
            if x < w * 0.54:
                a = 0.90
            else:
                u = min(1.0, (x - w * 0.54) / (w * 0.30))
                a = 0.90 * ((1 - u) ** 1.5)
            px[x, y] = int(max(0.0, min(1.0, a)) * 255)
    layer = Image.new("RGBA", (w, h), hx("#050617") + (255,))
    layer.putalpha(alpha)
    layer.save(os.path.join(GEN, "ov_closing.png"))


# ------------------------------------------------------------------ icons
def icon_canvas():
    return Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))


def s(v):
    return int(v * 4)


def line(d, pts, width=13, fill=(255, 255, 255, 255)):
    d.line([(s(x), s(y)) for x, y in pts], fill=fill, width=s(width), joint="curve")


def draw_icon(name):
    img = icon_canvas()
    d = ImageDraw.Draw(img)
    Wc = (255, 255, 255, 255)
    if name == "phone":
        d.rounded_rectangle((s(78), s(28), s(178), s(228)), radius=s(24), outline=Wc, width=s(13))
        line(d, [(108, 204), (148, 204)], 9)
        d.ellipse((s(124), s(42), s(132), s(50)), fill=Wc)
    elif name == "chip":
        d.rounded_rectangle((s(56), s(56), s(200), s(200)), radius=s(20), outline=Wc, width=s(13))
        d.rounded_rectangle((s(102), s(102), s(154), s(154)), radius=s(8), outline=Wc, width=s(11))
        for t in (86, 128, 170):
            line(d, [(t, 26), (t, 56)], 10)
            line(d, [(t, 200), (t, 230)], 10)
            line(d, [(26, t), (56, t)], 10)
            line(d, [(200, t), (230, t)], 10)
    elif name == "camera":
        d.rounded_rectangle((s(32), s(78), s(224), s(196)), radius=s(26), outline=Wc, width=s(13))
        d.rounded_rectangle((s(88), s(54), s(148), s(82)), radius=s(9), outline=Wc, width=s(11))
        d.ellipse((s(84), s(98), s(172), s(186)), outline=Wc, width=s(13))
        d.ellipse((s(112), s(126), s(144), s(158)), outline=Wc, width=s(9))
    elif name == "display":
        d.rounded_rectangle((s(34), s(44), s(222), s(174)), radius=s(16), outline=Wc, width=s(13))
        line(d, [(128, 174), (128, 208)], 12)
        line(d, [(92, 210), (164, 210)], 12)
    elif name == "battery":
        d.rounded_rectangle((s(34), s(82), s(192), s(174)), radius=s(18), outline=Wc, width=s(13))
        d.rounded_rectangle((s(192), s(108), s(212), s(148)), radius=s(6), fill=Wc)
        d.polygon([(s(130), s(88)), (s(96), s(142)), (s(123), s(142)), (s(108), s(172)), (s(154), s(116)), (s(126), s(116))], fill=Wc)
    elif name == "ai":
        d.polygon([(s(128), s(24)), (s(146), s(106)), (s(232), s(128)), (s(146), s(150)), (s(128), s(232)), (s(110), s(150)), (s(24), s(128)), (s(110), s(106))], fill=Wc)
        d.ellipse((s(116), s(116), s(140), s(140)), fill=(255, 255, 255, 0))
    elif name == "materials":
        d.polygon([(s(128), s(34)), (s(218), s(88)), (s(128), s(142)), (s(38), s(88))], outline=Wc, width=s(12))
        line(d, [(38, 128), (128, 182), (218, 128)], 12)
        line(d, [(38, 168), (128, 222), (218, 168)], 12)
    elif name == "brand":
        d.polygon([(s(44), s(58)), (s(152), s(58)), (s(212), s(118)), (s(128), s(202)), (s(44), s(118))], outline=Wc, width=s(13))
        d.ellipse((s(76), s(82), s(100), s(106)), fill=Wc)
    elif name == "factory":
        d.polygon([(s(28), s(112)), (s(78), s(68)), (s(128), s(112)), (s(128), s(206)), (s(28), s(206))], outline=Wc, width=s(12))
        d.polygon([(s(124), s(128)), (s(174), s(86)), (s(224), s(128)), (s(224), s(206)), (s(124), s(206))], outline=Wc, width=s(12))
        line(d, [(56, 154), (56, 178)], 10)
        line(d, [(88, 154), (88, 178)], 10)
        line(d, [(150, 166), (150, 190)], 10)
        line(d, [(188, 166), (188, 190)], 10)
    elif name == "globe":
        d.ellipse((s(38), s(38), s(218), s(218)), outline=Wc, width=s(13))
        d.ellipse((s(88), s(38), s(168), s(218)), outline=Wc, width=s(11))
        line(d, [(38, 128), (218, 128)], 11)
        line(d, [(54, 88), (202, 88)], 10)
        line(d, [(54, 168), (202, 168)], 10)
    elif name == "tax":
        d.ellipse((s(42), s(42), s(108), s(108)), outline=Wc, width=s(13))
        d.ellipse((s(148), s(148), s(214), s(214)), outline=Wc, width=s(13))
        line(d, [(196, 48), (60, 208)], 14)
    elif name == "repair":
        line(d, [(74, 184), (166, 92)], 22)
        d.arc((s(146), s(38), s(226), s(118)), 285, 120, fill=Wc, width=s(18))
        line(d, [(58, 200), (92, 166)], 28)
        d.ellipse((s(48), s(186), s(82), s(220)), outline=Wc, width=s(14))
    elif name == "users":
        d.ellipse((s(62), s(60), s(122), s(120)), outline=Wc, width=s(12))
        d.arc((s(34), s(116), s(150), s(226)), 180, 360, fill=Wc, width=s(13))
        d.ellipse((s(154), s(78), s(204), s(128)), outline=Wc, width=s(11))
        d.arc((s(134), s(132), s(230), s(216)), 200, 355, fill=Wc, width=s(11))
    elif name == "clock":
        d.ellipse((s(36), s(36), s(220), s(220)), outline=Wc, width=s(13))
        line(d, [(128, 128), (128, 72)], 13)
        line(d, [(128, 128), (174, 154)], 13)
        d.ellipse((s(120), s(120), s(136), s(136)), fill=Wc)
    elif name == "leaf":
        d.polygon([(s(128), s(28)), (s(196), s(92)), (s(184), s(164)), (s(132), s(226)), (s(74), s(208)), (s(48), s(146)), (s(66), s(80))], outline=Wc, width=s(12))
        line(d, [(70, 194), (176, 80)], 11)
        line(d, [(112, 150), (108, 112)], 9)
        line(d, [(140, 122), (174, 132)], 9)
    elif name == "recycle":
        d.arc((s(42), s(42), s(214), s(214)), 205, 505, fill=Wc, width=s(14))
        d.polygon([(s(198), s(54)), (s(226), s(104)), (s(170), s(98))], fill=Wc)
        d.arc((s(92), s(92), s(164), s(164)), 25, 325, fill=Wc, width=s(11))
    elif name == "shield":
        d.polygon([(s(128), s(28)), (s(220), s(64)), (s(204), s(154)), (s(128), s(224)), (s(52), s(154)), (s(36), s(64))], outline=Wc, width=s(13))
        line(d, [(86, 128), (110, 148), (178, 96)], 13)
    elif name == "trend":
        line(d, [(46, 48), (46, 208), (216, 208)], 13)
        line(d, [(66, 174), (106, 132), (142, 150), (208, 76)], 14)
        d.polygon([(s(196), s(64)), (s(220), s(70)), (s(210), s(94))], fill=Wc)
    elif name == "cart":
        line(d, [(34, 46), (64, 46), (92, 162), (198, 162), (222, 80), (78, 80)], 13)
        d.ellipse((s(94), s(178), s(130), s(214)), outline=Wc, width=s(12))
        d.ellipse((s(172), s(178), s(208), s(214)), outline=Wc, width=s(12))
    elif name == "lock":
        d.rounded_rectangle((s(52), s(108), s(204), s(222)), radius=s(20), outline=Wc, width=s(13))
        d.arc((s(82), s(38), s(174), s(146)), 180, 360, fill=Wc, width=s(14))
        d.ellipse((s(118), s(146), s(138), s(166)), fill=Wc)
        line(d, [(128, 166), (128, 190)], 12)
    elif name == "coin":
        d.ellipse((s(36), s(36), s(220), s(220)), outline=Wc, width=s(13))
        try:
            f = __import__("PIL.ImageFont", fromlist=["ImageFont"]).truetype("C:/Windows/Fonts/segoeuib.ttf", s(130))
        except Exception:
            f = None
        if f:
            txt = "$"
            bb = d.textbbox((0, 0), txt, font=f)
            d.text(((1024 - (bb[2] - bb[0])) / 2, (1024 - (bb[3] - bb[1])) / 2 - s(8)), txt, font=f, fill=Wc)
    elif name == "scale":
        line(d, [(128, 42), (128, 212)], 13)
        line(d, [(48, 82), (208, 82)], 13)
        d.arc((s(20), s(88), s(108), s(150)), 0, 180, fill=Wc, width=s(12))
        d.arc((s(148), s(88), s(236), s(150)), 0, 180, fill=Wc, width=s(12))
        line(d, [(82, 212), (174, 212)], 13)
    elif name == "target":
        for r, wd in ((92, 12), (58, 11), (26, 10)):
            d.ellipse((s(128 - r), s(128 - r), s(128 + r), s(128 + r)), outline=Wc, width=s(wd))
        d.ellipse((s(120), s(120), s(136), s(136)), fill=Wc)
    else:
        raise ValueError(name)
    return img.resize((256, 256), Image.Resampling.LANCZOS)


def make_icons():
    names = ["phone", "chip", "camera", "display", "battery", "ai", "materials", "brand",
             "factory", "globe", "tax", "repair", "users", "clock", "leaf", "recycle",
             "shield", "trend", "cart", "lock", "coin", "scale", "target"]
    for n in names:
        draw_icon(n).save(os.path.join(ICONS, n + ".png"))


# ------------------------------------------------------------------ photo crops
def photo_crop(src_name, out_key, w_px, h_px, radius_px=0, focus=(0.5, 0.5), tone=1.0, contrast=1.0, brightness=1.0):
    src = os.path.join(ASSETS, src_name + ".jpg")
    im = Image.open(src).convert("RGB")
    im = ImageOps.fit(im, (w_px, h_px), Image.Resampling.LANCZOS, centering=focus)
    if tone != 1.0:
        im = ImageEnhance.Color(im).enhance(tone)
    if contrast != 1.0:
        im = ImageEnhance.Contrast(im).enhance(contrast)
    if brightness != 1.0:
        im = ImageEnhance.Brightness(im).enhance(brightness)
    if radius_px:
        mask = Image.new("L", (w_px, h_px), 0)
        md = ImageDraw.Draw(mask)
        md.rounded_rectangle((0, 0, w_px - 1, h_px - 1), radius=radius_px, fill=255)
        out = im.convert("RGBA")
        out.putalpha(mask)
    else:
        out = im
    path = os.path.join(GEN, out_key + ".png" if radius_px else out_key + ".jpg")
    if radius_px:
        out.save(path, optimize=True)
    else:
        out.save(path, quality=92, optimize=True)
    return path


def make_crops():
    # Full-bleed heroes
    photo_crop("phone_desk", "cover", 2560, 1440, focus=(0.5, 0.45), tone=1.05, contrast=1.02)
    photo_crop("money", "sec_price", 2560, 1440, focus=(0.5, 0.5), tone=1.02)
    photo_crop("wafer", "sec_why", 2560, 1440, focus=(0.5, 0.45), tone=0.92, contrast=1.04)
    photo_crop("students", "sec_human", 2560, 1440, focus=(0.45, 0.45), tone=1.02)
    photo_crop("future", "sec_forward", 2560, 1440, focus=(0.5, 0.5), tone=0.95, contrast=1.05)
    photo_crop("phone_camera", "closing", 2560, 1440, focus=(0.5, 0.5), tone=1.02)
    photo_crop("ewaste_agbog", "env_hero", 2560, 1440, focus=(0.5, 0.45), tone=0.92, contrast=1.04)
    photo_crop("phone_hero", "exec_photo", 1200, 1500, radius_px=52, focus=(0.5, 0.45), tone=1.02)
    photo_crop("phone_dark", "market_photo", 1300, 900, radius_px=52, focus=(0.5, 0.5), tone=1.05)
    photo_crop("chip", "drivers_photo", 1000, 1300, radius_px=48, focus=(0.5, 0.5), tone=0.98)
    photo_crop("circuit", "anatomy_photo", 1500, 620, radius_px=44, focus=(0.5, 0.5), tone=0.95)
    photo_crop("engineer", "rnd_photo", 1250, 1500, radius_px=52, focus=(0.55, 0.5), tone=1.0)
    photo_crop("shopping", "marketing_photo", 2560, 1440, focus=(0.55, 0.5), tone=0.98)
    photo_crop("money", "tax_photo", 1000, 780, radius_px=44, focus=(0.5, 0.5), tone=1.02)
    photo_crop("phone_modern", "india_photo", 900, 1200, radius_px=44, focus=(0.5, 0.45), tone=1.03)
    photo_crop("unboxing", "consumer_photo", 1200, 900, radius_px=48, focus=(0.5, 0.5), tone=1.0)
    photo_crop("repair_lab1", "repair_photo", 1400, 1050, radius_px=48, focus=(0.5, 0.5), tone=1.0)
    photo_crop("containers", "supply_photo", 1000, 1300, radius_px=48, focus=(0.5, 0.5), tone=0.95)
    photo_crop("phone_samsung", "solutions_photo", 1200, 1000, radius_px=48, focus=(0.5, 0.5), tone=1.02)
    photo_crop("data", "policy_photo", 1200, 900, radius_px=48, focus=(0.5, 0.5), tone=0.95)
    photo_crop("robot", "industry_photo", 1100, 1200, radius_px=48, focus=(0.5, 0.5), tone=0.98)
    photo_crop("phone_flatlay", "future_photo", 1100, 1400, radius_px=48, focus=(0.5, 0.5), tone=1.02)
    photo_crop("phone_hand", "closing_photo", 1100, 1400, radius_px=48, focus=(0.5, 0.5), tone=1.0)
    # Small strip/collage images
    photo_crop("retro", "retro_strip", 1200, 600, radius_px=36, focus=(0.5, 0.5), tone=0.92)
    photo_crop("shopping", "shopping_strip", 1200, 600, radius_px=36, focus=(0.5, 0.5), tone=1.0)
    photo_crop("lithium", "lithium_strip", 1200, 600, radius_px=36, focus=(0.5, 0.5), tone=1.02)


if __name__ == "__main__":
    random.seed(7)
    make_backgrounds()
    make_overlays()
    make_icons()
    make_crops()
    print("Assets generated in", GEN)
