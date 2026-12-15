import { TestBed } from '@angular/core/testing';
import { CardCatalogService } from './card-catalog.service';

describe('CardCatalogService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('creates the classic 94-card deck', () => {
    const catalog = TestBed.inject(CardCatalogService);
    const deck = catalog.makeInitialDeck();

    expect(catalog.sum(deck)).toBe(94);
    expect(deck['0']).toBe(1);
    expect(deck['5']).toBe(5);
    expect(deck['12']).toBe(12);
    expect(deck['+10']).toBe(1);
    expect(deck.freeze).toBe(3);
    expect(catalog.allCards).toHaveLength(22);
  });

  it('sorts numeric cards after special cards in hand', () => {
    const catalog = TestBed.inject(CardCatalogService);

    expect(catalog.sortedHandAfterAdd(['+2', '8', '3'], '5')).toEqual([
      '+2',
      '3',
      '5',
      '8',
    ]);
  });

  it('restores valid card counts and ignores invalid values', () => {
    const catalog = TestBed.inject(CardCatalogService);

    const deck = catalog.restoreDeck({ '5': 2, '6': -1, unknown: 10 });

    expect(deck['5']).toBe(2);
    expect(deck['6']).toBe(6);
  });
});
