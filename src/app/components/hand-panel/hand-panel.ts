import { Component, inject } from '@angular/core';
import { CardCatalogService } from '../../services/card-catalog.service';
import { TrackerStateService } from '../../services/tracker-state.service';

@Component({
  selector: 'hand-panel',
  templateUrl: './hand-panel.html',
  styleUrl: './hand-panel.css',
})
export class HandPanel {
  readonly catalog = inject(CardCatalogService);
  readonly tracker = inject(TrackerStateService);
}
