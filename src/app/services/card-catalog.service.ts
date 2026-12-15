import { Injectable } from '@angular/core';

export const NUMBER_CARDS = [
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  '11',
  '12',
] as const;

export const SPECIAL_CARDS = [
  '+2',
  '+4',
  '+6',
  '+8',
  '+10',
  'x2',
  'freeze',
  'flip three',
  'second chance',
] as const;

export const ALL_CARDS = [...NUMBER_CARDS, ...SPECIAL_CARDS] as const;

export type Card = (typeof ALL_CARDS)[number];
export type NumberCard = (typeof NUMBER_CARDS)[number];
export type SpecialCard = (typeof SPECIAL_CARDS)[number];
export type Deck = Record<Card, number>;

@Injectable({ providedIn: 'root' })
export class CardCatalogService {
  readonly allCards = ALL_CARDS;
  readonly numberCards = NUMBER_CARDS;
  readonly specialCards = SPECIAL_CARDS;
  readonly handEligibleCards = NUMBER_CARDS;

  isCard(value: unknown): value is Card {
    return typeof value === 'string' && (ALL_CARDS as readonly string[]).includes(value);
  }

  isNumberCard(card: Card): card is NumberCard {
    return (NUMBER_CARDS as readonly string[]).includes(card);
  }

  isSpecialCard(card: Card): card is SpecialCard {
    return !this.isNumberCard(card);
  }

  makeInitialDeck(): Deck {
    const numberCounts = Object.fromEntries(
      NUMBER_CARDS.map((card) => [card, card === '0' ? 1 : Number(card)]),
    ) as Pick<Deck, NumberCard>;

    const specialCounts: Pick<Deck, SpecialCard> = {
      '+2': 1,
      '+4': 1,
      '+6': 1,
      '+8': 1,
      '+10': 1,
      x2: 1,
      freeze: 3,
      'flip three': 3,
      'second chance': 3,
    };

    return { ...numberCounts, ...specialCounts };
  }

  restoreDeck(savedDeck: unknown): Deck {
    const deck = this.makeInitialDeck();
    if (!this.isRecord(savedDeck)) return deck;

    for (const card of ALL_CARDS) {
      const count = savedDeck[card];
      if (typeof count === 'number' && Number.isFinite(count) && count >= 0) {
        deck[card] = count;
      }
    }

    return deck;
  }

  sortedHandAfterAdd(hand: readonly Card[], card: Card): Card[] {
    const nextHand = [...hand, card];
    const numerics = nextHand
      .filter((item) => this.isNumberCard(item))
      .sort((a, b) => Number(a) - Number(b));
    const specials = nextHand.filter((item) => !this.isNumberCard(item));
    return [...specials, ...numerics];
  }

  removeOneCardFromHand(hand: readonly Card[], card: Card): Card[] {
    const index = hand.indexOf(card);
    if (index === -1) return [...hand];
    return [...hand.slice(0, index), ...hand.slice(index + 1)];
  }

  sum(deck: Deck): number {
    return Object.values(deck).reduce((total, count) => total + count, 0);
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }
}
