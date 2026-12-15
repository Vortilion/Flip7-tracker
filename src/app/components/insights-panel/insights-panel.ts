import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { TrackerStateService } from '../../services/tracker-state.service';
import { PassRecommendationDialog } from '../pass-recommendation-dialog/pass-recommendation-dialog';

@Component({
  selector: 'insights-panel',
  imports: [DecimalPipe, PassRecommendationDialog],
  templateUrl: './insights-panel.html',
  styleUrl: './insights-panel.css',
})
export class InsightsPanel {
  readonly tracker = inject(TrackerStateService);
}
