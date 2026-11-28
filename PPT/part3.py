"""Slides 21-29: solutions, policy, industry, consumer, futures, close, Q&A, sources."""
from deck_lib import (
    Deck, M, SW, SH, CW, WHITE, INK, NAVY, PAPER, MAGENTA, CORAL, ORANGE,
    YELLOW, AQUA, CYAN, MINT, PURPLE, LAVENDER, BLUE, SLATE, MUTED, LINE, SOFT,
    FONT_DISPLAY, FONT_BODY
)
from layout_helpers import section
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR


def build(deck: Deck):
    # ------------------------------------------------------------------ 21 SECTION 04
    section(deck, "04", "The way forward.",
            "The future of the phone does not have to be more expensive. It has to be more circular, more repairable and more honestly priced. The final section turns the diagnosis into a practical playbook.",
            "sec_forward", MINT,
            ["Three levers, one outcome", "Policy playbook", "Industry & consumer playbook", "Three futures to 2030"],
            21,
            "Transition from diagnosis to agency. Emphasise that no single actor can solve this alone: policy sets the "
            "rules, industry designs the product, and consumers decide what they reward with their money. The final "
            "slides offer concrete, politically plausible and commercially viable actions.")

    # ------------------------------------------------------------------ 22 SOLUTIONS FRAMEWORK
    s = deck.slide("light", notes=(
        "The framework has three levers. Policy can change the tax and repair environment. Industry can design for "
        "longevity and price parts fairly. Consumers can reward longer support and repair with their purchasing "
        "decisions. The shared outcome is a lower total cost of ownership, longer device life and less waste. None of "
        "these levers requires a technological miracle; they require aligned incentives."
    ))
    deck.kicker(s, "04  ·  THE PLAYBOOK")
    deck.title(s, "Three levers. One shared outcome.", y=0.66, w=11.0, size=31)
    deck.subtitle(s, "Make innovation affordable — without asking any single actor to do everything.", y=1.44, w=10.8)

    pillars = [
        ("POLICY", "Set the rules that reward longevity.", "scale", MAGENTA,
         ["Tax essential devices less", "Mandate 7-year security updates", "Require repairability labels", "Open public procurement to long-life devices"]),
        ("INDUSTRY", "Design for the second owner.", "repair", ORANGE,
         ["Modular batteries and displays", "Fair, transparent parts pricing", "Publish a cost and support breakdown", "Sell outcomes, not just upgrades"]),
        ("CONSUMER", "Reward what lasts.", "users", AQUA,
         ["Buy last year's flagship", "Check the update policy first", "Repair before replacing", "Use trade-in and refurbished channels"]),
    ]
    for i, (head, sub, icon, color, actions) in enumerate(pillars):
        x = M + i * 4.06
        deck.card(s, x, 1.72, 3.86, 4.38, radius=0.19)
        deck.rect(s, x, 1.72, 3.86, 0.075, fill=color, radius=0.037)
        deck.badge(s, x + 0.26, 1.96, 0.55, color, icon, icon_scale=0.55)
        deck.text(s, x + 0.94, 2.01, 2.65, 0.28, head, size=15.5, color=INK, font=FONT_DISPLAY, bold=True)
        deck.text(s, x + 0.94, 2.35, 2.65, 0.3, sub, size=8.0, color=SLATE)
        for j, action in enumerate(actions):
            y = 3.00 + j * 0.66
            deck.circle(s, x + 0.34, y + 0.11, 0.18, color, alpha=18)
            deck.circle(s, x + 0.34, y + 0.11, 0.065, color)
            deck.text(s, x + 0.58, y - 0.01, 3.0, 0.5, action, size=8.4, color=INK, line_spacing=1.06)
        deck.card(s, x + 0.20, 5.48, 3.46, 0.46, fill=SOFT, radius=0.10, shadow=False)
        deck.text(s, x + 0.34, 5.56, 3.2, 0.24,
                  ["Lower bills", "Longer life", "Better choices"][i].upper(), size=7.2,
                  color=color, bold=True, letter_spacing=0.7)

    deck.card(s, M, 6.24, 11.97, 0.44, fill=INK, radius=0.12, shadow=False)
    deck.text(s, M + 0.22, 6.31, 11.5, 0.28,
              "OUTCOME   Lower total cost of ownership  •  longer device life  •  less waste  •  more trust.",
              size=8.8, color=WHITE, bold=True, letter_spacing=0.2)
    deck.footer(s, 22)

    # ------------------------------------------------------------------ 23 POLICY
    s = deck.slide("light", notes=(
        "These four policies are designed to be concrete and feasible. Tax relief on essential devices is expensive but "
        "targetable. Repairability labels already exist in France and the EU is expanding the approach. Seven-year "
        "security updates are now offered by some premium brands, so mandating them is less radical than it sounds. "
        "Public procurement can create a reliable demand signal for long-life devices."
    ))
    deck.kicker(s, "04  ·  POLICY PLAYBOOK")
    deck.title(s, "Four policies that would change the math.", y=0.66, w=11.4, size=31)
    deck.subtitle(s, "Not moonshots. Rules that make the affordable choice the rational choice.", y=1.44, w=10.6)

    policies = [
        ("01", "Make the essential cheaper", "Lower GST/VAT on sub-$300 devices; phase out duty stacking on repair parts and components.", MAGENTA, 5, 4),
        ("02", "Make repairability a label", "Score phones on parts availability, tools, manuals and software locks — displayed at the point of sale.", ORANGE, 4, 5),
        ("03", "Mandate seven years of updates", "Security and OS support with clear end dates; exceptions only for genuinely constrained low-end devices.", AQUA, 5, 3),
        ("04", "Buy for longevity", "Use public procurement, school programmes and employee schemes to shift volume toward long-life devices.", PURPLE, 4, 4),
    ]
    coords = [(M, 1.72), (6.77, 1.72), (M, 3.96), (6.77, 3.96)]
    for (num, head, body, color, impact, feasible), (x, y) in zip(policies, coords):
        deck.card(s, x, y, 5.87, 2.10, radius=0.18)
        deck.rect(s, x, y, 0.07, 2.1, fill=color, radius=0.035)
        deck.text(s, x + 0.24, y + 0.20, 0.55, 0.35, num, size=23, color=color, font=FONT_DISPLAY, bold=True)
        deck.text(s, x + 0.90, y + 0.23, 4.7, 0.3, head, size=12.7, color=INK, font=FONT_DISPLAY, bold=True)
        deck.text(s, x + 0.90, y + 0.62, 4.65, 0.72, body, size=8.6, color=SLATE, line_spacing=1.12)
        deck.text(s, x + 0.90, y + 1.52, 0.7, 0.2, "IMPACT", size=6.4, color=MUTED, bold=True, letter_spacing=0.5)
        for k in range(5):
            deck.circle(s, x + 1.55 + k * 0.18, y + 1.62, 0.10, color if k < impact else LINE)
        deck.text(s, x + 2.65, y + 1.52, 1.1, 0.2, "FEASIBILITY", size=6.4, color=MUTED, bold=True, letter_spacing=0.5)
        for k in range(5):
            deck.circle(s, x + 3.55 + k * 0.18, y + 1.62, 0.10, INK if k < feasible else LINE)

    deck.text(s, M, 6.28, 11.8, 0.35,
              "POLICY WINDOW   EU repairability index  •  India's production-linked incentives  •  US state right-to-repair bills  •  UK right-to-repair rules",
              size=7.8, color=SLATE, bold=True, letter_spacing=0.3)
    deck.footer(s, 23)

    # ------------------------------------------------------------------ 24 INDUSTRY
    s = deck.slide("light", notes=(
        "Industry does not need to wait for regulation. Modular design, fair parts pricing, longer software support and "
        "longevity-oriented business models are all commercially testable. The strongest argument is not altruism: a "
        "phone that lasts longer builds brand trust and creates recurring service relationships. The design brief "
        "should be 'second owner first', not 'launch day first'."
    ))
    deck.kicker(s, "04  ·  INDUSTRY PLAYBOOK")
    deck.title(s, "Design for the second owner, not just the first.", y=0.66, w=11.6, size=31)
    deck.subtitle(s, "Longevity is a product decision before it is a policy outcome.", y=1.44, w=10.6)

    deck.photo(s, "repair_lab2", M, 1.72, 4.10, 4.72, radius=0.20, focus=(0.42, 0.52), tone=1.0)
    deck.rect(s, 0.88, 5.68, 3.70, 0.55, fill=NAVY, radius=0.27, alpha=66, line=WHITE,
              line_width=0.5, shadow=False)
    deck.text(s, 1.02, 5.79, 3.42, 0.3, "DESIGN FOR REPAIR", size=7.8, color=WHITE, bold=True,
              letter_spacing=1.2)

    moves = [
        ("materials", "MODULAR BY DESIGN", "User-replaceable battery, display and camera; screws over glue.", MAGENTA),
        ("coin", "FAIR PARTS PRICING", "A transparent parts catalogue with predictable, capped prices.", ORANGE),
        ("shield", "SOFTWARE AS A COMMITMENT", "Seven years of OS and security updates, plus battery-health tools.", AQUA),
        ("recycle", "BUSINESS MODELS THAT LAST", "Trade-in, refurbishment and device-as-a-service done properly.", PURPLE),
    ]
    for i, (icon, head, body, color) in enumerate(moves):
        y = 1.76 + i * 1.02
        deck.badge(s, 5.14, y, 0.50, color, icon, icon_scale=0.55)
        deck.text(s, 5.80, y + 0.02, 6.8, 0.25, head, size=9.6, color=INK, bold=True,
                  letter_spacing=0.55)
        deck.text(s, 5.80, y + 0.30, 6.85, 0.45, body, size=9.0, color=SLATE, line_spacing=1.1)
        if i < 3:
            deck.line(s, 5.14, y + 0.64, 12.55, y + 0.64, color=LINE, width=0.6)

    deck.text(s, 5.14, 5.98, 7.3, 0.6,
              "The most profitable phone is not always the one sold most often.",
              size=15.5, color=INK, font=FONT_DISPLAY, bold=True, line_spacing=0.98)
    deck.footer(s, 24)

    # ------------------------------------------------------------------ 25 CONSUMER
    s = deck.slide("light", notes=(
        "Consumers are not powerless. The five filters make the decision more explicit: need, support, repair, timing "
        "and total cost. Buying last year's flagship is often the single biggest saving. Keeping a device for four "
        "years instead of two roughly halves the annual cost. The savings example is illustrative, not a guarantee, "
        "but the direction is robust."
    ))
    deck.kicker(s, "04  ·  CONSUMER PLAYBOOK")
    deck.title(s, "Buy once. Buy well. Keep it longer.", y=0.66, w=11.2, size=31)
    deck.subtitle(s, "Five questions before the next upgrade — and the math that makes patience pay.", y=1.44, w=10.8)

    deck.card(s, M, 1.70, 7.10, 4.55, radius=0.19)
    steps = [
        ("01", "DO I NEED THE UPGRADE?", "Name the problem. If the battery is the issue, start with a battery repair.", MAGENTA),
        ("02", "WILL IT GET 5+ YEARS OF UPDATES?", "Check the published support window before you check the camera.", ORANGE),
        ("03", "CAN THE BATTERY BE REPLACED?", "A replaceable battery is the difference between three and six years.", AQUA),
        ("04", "WHAT DOES A SCREEN REPAIR COST?", "A repair quote is part of the purchase price. Ask early.", PURPLE),
        ("05", "IS LAST YEAR'S FLAGSHIP STILL AVAILABLE?", "Often 25–40% cheaper with most of the capability.", BLUE),
    ]
    for i, (num, head, body, color) in enumerate(steps):
        y = 1.88 + i * 0.82
        deck.circle(s, 1.04, y + 0.24, 0.38, color, alpha=15)
        deck.text(s, 0.87, y + 0.13, 0.35, 0.22, num, size=7.8, color=color, bold=True,
                  align=PP_ALIGN.CENTER)
        deck.text(s, 1.38, y + 0.03, 6.0, 0.24, head, size=8.8, color=INK, bold=True,
                  letter_spacing=0.4)
        deck.text(s, 1.38, y + 0.28, 5.95, 0.4, body, size=8.2, color=SLATE, line_spacing=1.06)
        if i < 4:
            deck.line(s, 1.04, y + 0.56, 7.55, y + 0.56, color=LINE, width=0.5)

    deck.card(s, 8.12, 1.70, 4.53, 4.55, fill=INK, radius=0.19, shadow=True)
    deck.text(s, 8.38, 1.92, 3.9, 0.22, "POTENTIAL 4-YEAR SAVINGS", size=7.2, color=YELLOW,
              bold=True, letter_spacing=1.0)
    deck.text(s, 8.38, 2.16, 3.9, 0.75, "$1,360", size=45, color=WHITE, font=FONT_DISPLAY, bold=True)
    deck.text(s, 8.38, 2.94, 3.35, 0.3, "vs. buying a new flagship every two years", size=8.3, color=WHITE, alpha=68)
    savings = [
        ("Buy last year's flagship", "+$360", MAGENTA),
        ("Keep it twice as long", "+$600", AQUA),
        ("Repair, don't replace", "+$400", YELLOW),
    ]
    for i, (label, amount, color) in enumerate(savings):
        y = 3.48 + i * 0.60
        deck.text(s, 8.38, y, 2.5, 0.24, label, size=8.6, color=WHITE, alpha=82)
        deck.text(s, 11.05, y - 0.01, 1.25, 0.26, amount, size=10.0, color=color, bold=True,
                  align=PP_ALIGN.RIGHT)
        deck.line(s, 8.38, y + 0.34, 12.30, y + 0.34, color=WHITE, width=0.45)
    deck.text(s, 8.38, 5.72, 3.8, 0.45,
              "Illustrative: $1,200 flagship, 4-year horizon, 30% previous-gen discount.",
              size=7.0, color=WHITE, alpha=52, line_spacing=1.05)

    deck.card(s, M, 6.38, 11.97, 0.38, fill=SOFT, radius=0.10, shadow=False)
    deck.text(s, M + 0.20, 6.44, 11.6, 0.24,
              "ASK FOR THE UPDATE POLICY BEFORE YOU ASK FOR THE DISCOUNT.", size=8.1, color=INK,
              bold=True, letter_spacing=0.4)
    deck.footer(s, 25)

    # ------------------------------------------------------------------ 26 FUTURES
    s = deck.slide("light", notes=(
        "These are scenarios, not forecasts. The base case continues the current trajectory. The optimistic case assumes "
        "repairability, competition and modularity bend the cost curve. The risk case assumes AI and geopolitics push "
        "prices further up. The message is that the future is a choice, not a forecast: policy and design decisions "
        "determine which line we land on."
    ))
    deck.kicker(s, "04  ·  2027–2030")
    deck.title(s, "Three futures for the flagship phone.", y=0.66, w=11.0, size=31)
    deck.subtitle(s, "The trajectory is not destiny. Design and policy decide which line we land on.", y=1.44, w=10.8)

    years = ["2026", "2027", "2028", "2029", "2030"]
    deck.text(s, M, 1.72, 7.1, 0.25, "ILLUSTRATIVE FLAGSHIP PRICE SCENARIOS  (USD)", size=7.4,
              color=INK, bold=True, letter_spacing=0.6)
    deck.line_chart(s, 0.58, 2.02, 7.25, 3.98, years, [
        ("Base case", [1320, 1360, 1400, 1440, 1480], YELLOW),
        ("Optimistic", [1250, 1200, 1160, 1120, 1080], AQUA),
        ("Risk case", [1350, 1450, 1560, 1670, 1780], CORAL),
    ], number_format="$#,##0", max_scale=1900, min_scale=900, font_size=8.0, legend=True)
    deck.text(s, M, 6.04, 7.1, 0.22, "Illustrative scenarios, not forecasts. Actual prices depend on technology, trade and competition.", size=6.8, color=MUTED)

    deck.text(s, 8.14, 1.72, 4.4, 0.25, "WHAT COULD CHANGE THE CURVE", size=7.4, color=INK,
              bold=True, letter_spacing=0.6)
    deck.line(s, 8.44, 2.24, 8.44, 5.55, color=LINE, width=1.8)
    future = [
        ("2027", "AI becomes standard", "On-device intelligence moves from halo feature to baseline expectation.", MAGENTA),
        ("2028", "Repair goes mainstream", "Repairability scores appear on shelf labels and comparison sites.", ORANGE),
        ("2029", "Circular materials scale", "Battery passports and recycled critical metals become normal.", AQUA),
        ("2030", "Seven years is the norm", "Long support and modular flagships reset the value equation.", PURPLE),
    ]
    for i, (year, head, body, color) in enumerate(future):
        y = 2.10 + i * 0.92
        deck.circle(s, 8.44, y + 0.15, 0.30, color, line=PAPER)
        deck.text(s, 7.30, y - 0.02, 0.94, 0.22, year, size=7.8, color=color, bold=True,
                  align=PP_ALIGN.RIGHT)
        deck.text(s, 8.74, y - 0.02, 3.9, 0.23, head, size=9.0, color=INK, bold=True,
                  letter_spacing=0.3)
        deck.text(s, 8.74, y + 0.24, 3.85, 0.42, body, size=7.9, color=SLATE, line_spacing=1.05)

    deck.card(s, M, 6.28, 11.97, 0.42, fill=INK, radius=0.11, shadow=False)
    deck.text(s, M + 0.20, 6.35, 11.5, 0.26,
              "THE CHOICE   The base case is not destiny. Policy and design decide which line we land on.",
              size=8.8, color=WHITE, bold=True, letter_spacing=0.2)
    deck.footer(s, 26)

    # ------------------------------------------------------------------ 27 CONCLUSION
    s = deck.slide("dark", notes=(
        "Close on the normative claim: innovation should not be a luxury tax. The three asks are deliberately simple: "
        "transparent pricing, seven-year support and repair for all. They are measurable, achievable and mutually "
        "reinforcing. End with a direct invitation to discuss which lever the audience can move first."
    ))
    deck.bg_photo(s, "closing", ["ov_closing", "ov_bottom_dark"])
    deck.kicker(s, "THE ASK", YELLOW, y=0.55, dark=True)
    deck.text(s, 0.76, 1.32, 7.2, 0.68, "Innovation should", size=44, color=WHITE,
              font=FONT_DISPLAY, bold=True, line_spacing=0.92)
    deck.text(s, 0.76, 1.92, 7.2, 0.68, "not be a", size=44, color=WHITE,
              font=FONT_DISPLAY, bold=True, line_spacing=0.92)
    deck.runs(s, 0.76, 2.52, 7.2, 0.68,
              [{"text": "luxury tax.", "gradient": [YELLOW, ORANGE, MAGENTA], "gradient_angle": 0}],
              size=44, color=YELLOW, font=FONT_DISPLAY, bold=True, line_spacing=0.92)
    deck.text(s, 0.78, 3.58, 6.6, 0.9,
              "Make the next upgrade cost less — for people, for budgets and for the planet.",
              size=14.5, color=WHITE, alpha=86, line_spacing=1.18)
    deck.text(s, 0.80, 5.18, 6.0, 0.22, "THREE THINGS TO ASK FOR", size=7.4, color=YELLOW,
              bold=True, letter_spacing=1.2)
    deck.pill(s, 0.78, 5.48, 2.23, 0.47, "TRANSPARENT PRICING", fill=WHITE, color=INK, size=8.0, alpha=92)
    deck.pill(s, 3.12, 5.48, 1.95, 0.47, "7-YEAR SUPPORT", fill=WHITE, color=INK, size=8.0, alpha=92)
    deck.pill(s, 5.18, 5.48, 1.92, 0.47, "REPAIR FOR ALL", fill=WHITE, color=INK, size=8.0, alpha=92)
    deck.text(s, 0.78, 6.45, 5.8, 0.28, "THANK YOU  /  QUESTIONS & DISCUSSION", size=8.2, color=WHITE,
              alpha=62, bold=True, letter_spacing=1.0)
    deck.footer(s, 27, dark=True)

    # ------------------------------------------------------------------ 28 Q&A
    s = deck.slide("light", notes=(
        "Invite questions, challenges and counterexamples. If the discussion stalls, offer three prompts: Which cost "
        "driver is most overstated? Would you pay more for a phone that lasts twice as long? What would make repair "
        "mainstream in your market? Replace the contact details before presenting."
    ))
    deck.kicker(s, "Q&A  /  DISCUSSION")
    deck.text(s, M, 1.18, 7.0, 0.9, "Let's talk.", size=58, color=INK, font=FONT_DISPLAY, bold=True)
    deck.text(s, M, 2.35, 6.5, 0.8,
              "Questions, challenges and counterarguments are welcome. The best solutions will come from arguing with the evidence.",
              size=12.6, color=SLATE, line_spacing=1.2)
    deck.card(s, M, 3.55, 6.55, 1.55, radius=0.18)
    deck.text(s, M + 0.28, 3.74, 5.9, 0.24, "PREPARED BY", size=7.2, color=MAGENTA, bold=True,
              letter_spacing=1.0)
    deck.text(s, M + 0.28, 4.02, 5.9, 0.34, "[Your Name]  •  [Course / Team]", size=13.5, color=INK,
              font=FONT_DISPLAY, bold=True)
    deck.text(s, M + 0.28, 4.42, 5.9, 0.3, "[your.email@example.com]  •  November 2026", size=9.0, color=SLATE)
    deck.text(s, M, 5.55, 6.5, 0.6,
              "Full sources and image credits are on the next slide.",
              size=9.2, color=MUTED, line_spacing=1.1)
    deck.rect(s, M, 6.50, 0.55, 0.06, fill=MAGENTA, radius=0.03)
    deck.rect(s, M + 0.65, 6.50, 0.55, 0.06, fill=ORANGE, radius=0.03)
    deck.rect(s, M + 1.30, 6.50, 0.55, 0.06, fill=AQUA, radius=0.03)

    deck.photo(s, "phone_hand", 7.92, 1.30, 4.62, 2.55, radius=0.20, focus=(0.5, 0.45), tone=1.0)
    deck.photo(s, "repair_lab1", 7.92, 4.04, 2.22, 2.18, radius=0.18, focus=(0.5, 0.5), tone=1.0)
    deck.photo(s, "shopping", 10.32, 4.04, 2.22, 2.18, radius=0.18, focus=(0.5, 0.5), tone=1.0)
    deck.footer(s, 28)

    # ------------------------------------------------------------------ 29 SOURCES
    s = deck.slide("light", notes=(
        "All figures are rounded and indicative. The deck draws on public market trackers, e-waste research, tax "
        "databases and repair advocacy. Before publishing or submitting, verify the latest values and add the exact "
        "edition or access date required by your institution. Images are used for educational presentation purposes; "
        "check the licence terms if you redistribute the deck."
    ))
    deck.kicker(s, "REFERENCES & NOTES")
    deck.title(s, "Sources, definitions and image credits.", y=0.66, w=11.4, size=28)
    deck.rect(s, M, 1.42, 0.55, 0.05, fill=MAGENTA, radius=0.02)
    deck.rect(s, M + 0.65, 1.42, 0.55, 0.05, fill=ORANGE, radius=0.02)
    deck.rect(s, M + 1.30, 1.42, 0.55, 0.05, fill=AQUA, radius=0.02)

    deck.text(s, M, 1.70, 3.72, 0.25, "DATA & REPORTS", size=8.2, color=MAGENTA, bold=True,
              letter_spacing=0.9)
    deck.text(s, M, 2.02, 3.72, 4.2,
              "•  IDC, Worldwide Quarterly Mobile Phone Tracker, 2024–2025.\n"
              "•  Counterpoint Research, global ASP and premium-segment analyses, 2024–2025.\n"
              "•  Canalys, global smartphone market pulse, 2025.\n"
              "•  GSMA Intelligence, The Mobile Economy, 2025.\n"
              "•  UNITAR/ITU, Global E-waste Monitor 2024.\n"
              "•  OECD, Consumption Tax Trends, 2024.\n"
              "•  World Bank and OECD income data, 2024.\n"
              "•  iFixit repairability scores; PIRG right-to-repair research.\n"
              "•  Company launch events and pricing pages: Apple, Samsung, Google, Xiaomi, 2024–2026.",
              size=7.7, color=SLATE, line_spacing=1.16)

    deck.text(s, 4.72, 1.70, 3.72, 0.25, "DEFINITIONS", size=8.2, color=ORANGE, bold=True,
              letter_spacing=0.9)
    deck.text(s, 4.72, 2.02, 3.72, 3.0,
              "•  ASP — average selling price across all units sold.\n"
              "•  BOM — bill of materials; the direct component and assembly cost.\n"
              "•  Premium tier — devices priced above roughly $600.\n"
              "•  Right to repair — access to parts, tools, manuals and software.\n"
              "•  Planned obsolescence — design or policy that shortens useful life.\n"
              "•  Total cost of ownership — purchase price plus repairs, accessories and service.",
              size=7.7, color=SLATE, line_spacing=1.16)

    deck.text(s, 8.76, 1.70, 3.72, 0.25, "IMAGE CREDITS", size=8.2, color=AQUA, bold=True,
              letter_spacing=0.9)
    deck.text(s, 8.76, 2.02, 3.72, 2.15,
              "•  Unsplash contributors — phone, circuit, store, student and earth photography. Unsplash License.\n"
              "•  Muntaka Chasant / Wikimedia Commons — Agbogbloshie, Ghana. CC BY-SA 4.0.\n"
              "•  Redaktion NdW / Wikimedia Commons — Repair Lab. CC BY 2.0.\n"
              "•  Purdue Engineering / Wikimedia Commons — semiconductor wafer. CC BY 4.0.\n"
              "•  AgainErick / Wikimedia Commons — Port of Rotterdam. CC BY-SA 4.0.\n"
              "•  INPE / Wikimedia Commons — lithium mining, Argentina. CC BY-SA 2.0.\n"
              "•  茅野ふたば / Wikimedia Commons — iPhone 17 unboxing. CC BY-SA 4.0.",
              size=7.4, color=SLATE, line_spacing=1.12)

    deck.line(s, M, 4.36, SW - M, 4.36, color=LINE, width=0.8)
    deck.text(s, M, 4.48, 6.0, 0.22, "HOW TO USE THIS DECK", size=7.6, color=MUTED,
              bold=True, letter_spacing=1.1)
    prompts = [
        ("target", MAGENTA, "INDICATIVE, NOT AUDITED",
         "Figures are rounded for discussion. Read them as direction, not precision."),
        ("shield", ORANGE, "VERIFY BEFORE PUBLISHING",
         "Refresh tracker values, tax rates and support windows before you present."),
        ("camera", AQUA, "CHECK IMAGE LICENCES",
         "Credits are listed above; confirm terms before any public redistribution."),
    ]
    for i, (icon, color, head, body) in enumerate(prompts):
        x = M + i * 4.04
        deck.card(s, x, 4.78, 3.72, 1.40, radius=0.16)
        deck.rect(s, x, 4.78, 3.72, 0.055, fill=color, radius=0.027)
        deck.badge(s, x + 0.20, 4.98, 0.38, color, icon, icon_scale=0.55, shadow=False)
        deck.text(s, x + 0.70, 5.00, 2.85, 0.22, head, size=8.0, color=INK, bold=True,
                  letter_spacing=0.45)
        deck.text(s, x + 0.20, 5.44, 3.32, 0.62, body, size=7.8, color=SLATE, line_spacing=1.1)

    deck.text(s, M, 6.42, 11.95, 0.42,
              "NOTES   Figures are rounded and indicative; they are intended for discussion, not investment, legal or procurement advice. Verify current values and licence terms before publication or redistribution. No affiliation with the brands shown.",
              size=7.0, color=MUTED, line_spacing=1.12)
    deck.footer(s, 29)
