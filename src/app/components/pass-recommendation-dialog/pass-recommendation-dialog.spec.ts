import { TestBed } from '@angular/core/testing';
import { PassRecommendationDialog } from './pass-recommendation-dialog';

describe('PassRecommendationDialog', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PassRecommendationDialog],
    }).compileComponents();
  });

  it('shows a dialog when the risk changes across the threshold', async () => {
    const fixture = TestBed.createComponent(PassRecommendationDialog);
    fixture.componentRef.setInput('dangerProbability', 10);
    fixture.componentRef.setInput('shouldWarn', false);
    fixture.detectChanges();
    await fixture.whenStable();

    const dialog = fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
    const showModal = vi.fn(() => dialog.setAttribute('open', ''));
    const close = vi.fn(() => dialog.removeAttribute('open'));
    Object.defineProperties(dialog, {
      showModal: { configurable: true, value: showModal },
      close: { configurable: true, value: close },
    });

    fixture.componentRef.setInput('dangerProbability', 25);
    fixture.componentRef.setInput('shouldWarn', true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.componentInstance.dismiss();

    fixture.componentRef.setInput('dangerProbability', 15);
    fixture.componentRef.setInput('shouldWarn', false);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(showModal).toHaveBeenCalledTimes(2);
    expect(fixture.nativeElement.textContent).toContain('Risk is below threshold');
    expect(fixture.nativeElement.textContent).toContain('drawing is recommended');
  });
});
