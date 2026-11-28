"""Build the colorful 29-slide mobile-phone pricing presentation."""
from deck_lib import Deck
import part1
import part2
import part3

OUTPUT = "Mobile_Phone_High_Prices_Colorful.pptx"


def main():
    deck = Deck()
    part1.build(deck)
    part2.build(deck)
    part3.build(deck)
    path = deck.save(OUTPUT)
    print(f"Saved {path}")
    print(f"Slides: {len(deck.prs.slides)}")


if __name__ == "__main__":
    main()
