import { Component, inject } from '@angular/core';
import { CardCatalogService } from '../../services/card-catalog.service';
import { TrackerStateService } from '../../services/tracker-state.service';

@Component({
  selector: 'deck-panel',
  templateUrl: './deck-panel.html',
  styleUrl: './deck-panel.css',
})
export class DeckPanel {
  readonly catalog = inject(CardCatalogService);
  readonly tracker = inject(TrackerStateService);
}
