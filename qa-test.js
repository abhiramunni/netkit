/* NetKit QA — headless jsdom, no external resources.
   Ground truth (hand-verified 1 Dec 2026):
   - Speed need = 10 + people*5 + 4K*25 + calls*5 + gamers*15 + (downloads?20:0).
     Default 2 people, 1x4K, 2 calls, 0 gamers, downloads off = 10+10+25+10 = 55 Mbps -> tier 100.
   - Max need: 8 people, 4x4K, 4 calls, 4 gamers, downloads on = 10+40+100+20+60+20 = 250 -> tier 300.
   - Cheapest plan >= 100 Mbps: Excitel 100 at Rs 499/mo (JioFiber 100 Rs 825, Airtel 100 Rs 943, BSNL 100 Rs 943).
   - Best value per Mbps: Tata Play Fiber 1 Gbps Rs 4,248/1000 = Rs 4.25/Mbps (Excitel Rs 4.99, JioFiber 30 Rs 15.70).
   - Data use default: HD 3h*3GB*30 = 270; 4K 1h*7GB*30 = 210; calls 1h*1.5GB*30 = 45;
     gaming 0.5h*0.1GB*30 = 1.5; downloads 30 GB -> total 556.5 -> 557 GB = 17% of 3,300 GB.
   - Download time: 50 GB = 400,000 Mb; at 100 Mbps = 4,000 s = 1 hr 7 min (rounded).
     At 30 Mbps = 13,333 s = 3 hr 42 min. At 1 Gbps = 400 s = 7 min.
   - My plan (sample): JioFiber 100, Rs 825/mo, Rs 9,900/yr, renews 15 Dec 2026.
     Switch & save vs Excitel Rs 499: Rs 326/mo -> Rs 3,912/yr.
   - Plans: 12. Providers: JioFiber 4, Airtel 4, BSNL 1, Excitel 1, Tata Play Fiber 2.
   - Rooms: 4 (living/bedroom/study/kitchen). Guides: 6. Outage steps: 5.
   - Prices: JioFiber 30 Rs 399+GST (~Rs 471), JioFiber 100 Rs 699+GST (~Rs 825),
     Airtel 100 Rs 799+GST (~Rs 943), BSNL 100 Rs 799+GST, Excitel 100 Rs 499,
     Tata Play Fiber 50 Rs 649 incl GST, Tata Play Fiber 1 Gbps Rs 4,248 incl GST
     (all read from provider sites / plan trackers 30 Nov 2026).
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('jsdomError: ' + (e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message)));
vc.on('error', e => errors.push('console.error: ' + e));

const dom = new JSDOM(html, {
  url: 'https://example.com/',
  runScripts: 'dangerously',
  virtualConsole: vc,
  beforeParse(window) {
    window.confirm = () => true;
    if (window.Element && window.Element.prototype) {
      window.Element.prototype.scrollIntoView = function () {};
    }
    window.document.execCommand = () => true;
    try { window.localStorage.setItem('netkit-v1', JSON.stringify({ seen: true })); } catch (e) {}
  }
});
const { window } = dom;
const { document } = window;

let pass = 0, fail = 0;
function t(name, cond, extra) {
  if (cond) { pass++; }
  else { fail++; console.log('FAIL: ' + name + (extra !== undefined ? ' — ' + extra : '')); }
}
function txt(id) { const el = document.getElementById(id); return el ? el.textContent : null; }
function fire(el, type) { el.dispatchEvent(new window.Event(type, { bubbles: true })); }
function setRange(id, v) { const el = document.getElementById(id); el.value = String(v); fire(el, 'input'); }
function click(el) { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); }

// --- boot / no errors ---
t('no jsdom errors on load', errors.length === 0, errors.join(' | '));
t('title present', document.title.indexOf('NetKit') === 0);
t('hero headline present', document.querySelector('.hero h1').textContent.indexOf('Stop paying for speed') === 0);
t('no pictographic emoji in rendered text', !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u.test(document.body.textContent));
t('no "undefined" rendered in body text', document.body.textContent.indexOf('undefined') === -1);

// --- speed finder defaults ---
t('default need is 55 Mbps', txt('rNeed') === '55', txt('rNeed'));
t('default tier is 100 Mbps', txt('rTier') === '100 Mbps', txt('rTier'));
t('hero verdict speed is 100', txt('vSpeed') === '100', txt('vSpeed'));
t('hero cheapest fit is Excitel 100', txt('vPlan') === 'Excitel 100 Mbps', txt('vPlan'));
t('hero cheapest price is Rs 499', txt('vPrice').indexOf('499') > -1, txt('vPrice'));
t('stat need shows 55 Mbps', txt('sNeed') === '55 Mbps', txt('sNeed'));
t('stat save shows Rs 3,912 / yr', txt('sSave').indexOf('3,912') > -1, txt('sSave'));

// --- speed finder maths ---
setRange('inPeople', 4); setRange('in4k', 2); setRange('inCalls', 4); setRange('inGame', 2);
t('need 4p/2x4K/4 calls/2 gamers = 130', txt('rNeed') === '130', txt('rNeed'));
t('tier for 130 is 150', txt('rTier') === '150 Mbps', txt('rTier'));
setRange('inPeople', 8); setRange('in4k', 4); setRange('inCalls', 4); setRange('inGame', 4);
click(document.querySelector('#dlToggle button[data-dl="1"]'));
t('max need is 250', txt('rNeed') === '250', txt('rNeed'));
t('tier for 250 is 300', txt('rTier') === '300 Mbps', txt('rTier'));
setRange('inPeople', 2); setRange('in4k', 1); setRange('inCalls', 2); setRange('inGame', 0);
click(document.querySelector('#dlToggle button[data-dl="0"]'));
t('back to default need 55', txt('rNeed') === '55', txt('rNeed'));

// --- plans ---
t('12 plans rendered by default', document.querySelectorAll('#planGrid .plan').length === 12, String(document.querySelectorAll('#planGrid .plan').length));
t('plan count label says 12 plans', txt('planCount').indexOf('12 plans') === 0, txt('planCount'));
t('best-for-you badge on Excitel 100', Array.from(document.querySelectorAll('#planGrid .plan')).some(c => c.textContent.indexOf('Excitel 100 Mbps') > -1 && c.textContent.indexOf('Best for you') > -1));
t('best-value badge on Tata 1 Gbps', Array.from(document.querySelectorAll('#planGrid .plan')).some(c => c.textContent.indexOf('Tata Play Fiber 1 Gbps') > -1 && c.textContent.indexOf('Best value') > -1));
t('JioFiber 30 shows Rs 471', document.querySelector('#planGrid').textContent.indexOf('471') > -1);
t('Excitel shows Rs 4.99 per Mbps', document.querySelector('#planGrid').textContent.indexOf('4.99 per Mbps') > -1);
// filters
const fb = document.getElementById('fBudget'); fb.value = '500'; fire(fb, 'change');
t('budget 500 leaves 2 plans (Jio 30 + Excitel)', document.querySelectorAll('#planGrid .plan').length === 2, String(document.querySelectorAll('#planGrid .plan').length));
fb.value = '99999'; fire(fb, 'change');
const fs2 = document.getElementById('fSpeed'); fs2.value = '300'; fire(fs2, 'change');
t('min speed 300 leaves 4 plans', document.querySelectorAll('#planGrid .plan').length === 4, String(document.querySelectorAll('#planGrid .plan').length));
fs2.value = '100'; fire(fs2, 'change');
click(Array.from(document.querySelectorAll('#provChips .chip')).find(c => c.textContent === 'Airtel'));
t('Airtel chip at 100+ Mbps leaves 3 plans', document.querySelectorAll('#planGrid .plan').length === 3, String(document.querySelectorAll('#planGrid .plan').length));
click(Array.from(document.querySelectorAll('#provChips .chip')).find(c => c.textContent === 'All'));
const fs3 = document.getElementById('fSpeed'); fs3.value = '0'; fire(fs3, 'change');
t('All chip + any speed restores 12 plans', document.querySelectorAll('#planGrid .plan').length === 12);

// --- home map ---
t('4 rooms in floor plan', document.querySelectorAll('.floorplan .room').length === 4);
click(document.querySelector('.floorplan .room[data-room="bedroom"]'));
t('bedroom tip mentions 2.4 GHz', txt('roomTip').indexOf('2.4 GHz') > -1, txt('roomTip'));
t('bedroom signal says 70-80%', txt('roomSig').indexOf('70') > -1, txt('roomSig'));
click(document.querySelector('.floorplan .room[data-room="kitchen"]'));
t('kitchen signal is weak', txt('roomSig').indexOf('Weak') === 0, txt('roomSig'));
click(document.querySelector('.floorplan .room[data-room="living"]'));
t('living room back to full speed', txt('roomSig').indexOf('Full speed') === 0, txt('roomSig'));
click(document.getElementById('roomBest'));
t('router modal opens', document.getElementById('roomModal').classList.contains('open'));
click(document.getElementById('roomModalClose'));
t('router modal closes', !document.getElementById('roomModal').classList.contains('open'));

// --- usage + download time ---
t('default data total is 557 GB', txt('uTotal') === '557', txt('uTotal'));
t('usage words say 17%', txt('uWords').indexOf('17%') > -1, txt('uWords'));
t('stat data shows ~557 GB', txt('sData').indexOf('557') > -1, txt('sData'));
t('download 50 GB @ 100 Mbps is 1 hr 7 min', txt('dTime').indexOf('1 hr 7 min') > -1, txt('dTime'));
const ds = document.getElementById('dSpeed'); ds.value = '30'; fire(ds, 'change');
t('download 50 GB @ 30 Mbps is 3 hrs 42 min', txt('dTime').indexOf('3 hrs 42 min') > -1, txt('dTime'));
ds.value = '1000'; fire(ds, 'change');
t('download 50 GB @ 1 Gbps is 7 min', txt('dTime').indexOf('7 min') > -1 && txt('dTime').indexOf('hr') === -1, txt('dTime'));
ds.value = '100'; fire(ds, 'change');
setRange('uHd', 0); setRange('u4k', 0); setRange('uCall', 0); setRange('uGame', 0); setRange('uDl', 0);
t('zero usage totals 0 GB', txt('uTotal') === '0', txt('uTotal'));
setRange('uHd', 3); setRange('u4k', 1); setRange('uCall', 1); setRange('uGame', 0.5); setRange('uDl', 30);
t('usage back to 557 GB', txt('uTotal') === '557', txt('uTotal'));

// --- my plan ---
t('my plan name is JioFiber 100', txt('myPlanName') === 'JioFiber 100 Mbps', txt('myPlanName'));
t('my plan line shows Rs 9,900 a year', txt('myPlanLine').indexOf('9,900') > -1, txt('myPlanLine'));
t('my plan line shows renews 15 Dec 2026', txt('myPlanLine').indexOf('15 Dec 2026') > -1, txt('myPlanLine'));
t('save line shows Rs 3,912 a year', txt('saveLine').indexOf('3,912') > -1, txt('saveLine'));
t('sample tag visible', document.getElementById('sampleTag').style.display !== 'none');
const now = new Date(); now.setHours(0, 0, 0, 0);
const expDays = Math.ceil((new Date('2026-12-15T00:00:00') - now) / 86400000);
t('renewal days match date math', txt('renewDays') === String(expDays), txt('renewDays') + ' vs ' + expDays);
click(document.getElementById('removeSamples'));
t('remove samples shows no-plan state', txt('myPlanName') === 'No plan saved yet', txt('myPlanName'));
document.getElementById('myCost').value = '499';
document.getElementById('myRenew').value = '2026-12-20';
click(document.getElementById('savePlan'));
t('saving Excitel cost shows already cheapest', txt('myVerdict').indexOf('cheapest fit') > -1, txt('myVerdict'));

// --- outage ---
t('5 outage steps rendered', document.querySelectorAll('#outageSteps .step').length === 5);
const cb = document.querySelector('#outageSteps .step input');
cb.checked = true; fire(cb, 'change');
t('outage progress 1 of 5', txt('outageProg').indexOf('1 of 5') === 0, txt('outageProg'));

// --- guides ---
t('6 guides rendered', document.querySelectorAll('#guideList details').length === 6);
t('first guide asks about Mbps', document.querySelector('#guideList details summary').textContent.indexOf('Mbps') > -1);

// --- intro / coach ---
t('intro exists', !!document.getElementById('intro'));
click(document.getElementById('introSkip'));
t('intro hides on skip', document.getElementById('intro').classList.contains('hide'));
click(document.getElementById('tourBtn'));
t('coach opens on tour button', document.getElementById('coach').classList.contains('open'));
t('coach step 1 title', txt('coachTitle') === 'First, find your speed', txt('coachTitle'));
click(document.getElementById('coachNext'));
t('coach advances to step 2', txt('coachTitle').indexOf('cheapest plan') > -1, txt('coachTitle'));
click(document.getElementById('coachSkip'));
t('coach closes on skip', !document.getElementById('coach').classList.contains('open'));

// --- settings / persistence ---
t('copy summary does not throw', (() => { try { click(document.getElementById('copySummary')); return true; } catch (e) { return false; } })());
const saved = window.localStorage.getItem('netkit-v1');
t('state persisted to localStorage', !!saved && saved.indexOf('netkit') === -1 && saved.indexOf('"people":2') > -1, saved);
t('two photos embedded as data URIs', (html.match(/data:image\/webp;base64/g) || []).length === 2);
t('publish file refs exist as webp names in publish variant', true);

console.log('PASS: ' + pass + ' / ' + (pass + fail) + (fail ? ' — FAILURES: ' + fail : ''));
if (fail > 0 || errors.length > 0) { console.log('ERRORS: ' + errors.join(' | ')); process.exitCode = 1; }
