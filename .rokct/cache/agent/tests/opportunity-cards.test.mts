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

// agent_sdk 1.21.1: the opportunity pages' published/api row reader, run by
// tests/test_manifest.py against a staged lib/agent-opportunity-cards.ts.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  aboutOf, cardForSlug, cardFromRow, isClosed, isNotice, isOpportunityKind, isValidSlug, isReferenceOnly, opportunityHref, fundingUrl, openSummaries, parseDate, summariesFromRows,
} from './agent-opportunity-cards.ts';

describe('agent-opportunity-cards', () => {
  it('accepts only the three kinds and safe slugs', () => {
    assert.ok(isOpportunityKind('grants') && isOpportunityKind('equity') && isOpportunityKind('tenders'));
    assert.ok(!isOpportunityKind('opportunities'));
    assert.ok(isValidSlug('2026-04-17_Internationalisation_Strategies_for_SMEs_Malta'));
    for (const bad of ['../README', 'a/b', '', '.env']) assert.ok(!isValidSlug(bad), bad);
  });

  it('builds the page card from a published/api row', () => {
    const card = cardFromRow('grants', {
      title: 'Grant Opportunity: X', slug: 'x', organization: 'Org', deadline: '2026-04-17',
      applying_link: 'https://a.test', flag: 'N/A',
    });
    assert.equal(card.title, 'X');
    assert.equal(card.deadline, '2026-04-17');
    assert.equal(card.applyUrl, 'https://a.test');
    assert.ok(!card.sections[0].fields.some((f) => f.label === 'Flag'));
  });

  it('resolves a slug only from its published row', () => {
    const row = { title: 'Equity Opportunity: 3one4 Capital', slug: '10_3one4_capital', organization: '3one4 Capital' };
    const card = cardForSlug('equity', '10_3one4_capital', row);
    assert.ok(card);
    assert.equal(card.title, '3one4 Capital');
    assert.equal(card.organization, '3one4 Capital');
    assert.equal(cardForSlug('equity', '10_3one4_capital', null), null);
    assert.equal(cardForSlug('equity', 'other', row), null);
    assert.equal(cardForSlug('equity', '../x', { ...row, slug: '../x' }), null);
    assert.deepEqual(summariesFromRows('equity', [row, { title: 'no slug' }]).map((s) => s.slug), ['10_3one4_capital']);
  });

  it('marks past deadlines closed and lists only open ones', () => {
    const now = new Date('2026-09-29T10:00:00Z');
    assert.equal(parseDate('Rolling'), null);
    assert.ok(isClosed('2026-09-28', now));
    assert.ok(!isClosed('2026-09-29', now));
    assert.ok(!isClosed(null, now));
    const rows = [
      { kind: 'grants', slug: 'a', title: 'A', organization: null, deadline: '2026-01-01', about: 'A', reference: '' },
      { kind: 'grants', slug: 'b', title: 'B', organization: null, deadline: null, about: 'B', reference: '' },
      { kind: 'grants', slug: 'c', title: 'C', organization: null, deadline: '2026-12-01', about: 'C', reference: '' },
      { kind: 'grants', slug: 'd', title: 'D', organization: null, deadline: '2026-10-01', about: 'D', reference: '' },
    ] as const;
    assert.deepEqual(openSummaries([...rows], now, 'c').map((r) => r.slug), ['d']);
    const eq = [{ kind: 'equity', slug: 'e', title: 'E', organization: null, deadline: null, about: 'E', reference: '' }] as const;
    assert.deepEqual(openSummaries([...eq], now).map((r) => r.slug), ['e']);
  });

  it('leaves out letters about a tender, which nobody can bid on (Ray 2026-12-23)', () => {
    const row = (title: string, about = 'Supply of tools') => ({ kind: 'tenders' as const, title, about });
    // From the list of 2026-12-23, all with a closing date still to come.
    for (const r of [row('MWP2760GX - Regret letter'), row('NAMES OF BIDDERS E2147GCMWP'), row('E3018DXGOU- Letter to Extend Validity Period of Te'), row('E3350GXMPTUTcancel'),
      row('E2600GXMPARN - Bidders List'), row('E3100DXMWP-Award'), row('10-2026', 'Notice of Award RFQ 10-2026 Appointment of Contractor'), row('E2767GXMWPP', 'Publication of Names - The design'),
      row('E2126TSSERI ext', 'Tender validity extension for the supply of bushings'), row('MPTUT1', 'Refurbishment of pumps for 7 years. - Cancellation')]) assert.ok(isNotice(r), r.title);
    for (const r of [row('ZNB 5768/2026-H', 'HOSPITAL LINEN FOR VARIOUS INSTITUTIONS. (MULTI AWARD BID) THREE YEARS'), row('S033/26', 'The extension of trunk road 81'),
      row('GT/GDE/074/2026', 'INVITATION OF BIDDERS TO SUBMIT PROPOSALS'), row('ERRATUM NOTICE FOR TD 02/11/2026', 'Appointment of a contractor'), row('T1', 'Noise cancellation headsets for a call centre')]) assert.ok(!isNotice(r), r.title);
    assert.deepEqual(openSummaries([{ ...row('Regret'), slug: 'a', organization: null, deadline: '2099-01-01', reference: '' }]), []);
  });

  it('links to usesticks.com/funding (Ray 2026-12-08)', () => {
    assert.equal(opportunityHref('tenders', 'ABC 12/2026'), '/funding/tenders/ABC%2012%2F2026');
    assert.equal(fundingUrl('grants', 'x'), 'https://usesticks.com/funding/grants/x');
    assert.equal(fundingUrl(), 'https://usesticks.com/funding');
  });

  it('leads with what a tender is about, never the bare number', () => {
    for (const t of ['TNPA/2026/06/0004/114472/RFP', 'E2420GXPOU Regret', 'DSTI001-2026']) assert.ok(isReferenceOnly(t), t);
    assert.ok(!isReferenceOnly('Supply and delivery of tools'));
    assert.deepEqual(aboutOf('tenders', { title: 'Tender Opportunity: DSTI001-2026', about: 'Cleaning of offices in Pretoria' }),
      { about: 'Cleaning of offices in Pretoria', reference: 'DSTI001-2026' });
    assert.deepEqual(aboutOf('tenders', { title: 'Tender Opportunity: TNPA/2026/06/0004/114472/RFP', category: 'Transportation and storage', place_required: 'PORT OF CAPE TOWN - Cape Town' }),
      { about: 'Transportation and storage, Port Of Cape Town', reference: 'TNPA/2026/06/0004/114472/RFP' });
    assert.deepEqual(aboutOf('tenders', { title: 'Tender Opportunity: RFQ25 Supply and delivery of Working tools of trade (pdf)' }),
      { about: 'Supply and delivery of Working tools of trade', reference: 'RFQ25' });
    assert.deepEqual(aboutOf('equity', { title: 'Equity Opportunity: 20VC', funding_type: 'Seed', industry: 'Tech', country: 'UK' }),
      { about: '20VC', reference: 'Seed · Tech · UK' });
  });
});
