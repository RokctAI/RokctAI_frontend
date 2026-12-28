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

// agent_sdk 1.25.0: the pure rules behind the Sticks landing - which
// release files the download buttons link, which tour capture each phone
// shows, and the copy helpers. Run by
// tests/test_sticks_landing.py against staged copies of the modules.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  CHROME_STORE_URL,
  STICKS_RELEASES_PAGE,
  TOUR_FALLBACK,
  builtScreens,
  chromeHref,
  downloadHref,
  missingDarkScreens,
  pickDownloads,
  tourHas,
  tourScreen,
  trimTourSvg,
  tourScreenFiles,
  tourScreenUrl,
} from './sticks-sources.ts';
import { STICKS_ASK, STICKS_BETWEEN, STICKS_DOWNLOAD, STICKS_GALLERY, STICKS_MEET, STICKS_PRICING, feedTime, fill, moneyText, planSignUpHref, pricePer, yearInMonths, yearlyPlan } from './sticks-landing-config.ts';

const DL = 'https://github.com/RokctAI/sticks/releases/download/v1.2.12/';
const RELEASE = {
  tag_name: 'v1.2.12',
  html_url: 'https://github.com/RokctAI/sticks/releases/tag/v1.2.12',
  assets: [
    { name: 'app-debug-v1.2.12.apk', browser_download_url: DL + 'app-debug-v1.2.12.apk', size: 90000000 },
    { name: 'app-v1.2.12.aab', browser_download_url: DL + 'app-v1.2.12.aab' },
    { name: 'app-v1.2.12.apk', browser_download_url: DL + 'app-v1.2.12.apk', size: 31457280 },
    { name: 'sticks-windows-setup-v1.2.12.exe', browser_download_url: DL + 'sticks-windows-setup-v1.2.12.exe' },
    { name: 'update_package.zip', browser_download_url: DL + 'update_package.zip' },
  ],
};

describe('pickDownloads: the newest release, never an invented link', () => {
  it('links the release APK (not the debug one) and the Windows installer', () => {
    const d = pickDownloads(RELEASE);
    assert.equal(d.state, 'ready');
    assert.equal(d.version, 'v1.2.12');
    assert.equal(d.android?.url, DL + 'app-v1.2.12.apk');
    assert.equal(d.android?.sizeMb, 30);
    assert.equal(d.windows?.url, DL + 'sticks-windows-setup-v1.2.12.exe');
    assert.equal(d.windows?.sizeMb, null);
  });

  it('offers Chrome only with the extension\'s own page in the Chrome store', () => {
    assert.equal(chromeHref(null), null);
    assert.equal(chromeHref('https://chromewebstore.google.com/'), null, 'the store\'s front page is not the extension');
    assert.equal(chromeHref('https://github.com/RokctAI/sticks/releases'), null);
    assert.equal(chromeHref('https://chromewebstore.google.com/detail/teach-a-stick/abc'), '/download/chrome');
    assert.equal(chromeHref(), CHROME_STORE_URL ? '/download/chrome' : null);
  });

  it('leaves out a platform the release does not carry', () => {
    const d = pickDownloads({ ...RELEASE, assets: RELEASE.assets.filter((a) => !a.name.endsWith('.exe')) });
    assert.equal(d.state, 'ready');
    assert.ok(d.android);
    assert.equal(d.windows, null);
  });

  it('is "coming soon" with no release, a draft, or no matching file', () => {
    assert.equal(pickDownloads(null).state, 'none');
    assert.equal(pickDownloads({ ...RELEASE, draft: true }).state, 'none');
    const debugOnly = pickDownloads({ ...RELEASE, assets: [RELEASE.assets[0]] });
    assert.equal(debugOnly.state, 'none');
    assert.equal(debugOnly.android, null);
  });

  it('opens the releases page when GitHub could not be asked', () => {
    const d = pickDownloads(undefined);
    assert.equal(d.state, 'unknown');
    assert.equal(d.releaseUrl, STICKS_RELEASES_PAGE + '/latest');
    assert.equal(d.android, null);
  });

  it('refuses a download URL off github.com', () => {
    const d = pickDownloads({ assets: [{ name: 'app-v1.0.0.apk', browser_download_url: 'https://evil.example/app-v1.0.0.apk' }] });
    assert.equal(d.state, 'none');
  });

  it('sends every download button to this site, never to the release file', () => {
    const file = { file: 'app-v1.2.12.apk', url: DL + 'app-v1.2.12.apk', sizeMb: 30 };
    const ready = { ...pickDownloads({ assets: [] }), state: 'ready', android: file, windows: file } as const;
    assert.equal(downloadHref(ready, 'android'), '/download/android');
    assert.equal(downloadHref(ready, 'windows'), '/download/windows');
    const unknown = pickDownloads(undefined);
    for (const p of ['android', 'windows'] as const) assert.equal(downloadHref(unknown, p), `/download/${p}`);
  });
});

