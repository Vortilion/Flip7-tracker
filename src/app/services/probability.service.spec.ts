import { TestBed } from '@angular/core/testing';
import { CardCatalogService } from './card-catalog.service';
import { ProbabilityService } from './probability.service';

describe('ProbabilityService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('calculates the chance of drawing a second card matching a unique hand number', () => {
    const catalog = TestBed.inject(CardCatalogService);
    const probability = TestBed.inject(ProbabilityService);
    const deck = catalog.makeInitialDeck();
    deck['5'] -= 1;
    const stats = probability.buildStats(deck, catalog.sum(deck), true);

    expect(probability.calculateDuplicateProbability(['5'], stats)).toBeCloseTo((4 / 93) * 100);
    expect(probability.calculateDuplicateProbability(['5', '5'], stats)).toBe(0);
  });

  it('returns the five most likely numeric cards and recommends passing above 20%', () => {
    const catalog = TestBed.inject(CardCatalogService);
    const probability = TestBed.inject(ProbabilityService);
    const stats = probability.buildStats(catalog.makeInitialDeck(), 94, true);

    expect(probability.numericTopCards(stats)).toHaveLength(5);
    expect(probability.recommendation(20).text).toBe('You can draw');
    expect(probability.recommendation(20.01).text).toBe('Better pass');
  });
});
