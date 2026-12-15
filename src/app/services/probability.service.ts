import { Injectable } from '@angular/core';
import { ALL_CARDS, Card, CardCatalogService, Deck, NUMBER_CARDS } from './card-catalog.service';

export interface CardStat {
  card: Card;
  left: number;
  prob: number;
}

export interface Recommendation {
  level: 'ok' | 'warn';
  text: 'You can draw' | 'Better pass';
}

@Injectable({ providedIn: 'root' })
export class ProbabilityService {
  constructor(private readonly catalog: CardCatalogService) {}

  buildStats(deck: Deck, totalLeft: number, sortByProbability: boolean): CardStat[] {
    const rows = ALL_CARDS.map((card) => ({
      card,
      left: deck[card],
      prob: totalLeft > 0 ? (deck[card] / totalLeft) * 100 : 0,
    }));

    return sortByProbability ? rows.sort((a, b) => b.prob - a.prob) : rows;
  }

  numericTopCards(stats: readonly CardStat[]): CardStat[] {
    return stats
      .filter(({ card }) => (NUMBER_CARDS as readonly string[]).includes(card))
      .slice(0, 5);
  }

  calculateDuplicateProbability(hand: readonly Card[], stats: readonly CardStat[]): number {
    const uniqueHandNumbers = new Set(
      hand.filter(
        (card, index, cards) =>
          this.catalog.isNumberCard(card) && cards.indexOf(card) === cards.lastIndexOf(card),
      ),
    );

    return stats
      .filter(({ card }) => this.catalog.isNumberCard(card) && uniqueHandNumbers.has(card))
      .reduce((total, { prob }) => total + prob, 0);
  }

  recommendation(dangerProbability: number): Recommendation {
    return dangerProbability > 20
      ? { level: 'warn', text: 'Better pass' }
      : { level: 'ok', text: 'You can draw' };
  }
}
