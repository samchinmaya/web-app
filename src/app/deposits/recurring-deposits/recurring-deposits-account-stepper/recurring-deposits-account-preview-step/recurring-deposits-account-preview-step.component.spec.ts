/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { DatePipe, DecimalPipe, registerLocaleData } from '@angular/common';
import localeEN from '@angular/common/locales/en';
import { TestBed } from '@angular/core/testing';
import { CdkStepper } from '@angular/cdk/stepper';
import { provideRouter } from '@angular/router';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { faArrowLeft, faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import { TranslateModule } from '@ngx-translate/core';

import { Dates } from 'app/core/utils/dates';
import { SettingsService } from 'app/settings/settings.service';

import { RecurringDepositsAccountPreviewStepComponent } from './recurring-deposits-account-preview-step.component';

registerLocaleData(localeEN);

describe('RecurringDepositsAccountPreviewStepComponent', () => {
  function renderPreview(amount: number, isCalendarInherited = false): HTMLElement {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [
        Dates,
        DatePipe,
        DecimalPipe,
        { provide: SettingsService, useValue: { dateFormat: 'dd MMMM yyyy', decimals: 2 } },
        provideRouter([]),
        { provide: CdkStepper, useValue: { previous: jest.fn() } }
      ]
    });
    TestBed.inject(FaIconLibrary).addIcons(faArrowLeft, faEye, faEyeSlash);
    const fixture = TestBed.createComponent(RecurringDepositsAccountPreviewStepComponent);
    fixture.componentInstance.recurringDepositsAccountTemplate = { productOptions: [] };
    fixture.componentInstance.recurringDepositsAccountProductTemplate = {
      isCalendarInherited: false,
      currency: {},
      accountChart: { chartSlabs: [] }
    };
    fixture.componentInstance.recurringDepositAccountData = {
      charges: [],
      mandatoryRecommendedDepositAmount: amount,
      isCalendarInherited
    };
    fixture.detectChanges();

    return fixture.nativeElement;
  }

  it('shows the selected meeting calendar even when the product defaults to a manual schedule', () => {
    const preview = renderPreview(25, true);
    const calendar = Array.from(preview.querySelectorAll('div.layout-row')).find((row) =>
      row.textContent.includes('Deposit Frequency Same as Group/Center meeting')
    );
    expect(calendar.textContent).toContain('labels.buttons.Yes');
    expect(preview.textContent).not.toContain('labels.inputs.Deposit Start Date');
  });

  function shownAmount(amount: number): string | null {
    const row = Array.from<HTMLElement>(renderPreview(amount).querySelectorAll('div.layout-row')).find((div) =>
      div.textContent.includes('labels.inputs.Recurring Deposit Amount')
    );
    return row ? row.querySelector('span.flex-60').textContent.trim() : null;
  }

  it('shows a recurring deposit amount of 0', () => {
    expect(shownAmount(0)).toBe('0.00');
  });

  it('shows the recurring deposit amount', () => {
    expect(shownAmount(50.25)).toBe('50.25');
  });
});
