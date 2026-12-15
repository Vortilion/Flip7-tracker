import { DecimalPipe } from '@angular/common';
import { Component, ElementRef, effect, input, viewChild } from '@angular/core';

@Component({
  selector: 'pass-recommendation-dialog',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './pass-recommendation-dialog.html',
  styleUrl: './pass-recommendation-dialog.css',
})
export class PassRecommendationDialog {
  readonly dangerProbability = input.required<number>();
  readonly shouldWarn = input.required<boolean>();

  private readonly riskDialog = viewChild<ElementRef<HTMLDialogElement>>('riskDialog');
  private previousShouldWarn: boolean | undefined;

  constructor() {
    effect(() => {
      const shouldWarn = this.shouldWarn();
      const dialog = this.riskDialog()?.nativeElement;
      const statusChanged = this.previousShouldWarn !== shouldWarn;
      const isInitialStatus = this.previousShouldWarn === undefined;
      this.previousShouldWarn = shouldWarn;

      if (!statusChanged || (isInitialStatus && !shouldWarn)) return;

      if (dialog && !dialog.open) dialog.showModal();
    });
  }

  dismiss(): void {
    const dialog = this.riskDialog()?.nativeElement;
    if (dialog?.open) dialog.close();
  }
}