describe('tour screens: matched by step id, light and dark', () => {
  const listing = [
    { name: '01-welcome.png' },
    { name: '06-sticks_stick.png' },
    { name: '12-sticks_hire.png' },
    { name: 'README.md' },
  ];

  it('maps each step id to the file the listing names today', () => {
    const files = tourScreenFiles(listing);
    assert.deepEqual(files, { welcome: '01-welcome.png', sticks_stick: '06-sticks_stick.png', sticks_hire: '12-sticks_hire.png' });
    assert.match(tourScreenUrl('sticks_stick', files) ?? '', /\/marketing\/tour\/screenshots\/06-sticks_stick\.png$/);
    assert.deepEqual(tourScreenFiles({ message: 'rate limited' }), {});
  });

  it('falls back to the last known file name, and knows no unknown step', () => {
    assert.match(tourScreenUrl('sticks_ask') ?? '', /\/09-sticks_ask\.png$/);
    assert.equal(tourScreenUrl('no_such_step'), null);
  });

  it('answers a dark capture only when the dark listing has it', () => {
    const files = { light: tourScreenFiles(listing), dark: tourScreenFiles([{ name: '06-sticks_stick.png' }]) };
    assert.match(tourScreen('sticks_stick', files, {}).dark ?? '', /\/screenshots-dark\/06-sticks_stick\.png$/);
    assert.equal(tourScreen('sticks_hire', files, {}).dark, null);
    assert.deepEqual(missingDarkScreens(['sticks_stick', 'sticks_hire'], files), ['sticks_hire']);
  });

  it('trims a tour SVG review sheet to its screen and points the page steps at it', () => {
    const sheet = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1148.0 2022.0" width="1148" height="2022"><image width="1080.0"/></svg>';
    assert.match(trimTourSvg(sheet) ?? '', /viewBox="34 68 1080 1920" width="1080" height="1920">/);
    assert.equal(trimTourSvg('<svg viewBox="0 0 10 10"></svg>'), null);
    assert.deepEqual(tourScreen('sticks_team'), { light: '/screens/sticks-team.svg', dark: null });
  });

  it('takes a render from the one screens map when a step has one', () => {
    const renders = { sticks_hire: { light: '/screens/hire.svg' } };
    assert.deepEqual(tourScreen('sticks_hire', { light: {}, dark: {} }, renders), { light: '/screens/hire.svg', dark: null });
    assert.match(tourScreen('sticks_ask', { light: {}, dark: {} }, renders).light ?? '', /09-sticks_ask\.png$/);
  });

  it('shows what the build fetched, under an address that changes with the picture', () => {
    const built = builtScreens({ tour: 'x', screens: { sticks_team: 'abcdef0123', sticks_nobody: 'abcdef0123', sticks_talk: '"><b>' } });
    assert.deepEqual(built, { sticks_team: 'abcdef0123' }, 'only pages this site shows, with a real print');
    const files = { light: {}, dark: {}, built };
    assert.deepEqual(tourScreen('sticks_team', files), { light: '/screens/sticks-team.svg?v=abcdef0123', dark: null });
    assert.equal(tourHas('sticks_team', files), true);
    assert.equal(tourHas('sticks_settings', files), false, 'a page the newest tour left out is not shown');
    for (const none of [null, {}, { screens: {} }, 'x']) assert.equal(builtScreens(none), undefined);
    assert.equal(tourHas('sticks_settings', { light: {}, dark: {} }), true, 'no answer at all leaves everything');
    assert.equal(tourHas('sticks_settings', { light: { sticks_team: '05-sticks_team.png' }, dark: {} }), false);
  });

  it('every screen the page shows is a known tour step', () => {
    const steps = [
      ...STICKS_ASK.screens.map((s) => s.step),
      ...STICKS_BETWEEN.screens.map((s) => s.step),
      ...STICKS_GALLERY.screens.map((s) => s.step),
    ];
    for (const step of steps) assert.ok(step in TOUR_FALLBACK, step);
    assert.equal(new Set(steps).size, steps.length, 'no screen is shown twice');
    // The ad-style page: six roles, each drawn as a whole Stick, and the
    // gallery keeps One Stick (Ray: "like this").
    assert.equal(STICKS_MEET.roles.length, 11);
    for (const r of STICKS_MEET.roles) assert.equal(r.week.length, 4, r.role);
    assert.ok(STICKS_GALLERY.screens.some((s) => s.step === 'sticks_stick'));
  });
});

