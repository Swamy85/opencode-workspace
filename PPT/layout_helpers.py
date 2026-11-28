"""Shared full-slide layouts."""
from deck_lib import (
    Deck, WHITE, INK, M, SW, SH, FONT_DISPLAY, FONT_BODY,
    MAGENTA, YELLOW, AQUA, ORANGE, PURPLE, CORAL, MUTED, LINE
)
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR


def section(deck: Deck, number: str, title: str, description: str,
            photo: str, accent: str, items: list[str], page: int, notes: str):
    s = deck.slide("dark", notes=notes)
    deck.bg_photo(s, photo, ["ov_left_dark", "ov_bottom_dark"])
    deck.kicker(s, f"SECTION {number}", accent, y=0.55, dark=True)
    deck.rect(s, M, 1.40, 1.05, 0.07, fill=accent, radius=0.03)
    deck.title(s, title, y=1.62, w=7.4, size=46, color=WHITE, line_spacing=0.94)
    deck.text(s, M, 3.40, 6.9, 1.1, description, size=14.2, color=WHITE,
              alpha=82, line_spacing=1.18)
    deck.text(s, M, 5.55, 5.8, 0.25, "INSIDE THIS SECTION", size=7.4,
              color=accent, bold=True, letter_spacing=1.3)
    deck.text(s, M, 5.82, 6.4, 0.95, "\n".join("→   " + item for item in items),
              size=9.4, color=WHITE, alpha=76, line_spacing=1.55)
    deck.section_number(s, number, x=10.5, y=4.55)
    deck.footer(s, page, dark=True)
    return s
