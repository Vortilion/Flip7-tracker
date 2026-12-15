import { TestBed } from '@angular/core/testing';
import { TrackerStateService } from './tracker-state.service';

describe('TrackerStateService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('updates the deck and hand and undoes the last hand draw', () => {
    const tracker = TestBed.inject(TrackerStateService);

    tracker.addToHand('5');
    expect(tracker.hand()).toEqual(['5']);
    expect(tracker.deck()['5']).toBe(4);
    expect(tracker.totalLeft()).toBe(93);

    tracker.undo();
    expect(tracker.hand()).toEqual([]);
    expect(tracker.deck()['5']).toBe(5);
    expect(tracker.totalLeft()).toBe(94);
  });

  it('returns cards to the deck but clear hand leaves deck counts unchanged', () => {
    const tracker = TestBed.inject(TrackerStateService);

    tracker.addToHand('5');
    tracker.clearHand();
    expect(tracker.deck()['5']).toBe(4);

    tracker.addToHand('3');
    tracker.returnHandToDeck();
    expect(tracker.deck()['3']).toBe(3);
    expect(tracker.hand()).toEqual([]);
  });

  it('loads progress from the legacy React storage format', () => {
    localStorage.setItem(
      'flip7-tracker-state-v1',
      JSON.stringify({
        deck: { '5': 2 },
        hand: ['5'],
        sortByProb: false,
        history: [{ type: 'hand', card: '5' }],
      }),
    );

    const tracker = TestBed.inject(TrackerStateService);

    expect(tracker.deck()['5']).toBe(2);
    expect(tracker.hand()).toEqual(['5']);
    expect(tracker.sortByProb()).toBe(false);
    expect(tracker.history()).toHaveLength(1);
  });
});
