/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { Dates } from 'app/core/utils/dates';
import { SettingsService } from 'app/settings/settings.service';
import { EMPTY, of } from 'rxjs';
import { RecurringDepositsService } from './recurring-deposits.service';
import { CreateRecurringDepositsAccountComponent } from './create-recurring-deposits-account/create-recurring-deposits-account.component';
import { EditRecurringDepositAccountComponent } from './edit-recurring-deposit-account/edit-recurring-deposit-account.component';

describe('Recurring deposit schedule requests', () => {
  const create = jest.fn(() => EMPTY);
  const update = jest.fn(() => EMPTY);

  beforeEach(() => {
    const data = of({
      recurringDepositsAccountTemplate: { clientId: 12 },
      recurringDepositsAccountAndTemplate: { id: 7, clientId: 12 }
    });
    TestBed.configureTestingModule({
      providers: [
        { provide: ActivatedRoute, useValue: { data } },
        { provide: Router, useValue: {} },
        {
          provide: RecurringDepositsService,
          useValue: { createRecurringDepositAccount: create, updateRecurringDepositAccount: update }
        },
        { provide: SettingsService, useValue: { language: { code: 'en' }, dateFormat: 'yyyy-MM-dd' } },
        { provide: Dates, useValue: { formatDate: (date: Date) => date?.toISOString().slice(0, 10) } }
      ]
    });
  });

  it.each([
    true,
    false
  ])('submits the schedule on create and modify with calendar inheritance set to %s', (isCalendarInherited) => {
    const application = {
      charges: [] as any[],
      submittedOnDate: new Date('2026-10-01'),
      isCalendarInherited,
      ...(!isCalendarInherited && {
        expectedFirstDepositOnDate: new Date('2026-10-15'),
        recurringFrequency: 1,
        recurringFrequencyType: 2
      })
    };
    const add = TestBed.runInInjectionContext(() => new CreateRecurringDepositsAccountComponent());
    const edit = TestBed.runInInjectionContext(() => new EditRecurringDepositAccountComponent());
    jest.spyOn(add, 'recurringDepositAccount', 'get').mockReturnValue(application);
    jest.spyOn(edit, 'recurringDepositAccount', 'get').mockReturnValue(application);
    add.submit();
    edit.submit();

    const expected = {
      ...application,
      submittedOnDate: '2026-10-01',
      ...(!isCalendarInherited && { expectedFirstDepositOnDate: '2026-10-15' }),
      clientId: 12,
      dateFormat: 'yyyy-MM-dd',
      monthDayFormat: 'dd MMMM',
      locale: 'en'
    };
    expect(create).toHaveBeenCalledWith(expected);
    expect(update).toHaveBeenCalledWith(7, expected);
  });
});
