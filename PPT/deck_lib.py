"""Design system and drawing helpers for the mobile-phone pricing deck."""
from __future__ import annotations

import hashlib
import os
from typing import Iterable, Sequence

from PIL import Image, ImageDraw, ImageEnhance, ImageOps
from pptx import Presentation
from pptx.chart.data import CategoryChartData
from pptx.dml.color import RGBColor
from pptx.enum.chart import (
    XL_CHART_TYPE,
    XL_LABEL_POSITION,
    XL_LEGEND_POSITION,
    XL_MARKER_STYLE,
    XL_TICK_MARK,
)
from pptx.enum.shapes import MSO_CONNECTOR, MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, MSO_AUTO_SIZE, PP_ALIGN
from pptx.oxml import parse_xml
from pptx.oxml.ns import nsdecls, qn
from pptx.util import Emu, Inches, Pt

ROOT = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(ROOT, "assets")
GEN = os.path.join(ASSETS, "gen")
DYN = os.path.join(ASSETS, "dyn")
os.makedirs(DYN, exist_ok=True)

SW, SH = 13.333, 7.5
M = 0.68
CW = SW - 2 * M

# ----------------------------------------------------------------- palette
INK = "13122B"
NAVY = "090A1C"
PAPER = "FBF7F0"
WHITE = "FFFFFF"
MAGENTA = "FF2E88"
CORAL = "FF5A5F"
ORANGE = "FF8A00"
YELLOW = "FFD23F"
AQUA = "17E6C3"
CYAN = "00C2FF"
MINT = "5AF0B4"
PURPLE = "7B2FFF"
LAVENDER = "C9B8FF"
BLUE = "3D5AFE"
SLATE = "6E6A7C"
MUTED = "9A95A6"
LINE = "E7E0D5"
SOFT = "F3ECE2"

FONT_DISPLAY = "Bahnschrift"
FONT_BODY = "Segoe UI"
FONT_ICON = "Segoe UI Symbol"

TOTAL_SLIDES = 29


def rgb(hex_value: str) -> RGBColor:
    return RGBColor.from_string(hex_value.replace("#", "").upper())


def _solid_fill_element(shape):
    spPr = shape._element.spPr
    solid = spPr.find(qn("a:solidFill"))
    if solid is None:
        shape.fill.solid()
        solid = spPr.find(qn("a:solidFill"))
    return solid


def set_shape_alpha(shape, percent: float):
    """percent: 0 (transparent) to 100 (opaque)."""
    solid = _solid_fill_element(shape)
    srgb = solid.find(qn("a:srgbClr"))
    if srgb is None:
        return
    for old in srgb.findall(qn("a:alpha")):
        srgb.remove(old)
    alpha = parse_xml(f'<a:alpha {nsdecls("a")} val="{int(percent * 1000)}"/>')
    srgb.append(alpha)


def set_text_alpha(run, percent: float):
    fill = run.font.color._xFill
    srgb = fill.find(qn("a:srgbClr")) if fill is not None else None
    if srgb is None:
        return
    for old in srgb.findall(qn("a:alpha")):
        srgb.remove(old)
    alpha = parse_xml(f'<a:alpha {nsdecls("a")} val="{int(percent * 1000)}"/>')
    srgb.append(alpha)


def apply_gradient_text(run, colors: Sequence[str], angle: float = 0):
    rPr = run._r.get_or_add_rPr()
    for tag in ("a:noFill", "a:solidFill", "a:gradFill", "a:pattFill", "a:blipFill", "a:grpFill"):
        for el in rPr.findall(qn(tag)):
            rPr.remove(el)
    stops = []
    for i, color in enumerate(colors):
        pos = int(100000 * i / max(1, len(colors) - 1))
        stops.append(f'<a:gs pos="{pos}"><a:srgbClr val="{color.replace("#", "").upper()}"/></a:gs>')
    grad = parse_xml(
        f'<a:gradFill {nsdecls("a")} rotWithShape="1"><a:gsLst>{"".join(stops)}</a:gsLst>'
        f'<a:lin ang="{int(angle * 60000)}" scaled="1"/></a:gradFill>'
    )
    rPr.insert(0, grad)


