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

// base_sdk 1.82.0: no public page carries an address in one piece (Ray 2026-12-23: "Hide emails everywhere
// then so all sites have it hidden to bots"). Run by tests/test_manifest.py against a staged copy of
// components/custom/landing/hidden-email.ts under node's own test runner.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { cutAtEmails, emailParts, hideEmailsInHtml, spokenEmail, spokenEmails, wholeEmail } from './hidden-email.ts';

/** What a program that collects addresses looks for. */
const BOT = /[\w.+%'-]+\s*(?:@|&#0*64;|&#x0*40;|&commat;)\s*[\w-]+\.[\w.-]+|mailto:/i;

describe('one address', () => {
  it('is cut in two and made whole again', () => {
    assert.deepEqual(emailParts(' orders@example.com '), { name: 'orders', site: 'example.com' });
    assert.equal(wholeEmail({ name: 'orders', site: 'example.com' }), 'orders@example.com');
    assert.equal(spokenEmail({ name: 'help', site: 'example.com' }), 'help at example.com');
    assert.equal(spokenEmail({ name: 'help', site: 'example.com' }, 'by'), 'help by example.com');
  });

  it('is nothing when there is none', () => {
    for (const no of ['', null, undefined, 'help', 'help@', '@example.com', 'help@localhost', 'a@b.co and c@d.co']) {
      assert.equal(emailParts(no), null, String(no));
    }
  });
});

describe('words that may hold addresses', () => {
  it('keeps every word and every address in its place', () => {
    const text = 'Mr. M. Dube · m.dube-smith@dws.example.gov.za · 012 345 6789; or bids_2@a-b.org.';
    const cut = cutAtEmails(text);
    assert.deepEqual(cut.filter((c) => typeof c !== 'string'), [
      { name: 'm.dube-smith', site: 'dws.example.gov.za' },
      { name: 'bids_2', site: 'a-b.org' },
    ]);
    assert.equal(cut.map((c) => (typeof c === 'string' ? c : wholeEmail(c))).join(''), text);
    assert.doesNotMatch(spokenEmails(text), BOT);
  });

  it('leaves words without one alone', () => {
    for (const text of ['', 'No address here.', 'Twitter: @sticks', '19:meeting_NjY@thread.v2', '19:meeting_NjY@thread.tacv2', 'R5 @ 3 kg']) {
      assert.deepEqual(cutAtEmails(text), text ? [text] : [], text);
      assert.equal(spokenEmails(text), text);
    }
  });

  it('is quick on a long line that looks like one', () => {
    const start = Date.now();
    cutAtEmails(`${'a.'.repeat(20000)}@${'b-'.repeat(20000)}`);
    assert.ok(Date.now() - start < 2000);
  });
});

describe('HTML that may hold addresses', () => {
  it('takes a mail link apart and keeps its words', () => {
    const out = hideEmailsInHtml('<p>Any question? <a href="mailto:help@example.com?subject=Hello%20you" class="x">Write to us</a>.</p>');
    assert.doesNotMatch(out, BOT);
    assert.match(out, /<a data-mail-name="help" data-mail-site="example\.com" data-mail-more="\?subject=Hello%20you" data-mail-words="" class="x">Write to us<\/a>/);
  });

  it('hides an address that is the words of its own link', () => {
    const out = hideEmailsInHtml("<a href='mailto:help@example.com'>help@example.com</a>");
    assert.doesNotMatch(out, BOT);
    assert.equal((out.match(/<a /g) ?? []).length, 1, 'no link in a link');
    assert.match(out, /<span data-mail-name="help" data-mail-site="example\.com">help at example\.com<\/span><\/a>/);
  });

  it('hides an address in the text, however it is spelled', () => {
    for (const at of ['@', '&#64;', '&#x40;', '&commat;']) {
      const out = hideEmailsInHtml(`<li>help${at}example.com</li>`);
      assert.equal(out, '<li><span data-mail-name="help" data-mail-site="example.com">help at example.com</span></li>', at);
    }
  });

  it('leaves no address in a tag, and web addresses keep working', () => {
    const out = hideEmailsInHtml('<img src="/a.png" alt="Mail help@example.com"><a href="https://x.example/?to=a@example.com">form</a>');
    assert.doesNotMatch(out, BOT);
    assert.match(out, /alt="Mail help at example\.com"/);
    assert.match(out, /href="https:\/\/x\.example\/\?to=a%40example\.com"/);
  });

  it('drops a mail address that it cannot read, never the words', () => {
    const out = hideEmailsInHtml('<a href="mailto:a@example.com,b@example.com">Both</a>');
    assert.doesNotMatch(out, BOT);
    assert.equal(out, '<a>Both</a>');
  });

  it('leaves other HTML alone', () => {
    const html = '<h2>Prices</h2><p>R99 &amp; up, <a href="/blog">read on</a></p>';
    assert.equal(hideEmailsInHtml(html), html);
  });
});
