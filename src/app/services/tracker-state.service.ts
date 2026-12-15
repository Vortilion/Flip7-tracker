import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { Card, CardCatalogService, Deck } from './card-catalog.service';
import { CardStat, ProbabilityService } from './probability.service';

type HistoryAction = 'played' | 'hand';

interface HistoryEntry {
  type: HistoryAction;
  card: Card;
}

interface TrackerSnapshot {
  deck: Deck;
  hand: Card[];
  sortByProb: boolean;
  history: HistoryEntry[];
}

interface LoadedState {
  snapshot: TrackerSnapshot;
  error: string | null;
}

const STORAGE_KEY = 'flip7-tracker-state-v1';

@Injectable({ providedIn: 'root' })
export class TrackerStateService {
  private readonly catalog = inject(CardCatalogService);
  private readonly probability = inject(ProbabilityService);
  private readonly persistenceErrorState = signal<string | null>(null);

  readonly deck = signal(this.catalog.makeInitialDeck());
  readonly hand = signal<Card[]>([]);
  readonly sortByProb = signal(true);
  readonly history = signal<HistoryEntry[]>([]);
  readonly persistenceError = this.persistenceErrorState.asReadonly();

  readonly totalInitial = this.catalog.sum(this.catalog.makeInitialDeck());
  readonly totalLeft = computed(() => this.catalog.sum(this.deck()));
  readonly deckProgress = computed(() =>
    this.totalInitial > 0 ? (this.totalLeft() / this.totalInitial) * 100 : 0,
  );
  readonly stats = computed(() =>
    this.probability.buildStats(this.deck(), this.totalLeft(), this.sortByProb()),
  );
  readonly topCards = computed(() => this.probability.numericTopCards(this.stats()));
  readonly dangerProbability = computed(() =>
    this.probability.calculateDuplicateProbability(this.hand(), this.stats()),
  );
  readonly recommendation = computed(() =>
    this.probability.recommendation(this.dangerProbability()),
  );

  constructor() {
    const loaded = this.loadState();
    this.deck.set(loaded.snapshot.deck);
    this.hand.set(loaded.snapshot.hand);
    this.sortByProb.set(loaded.snapshot.sortByProb);
    this.history.set(loaded.snapshot.history);
    this.persistenceErrorState.set(loaded.error);

    effect(() => {
      const snapshot: TrackerSnapshot = {
        deck: this.deck(),
        hand: this.hand(),
        sortByProb: this.sortByProb(),
        history: this.history(),
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      } catch {
        this.persistenceErrorState.set(
          'Progress could not be saved in this browser. Changes may be lost when you close this tab.',
        );
      }
    });
  }

  playCard(card: Card): void {
    if (this.deck()[card] <= 0) return;
    this.deck.update((deck) => ({ ...deck, [card]: deck[card] - 1 }));
    this.addHistory({ type: 'played', card });
  }

  addToHand(card: Card): void {
    if (this.deck()[card] <= 0) return;
    this.deck.update((deck) => ({ ...deck, [card]: deck[card] - 1 }));
    this.hand.update((hand) => this.catalog.sortedHandAfterAdd(hand, card));
    this.addHistory({ type: 'hand', card });
  }

  removeFromHand(index: number): void {
    this.hand.update((hand) => hand.filter((_, currentIndex) => currentIndex !== index));
  }

  clearHand(): void {
    this.hand.set([]);
  }

  returnHandToDeck(): void {
    const cards = this.hand();
    this.deck.update((deck) => {
      const nextDeck = { ...deck };
      for (const card of cards) nextDeck[card] += 1;
      return nextDeck;
    });
    this.hand.set([]);
  }

  toggleSort(): void {
    this.sortByProb.update((sortByProb) => !sortByProb);
  }

  resetAll(): void {
    this.deck.set(this.catalog.makeInitialDeck());
    this.hand.set([]);
    this.sortByProb.set(true);
    this.history.set([]);
    this.persistenceErrorState.set(null);
  }

  undo(): void {
    const [last, ...remaining] = this.history();
    if (!last) return;

    this.history.set(remaining);
    if (last.type === 'played') {
      this.deck.update((deck) => ({ ...deck, [last.card]: deck[last.card] + 1 }));
      return;
    }

    this.hand.update((hand) => this.catalog.removeOneCardFromHand(hand, last.card));
    this.deck.update((deck) => ({ ...deck, [last.card]: deck[last.card] + 1 }));
  }

  private addHistory(entry: HistoryEntry): void {
    this.history.update((history) => [entry, ...history]);
  }

  private loadState(): LoadedState {
    const defaultSnapshot: TrackerSnapshot = {
      deck: this.catalog.makeInitialDeck(),
      hand: [],
      sortByProb: true,
      history: [],
    };

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { snapshot: defaultSnapshot, error: null };

      const parsed: unknown = JSON.parse(raw);
      if (!this.isRecord(parsed)) {
        return {
          snapshot: defaultSnapshot,
          error: 'Saved progress was invalid, so a fresh deck was started.',
        };
      }

      const hand = Array.isArray(parsed['hand'])
        ? parsed['hand'].filter((card): card is Card => this.catalog.isCard(card))
        : [];
      const history = Array.isArray(parsed['history'])
        ? parsed['history'].filter((entry): entry is HistoryEntry => this.isHistoryEntry(entry))
        : [];

      return {
        snapshot: {
          deck: this.catalog.restoreDeck(parsed['deck']),
          hand,
          sortByProb: typeof parsed['sortByProb'] === 'boolean' ? parsed['sortByProb'] : true,
          history,
        },
        error: null,
      };
    } catch {
      return {
        snapshot: defaultSnapshot,
        error: 'Saved progress could not be loaded. A fresh deck was started.',
      };
    }
  }

  private isHistoryEntry(value: unknown): value is HistoryEntry {
    return (
      this.isRecord(value) &&
      this.catalog.isCard(value['card']) &&
      (value['type'] === 'played' || value['type'] === 'hand')
    );
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }
}