describe('copy helpers', () => {
  it('formats the feed clock and fills placeholders', () => {
    assert.equal(feedTime(9 * 60 + 12), '09:12');
    assert.equal(feedTime(24 * 60 + 5), '00:05');
    assert.equal(fill('Free · {version}', { version: 'v1.2.12' }), 'Free · v1.2.12');
    assert.equal(fill('{missing}', {}), '{missing}');
  });

  it('words the downloads as the approved renders do', () => {
    assert.equal(STICKS_ASK.screens.length, 2);
    assert.equal(fill(STICKS_DOWNLOAD.missing, { platform: 'Windows' }), 'Windows is coming soon');
    assert.ok(!('platforms' in STICKS_DOWNLOAD), 'the buttons name the platforms; no line under them (Ray, 2026-12-08)');
    assert.ok(!/github/i.test(JSON.stringify(STICKS_DOWNLOAD)), 'no GitHub wording by the buttons');
  });
});

describe('a price and its period (Ray 2026-12-22: just use "/pm")', () => {
  it('an amount reads the same wherever it is written', () => {
    const plain = (t: string) => t.replace(/\u00a0/g, ' ');
    assert.deepEqual([180, 1800, 1234567].map((n) => plain(moneyText(n, 'ZAR'))), ['R 180', 'R 1 800', 'R 1 234 567']);
    assert.equal(plain(moneyText(1180.5, 'ZAR', 2)), 'R 1 180.50');
    assert.match(moneyText(100, 'USD'), /\$100$/);
    assert.match(moneyText(20, 'GBP'), /£20$/);
  });
  it('writes a month as /pm and a year as /year, straight after the price', () => {
    assert.equal(pricePer('$20', STICKS_PRICING.per.Month), '$20/pm');
    assert.equal(pricePer('$200', STICKS_PRICING.per.Year), '$200/year');
    assert.equal(pricePer('$5', STICKS_PRICING.per.Week), '$5 a week');
  });
});

describe('a plan paid by the year (Ray 2026-12-23: "i dont see annual prices")', () => {
  it('says how many months a year costs, never fewer than it does', () => {
    assert.equal(yearInMonths(10, 100), 10);
    assert.equal(yearInMonths(25, 225), 9);
    assert.equal(yearInMonths(40, 360), 9);
    assert.equal(yearInMonths(100, 800), 8);
    assert.equal(yearInMonths(25, 230), 10, 'nine months and a bit is ten');
  });
  it('says nothing when a year is no cheaper, or a price is missing', () => {
    for (const [month, year] of [[10, 120], [10, 130], [10, 115], [0, 100], [10, 0]]) assert.equal(yearInMonths(month, year), null);
  });
  it("names it as the hub does, and the sign-up link carries that name", () => {
    assert.equal(yearlyPlan('Pro'), 'Pro (Yearly)');
    assert.equal(new URL(planSignUpHref(yearlyPlan('Pro')), 'https://x.example').searchParams.get('plan'), 'Pro (Yearly)');
  });
});
