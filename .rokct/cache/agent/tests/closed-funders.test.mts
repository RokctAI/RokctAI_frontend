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

// Funders that closed (agent queue item 964): run by tests/test_manifest.py against a staged opportunities.ts, with a feed
// of our own in place of GitHub's.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { OpportunityPublicService } from './opportunities.ts';

const FEED: Record<string, unknown[]> = {
  equity: [
    { title: 'Equity Opportunity: Made Up Open Fund', slug: 'open_fund', status: 'ACTIVE' },
    { title: 'Equity Opportunity: Made Up Closed Fund', slug: 'closed_fund', status: 'INACTIVE' },
    { title: 'Equity Opportunity: Made Up Old Fund', slug: 'old_fund', status: ' inactive ' },
    { title: 'Equity Opportunity: Made Up Plain Fund', slug: 'plain_fund' },
  ],
  grants: [{ title: 'Grant Opportunity: Made Up Grant', slug: 'grant' }],
  tenders: [{ title: 'Tender Opportunity: Made Up Tender', slug: 'tender', status: 'ACTIVE' }],
};
globalThis.fetch = (async (url: string) => {
  const kind = String(url).split('/').pop()!.replace('.json', '');
  return { ok: true, json: async () => FEED[kind] };
}) as unknown as typeof fetch;

const slugs = (rows: { slug?: string }[]) => rows.map((r) => r.slug);

describe('funders that closed', () => {
  it('are in no list', async () => {
    assert.deepEqual(slugs(await OpportunityPublicService.rows('equity')), ['open_fund', 'plain_fund']);
  });

  it('have no page', async () => {
    assert.equal(await OpportunityPublicService.bySlug('equity', 'closed_fund'), null);
    assert.equal((await OpportunityPublicService.bySlug('equity', 'open_fund'))?.slug, 'open_fund');
  });

  it('are found by no search, and everything else still is', async () => {
    const hit = await OpportunityPublicService.search('made up');
    assert.deepEqual(slugs(hit.equity), ['open_fund', 'plain_fund']);
    assert.deepEqual([slugs(hit.grants), slugs(hit.tenders)], [['grant'], ['tender']]);
  });
});
