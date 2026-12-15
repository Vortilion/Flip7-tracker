import { Component, inject } from '@angular/core';
import { CardCatalogService } from './services/card-catalog.service';
import { TrackerStateService } from './services/tracker-state.service';
import { DeckPanel } from './components/deck-panel/deck-panel';
import { HandPanel } from './components/hand-panel/hand-panel';
import { InsightsPanel } from './components/insights-panel/insights-panel';

@Component({
  selector: 'root',
  imports: [DeckPanel, HandPanel, InsightsPanel],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly catalog = inject(CardCatalogService);
  readonly tracker = inject(TrackerStateService);
}
