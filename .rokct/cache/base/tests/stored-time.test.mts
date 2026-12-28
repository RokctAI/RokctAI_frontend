/*
 * Copyright (c) 2026 ROKCT INTELLIGENCE (PTY) LTD
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published
 * by the Free Software Foundation, version 3.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

// base_sdk 1.78.0: the moments the server stored, read as UTC (queue item 550). Run by tests/test_manifest.py on a
// computer in several time zones, against a staged copy of app/lib/stored-time.ts.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { storedMoment } from './stored-time.ts';

const EIGHT = '2026-12-22T08:00:00.000Z';

describe('storedMoment', () => {
  it('reads a time that names no zone as the server\'s, UTC', () => {
    for (const text of ['2026-12-22 08:00:00', '2026-12-22 08:00:00.000000', '2026-12-22T08:00:00', '2026-12-22 08:00']) {
      assert.equal(storedMoment(text).toISOString(), EIGHT, text);
    }
  });

  it('takes a time that names its zone at its word', () => {
    for (const text of ['2026-12-22T08:00:00Z', '2026-12-22T10:00:00+02:00', '2026-12-22 03:00:00-05:00']) {
      assert.equal(storedMoment(text).toISOString(), EIGHT, text);
    }
  });

  it('keeps a day without a time that day, and a Date as it is', () => {
    const day = storedMoment('2026-12-22');
    assert.deepEqual([day.getFullYear(), day.getMonth(), day.getDate(), day.getHours()], [2026, 11, 22, 0]);
    const at = new Date(EIGHT);
    assert.equal(storedMoment(at), at);
  });

  it('answers what new Date does when there is no time', () => {
    assert.equal(storedMoment(null).getTime(), new Date(null as never).getTime());
    for (const value of [undefined, '', 'soon']) assert.ok(Number.isNaN(storedMoment(value).getTime()), String(value));
  });

  it('is written on the reader\'s own clock: just after midnight is the new day there', () => {
    const at = storedMoment('2026-07-01 22:30:00');
    const shown = `${at.getFullYear()}-${at.getMonth() + 1}-${at.getDate()} ${at.getHours()}:${at.getMinutes()}`;
    const expected: Record<string, string> = {
      UTC: '2026-7-1 22:30',
      'Africa/Johannesburg': '2026-7-2 0:30',
      'America/New_York': '2026-7-1 18:30', // summer time, four hours behind
      'Europe/London': '2026-7-1 23:30', // summer time, one ahead
    };
    assert.equal(shown, expected[process.env.TZ as string]);
    if (process.env.TZ === 'America/New_York') assert.equal(storedMoment('2026-12-22 08:00:00').getHours(), 3);
    if (process.env.TZ === 'Europe/London') assert.equal(storedMoment('2026-12-22 08:00:00').getHours(), 8);
  });
});
