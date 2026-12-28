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

// Where a person stays in a /funding list after "Show more" or "Show less".
// Run by tests/test_sticks_landing.py against a staged copy of the module.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { addressAfter, arrived, cardPart, drawnBy, fresh, movedTo, placeHere, seenAs, withoutPart, type FundingPlace } from './funding-place.ts';

const PLACE: FundingPlace = { list: 'tenders', to: '/funding?tenders=18&grants_q=farm', card: 5, from: 6, y: 240, at: 1000 };

describe('the place in a funding list', () => {
  it('a move in place carries no #part', () => {
    assert.equal(withoutPart('/funding?tenders=18#tenders-7'), '/funding?tenders=18');
    assert.equal(withoutPart('/funding#tenders'), '/funding');
    assert.equal(withoutPart('/funding?equity=30'), '/funding?equity=30');
  });

  it('a move in place asks for the route that draws it, and the address stays the one people see', () => {
    assert.equal(drawnBy('/funding?tenders=18'), '/funding/filtered?tenders=18');
    assert.equal(drawnBy('/funding'), '/funding/filtered');
    assert.equal(drawnBy('/funding/tenders/musina-rfq51'), '/funding/tenders/musina-rfq51');
    assert.equal(seenAs('/funding/filtered?tenders=18'), '/funding?tenders=18');
    assert.equal(seenAs('/funding/filtered'), '/funding');
    assert.equal(seenAs('/funding?tenders=18'), '/funding?tenders=18');
    assert.equal(placeHere(PLACE, 'tenders', '/funding/filtered?tenders=18&grants_q=farm'), PLACE);
  });

  it('is found on the page that was asked for, in the list that was pressed', () => {
    assert.equal(placeHere(PLACE, 'tenders', '/funding?tenders=18&grants_q=farm'), PLACE);
    assert.equal(placeHere(PLACE, 'tenders', '/funding?grants_q=farm&tenders=18'), PLACE, 'whatever the order of its parts');
    assert.equal(placeHere(PLACE, 'grants', '/funding?tenders=18&grants_q=farm'), null);
  });

  it('is not used on another address, so a shared one opens as usual', () => {
    assert.equal(placeHere(PLACE, 'tenders', '/funding?tenders=30&grants_q=farm'), null);
    assert.equal(placeHere(PLACE, 'tenders', '/funding'), null);
    assert.equal(placeHere(null, 'tenders', '/funding?tenders=18'), null);
  });

  it('is not used long after the press', () => {
    assert.equal(fresh(PLACE, 1500), true);
    assert.equal(fresh(PLACE, 1000 + 61_000), false);
    assert.equal(fresh(PLACE, 500), false);
  });

  it('knows when the cards that were asked for are there', () => {
    assert.equal(arrived(PLACE, 6), false);
    assert.equal(arrived(PLACE, 18), true);
    assert.equal(arrived({ ...PLACE, card: null, from: 30 }, 30), false);
    assert.equal(arrived({ ...PLACE, card: null, from: 30 }, 6), true);
  });

  it('the first new card is the one after the last old card', () => {
    assert.equal(cardPart('tenders', 6), 'tenders-7');
    assert.equal(cardPart('equity', 18), 'equity-19');
  });
});

describe('a filter put on or taken off', () => {
  it('asks for the route that draws the page, whatever is left of the filter', () => {
    assert.equal(movedTo('/funding?tenders_place=Limpopo#tenders'), '/funding/filtered?tenders_place=Limpopo');
    assert.equal(movedTo('/funding#tenders'), '/funding/filtered');
    assert.equal(movedTo('/funding'), '/funding/filtered');
  });

  it('leaves the address people see in the bar, at the list that changed', () => {
    assert.equal(addressAfter('/funding/filtered?grants_q=farm', '', 'grants'), '/funding?grants_q=farm#grants');
    assert.equal(addressAfter('/funding/filtered', '', 'tenders'), '/funding#tenders');
    assert.equal(addressAfter('/funding/filtered?equity=18', '#equity', null), '/funding?equity=18#equity');
    assert.equal(addressAfter('/funding?grants_q=farm', '#grants', 'grants'), null, 'nothing to mend');
  });
});
