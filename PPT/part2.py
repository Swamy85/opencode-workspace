"""Slides 11-20: BOM, R&D, marketing, tax, India, human cost, affordability, upgrade trap, repair, environment."""
from deck_lib import (
    Deck, M, SW, SH, CW, WHITE, INK, NAVY, PAPER, MAGENTA, CORAL, ORANGE,
    YELLOW, AQUA, CYAN, MINT, PURPLE, LAVENDER, BLUE, SLATE, MUTED, LINE, SOFT,
    FONT_DISPLAY, FONT_BODY
)
from layout_helpers import section
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR


def build(deck: Deck):
    # ------------------------------------------------------------------ 11 ANATOMY
    s = deck.slide("light", notes=(
        "This is an illustrative bill of materials for a premium flagship. Silicon, display and camera together "
        "account for roughly half the cost. Memory has become more important because AI features need capacity and "
        "bandwidth. The exact split varies enormously by vendor, but the direction is clear: the expensive parts are "
        "getting more expensive, and the software bill is now permanent."
    ))
    deck.kicker(s, "02  ·  BILL OF MATERIALS")
    deck.title(s, "Where a $1,000 phone actually goes.", y=0.66, w=10.5, size=31)
    deck.subtitle(s, "An illustrative cost anatomy for a premium flagship — before marketing, retail and margin.", y=1.40, w=10.8)

    parts = [
        ("Silicon & AI", 22, MAGENTA),
        ("Display", 18, ORANGE),
        ("Cameras", 14, AQUA),
        ("Memory & storage", 12, PURPLE),
        ("Materials & frame", 11, BLUE),
        ("R&D and software", 8, CORAL),
        ("Battery & charging", 5, YELLOW),
        ("Assembly & test", 5, MINT),
        ("Other", 5, LAVENDER),
    ]
    deck.doughnut_chart(s, 0.35, 1.72, 5.85, 4.64, [p[0] for p in parts],
                        [p[1] for p in parts], [p[2] for p in parts])
    deck.text(s, 2.18, 3.52, 2.25, 0.55, "≈$1,000", size=24, color=INK,
              font=FONT_DISPLAY, bold=True, align=PP_ALIGN.CENTER)
    deck.text(s, 2.18, 4.04, 2.25, 0.3, "PREMIUM FLAGSHIP", size=7.2, color=SLATE,
              bold=True, align=PP_ALIGN.CENTER, letter_spacing=0.8)
    deck.text(s, 2.18, 4.30, 2.25, 0.45, "BOM + R&D", size=8.2, color=MUTED,
              align=PP_ALIGN.CENTER)

    deck.text(s, 6.35, 1.72, 6.2, 0.24, "SHARE OF ILLUSTRATIVE COST STACK", size=7.4,
              color=INK, bold=True, letter_spacing=0.9)
    for i, (label, value, color) in enumerate(parts):
        y = 2.04 + i * 0.465
        deck.circle(s, 6.44, y + 0.14, 0.115, color)
        deck.text(s, 6.63, y, 2.2, 0.24, label, size=8.9, color=INK, bold=False)
        deck.text(s, 8.85, y - 0.01, 0.62, 0.24, f"{value}%", size=9.3, color=INK,
                  bold=True, align=PP_ALIGN.RIGHT)
        deck.rect(s, 9.62, y + 0.12, 3.0, 0.055, fill=LINE, radius=0.027)
        deck.rect(s, 9.62, y + 0.12, max(0.04, 3.0 * value / 25), 0.055, fill=color, radius=0.027)
    deck.source(s, "Illustrative split for a premium flagship. Actual BOM varies by vendor, volume, component prices and integration. Sources: teardown analyses and industry estimates.",
                y=6.53, w=11.3)
    deck.footer(s, 11)

    # ------------------------------------------------------------------ 12 R&D / AI
    s = deck.slide("light", notes=(
        "AI is doing what the camera did a decade ago: it is becoming the headline feature and the justification for a "
        "premium. On-device models demand NPU area, memory bandwidth and software investment. The estimate of $80–$200 "
        "is a range for the incremental hardware and integration cost, not a retail markup. The paradox is that AI "
        "starts as a differentiator and quickly becomes table stakes."
    ))
    deck.kicker(s, "02  ·  THE INNOVATION PREMIUM")
    deck.title(s, "AI is the new camera: the feature everyone must have.", y=0.66, w=11.3, size=31)
    deck.subtitle(s, "The feature race has a hardware bill — and a permanent software bill.", y=1.44, w=10.6)

    deck.photo(s, "engineer", M, 1.72, 4.28, 5.0, radius=0.22, focus=(0.55, 0.5), tone=1.0)
    deck.glass(s, 1.0, 6.00, 3.55, 0.52, radius=0.26, alpha=15)
    deck.text(s, 1.14, 6.10, 3.28, 0.3, "R&D + SOFTWARE  ≈  8% OF BOM", size=7.8,
              color=WHITE, bold=True, letter_spacing=0.6)

    deck.text(s, 5.32, 1.72, 7.25, 1.18,
              "On-device AI adds an estimated $80–$200 to the cost of a flagship — before a single ad is sold.",
              size=19.2, color=INK, font=FONT_DISPLAY, bold=True, line_spacing=1.06)
    deck.rect(s, 5.34, 2.93, 0.55, 0.045, fill=MAGENTA, radius=0.02)

    rows = [
        ("ai", "CUSTOM SILICON", "NPUs, larger dies and advanced packaging raise wafer and design costs.", MAGENTA),
        ("chip", "MEMORY BANDWIDTH", "More RAM and faster storage are required to run models locally.", ORANGE),
        ("shield", "SOFTWARE COMMITMENT", "Model updates, privacy engineering and multi-year support are ongoing costs.", AQUA),
    ]
    for i, (icon, head, body, color) in enumerate(rows):
        y = 3.22 + i * 0.78
        deck.badge(s, 5.34, y, 0.44, color, icon, icon_scale=0.55)
        deck.text(s, 5.94, y + 0.02, 6.3, 0.24, head, size=9.2, color=INK, bold=True,
                  letter_spacing=0.6)
        deck.text(s, 5.94, y + 0.28, 6.55, 0.36, body, size=8.7, color=SLATE, line_spacing=1.08)

    deck.card(s, 5.32, 5.86, 7.25, 0.72, fill=YELLOW, radius=0.14, shadow=False)
    deck.text(s, 5.52, 5.95, 6.9, 0.5,
              "THE PARADOX   AI justifies the premium first — then becomes table stakes.",
              size=9.6, color=INK, bold=True, letter_spacing=0.2)
    deck.footer(s, 12)

    # ------------------------------------------------------------------ 13 MARKETING
    s = deck.slide("dark", notes=(
        "Marketing does not create the underlying cost, but it shapes how much of that cost can be passed on. Status, "
        "launch cycles and instalments all change the perceived price. The monthly figure is the most effective trick: "
        "it turns a four-figure purchase into a familiar subscription-sized number. This is not inherently dishonest, "
        "but it makes comparison harder and encourages upgrading before a device is worn out."
    ))
    deck.bg_photo(s, "marketing_photo", ["ov_left_dark", "ov_bottom_dark"])
    deck.kicker(s, "02  ·  THE STORY PREMIUM", YELLOW, y=0.55, dark=True)
    deck.title(s, "Premium is a story we buy — often on credit.", y=1.32, w=6.55, size=40, color=WHITE)
    deck.text(s, 0.78, 3.05, 6.1, 0.45, "Three mechanisms turn a better phone into a more expensive habit.",
              size=11.5, color=WHITE, alpha=80)

    insights = [
        ("01", "STATUS, NOT SPECS", "The flagship is a social object. The camera bump is a badge.", MAGENTA),
        ("02", "THE MONTHLY FRAME", "Instalments shrink a $1,000 decision into a familiar monthly number.", YELLOW),
        ("03", "MANUFACTURED URGENCY", "Launch cycles and trade-in offers keep the wheel spinning.", AQUA),
    ]
    for i, (num, head, body, color) in enumerate(insights):
        y = 3.60 + i * 0.90
        deck.text(s, 0.80, y, 0.55, 0.3, num, size=19, color=color, font=FONT_DISPLAY, bold=True)
        deck.text(s, 1.42, y + 0.01, 5.4, 0.25, head, size=9.6, color=WHITE, bold=True,
                  letter_spacing=0.6)
        deck.text(s, 1.42, y + 0.28, 5.5, 0.35, body, size=8.9, color=WHITE, alpha=82)

    deck.glass(s, 8.72, 4.42, 3.85, 1.72, radius=0.18, alpha=15, line=WHITE)
    deck.text(s, 8.95, 4.56, 3.4, 0.25, "THE MONTHLY ILLUSION", size=7.4, color=YELLOW,
              bold=True, letter_spacing=1.1)
    deck.text(s, 8.95, 4.86, 3.4, 0.42, "$1,249  ÷  24  =  $52/mo", size=19.5, color=WHITE,
              font=FONT_DISPLAY, bold=True)
    deck.text(s, 8.95, 5.42, 3.25, 0.5, "The total cost disappears from the conversation.",
              size=8.8, color=WHITE, alpha=78, line_spacing=1.12)
    deck.footer(s, 13, dark=True)

    # ------------------------------------------------------------------ 14 TAX
    s = deck.slide("light", notes=(
        "Taxes and tariffs are a smaller share of the price than silicon, but they are the part policy can change most "
        "quickly. India and Brazil carry relatively high indirect tax and duty burdens; the EU relies more on VAT; the "
        "US has lower headline consumption taxes but state sales taxes vary. Currency matters too: components are "
        "often dollar-denominated, so a weaker local currency raises the landed cost even when nothing else changes."
    ))
    deck.kicker(s, "02  ·  TAX, TRADE & CURRENCY")
    deck.title(s, "Taxes, tariffs and exchange rates stack up.", y=0.66, w=11.2, size=31)
    deck.subtitle(s, "The same handset can carry a very different tax burden in different markets.", y=1.44, w=10.8)

    countries = ["United States", "Japan", "China", "European Union", "India", "Brazil"]
    tax_values = [8, 10, 13, 21, 28, 30]
    deck.text(s, M, 1.72, 6.8, 0.25, "REPRESENTATIVE CONSUMER TAX + DUTY BURDEN", size=7.5,
              color=INK, bold=True, letter_spacing=0.75)
    deck.bar_chart(s, 0.48, 2.02, 6.9, 3.83, countries, tax_values,
                   colors=[MUTED, MUTED, AQUA, BLUE, MAGENTA, ORANGE],
                   number_format='0"%"', max_scale=35, label_size=8.0, font_size=8.8, gap=42)

    deck.photo(s, "money", 7.86, 1.72, 4.35, 2.46, radius=0.18, focus=(0.55, 0.45), tone=1.02)
    callouts = [
        ("TAX CASCADE", "Duties can apply to components, sub-assemblies and the finished device.", MAGENTA),
        ("CURRENCY RISK", "A weaker local currency raises the landed cost of dollar-priced parts.", ORANGE),
        ("BORDER FRICTION", "Customs, compliance and freight add time as well as cost.", AQUA),
    ]
    for i, (head, body, color) in enumerate(callouts):
        y = 4.40 + i * 0.55
        deck.circle(s, 7.99, y + 0.14, 0.12, color)
        deck.text(s, 8.18, y, 1.5, 0.22, head, size=7.6, color=INK, bold=True, letter_spacing=0.5)
        deck.text(s, 9.45, y - 0.02, 3.1, 0.45, body, size=8.3, color=SLATE, line_spacing=1.05)

    deck.card(s, M, 6.10, 11.97, 0.46, fill=INK, radius=0.12, shadow=False)
    deck.text(s, M + 0.22, 6.17, 11.5, 0.28,
              "TAX IS NOT THE WHOLE STORY  —  but it is the part policy can change fastest.",
              size=8.8, color=WHITE, bold=True, letter_spacing=0.2)
    deck.source(s, "Representative combined indirect tax + import duty on a mid-range handset; actual rates vary by model, state and trade route. Sources: OECD Consumption Tax Trends, national customs schedules.",
                y=6.68, w=11.3)
    deck.footer(s, 14)

    # ------------------------------------------------------------------ 15 INDIA
    s = deck.slide("light", notes=(
        "India is a useful case study because it combines scale, price sensitivity and active industrial policy. The "
        "average selling price has risen sharply since 2019, but the mass market remains below ₹30,000. GST, component "
        "duties, local assembly incentives and EMI all interact. The policy question is how to keep the device "
        "affordable while moving up the value chain."
    ))
    deck.kicker(s, "02  ·  CASE STUDY")
    deck.title(s, "India: the value-price squeeze.", y=0.66, w=10.8, size=31)
    deck.subtitle(s, "A huge, price-sensitive market — and a policy experiment in local manufacturing.", y=1.44, w=10.5)

    india_cats = ["2019", "2020", "2021", "2022", "2023", "2024", "2025", "2026E"]
    india_vals = [15.5, 16.5, 18.0, 20.0, 22.5, 24.8, 27.0, 29.0]
    deck.text(s, M, 1.72, 6.8, 0.25, "INDIA AVERAGE SELLING PRICE  (₹ THOUSANDS)", size=7.5,
              color=INK, bold=True, letter_spacing=0.75)
    deck.column_chart(s, 0.56, 2.02, 7.15, 3.92, india_cats, india_vals,
                      colors=[MAGENTA] * 7 + [YELLOW],
                      number_format='"₹"#,##0.0"k"', max_scale=35, label_size=7.5, font_size=8.3, gap=46)

    deck.card(s, 7.95, 1.72, 4.70, 4.35, radius=0.19)
    deck.rect(s, 7.95, 1.72, 4.70, 0.08, fill=ORANGE, radius=0.04)
    deck.rect(s, 7.95, 1.80, 4.70, 0.08, fill=WHITE, radius=0.00)
    deck.rect(s, 7.95, 1.88, 4.70, 0.08, fill="138808", radius=0.04)
    deck.text(s, 8.18, 2.12, 4.1, 0.25, "THE INDIA STACK", size=7.4, color=INK, bold=True,
              letter_spacing=1.0)
    deck.text(s, 11.55, 2.02, 0.85, 0.9, "₹", size=52, color=ORANGE, alpha=20,
              font=FONT_DISPLAY, bold=True, align=PP_ALIGN.RIGHT)

    facts = [
        ("18% GST", "Most smartphones sit in the 18% slab; the effective burden varies by state and model.", MAGENTA),
        ("COMPONENT DUTIES", "Imported displays, camera modules and mechanics can face layered duties.", ORANGE),
        ("LOCAL ASSEMBLY", "Production-linked incentives have scaled domestic assembly rapidly.", AQUA),
        ("EMI CULTURE", "Monthly instalments make premium devices feel accessible — and sticky.", PURPLE),
    ]
    for i, (head, body, color) in enumerate(facts):
        y = 2.78 + i * 0.78
        deck.circle(s, 8.22, y + 0.11, 0.11, color)
        deck.text(s, 8.43, y - 0.02, 2.0, 0.23, head, size=8.1, color=INK, bold=True,
                  letter_spacing=0.45)
        deck.text(s, 8.43, y + 0.23, 3.95, 0.42, body, size=7.9, color=SLATE, line_spacing=1.08)

    deck.card(s, M, 6.10, 7.0, 0.42, fill=SOFT, radius=0.11, shadow=False)
    deck.text(s, M + 0.18, 6.17, 6.7, 0.26,
              "ASP UP ~87% SINCE 2019  •  SUB-₹30K STILL ~60% OF VOLUME", size=8.0, color=INK,
              bold=True, letter_spacing=0.3)
    deck.source(s, "Average selling price, rounded and indicative. GST/duty summary is simplified; verify current rates before publication. Sources: Counterpoint, IDC, Indian government schedules.",
                y=6.64, w=7.3)
    deck.footer(s, 15)

    # ------------------------------------------------------------------ 16 SECTION 03
    section(deck, "03", "The human cost.",
            "When a phone costs more than a month's rent, 'upgrade' becomes a different kind of decision. The burden falls unevenly — on students, families, essential workers and the communities that absorb the world's electronic waste.",
            "sec_human", MAGENTA,
            ["Consumers under pressure", "The upgrade trap", "Repair or replace?", "The environmental bill"],
            16,
            "Shift from economics to lived experience. Avoid treating consumers as a monolith: a $1,000 phone is a "
            "different decision in Zurich than in Mumbai or São Paulo. The next four slides connect affordability, "
            "longevity, repair and waste.")

    # ------------------------------------------------------------------ 17 AFFORDABILITY
    s = deck.slide("light", notes=(
        "The same sticker price means different things in different places. The chart converts a $1,000 phone into "
        "weeks of median disposable income; it is an illustrative comparison, not a precise affordability index. The "
        "personas show how the decision changes: students buy refurbished, families prioritise one long-lived device, "
        "and essential workers worry about repair costs. Affordability is about cash flow and risk, not just price."
    ))
    deck.kicker(s, "03  ·  AFFORDABILITY")
    deck.title(s, "The same phone. Very different sacrifices.", y=0.66, w=11.2, size=31)
    deck.subtitle(s, "A $1,000 sticker price is not the same decision in every household.", y=1.44, w=10.6)

    personas = [
        ("“I buy last year's flagship, or I don't buy.”", "STUDENT", "Refurbished, hand-me-downs, 4–5 year cycles.", MAGENTA),
        ("“The phone is the camera, the school link, the bank.”", "YOUNG FAMILY", "One good device, shared and kept longer.", ORANGE),
        ("“A repair can cost a week's wages.”", "ESSENTIAL WORKER", "Insurance, EMI and repair anxiety.", AQUA),
    ]
    for i, (quote, label, detail, color) in enumerate(personas):
        y = 1.72 + i * 1.32
        deck.card(s, M, y, 4.35, 1.20, radius=0.16)
        deck.text(s, M + 0.20, y + 0.04, 0.5, 0.5, "“", size=30, color=color, font=FONT_DISPLAY, bold=True)
        deck.text(s, M + 0.62, y + 0.15, 3.48, 0.45, quote, size=9.2, color=INK, bold=True, line_spacing=1.08)
        deck.text(s, M + 0.62, y + 0.70, 3.4, 0.2, label, size=7.0, color=color, bold=True,
                  letter_spacing=0.8)
        deck.text(s, M + 0.62, y + 0.90, 3.4, 0.2, detail, size=7.7, color=SLATE)
    deck.text(s, M, 5.75, 4.3, 0.3, "Illustrative personas based on common consumer-research themes.",
              size=7.2, color=MUTED)

    deck.text(s, 5.42, 1.72, 5.2, 0.25, "WEEKS OF MEDIAN DISPOSABLE INCOME FOR A $1,000 PHONE", size=7.2,
              color=INK, bold=True, letter_spacing=0.55)
    aff_c = ["United States", "Germany", "China", "Mexico", "Brazil", "India"]
    aff_v = [2, 2, 4, 7, 9, 14]
    deck.bar_chart(s, 5.30, 2.02, 7.25, 3.85, aff_c, aff_v,
                   colors=[MUTED, MUTED, AQUA, YELLOW, ORANGE, MAGENTA],
                   number_format='0" wks"', max_scale=16, label_size=8.0, font_size=8.7, gap=42)
    deck.card(s, 5.42, 6.02, 7.15, 0.42, fill=SOFT, radius=0.11, shadow=False)
    deck.text(s, 5.60, 6.09, 6.85, 0.26,
              "A $1,000 phone is not $1,000 everywhere.", size=9.0, color=INK, bold=True)
    deck.source(s, "Illustrative comparison using approximate median disposable income; taxes, subsidies and household size vary. Sources: World Bank, OECD, national statistics.",
                y=6.55, w=7.2)
    deck.footer(s, 17)

    # ------------------------------------------------------------------ 18 UPGRADE TRAP
    s = deck.slide("light", notes=(
        "Longevity is shaped by three clocks: software support, battery health and resale value. Budget devices often "
        "stop receiving updates long before the hardware fails. Batteries degrade gradually, then quickly. And resale "
        "values fall sharply after the first year, making the trade-in nudge feel rational. The loop is profitable for "
        "the industry and frustrating for the consumer. Longer support is the biggest single lever."
    ))
    deck.kicker(s, "03  ·  LONGEVITY")
    deck.title(s, "The upgrade trap is part engineering, part business model.", y=0.66, w=11.4, size=31)
    deck.subtitle(s, "Devices rarely die all at once. They are retired by a combination of clocks.", y=1.44, w=10.8)

    deck.card(s, M, 1.72, 6.25, 2.55, fill=INK, radius=0.20, shadow=True)
    deck.text(s, M + 0.28, 1.92, 3.8, 0.22, "AVERAGE REPLACEMENT CYCLE", size=7.4, color=YELLOW,
              bold=True, letter_spacing=1.2)
    deck.runs(s, M + 0.26, 2.18, 3.7, 0.98,
              [{"text": "36–42", "gradient": [YELLOW, ORANGE, MAGENTA], "gradient_angle": 0}],
              size=68, color=YELLOW, font=FONT_DISPLAY, bold=True, line_spacing=0.9)
    deck.text(s, M + 3.05, 2.95, 1.6, 0.34, "months", size=16, color=WHITE, alpha=80)
    deck.text(s, M + 0.30, 3.56, 5.6, 0.45,
              "Up from roughly 24 months in 2018 — longer life, but not always by choice.",
              size=9.2, color=WHITE, alpha=72)

    mini = [
        ("2 yrs", "BUDGET SOFTWARE SUPPORT", "Typical entry-tier update window.", MAGENTA),
        ("80%", "BATTERY HEALTH", "After roughly 500–800 cycles.", ORANGE),
        ("35%", "RESALE VALUE", "Remaining after four years.", AQUA),
    ]
    for i, (value, label, desc, color) in enumerate(mini):
        x = M + i * 2.10
        deck.card(s, x, 4.45, 1.96, 1.32, radius=0.15)
        deck.text(s, x + 0.20, 4.58, 1.4, 0.4, value, size=21, color=color, font=FONT_DISPLAY, bold=True)
        deck.text(s, x + 0.20, 5.06, 1.65, 0.22, label, size=6.3, color=INK, bold=True,
                  letter_spacing=0.45)
        deck.text(s, x + 0.20, 5.30, 1.62, 0.36, desc, size=7.6, color=SLATE, line_spacing=1.05)

    deck.card(s, 7.20, 1.72, 5.45, 4.90, radius=0.19)
    deck.text(s, 7.46, 1.92, 4.9, 0.22, "THE LOCK-IN LOOP", size=7.6, color=INK, bold=True,
              letter_spacing=1.0)
    deck.text(s, 7.46, 2.16, 4.9, 0.25, "Why replacing often feels easier than repairing.", size=8.9, color=SLATE)
    deck.line(s, 7.70, 2.66, 7.70, 5.92, color=LINE, width=1.8)
    loop = [
        ("1", "SUPPORT ENDS", "Updates stop; apps and security slowly degrade.", MAGENTA),
        ("2", "BATTERY FADES", "Charging slows and battery anxiety sets in.", ORANGE),
        ("3", "REPAIR COST SPIKES", "A cracked screen or back glass approaches replacement cost.", AQUA),
        ("4", "TRADE-IN NUDGE", "A 'generous' offer makes the new model feel almost rational.", PURPLE),
    ]
    for i, (num, head, body, color) in enumerate(loop):
        y = 2.52 + i * 0.86
        deck.circle(s, 7.70, y + 0.16, 0.34, color)
        deck.text(s, 7.55, y + 0.06, 0.30, 0.2, num, size=8.0, color=WHITE, bold=True,
                  align=PP_ALIGN.CENTER)
        deck.text(s, 8.02, y, 4.2, 0.23, head, size=9.0, color=INK, bold=True, letter_spacing=0.5)
        deck.text(s, 8.02, y + 0.25, 4.25, 0.42, body, size=8.1, color=SLATE, line_spacing=1.06)
    deck.pill(s, 7.46, 6.04, 1.38, 0.32, "↻  REPEAT", fill=SOFT, color=INK, size=7.2)

    deck.card(s, M, 6.02, 6.25, 0.52, fill=SOFT, radius=0.12, shadow=False)
    deck.text(s, M + 0.20, 6.11, 5.9, 0.32,
              "Longer software support is the single biggest longevity lever.", size=9.0, color=INK, bold=True)
    deck.source(s, "Ranges are illustrative and vary by brand, model and region.", y=6.66, w=6.0)
    deck.footer(s, 18)

    # ------------------------------------------------------------------ 19 REPAIR
    s = deck.slide("light", notes=(
        "Repair economics are central to longevity. A screen or back-glass repair can approach a third to half of a "
        "phone's value, which makes replacement look rational. Parts pairing, proprietary tools and limited service "
        "access raise the practical barrier even when a part is technically available. Right-to-repair policy aims to "
        "change that equation by requiring access to parts, tools, manuals and software."
    ))
    deck.kicker(s, "03  ·  REPAIR")
    deck.title(s, "Repair or replace? The math is rigged.", y=0.66, w=11.0, size=31)
    deck.subtitle(s, "When a repair costs half the device, replacement starts to look like the sensible choice.", y=1.44, w=10.9)

    deck.photo(s, "repair_lab1", M, 1.72, 4.70, 3.52, radius=0.20, focus=(0.5, 0.45), tone=1.0)
    deck.card(s, M, 5.38, 4.70, 0.94, fill=INK, radius=0.15, shadow=True)
    deck.text(s, M + 0.22, 5.48, 4.25, 0.72,
              "The greenest phone is the one you already own.", size=12.5, color=WHITE,
              font=FONT_DISPLAY, bold=True, line_spacing=1.02)

    deck.text(s, 5.60, 1.72, 6.7, 0.25, "TYPICAL REPAIR COST AS A SHARE OF DEVICE VALUE", size=7.4,
              color=INK, bold=True, letter_spacing=0.6)
    repair_c = ["Battery", "Charging port", "Camera", "Screen", "Back glass"]
    repair_v = [12, 18, 25, 30, 50]
    deck.bar_chart(s, 5.48, 2.02, 6.65, 3.20, repair_c, repair_v,
                   colors=[MUTED, AQUA, BLUE, ORANGE, MAGENTA],
                   number_format='0"%"', max_scale=60, label_size=8.0, font_size=8.6, gap=42)

    barriers = [
        ("PARTS PAIRING", "Software can block a genuine part unless it is paired by an authorised service.", MAGENTA),
        ("PROPRIETARY TOOLS", "Specialist equipment and adhesives raise the barrier for independent shops.", ORANGE),
        ("SERVICE ACCESS", "Limited manuals and parts distribution keep repair inside the brand's network.", AQUA),
    ]
    for i, (head, body, color) in enumerate(barriers):
        x = 5.58 + i * 2.23
        deck.card(s, x, 5.40, 2.12, 0.98, radius=0.14)
        deck.rect(s, x + 0.16, 5.54, 0.30, 0.045, fill=color, radius=0.02)
        deck.text(s, x + 0.16, 5.63, 1.82, 0.2, head, size=6.9, color=INK, bold=True, letter_spacing=0.4)
        deck.text(s, x + 0.16, 5.85, 1.82, 0.45, body, size=6.9, color=SLATE, line_spacing=1.04)
    deck.source(s, "Illustrative repair-cost ranges; parts and labour vary widely by model and market. Sources: iFixit, PIRG, repair-industry estimates.",
                y=6.55, w=11.0)
    deck.footer(s, 19)

    # ------------------------------------------------------------------ 20 ENVIRONMENT
    s = deck.slide("dark", notes=(
        "The environmental bill is real and unevenly distributed. The Global E-waste Monitor estimates 62 million tonnes "
        "of e-waste in 2022, with only 22.3% formally collected and recycled, and projects 82 million tonnes by 2030. "
        "Phones are a small share by weight but a high-value, high-impact stream: they contain precious and critical "
        "metals that are hard to recover. The most sustainable device is usually the one kept in use the longest."
    ))
    deck.bg_photo(s, "env_hero", ["ov_left_dark", "ov_bottom_dark"])
    deck.kicker(s, "03  ·  THE PLANETARY BILL", YELLOW, y=0.55, dark=True)
    deck.title(s, "The environmental bill arrives later — and somewhere else.", y=1.22, w=8.4, size=37, color=WHITE)
    deck.text(s, 0.76, 2.72, 6.5, 1.25,
              "Every phone is a small mine: dozens of elements, tiny quantities, and a recycling system that captures only a fraction of the value.",
              size=12.4, color=WHITE, alpha=82, line_spacing=1.2)

    stats = [
        ("62 Mt", "E-WASTE IN 2022", "A record year for discarded electronics.", MAGENTA),
        ("22.3%", "FORMALLY RECYCLED", "Most e-waste is not captured by formal systems.", AQUA),
        ("82 Mt", "PROJECTED BY 2030", "A 33% increase in less than a decade.", YELLOW),
    ]
    for i, (value, label, desc, color) in enumerate(stats):
        x = 0.72 + i * 2.50
        deck.glass(s, x, 5.18, 2.32, 1.30, radius=0.16, alpha=23)
        deck.text(s, x + 0.18, 5.30, 1.9, 0.38, value, size=23, color=color, font=FONT_DISPLAY, bold=True)
        deck.text(s, x + 0.18, 5.73, 1.95, 0.2, label, size=6.4, color=WHITE, bold=True, letter_spacing=0.45)
        deck.text(s, x + 0.18, 5.95, 1.95, 0.38, desc, size=7.2, color=WHITE, alpha=74, line_spacing=1.04)

    deck.glass(s, 8.98, 4.38, 3.62, 1.92, radius=0.18, alpha=23)
    deck.text(s, 9.18, 4.56, 3.2, 0.25, "A MATERIALS PROBLEM", size=7.2, color=YELLOW, bold=True,
              letter_spacing=1.0)
    deck.text(s, 9.18, 4.86, 3.15, 1.05,
              "60+ elements in every phone. Most are never recovered.", size=17.2, color=WHITE,
              font=FONT_DISPLAY, bold=True, line_spacing=1.03)
    deck.source(s, "Sources: UNITAR/ITU, Global E-waste Monitor 2024. E-waste includes all electrical and electronic equipment, not phones alone.",
                y=6.66, w=9.6, dark=True)
    deck.footer(s, 20, dark=True)