def add_shadow(shape, blur: float = 16, dist: float = 5, direction: float = 90, alpha: float = 13):
    """Soft, subtle shadow. Values in points."""
    spPr = shape._element.spPr
    for old in spPr.findall(qn("a:effectLst")):
        spPr.remove(old)
    effect = parse_xml(
        f'<a:effectLst {nsdecls("a")}><a:outerShdw blurRad="{int(blur * 12700)}" '
        f'dist="{int(dist * 12700)}" dir="{int(direction * 60000)}" algn="ctr" rotWithShape="0">'
        f'<a:srgbClr val="120E24"><a:alpha val="{int(alpha * 1000)}"/></a:srgbClr>'
        f"</a:outerShdw></a:effectLst>"
    )
    spPr.append(effect)


def add_fade(slide):
    from pptx.oxml import parse_xml as _parse_xml

    sld = slide._element
    trans = _parse_xml(f'<p:transition {nsdecls("p")} spd="med"><p:fade/></p:transition>')
    sld.append(trans)


class Deck:
    def __init__(self):
        self.prs = Presentation()
        self.prs.slide_width = Inches(SW)
        self.prs.slide_height = Inches(SH)
        self.blank = self.prs.slide_layouts[6]
        self.prs.core_properties.title = "The Rising Cost of Mobile Phones"
        self.prs.core_properties.subject = "A colorful market briefing on smartphone pricing, affordability and solutions"
        self.prs.core_properties.author = "Prepared with OpenCode"
        self.prs.core_properties.keywords = "smartphones, pricing, affordability, right to repair, e-waste, 2026"
        self.prs.core_properties.comments = "29-slide visual briefing. Figures are rounded and indicative; sources on final slide."

    # ---------------------------------------------------------------- slides
    def slide(self, bg: str = "light", notes: str | None = None):
        s = self.prs.slides.add_slide(self.blank)
        if bg == "light":
            self.full_picture(s, os.path.join(GEN, "bg_light.jpg"))
        elif bg == "dark":
            self.full_picture(s, os.path.join(GEN, "bg_dark.jpg"))
        elif bg == "sunset":
            self.full_picture(s, os.path.join(GEN, "bg_sunset.jpg"))
        if notes:
            s.notes_slide.notes_text_frame.text = notes
        add_fade(s)
        return s

    def full_picture(self, slide, path: str):
        return slide.shapes.add_picture(path, 0, 0, width=Inches(SW), height=Inches(SH))

    def bg_photo(self, slide, photo: str, overlays: Iterable[str] = ()):
        path = os.path.join(GEN, photo + ".jpg")
        self.full_picture(slide, path)
        for overlay in overlays:
            self.full_picture(slide, os.path.join(GEN, overlay + ".png"))

    def wash(self, slide, color: str = NAVY, alpha: float = 32):
        sh = self.rect(slide, 0, 0, SW, SH, fill=color, radius=0)
        set_shape_alpha(sh, alpha)
        return sh

    # ---------------------------------------------------------------- shapes
    def rect(
        self,
        slide,
        x,
        y,
        w,
        h,
        fill: str | None = WHITE,
        line: str | None = None,
        line_width: float = 1,
        radius: float = 0.0,
        alpha: float | None = None,
        shadow: bool = False,
        shape_type=None,
        rotation: float = 0,
    ):
        if shape_type is None:
            shape_type = MSO_SHAPE.ROUNDED_RECTANGLE if radius else MSO_SHAPE.RECTANGLE
        sh = slide.shapes.add_shape(shape_type, Inches(x), Inches(y), Inches(w), Inches(h))
        sh.shadow.inherit = False
        if fill is None:
            sh.fill.background()
        else:
            sh.fill.solid()
            sh.fill.fore_color.rgb = rgb(fill)
            if alpha is not None:
                set_shape_alpha(sh, alpha)
        if line is None:
            sh.line.fill.background()
        else:
            sh.line.color.rgb = rgb(line)
            sh.line.width = Pt(line_width)
        if radius and shape_type == MSO_SHAPE.ROUNDED_RECTANGLE:
            try:
                sh.adjustments[0] = min(0.5, radius / max(0.01, min(w, h)))
            except Exception:
                pass
        if shadow:
            add_shadow(sh)
        if rotation:
            sh.rotation = rotation
        sh.text_frame.word_wrap = True
        return sh

    def card(self, slide, x, y, w, h, fill: str = WHITE, radius: float = 0.16,
             line: str | None = None, shadow: bool = True, alpha: float | None = None):
        return self.rect(slide, x, y, w, h, fill=fill, line=line, line_width=1, radius=radius,
                         shadow=shadow, alpha=alpha)

    def glass(self, slide, x, y, w, h, radius: float = 0.16, alpha: float = 9, line: str = WHITE):
        return self.card(slide, x, y, w, h, fill=WHITE, radius=radius, line=line, shadow=False, alpha=alpha)

    def line(self, slide, x1, y1, x2, y2, color: str = LINE, width: float = 1, dash=None):
        conn = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(x1), Inches(y1), Inches(x2), Inches(y2))
        conn.line.color.rgb = rgb(color)
        conn.line.width = Pt(width)
        if dash is not None:
            conn.line.dash_style = dash
        return conn

    def circle(self, slide, cx, cy, d, fill: str, line: str | None = None, alpha: float | None = None, shadow: bool = False):
        return self.rect(slide, cx - d / 2, cy - d / 2, d, d, fill=fill, line=line, radius=d / 2,
                         alpha=alpha, shadow=shadow, shape_type=MSO_SHAPE.OVAL)

    def badge(self, slide, x, y, d, color: str, icon: str, icon_scale: float = 0.55, shadow: bool = True):
        self.circle(slide, x + d / 2, y + d / 2, d, color, shadow=shadow)
        icon_path = os.path.join(GEN, "icons", icon + ".png")
        size = d * icon_scale
        off = (d - size) / 2
        slide.shapes.add_picture(icon_path, Inches(x + off), Inches(y + off), width=Inches(size), height=Inches(size))

    def pill(self, slide, x, y, w, h, text, fill=WHITE, color=INK, size=9, bold=True,
             line=None, alpha=None, font=FONT_BODY, align=PP_ALIGN.CENTER):
        self.rect(slide, x, y, w, h, fill=fill, line=line, radius=h / 2, alpha=alpha)
        self.text(slide, x + 0.08, y + 0.01, w - 0.16, h - 0.02, text, size=size, color=color,
                  bold=bold, font=font, align=align, valign=MSO_ANCHOR.MIDDLE)

    # ---------------------------------------------------------------- photos
    def photo(self, slide, source: str, x, y, w, h, radius: float = 0.16,
              focus=(0.5, 0.5), shadow: bool = True, border: str | None = None,
              tone=1.0, contrast=1.0, brightness=1.0):
        key = hashlib.md5(f"{source}|{w:.3f}|{h:.3f}|{radius:.3f}|{focus}|{tone}|{contrast}|{brightness}".encode()).hexdigest()[:16]
        path = os.path.join(DYN, key + ".png")
        if not os.path.exists(path):
            im = Image.open(os.path.join(ASSETS, source + ".jpg")).convert("RGB")
            px_w = min(2600, max(300, int(w * 180)))
            px_h = min(2600, max(300, int(h * 180)))
            im = ImageOps.fit(im, (px_w, px_h), Image.Resampling.LANCZOS, centering=focus)
            if tone != 1.0:
                im = ImageEnhance.Color(im).enhance(tone)
            if contrast != 1.0:
                im = ImageEnhance.Contrast(im).enhance(contrast)
            if brightness != 1.0:
                im = ImageEnhance.Brightness(im).enhance(brightness)
            mask = Image.new("L", (px_w, px_h), 0)
            md = ImageDraw.Draw(mask)
            r = max(0, int(radius * 180))
            if r:
                md.rounded_rectangle((0, 0, px_w - 1, px_h - 1), radius=r, fill=255)
            else:
                md.rectangle((0, 0, px_w, px_h), fill=255)
            out = im.convert("RGBA")
            out.putalpha(mask)
            out.save(path, optimize=True)
        if shadow:
            sh = self.rect(slide, x, y, w, h, fill=NAVY, radius=radius, alpha=0.01)
            add_shadow(sh, blur=18, dist=6, alpha=17)
        pic = slide.shapes.add_picture(path, Inches(x), Inches(y), width=Inches(w), height=Inches(h))
        if border:
            pic.line.color.rgb = rgb(border)
            pic.line.width = Pt(1)
        return pic

    # ---------------------------------------------------------------- type
    def style_run(self, run, size=12, color=INK, font=FONT_BODY, bold=False, italic=False,
                  alpha=None, letter_spacing=None, gradient=None, gradient_angle=0):
        run.font.size = Pt(size)
        run.font.name = font
        run.font.bold = bold
        run.font.italic = italic
        run.font.color.rgb = rgb(color)
        if gradient:
            apply_gradient_text(run, gradient, gradient_angle)
        if alpha is not None:
            set_text_alpha(run, alpha)
        if letter_spacing is not None:
            run._r.get_or_add_rPr().set("spc", str(int(letter_spacing * 100)))

    def text(self, slide, x, y, w, h, text, size=12, color=INK, font=FONT_BODY,
             bold=False, italic=False, align=PP_ALIGN.LEFT, valign=MSO_ANCHOR.TOP,
             line_spacing=1.0, margins=(0, 0, 0, 0), alpha=None, letter_spacing=None,
             gradient=None, gradient_angle=0):
        tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
        tf = tb.text_frame
        tf.clear()
        tf.word_wrap = True
        tf.auto_size = MSO_AUTO_SIZE.NONE
        tf.vertical_anchor = valign
        tf.margin_left = Inches(margins[0])
        tf.margin_top = Inches(margins[1])
        tf.margin_right = Inches(margins[2])
        tf.margin_bottom = Inches(margins[3])
        lines = str(text).split("\n")
        for i, line in enumerate(lines):
            p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
            p.alignment = align
            p.line_spacing = line_spacing
            p.space_before = Pt(0)
            p.space_after = Pt(0)
            r = p.add_run()
            r.text = line
            self.style_run(r, size=size, color=color, font=font, bold=bold, italic=italic,
                           alpha=alpha, letter_spacing=letter_spacing, gradient=gradient,
                           gradient_angle=gradient_angle)
        return tb

    def runs(self, slide, x, y, w, h, runs, size=12, color=INK, font=FONT_BODY, bold=False,
             align=PP_ALIGN.LEFT, valign=MSO_ANCHOR.TOP, line_spacing=1.0,
             margins=(0, 0, 0, 0), letter_spacing=None):
        """runs: list of dicts with text + optional overrides."""
        tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
        tf = tb.text_frame
        tf.clear()
        tf.word_wrap = True
        tf.auto_size = MSO_AUTO_SIZE.NONE
        tf.vertical_anchor = valign
        tf.margin_left = Inches(margins[0])
        tf.margin_top = Inches(margins[1])
        tf.margin_right = Inches(margins[2])
        tf.margin_bottom = Inches(margins[3])
        p = tf.paragraphs[0]
        p.alignment = align
        p.line_spacing = line_spacing
        p.space_before = Pt(0)
        p.space_after = Pt(0)
        for spec in runs:
            r = p.add_run()
            r.text = spec.get("text", "")
            self.style_run(
                r,
                size=spec.get("size", size),
                color=spec.get("color", color),
                font=spec.get("font", font),
                bold=spec.get("bold", bold),
                italic=spec.get("italic", False),
                alpha=spec.get("alpha"),
                letter_spacing=spec.get("letter_spacing", letter_spacing),
                gradient=spec.get("gradient"),
                gradient_angle=spec.get("gradient_angle", 0),
            )
        return tb

    def kicker(self, slide, text, color=MAGENTA, y=0.37, x=M, dark=False):
        self.line(slide, x, y + 0.10, x + 0.26, y + 0.10, color=color, width=2.4)
        self.text(slide, x + 0.38, y, 9.0, 0.25, text.upper(), size=8.6,
                  color=color if not dark else color, bold=True, letter_spacing=1.35)

    def title(self, slide, text, y=0.66, w=11.7, size=31, color=INK, x=M, line_spacing=0.95):
        self.text(slide, x, y, w, 0.95, text, size=size, color=color, font=FONT_DISPLAY,
                  bold=True, line_spacing=line_spacing)

    def subtitle(self, slide, text, y=1.41, w=10.8, size=11.5, color=SLATE, x=M):
        self.text(slide, x, y, w, 0.45, text, size=size, color=color, line_spacing=1.1)

    def source(self, slide, text, y=6.64, x=M, w=10.8, dark=False):
        self.text(slide, x, y, w, 0.22, text, size=7.2, color=WHITE if dark else MUTED,
                  alpha=42 if dark else None, line_spacing=1.0)

    def footer(self, slide, number: int, dark=False):
        self.line(slide, M, 7.02, SW - M, 7.02, color=WHITE if dark else LINE, width=0.6)
        self.text(slide, M, 7.09, 5.2, 0.2, "MOBILE ECONOMY  /  2026", size=7,
                  color=WHITE if dark else MUTED, bold=True, letter_spacing=1.2,
                  alpha=46 if dark else None)
        self.text(slide, SW - M - 1.0, 7.09, 1.0, 0.2, f"{number:02d} / {TOTAL_SLIDES}",
                  size=7.2, color=WHITE if dark else MUTED, bold=True, align=PP_ALIGN.RIGHT,
                  alpha=46 if dark else None)

    def section_number(self, slide, number: str, x=10.55, y=4.35):
        tb = self.text(slide, x, y, 2.5, 2.0, number, size=138, color=WHITE,
                       font=FONT_DISPLAY, bold=True, align=PP_ALIGN.RIGHT, alpha=11)
        return tb

    # ---------------------------------------------------------------- charts
    def _chart_base(self, chart, font_size=8.5):
        chart.has_title = False
        chart.font.name = FONT_BODY
        chart.font.size = Pt(font_size)
        chart.font.color.rgb = rgb(SLATE)
        # python-pptx has no Chart.format; make the chart area transparent with XML.
        cs = chart._chartSpace
        for old in cs.findall(qn("c:spPr")):
            cs.remove(old)
        spPr = parse_xml(
            f'<c:spPr {nsdecls("c", "a")}><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>'
        )
        txPr = cs.find(qn("c:txPr"))
        if txPr is not None:
            txPr.addprevious(spPr)
        else:
            cs.append(spPr)

    def column_chart(self, slide, x, y, w, h, categories, values, colors,
                     number_format="$#,##0", max_scale=None, min_scale=None,
                     label_size=8.0, font_size=8.5, gap=55):
        data = CategoryChartData()
        data.categories = categories
        data.add_series("Value", values)
        gf = slide.shapes.add_chart(XL_CHART_TYPE.COLUMN_CLUSTERED, Inches(x), Inches(y),
                                    Inches(w), Inches(h), data)
        chart = gf.chart
        self._chart_base(chart, font_size)
        chart.has_legend = False
        plot = chart.plots[0]
        plot.gap_width = gap
        plot.vary_by_categories = False
        series = plot.series[0]
        series.format.line.fill.background()
        for i, p in enumerate(series.points):
            p.format.fill.solid()
            p.format.fill.fore_color.rgb = rgb(colors[i % len(colors)])
            p.format.line.fill.background()
        plot.has_data_labels = True
        labels = plot.data_labels
        labels.position = XL_LABEL_POSITION.OUTSIDE_END
        labels.number_format = number_format
        labels.number_format_is_linked = False
        labels.font.name = FONT_BODY
        labels.font.size = Pt(label_size)
        labels.font.bold = True
        labels.font.color.rgb = rgb(INK)
        ca, va = chart.category_axis, chart.value_axis
        ca.format.line.color.rgb = rgb(LINE)
        ca.format.line.width = Pt(0.75)
        ca.major_tick_mark = XL_TICK_MARK.NONE
        ca.tick_labels.font.name = FONT_BODY
        ca.tick_labels.font.size = Pt(font_size)
        ca.tick_labels.font.color.rgb = rgb(SLATE)
        va.format.line.fill.background()
        va.major_tick_mark = XL_TICK_MARK.NONE
        va.has_major_gridlines = True
        va.major_gridlines.format.line.color.rgb = rgb(LINE)
        va.major_gridlines.format.line.width = Pt(0.7)
        va.tick_labels.font.name = FONT_BODY
        va.tick_labels.font.size = Pt(font_size)
        va.tick_labels.font.color.rgb = rgb(MUTED)
        va.tick_labels.number_format = number_format
        va.tick_labels.number_format_is_linked = False
        if max_scale is not None:
            va.maximum_scale = max_scale
        if min_scale is not None:
            va.minimum_scale = min_scale
        return chart

    def bar_chart(self, slide, x, y, w, h, categories, values, colors,
                  number_format='0"%"', max_scale=None, label_size=8.5, font_size=9,
                  gap=45):
        data = CategoryChartData()
        data.categories = categories
        data.add_series("Value", values)
        gf = slide.shapes.add_chart(XL_CHART_TYPE.BAR_CLUSTERED, Inches(x), Inches(y),
                                    Inches(w), Inches(h), data)
        chart = gf.chart
        self._chart_base(chart, font_size)
        chart.has_legend = False
        plot = chart.plots[0]
        plot.gap_width = gap
        plot.vary_by_categories = False
        series = plot.series[0]
        series.format.line.fill.background()
        for i, p in enumerate(series.points):
            p.format.fill.solid()
            p.format.fill.fore_color.rgb = rgb(colors[i % len(colors)])
            p.format.line.fill.background()
        plot.has_data_labels = True
        labels = plot.data_labels
        labels.position = XL_LABEL_POSITION.OUTSIDE_END
        labels.number_format = number_format
        labels.number_format_is_linked = False
        labels.font.name = FONT_BODY
        labels.font.size = Pt(label_size)
        labels.font.bold = True
        labels.font.color.rgb = rgb(INK)
        ca, va = chart.category_axis, chart.value_axis
        ca.format.line.fill.background()
        ca.major_tick_mark = XL_TICK_MARK.NONE
        ca.tick_labels.font.name = FONT_BODY
        ca.tick_labels.font.size = Pt(font_size)
        ca.tick_labels.font.color.rgb = rgb(INK)
        ca.tick_labels.font.bold = True
        va.format.line.fill.background()
        va.major_tick_mark = XL_TICK_MARK.NONE
        va.has_major_gridlines = True
        va.major_gridlines.format.line.color.rgb = rgb(LINE)
        va.major_gridlines.format.line.width = Pt(0.7)
        va.tick_labels.font.name = FONT_BODY
        va.tick_labels.font.size = Pt(font_size)
        va.tick_labels.font.color.rgb = rgb(MUTED)
        va.tick_labels.number_format = number_format
        va.tick_labels.number_format_is_linked = False
        if max_scale is not None:
            va.maximum_scale = max_scale
        return chart

    def line_chart(self, slide, x, y, w, h, categories, series_specs,
                   number_format="$#,##0", max_scale=None, min_scale=None,
                   font_size=8.5, legend=True):
        data = CategoryChartData()
        data.categories = categories
        for name, values, color in series_specs:
            data.add_series(name, values)
        gf = slide.shapes.add_chart(XL_CHART_TYPE.LINE_MARKERS, Inches(x), Inches(y),
                                    Inches(w), Inches(h), data)
        chart = gf.chart
        self._chart_base(chart, font_size)
        chart.has_legend = legend
        if legend:
            chart.legend.position = XL_LEGEND_POSITION.BOTTOM
            chart.legend.include_in_layout = False
            chart.legend.font.name = FONT_BODY
            chart.legend.font.size = Pt(font_size)
            chart.legend.font.color.rgb = rgb(SLATE)
        for i, series in enumerate(chart.series):
            color = series_specs[i][2]
            series.smooth = False
            series.format.line.color.rgb = rgb(color)
            series.format.line.width = Pt(2.6)
            series.marker.style = XL_MARKER_STYLE.CIRCLE
            series.marker.size = 7
            series.marker.format.fill.solid()
            series.marker.format.fill.fore_color.rgb = rgb(color)
            series.marker.format.line.color.rgb = rgb(PAPER)
            series.marker.format.line.width = Pt(1)
        ca, va = chart.category_axis, chart.value_axis
        ca.format.line.color.rgb = rgb(LINE)
        ca.format.line.width = Pt(0.75)
        ca.major_tick_mark = XL_TICK_MARK.NONE
        ca.tick_labels.font.name = FONT_BODY
        ca.tick_labels.font.size = Pt(font_size)
        ca.tick_labels.font.color.rgb = rgb(SLATE)
        va.format.line.fill.background()
        va.major_tick_mark = XL_TICK_MARK.NONE
        va.has_major_gridlines = True
        va.major_gridlines.format.line.color.rgb = rgb(LINE)
        va.major_gridlines.format.line.width = Pt(0.7)
        va.tick_labels.font.name = FONT_BODY
        va.tick_labels.font.size = Pt(font_size)
        va.tick_labels.font.color.rgb = rgb(MUTED)
        va.tick_labels.number_format = number_format
        va.tick_labels.number_format_is_linked = False
        if max_scale is not None:
            va.maximum_scale = max_scale
        if min_scale is not None:
            va.minimum_scale = min_scale
        return chart

    def doughnut_chart(self, slide, x, y, w, h, categories, values, colors):
        data = CategoryChartData()
        data.categories = categories
        data.add_series("Share", values)
        gf = slide.shapes.add_chart(XL_CHART_TYPE.DOUGHNUT, Inches(x), Inches(y),
                                    Inches(w), Inches(h), data)
        chart = gf.chart
        self._chart_base(chart, 8)
        chart.has_legend = False
        plot = chart.plots[0]
        series = plot.series[0]
        for i, p in enumerate(series.points):
            p.format.fill.solid()
            p.format.fill.fore_color.rgb = rgb(colors[i % len(colors)])
            p.format.line.color.rgb = rgb(PAPER)
            p.format.line.width = Pt(2.2)
        try:
            for hole in chart._chartSpace.iter(qn("c:holeSize")):
                hole.set("val", "57")
        except Exception:
            pass
        return chart

    def save(self, filename: str):
        path = os.path.join(ROOT, filename)
        self.prs.save(path)
        return path
