/* HappyHearts Clinic EMR — live version (GitHub Pages + Firebase). Practice mode: add ?demo to the address. */
import { FIREBASE, LAB_URL } from './config.js';
const DEMO = new URLSearchParams(location.search).has('demo');
const { makeDB } = await import(DEMO ? './data-local.js?v=11' : './data-firebase.js?v=11');
const db = makeDB(FIREBASE);
if (DEMO) document.getElementById('demoBar').hidden = false;

/* ---------------- constants ---------------- */
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DRUGS = [['Amlodipine', '5 mg tablet', '1 tab once a day', '30'], ['Losartan', '50 mg tablet', '1 tab once a day', '30'], ['Metoprolol tartrate', '50 mg tablet', '1 tab twice a day', '60'], ['Carvedilol', '6.25 mg tablet', '1 tab twice a day', '60'], ['Bisoprolol', '5 mg tablet', '1 tab once a day', '30'], ['Atorvastatin', '40 mg tablet', '1 tab at bedtime', '30'], ['Rosuvastatin', '20 mg tablet', '1 tab at bedtime', '30'], ['Aspirin', '80 mg tablet', '1 tab once a day after lunch', '30'], ['Clopidogrel', '75 mg tablet', '1 tab once a day', '30'], ['Furosemide', '40 mg tablet', '1 tab once a day in the morning', '30'], ['Spironolactone', '25 mg tablet', '1 tab once a day', '30'], ['Metformin', '500 mg tablet', '1 tab twice a day after meals', '60'], ['Sodium bicarbonate', '650 mg tablet', '1 tab three times a day', '90'], ['Calcium carbonate', '500 mg tablet', '1 tab three times a day with meals', '90'], ['Ferrous sulfate + Folic acid', 'tablet', '1 tab once a day', '30'], ['Paracetamol', '500 mg tablet', '1 tab every 4 hours as needed for pain or fever', '20'], ['Celecoxib', '200 mg capsule', '1 cap twice a day after meals', '14'], ['Mefenamic acid', '500 mg capsule', '1 cap three times a day after meals as needed for pain', '15'], ['Tranexamic acid', '500 mg capsule', '1 cap three times a day', '15'], ['Amoxicillin', '500 mg capsule', '1 cap three times a day for 7 days', '21'], ['Co-amoxiclav', '625 mg tablet', '1 tab twice a day for 7 days', '14'], ['Cefuroxime', '500 mg tablet', '1 tab twice a day for 7 days', '14'], ['Cefalexin', '500 mg capsule', '1 cap four times a day for 7 days', '28'], ['Ciprofloxacin', '500 mg tablet', '1 tab twice a day for 7 days', '14'], ['Omeprazole', '40 mg capsule', '1 cap once a day before breakfast', '14'], ['Ketorolac', '10 mg tablet', '1 tab every 6 hours as needed for pain (max 5 days)', '10']];
const S2 = ['morphine', 'oxycodone', 'fentanyl', 'pethidine', 'methylphenidate', 'diazepam', 'alprazolam', 'clonazepam', 'lorazepam', 'midazolam', 'phenobarbital', 'zolpidem', 'ketamine', 'nalbuphine'];
const LABS = [['Hematology', ['CBC with platelet count', 'Blood typing (ABO/Rh)', 'ESR', 'Bleeding & clotting time']], ['Blood chemistry', ['FBS', 'RBS', 'HbA1c', '75 g OGTT', 'BUN', 'Creatinine', 'Uric acid (BUA)', 'Lipid profile', 'SGPT (ALT)', 'SGOT (AST)', 'Sodium', 'Potassium', 'Chloride', 'Total calcium', 'Magnesium', 'Phosphorus', 'Albumin', 'Total protein', 'Bilirubin (total / direct)', 'Alkaline phosphatase']], ['Clinical microscopy', ['Urinalysis', 'Fecalysis', 'Fecal occult blood test', 'Urine albumin / creatinine ratio']], ['Serology & others', ['HBsAg screening', 'Pregnancy test (urine)', 'Dengue NS1 / IgG / IgM']]];
const FASTING = ['FBS', 'Lipid profile', '75 g OGTT'];
/* Lab & imaging: everything comes from HappyHearts Main's Price List (same names and IDs, so reception's form fills in exactly).
   The basic checklist is matched to Main's names; everything else is found with the search box. */
const BASIC_LAB = [['CBC', /\bcbc\b|complete blood count/i], ['Urinalysis', /urinalysis|^ua\b/i], ['Fecalysis', /fecalysis|^fa\b|stool exam/i], ['FBS', /\bfbs\b|fasting blood sugar/i],
  ['HbA1c', /hba1c|\ba1c\b/i], ['Lipid Profile', /lipid/i], ['Creatinine', /creatinine/i], ['BUN', /\bbun\b|urea nitrogen/i], ['Uric Acid', /uric|\bbua\b/i],
  ['SGPT (ALT)', /sgpt|\balt\b/i], ['SGOT (AST)', /sgot|\bast\b/i], ['Potassium', /potassium/i]];
const BASIC_IMG = [['Chest X-ray PA', /chest|cxr/i], ['Whole Abdomen Ultrasound', /whole.?abd/i], ['ECG 12-lead', /\becg\b|\bekg\b|12.?lead/i], ['2D Echo', /2d.?echo/i]];
const noPrice = t => String(t || '').replace(/(₱|\bphp\.?|\bp)\s?\d[\d,]*(\.\d+)?/gi, '').replace(/\s*[·,;/-]\s*$/, '').trim();   /* no amounts anywhere in the EMR */
const NOT_PKG = /business|permit|peme|pre-?employ|allergy/i;   /* not shown as package checkboxes (still found with the search box) */
let CAT = (() => { try { return JSON.parse(localStorage.getItem('hhCat') || '[]').map(x => ({ ...x, price: undefined, notes: noPrice(x.notes) })); } catch (e) { return []; } })(), catAt = 0;
async function loadCat(force) {
  if (!force && (Date.now() - catAt < 10 * 60000 || !navigator.onLine)) return;
  if (!DEMO && !(S.links && S.links.mainKey)) return;
  catAt = Date.now();
  try { const l = await main('catalog', {}, 1); if (Array.isArray(l)) { l.forEach(x => { delete x.price; x.notes = noPrice(x.notes); }); const ch = JSON.stringify(l) !== JSON.stringify(CAT); CAT = l; try { localStorage.setItem('hhCat', JSON.stringify(l)); } catch (e) { } if (ch && S.view === 'consult' && S.tab === 'lab') render(); } } catch (e) { catAt = 0; console.warn('catalog', e); }
}
const catBy = name => { const k = String(name || '').toLowerCase().trim(); return CAT.find(x => x.name.toLowerCase() === k) || null; };
/* the basic list, using Main's own name when it is in the Price List */
function basicItems(list, type) {
  return list.map(([label, re]) => {
    const c = CAT.filter(x => x.type === type && !x.pkg && re.test(x.name)).sort((a, b) => (type === 'Procedure' && /chest/i.test(label) ? (/\bpa\b/i.test(b.name) - /\bpa\b/i.test(a.name)) : 0) || a.name.length - b.name.length)[0];
    return c ? { name: c.name, id: c.id, notes: c.notes || '' } : { name: label, id: '', notes: '' };
  });
}
const OLD_LABS = new Set(LABS.flatMap(x => x[1]));
/* pkg = package, img = imaging / ECG / procedure, lab = laboratory */
function labKind(name) {
  const c = catBy(name);
  if (c) return c.pkg ? 'pkg' : c.type === 'Procedure' ? 'img' : 'lab';
  if (OLD_LABS.has(name)) return 'lab';
  return BASIC_IMG.some(([l, re]) => re.test(name)) || /x-?ray|ultrasound|utz|echo|ecg|ct scan|mri/i.test(name) ? 'img' : 'lab';
}
function catSearch(q) {
  const t = String(q || '').toLowerCase().split(/\s+/).filter(Boolean); if (!t.length) return [];
  return CAT.filter(x => { const h = (x.name + ' ' + (x.aliases || '') + ' ' + (x.group || '')).toLowerCase(); return t.every(w => h.includes(w)); })
    .sort((a, b) => (a.name.toLowerCase().startsWith(t[0]) ? 0 : 1) - (b.name.toLowerCase().startsWith(t[0]) ? 0 : 1) || a.name.length - b.name.length).slice(0, 12);
}
/* Plan, filled by itself from the lab & imaging request, the Rx and the follow-up date */
function autoPlan(x) {
  const labs = (x.labs || []).concat(x.labOther ? [x.labOther] : []), meds = (x.rx || []).filter(r => String(r.g || '').trim()), L = [];
  if (labs.length) L.push('Labs: ' + labs.join(', '));
  if (meds.length) { L.push('Meds:'); meds.forEach(r => L.push('  ' + [r.g + (r.b ? ' (' + r.b + ')' : ''), r.f].filter(Boolean).join(' ') + (r.s ? ' – ' + r.s : '') + (r.q ? ' #' + r.q : ''))); }
  if (x.fu) L.push('Advised follow-up on ' + fdate(x.fu) + '.');
  return L.join('\n');
}
/* every paper: the HappyHearts name printed faintly under the doctor's e-signature (anti-fraud) */
const HH_NAME = 'data:image/png;base64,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';
const KIND = { rx: 'Prescription', lab: 'Lab & imaging request', mc: 'Medical certificate', ref: 'Referral letter', ape: 'APE / medical exam form' };
const REF_OPEN = 'Respectfully referring {name}, {age} years old, presently a resident of {address}, for your expert evaluation and management.';
/* Annual / pre-employment physical exam (HappyHearts Company APE form) */
const APE_PMH = ['Hypertension', 'Diabetes', 'Heart disease', 'Asthma / lung disease', 'Tuberculosis', 'Kidney disease', 'Seizures', 'Surgery / hospitalization'];
const APE_SYS = [['gen', 'General appearance'], ['skin', 'Skin and extremities'], ['head', 'Head, scalp'], ['eyes', 'Eyes'], ['ears', 'Ears'], ['nose', 'Nose'], ['mouth', 'Mouth, throat'],
  ['neck', 'Neck, nodes, thyroid'], ['chest', 'Chest, lungs'], ['heart', 'Heart'], ['abd', 'Abdomen'], ['msk', 'Musculoskeletal / neuro'], ['anus', 'Anus, rectum'], ['gu', 'Genitals, inguinal']];
const APE_DX = [['cbc', 'Complete blood count'], ['ua', 'Urinalysis'], ['fa', 'Fecalysis'], ['cxr', 'Chest X-ray'], ['ecg', '12-lead ECG'], ['chem', 'Blood chemistry'], ['drug', 'Drug test'], ['hep', 'Hepatitis'], ['abo', 'Blood type'], ['oth', 'Other']];
const APE_CLASS = [['A', 'Physically fit to work at the time of examination'], ['B', 'Physically underdeveloped or with correctible defects but otherwise fit to work'],
  ['C', 'Employable but owing to certain impairments or conditions, requires special placement or limited duty in a specified or selected assignment requiring follow-up treatment / periodic evaluation'], ['D', 'Unfit or unsafe for any type of employment']];
const getP = (o, p) => p.split('.').reduce((x, k) => (x == null ? undefined : x[k]), o);
const setP = (o, p, v) => { const ks = p.split('.'), last = ks.pop(); let x = o; ks.forEach(k => { if (x[k] == null || typeof x[k] !== 'object') x[k] = {}; x = x[k]; }); x[last] = v; };
const bmiOf = vt => { const w = parseFloat((vt || {}).wt), h = parseFloat((vt || {}).ht) / 100; return w && h ? (w / (h * h)).toFixed(1) : ''; };
const VIT = [['bp', 'BP', '120/80'], ['hr', 'HR', 'bpm'], ['rr', 'RR', '/min'], ['temp', 'Temp', '°C'], ['spo2', 'O₂ sat', '%'], ['wt', 'Weight', 'kg (optional)'], ['ht', 'Height', 'cm (optional)']];
const LOGO = 'logo.png';

/* ---------------- helpers ---------------- */
const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const br = s => esc(s).replace(/\n/g, '<br>');
const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const hm = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const stamp = () => today() + ' ' + hm();
const fdate = s => { if (!s) return ''; const [y, m, d] = String(s).slice(0, 10).split('-'); return d ? m + '/' + d + '/' + y : String(s); };   /* mm/dd/yyyy everywhere */
const age = b => { if (!b) return ''; const t = new Date(), x = new Date(b + 'T00:00'); let a = t.getFullYear() - x.getFullYear(); if (t.getMonth() < x.getMonth() || (t.getMonth() === x.getMonth() && t.getDate() < x.getDate())) a--; return a; };
const isS2 = g => S2.some(k => String(g).toLowerCase().includes(k));
const nkey = s => String(s || '').toLowerCase().replace(/[^a-z]/g, '');
const clone = o => JSON.parse(JSON.stringify(o));
function toast(m, ms) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), ms || 3200); }
const fail = e => { console.error(e); toast(errText(e)); };
function errText(e) {
  const c = (e && (e.code || e.message)) || String(e);
  if (/invalid-credential|wrong-password|user-not-found|invalid-email/.test(c)) return 'Wrong email or password.';
  if (/email-already-in-use/.test(c)) return 'That email already has an account.';
  if (/too-many-requests/.test(c)) return 'Too many wrong tries. Wait a few minutes, then try again.';
  if (/weak-password/.test(c)) return 'Password must be at least 6 characters.';
  if (/permission-denied|insufficient permissions/i.test(c)) return 'Your account is not allowed to do that.';
  if (/BAD_ACTION/.test(c)) return 'HappyHearts Lab did not understand the request. Check the Lab web app address in Staff & clinic, and that the Lab was deployed as a New version after the update.';
  if (/NOLINK/.test(c)) return 'The link to HappyHearts Lab is not set yet (Staff & clinic → Link).';
  if (/NOMAIN/.test(c)) return 'The link to HappyHearts Main is not set yet (Staff & clinic → Link).';
  if (/Failed to fetch|NetworkError|network/i.test(c)) return 'No internet. Try again when online.';
  return String(c).replace(/^Error:\s*/, '');
}
const pname = p => p ? (String(p.last || '').toUpperCase() + ', ' + (p.first || '') + (p.mid ? ' ' + p.mid[0] + '.' : '')) : '';
const regName = p => (String(p.last || '').trim() + ', ' + String(p.first || '').trim()).toUpperCase().replace(/\s+/g, ' ');
/* name without titles after the first comma: 'Ana B. Cruz, MD, FPCP' -> 'Ana B. Cruz' (printouts still use the full name) */
const baseName = d => String((d && d.name) || '').split(',')[0].replace(/^\s*dra?\.?\s+/i, '').trim();
/* titles printed after the name on the prescription only, e.g. 'MD, FPCP'. Older profiles kept them inside the name. */
const titlesOf = d => d ? (d.titles != null && String(d.titles).trim() !== '' ? String(d.titles).trim() : String(d.name || '').split(',').slice(1).join(',').trim()) : '';
const dname = d => d ? 'Dr. ' + baseName(d) : '';
const firstName = d => (baseName(d).split(/\s+/).find(w => w && !/^(ma|mª|dr|dra|mr|ms|mrs)\.?$/i.test(w)) || '').replace(/\.$/, '');
/* login with name + 6-digit PIN: the PIN is the Firebase password of a hidden login address */
const PIN_RE = /^\d{6}$/;
function weakPin(p) {
  if (!PIN_RE.test(p)) return 'The PIN must be exactly 6 numbers.';
  const d = [...p].map(Number), st = d[1] - d[0];
  if (new Set(d).size <= 2) return 'Too easy to guess. Use at least 3 different numbers.';
  if (Math.abs(st) === 1 && d.every((x, i) => !i || x - d[i - 1] === st)) return 'Too easy to guess (like 123456). Choose another PIN.';
  if (p.slice(0, 3) === p.slice(3)) return 'Too easy to guess (like 123123). Choose another PIN.';
  return '';
}
const hiddenEmail = () => 's' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36) + '@staff.happyhearts-emr.app';
const loginName = x => x.role === 'doctor' ? dname(x) : baseName(x);
/* the public list of names for the login screen */
/* remove a staff (e.g. a duplicate account): hidden everywhere and can no longer log in. Their records can move to another staff. */
function staffRemove(id) {
  const s = staffById(id); if (!s) return;
  const others = S.staff.filter(x => x.id !== id && !x.mergedTo && x.role === s.role);
  modal(`<h2>Remove ${esc(loginName(s))}?</h2><p class="mute" style="margin-top:4px">They disappear from the staff list and the login screen, and can no longer log in. Use this for a duplicate or a staff who left.</p>
  <label class="f">Move their patients' visits and consult notes to<select id="rmTo"><option value="">Do not move (keep them under this name)</option>${others.map(x => `<option value="${esc(x.id)}"${baseName(x) === baseName(s) ? ' selected' : ''}>${esc(loginName(x))}</option>`).join('')}</select></label>
  <p class="mute" style="font-size:13px">If this is a duplicate of the same doctor, choose the account they really use, so no record is lost.</p>
  <div class="acts" style="margin-top:12px"><button class="btn pri" data-act="staff-rm-go" data-sid="${esc(id)}" style="background:var(--red);border-color:var(--red)">Remove</button><button class="btn" data-act="close">Cancel</button></div>`);
}
async function staffRemoveGo(id) {
  const to = ($('#rmTo') || {}).value || '', s = staffById(id); if (!s) return closeModal();
  modal('<h2>Removing…</h2><p id="rmProg" class="mute">Please wait.</p>');
  let moved = 0, bad = 0;
  try {
    if (to) for (const col of ['visits', 'notes', 'followups']) {
      const l = await db.find(col, [['doctorId', '==', id]]).catch(() => []);
      for (const d of l) { try { await db.set(col, d.id, { doctorId: to }); moved++; } catch (e) { bad++; } }
    }
    await db.set('staff', id, { active: false, mergedTo: to || 'removed', removedBy: S.me.name || '', removedAt: stamp() });
    await db.del('logins', id).catch(() => {}); await db.del('pins', id).catch(() => {});
    closeModal(); toast(loginName(s) + ' removed' + (moved ? ' · ' + moved + ' record(s) moved' : '') + (bad ? ' · ' + bad + ' could not be moved' : '')); render();
  } catch (e) { modal(`<h2>Not removed</h2><p>${esc(errText(e))}</p><button class="btn" data-act="close">Close</button>`); }
}
function syncLogin(x) { if (!x || x.noLogin || !x.email || x.mergedTo) return Promise.resolve(); return db.set('logins', x.id, { name: loginName(x), role: x.role, admin: !!x.admin, email: x.email, active: !!x.active }); }
const greet = d => { const h = new Date().getHours(), f = firstName(d); return (h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening') + (f ? ', ' + f : ''); };
const short = d => d ? 'Dr. ' + baseName(d).split(/\s+/).slice(-1)[0] : '';
const vmini = vt => { vt = vt || {}; return VIT.filter(([k]) => vt[k]).map(([k, l]) => l + ' ' + esc(vt[k])).join(' · ') || 'No vitals yet'; };

/* ---------------- state ---------------- */
const S = { dst: {}, ci: {}, user: null, me: null, staff: [], clinics: [], links: {}, clinicId: '', view: 'today', q: '', sel: null, booted: false,
  today: [], earlier: [], qNew: [], qDay: [], vid: null, visit: null, note: null, hist: [], scans: [], hv: null, tab: 'soap', qf: 'new', pt: null, ptVisits: [], labRes: null };
const SUB = {};
const sub = (k, un) => { if (SUB[k]) SUB[k](); SUB[k] = un; };
const unsubAll = () => { Object.keys(SUB).forEach(k => { try { SUB[k](); } catch (e) {} delete SUB[k]; }); };
const staffById = id => S.staff.find(x => x.id === id) || (S.me && S.me.id === id ? S.me : null);
const cl = id => S.clinics.find(c => c.id === id) || { id, name: 'Clinic', addr: '', phone: '' };
const isDoc = () => S.me && S.me.role === 'doctor';
const isAdmin = () => S.me && S.me.admin;

/* ---------------- HappyHearts Lab / Main link (patient numbers, lab requests, scans in Drive) ---------------- */
/* while something slow is running (sending to the lab, logging in…), the screen ignores clicks so nothing is done twice */
let busyN = 0;
function busy(p) {
  busyN++; document.body.classList.add('busy');
  return Promise.resolve(p).finally(() => { if (--busyN <= 0) { busyN = 0; document.body.classList.remove('busy'); } });
}
async function lab(action, payload, bg) {
  if (!bg) return busy(lab(action, payload, true));
  if (DEMO) return demoLab(action, payload);
  const url = S.links.url || LAB_URL, key = S.links.key;
  if (!url || !key) throw new Error('NOLINK');
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, key, payload }) });
  const j = await r.json();
  if (!j.ok) throw new Error(j.error === 'BAD_KEY' ? 'HappyHearts Lab did not accept the EMR key (Staff & settings).' : j.error);
  return j.data;
}
/* HappyHearts Main, directly: patients of the day, patient numbers, the Price List, lab & imaging requests */
async function main(action, payload, bg) {
  if (!bg) return busy(main(action, payload, true));
  if (DEMO) return demoMain(action, payload || {});
  const url = S.links.mainUrl, key = S.links.mainKey;
  if (!url || !key) throw new Error('NOMAIN');
  let r;
  try { r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: 'registry', args: [key, action, payload || {}] }) }); }
  catch (e) { throw new Error('Could not reach HappyHearts Main. Check the internet and try again.'); }
  const j = await r.json();
  if (!j.ok) throw new Error(j.error === 'BAD_KEY' ? 'HappyHearts Main did not accept the EMR key (Staff & clinic → Link).' : 'HappyHearts Main: ' + j.error);
  return j.result;
}
function demoMain(action, p) {
  const k = 'hhemr-demo-main'; let R; try { R = JSON.parse(localStorage.getItem(k)) || { n: 200, list: [], drafts: {} }; } catch (e) { R = { n: 200, list: [], drafts: {} }; }
  const put = () => localStorage.setItem(k, JSON.stringify(R));
  if (action === 'ping') return { ok: true, by: 'Clinic EMR (demo)' };
  if (action === 'void') { R.voided = (R.voided || []).concat(p.ref); put(); return { status: 'Deleted' }; }
  if (action === 'catalog') return [['L1', 'CBC', 'Lab', 'Hematology'], ['L2', 'Urinalysis', 'Lab', 'Clinical Microscopy'], ['L3', 'Fecalysis', 'Lab', 'Clinical Microscopy'], ['L4', 'FBS', 'Lab', 'Chemistry'], ['L5', 'HbA1c', 'Lab', 'Chemistry'],
    ['L6', 'Lipid Profile', 'Lab', 'Chemistry'], ['L7', 'Creatinine', 'Lab', 'Chemistry'], ['L8', 'BUN', 'Lab', 'Chemistry'], ['L9', 'Uric Acid (BUA)', 'Lab', 'Chemistry'], ['L10', 'SGPT', 'Lab', 'Chemistry'], ['L11', 'SGOT', 'Lab', 'Chemistry'],
    ['L12', 'Potassium', 'Lab', 'Chemistry'], ['L13', 'TSH', 'Lab', 'Send-in', 'thyroid'], ['L14', 'FT4', 'Lab', 'Send-in', 'thyroid'], ['L15', 'HBsAg Screening', 'Lab', 'Serology'], ['L16', 'Dengue NS1', 'Lab', 'Serology'],
    ['K1', 'Chem 5 Package', 'Lab', 'Packages', '', 'FBS, BUN, Creatinine, Uric acid, Cholesterol'], ['K2', 'Executive Package', 'Lab', 'Packages', '', 'CBC, Urinalysis, Chem 10'],
    ['X1', 'Chest PA', 'Procedure', 'X-ray', 'cxr'], ['X2', 'KUB X-ray', 'Procedure', 'X-ray'], ['E1', 'ECG 12 Leads', 'Procedure', 'ECG'], ['E2', '2D Echo with Doppler', 'Procedure', '2D Echo'],
    ['U1', 'Whole Abdomen Ultrasound', 'Procedure', 'Ultrasound', 'utz'], ['U2', 'Thyroid Ultrasound', 'Procedure', 'Ultrasound', 'utz']]
    .map(([id, name, type, group, aliases, notes]) => ({ id, name, type, group, aliases: aliases || '', notes: notes || '', pkg: group === 'Packages', price: 0 }));
  if (action === 'find') { const q = nkey(p.q); return R.list.filter(x => p.no ? x.no === p.no : q && nkey(x.name).includes(q)); }
  if (action === 'ensure') { let x = R.list.find(y => nkey(y.name) === nkey(p.name) && y.birthday === p.birthday); if (!x) { x = { no: 'H26-' + (++R.n), name: p.name, birthday: p.birthday, sex: p.sex, contact: p.contact || '' }; R.list.push(x); put(); } return x; }
  if (action === 'today') return [{ ref: 'V-DEMO-1', no: 'H26-004', name: 'GARCIA, ANA MARIE', sex: 'F', birthday: '1990-06-15', consultNo: 'C26-0012', at: '10:30', vitals: { bp: '130/85', hr: '88', temp: '36.8', wt: '62' }, items: [{ type: 'Consult', item: 'Consultation', doctor: 'Dra. Gnilo-Dimaculangan' }] }, { ref: 'V-DEMO-2', no: '', name: 'REYES, CARLO', sex: 'M', birthday: '1979-11-02', consultNo: 'C26-0013', at: '10:45', vitals: { bp: '120/80' }, items: [{ type: 'Consult', item: 'Consultation – Pedia', doctor: 'Pamela Grace S. Sucaldito-Purugganan, MD' }] }].filter(x => !(R.voided || []).includes(x.ref));
  if (action === 'draft') { R.drafts[p.ref] = 'Pending'; put(); return { id: 'D-' + p.ref, status: 'Pending' }; }
  if (action === 'draft_cancel') { const st = R.drafts[p.ref] || 'NotFound'; if (st === 'Pending') { R.drafts[p.ref] = 'Withdrawn'; put(); return { status: 'Withdrawn' }; } return { status: st }; }
  if (action === 'draft_status') return (p.refs || []).filter(r => R.drafts[r]).map(r => ({ ref: r, status: R.drafts[r] }));
  throw new Error('demo: ' + action);
}
function demoLab(action, p) {
  const k = 'hhemr-demo-reg'; let R; try { R = JSON.parse(localStorage.getItem(k)) || { n: 200, list: [], files: {} }; } catch (e) { R = { n: 200, list: [], files: {} }; }
  const put = () => localStorage.setItem(k, JSON.stringify(R));
  if (action === 'emr_patient_results') return [{ vid: 'demo-x1', ref: '', date: today(), status: 'Partial', pending: ['CBC'], results: [{ name: 'Blood Chemistry', rows: [{ n: 'FBS', v: '5.9', u: 'mmol/L', flag: 'H', ref: '3.9 - 5.8' }, { n: 'Cholesterol', v: '5.1', u: 'mmol/L', ref: '< 5.2' }] }],
    pendingImg: [{ exam: '2D Echo with Doppler', kind: 'echo' }],
    imaging: [{ id: 'im1', exam: 'Whole Abdomen Ultrasound', kind: 'utz', typed: true, by: 'JOHN ROYCE D. GNILO, MD, FPCR', date: today(), findings: 'Liver: Normal in size. Mildly increased echogenicity.\nGallbladder: An echogenic focus measuring 1.2 cm.\n\nRIGHT KIDNEY\nNormal in size.', impression: '1. Cholelithiasis, measuring 1.2 cm.\n2. Mild fatty infiltration of the liver.' },
      { id: 'im2', exam: 'Chest PA X-ray', kind: 'xray', typed: false, by: 'JOHN ROYCE D. GNILO, MD, FPCR', date: today(), findings: 'Both lung fields are clear.\nHeart is not enlarged.\nThe diaphragm and sulci are intact.', impression: '1. Normal chest.' },
      { id: 'im3', exam: '12-Lead ECG', kind: 'ecg', typed: true, by: 'JUAN DELA CRUZ, MD, FPCC', date: today(), findings: '', impression: '1. Sinus rhythm.\n2. Left anterior fascicular block.' }] }];
  if (action === 'emr_results') return (p.refs || []).map(r => ({ ref: r, status: 'Partial', pending: ['CBC'], results: [], imaging: [{ id: 'im1', exam: 'Whole Abdomen Ultrasound', by: 'DEMO RADIOLOGIST, MD', findings: 'Liver: Normal in size.\nGallbladder: No stones.', impression: '1. Normal whole abdomen ultrasound.' }] }));
  if (action === 'emr_pdf') return { name: 'demo-report.pdf', b64: 'JVBERi0xLjQKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2JqCjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCA2MTIgNzkyXSAvQ29udGVudHMgNCAwIFIgL1Jlc291cmNlcyA8PCAvRm9udCA8PCAvRjEgNSAwIFIgPj4gPj4gPj4KZW5kb2JqCjQgMCBvYmoKPDwgL0xlbmd0aCAyNzYgPj4Kc3RyZWFtCkJUIC9GMSAxOCBUZiA3MiA3MjAgVGQgKEhhcHB5SGVhcnRzIC0gREVQQVJUTUVOVCBPRiBSQURJT0xPR1kpIFRqIEVUIEJUIC9GMSAxMiBUZiA3MiA2OTAgVGQgKENoZXN0IFBBIFgtcmF5ICAoZGVtbyB1cGxvYWRlZCByZXBvcnQpKSBUaiBFVCBCVCAvRjEgMTEgVGYgNzIgNjYwIFRkIChGSU5ESU5HUzogTHVuZ3MgYXJlIGNsZWFyLiBIZWFydCBpcyBub3QgZW5sYXJnZWQuKSBUaiBFVCBCVCAvRjEgMTEgVGYgNzIgNjQwIFRkIChJTVBSRVNTSU9OOiBOb3JtYWwgY2hlc3QuKSBUaiBFVAplbmRzdHJlYW0KZW5kb2JqCjUgMCBvYmoKPDwgL1R5cGUgL0ZvbnQgL1N1YnR5cGUgL1R5cGUxIC9CYXNlRm9udCAvSGVsdmV0aWNhID4+CmVuZG9iagp4cmVmCjAgNgowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwMDkgMDAwMDAgbiAKMDAwMDAwMDA1OCAwMDAwMCBuIAowMDAwMDAwMTE1IDAwMDAwIG4gCjAwMDAwMDAyNDEgMDAwMDAgbiAKMDAwMDAwMDU2OCAwMDAwMCBuIAp0cmFpbGVyCjw8IC9TaXplIDYgL1Jvb3QgMSAwIFIgPj4Kc3RhcnR4cmVmCjYzOAolJUVPRg==', foot: p.img ? 'Electronically signed and released by HappyHearts MEDICAL & DIAGNOSTIC CENTER (demo)' : '' };
  if (action === 'emr_storage') return { used: 2.3 * 1073741824, limit: 15 * 1073741824, emr: 0.12 * 1073741824 };
  if (action === 'emr_scan_upload') { const id = 'f' + Date.now(); try { R.files[id] = { mime: p.mime, b64: p.b64 }; put(); } catch (e) {} return { fileId: id }; }
  if (action === 'emr_scan_get') { const f = R.files[p.fileId]; if (!f) throw new Error('File not found'); return { name: 'scan', mime: f.mime, b64: f.b64 }; }
  throw new Error('demo: ' + action);
}
/* consults and procedures encoded in HappyHearts Main today appear here on their doctor's list (runs on the secretary's screen) */
const nameTok = s => String(s || '').toLowerCase().replace(/\b(dra?|md|dpbs|fpcp|fpsn)\b\.?/g, ' ').replace(/[^a-z]+/g, ' ').trim().split(' ').filter(w => w.length > 1);
function matchDoctor(name) {
  const t = new Set(nameTok(name)); if (!t.size) return null;
  const sc = S.staff.filter(d => d.role === 'doctor' && d.active).map(d => [d, nameTok(d.name).filter(w => t.has(w)).length]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
  return sc.length && (sc.length === 1 || sc[0][1] > sc[1][1]) ? sc[0][0] : null;
}
let mainBusy = false;
async function mainSync() {
  if (mainBusy || !S.me || !S.booted || !navigator.onLine || (!DEMO && !S.links.mainKey)) return;
  mainBusy = true;
  try {
    const list = await main('today', { date: today() }, 1), pend = [];
    for (const r of list || []) {
      const docs = {};
      (r.items || []).filter(i => i.type !== 'Procedure' || String(i.doctor || '').trim()).forEach(i => { const d = matchDoctor(i.doctor); const k = d ? d.id : '?' + i.doctor; (docs[k] = docs[k] || { d, doctor: i.doctor, items: [] }).items.push(i.item || i.type); });
      r.docIds = Object.values(docs).filter(x => x.d).map(x => x.d.id);
      for (const k of Object.keys(docs)) {
        const x = docs[k];
        if (!x.d) { pend.push({ r, doctor: x.doctor, items: x.items }); continue; }
        if (isDoc() && x.d.id !== S.me.id) continue;   /* a doctor's screen adds only that doctor's own patients */
        await addFromMain(r, x.d, x.items);
      }
    }
    /* deleted in HappyHearts Main: a waiting patient from Main leaves today's list here too */
    const refs = new Set((list || []).map(r => r.ref));
    for (const v of S.today.filter(v => v.from === 'main' && v.mainRef && v.status === 'waiting' && !refs.has(v.mainRef)))
      await db.set('visits', v.id, { status: 'removed', removedBy: 'HappyHearts Main', removedAt: stamp(), removeReason: 'Deleted in HappyHearts Main' }).catch(() => {});
    /* already on a doctor's list today (e.g. the consult) → no need to choose a doctor again */
    if (isDoc()) { S.mainAt = hm(); S.mainErr = ''; mainBusy = false; return; }
    S.mainPend = pend.filter(x => !S.today.some(v => v.mainRef === x.r.ref || (x.r.no && v.pno === x.r.no))); S.mainAt = hm(); S.mainErr = '';
    if (S.view === 'today') { const el = $('#mainPend'); if (el) el.outerHTML = mainPendHtml(); }
  } catch (e) { S.mainErr = errText(e); console.warn('Main sync', e); }
  mainBusy = false;
}
/* Reopen a Done visit (back to Waiting), e.g. a duplicate the secretary then deletes. Refused when the doctor wrote anything in it. */
const filled = x => String(x == null ? '' : x).trim() !== '';
function noteEmpty(n) {
  if (!n) return true;
  if (['s', 'o', 'a', 'p', 'rxNote', 'fu', 'labOther', 'mcNo'].some(k => filled(n[k]))) return false;
  if ((n.rx || []).some(r => filled(r.g)) || (n.labs || []).length || Object.keys(n.sent || {}).length) return false;
  if (n.mc && (filled(n.mc.dx) || filled(n.mc.rem) || filled(n.mc.due) || filled(n.mc.purpose))) return false;
  if (n.ref && ['to', 'hosp', 'dx', 'why', 'rem'].some(k => filled(n.ref[k]))) return false;   /* the opening words fill in by themselves */
  return true;
}
async function reopenVisit(id) {
  const v = S.today.concat(S.earlier || []).find(x => x.id === id); if (!v || v.status !== 'done') return;
  if (isDoc()) {
    let n = null; try { n = await db.get('notes', id); } catch (e) { n = null; }
    if (!noteEmpty(n)) { S.roErr = id; render(); return; }
    if (n) await db.set('notes', id, { void: true, voidAt: stamp() }).catch(() => {});   /* empty note: kept out of the visit history */
  } else if (!v.own) { toast('Only the doctor can reopen this visit'); return; }
  S.roErr = null;
  await db.set('visits', id, { status: 'waiting', reopenedBy: S.me.name, reopenedAt: stamp() }).catch(fail);
  toast(v.pname + ' is back to Waiting');
}
/* delete today's entry (admin / secretary, reason + own PIN); a Main entry is voided in Main too */
async function delVisit(id) {
  const v = S.today.find(x => x.id === id), er = m => { const e = $('#dvErr'); if (e) { e.hidden = false; e.textContent = m; } };
  if (!v) { closeModal(); return; }
  const why = ($('#dvWhy') || {}).value.trim(), pin = ($('#dvPin') || {}).value.trim(), alsoMain = !!($('#dvMain') && $('#dvMain').checked);
  if (why.length < 3) return er('Type the reason for deleting.');
  if (!pin) return er('Type your PIN.');
  if (v.status !== 'waiting') return er('The doctor already started this consult, so it cannot be deleted.');
  const live = await db.get('visits', v.id).catch(() => null);
  if (live && live.status !== 'waiting') return er('The doctor just opened this patient, so it cannot be deleted now.');
  try { await db.changePw(pin, pin); } catch (e) { return er(/credential|password|auth\/wrong|invalid/i.test(String((e && (e.code || e.message)) || '')) ? 'Wrong PIN.' : errText(e)); }
  if (alsoMain) { try { await main('void', { ref: v.mainRef, reason: why, by: S.me.name }, 1); } catch (e) { return er(errText(e)); } }
  try {
    if (v.from === 'main') await db.set('visits', v.id, { status: 'removed', removedBy: S.me.name, removedAt: stamp(), removeReason: why, mainVoided: alsoMain });
    else await db.del('visits', v.id);
  } catch (e) { return er(errText(e)); }
  closeModal(); toast(v.pname + ' deleted' + (alsoMain ? ' (also in HappyHearts Main)' : ''));
}
async function addFromMain(r, d, items) {
  const vid = ('m_' + r.ref + '_' + d.id).replace(/[^A-Za-z0-9_-]/g, ''), mv = r.vitals || {}, hasMv = Object.keys(mv).length > 0;
  const ex = S.today.find(v => v.id === vid) || await db.get('visits', vid).catch(() => null);
  if (ex) {   /* vitals typed or changed at reception after the patient came over: follow Main, unless someone changed them here */
    const here = ex.vitals || {}, fromMain = ex.vitalsSrc === 'main' || !Object.keys(here).length;
    if (hasMv && fromMain && JSON.stringify(here) !== JSON.stringify(mv)) db.set('visits', vid, { vitals: mv, vitalsSrc: 'main' }).catch(() => {});
    /* address typed at reception after the patient was already on the list: copy it to the visit and the patient (for the Rx) */
    if (r.contact && ex.pid && ex.pcontact !== r.contact) { ex.pcontact = r.contact; db.set('visits', vid, { pcontact: r.contact }).catch(() => {}); db.set('patients', ex.pid, { contact: r.contact }).catch(() => {}); }   /* contact no. typed at reception later */
    if (r.address && !ex.paddr) {
      db.set('visits', vid, { paddr: r.address }).catch(() => {});
      if (ex.pid) db.get('patients', ex.pid).then(pt => { if (pt && !pt.addr) return db.set('patients', ex.pid, { addr: r.address }); }).catch(() => {});
    }
    return;
  }
  /* the same Main entry is already on today's list (moved to another doctor here, or the doctor was changed in Main): no second entry */
  const same = (await db.find('visits', [['mainRef', '==', r.ref]]).catch(() => [])).filter(v => v.date === today() && v.status !== 'removed');
  if (same.some(v => v.doctorId === d.id)) return;
  const mv2 = same.find(v => v.status === 'waiting' && !(r.docIds || []).includes(v.doctorId) && v.movedFrom === undefined);
  if (mv2) { await db.set('visits', mv2.id, { doctorId: d.id, own: !!d.ownEmr, movedBy: 'HappyHearts Main', movedAt: stamp() }); toast(mv2.pname + ' moved to ' + short(d) + '’s list (changed in Main)'); return; }
  let p = r.no ? (await db.find('patients', [['no', '==', r.no]], 1).catch(() => []))[0] : null;
  if (!p) p = await fromMain({ no: r.no, name: r.name, sex: r.sex, birthday: r.birthday, address: r.address || '' });
  else if (r.address && !p.addr) { p = { ...p, addr: r.address }; db.set('patients', p.id, { addr: r.address }).catch(() => {}); }   /* address typed at reception */
  if (r.contact && p && p.contact !== r.contact) { p = { ...p, contact: r.contact }; db.set('patients', p.id, { contact: r.contact }).catch(() => {}); }   /* contact no. typed at reception (for follow-up reminders) */
  if (S.today.some(v => v.pid === p.id && v.doctorId === d.id)) { const v0 = S.today.find(v => v.pid === p.id && v.doctorId === d.id); if (!v0.mainRef) db.set('visits', v0.id, { mainRef: r.ref }).catch(() => {}); return; }
  await db.set('visits', vid, { ...visitSnap(p), doctorId: d.id, clinicId: S.clinicId, date: today(), time: r.at || hm(), status: 'waiting', vitals: mv, vitalsSrc: hasMv ? 'main' : '', own: !!d.ownEmr, by: 'HappyHearts Main', from: 'main', mainRef: r.ref, pcontact: r.contact || '', mainNo: r.consultNo || r.procNo || '', mainItems: items.join(', '), created: stamp() }, false);
  toast(pname(p) + ' added from HappyHearts Main to ' + short(d) + '’s list');
}
const mainPendHtml = () => { const L = S.mainPend || []; return `<div id="mainPend">${L.length ? `<div class="card mpend"><h2>From HappyHearts Main: choose the doctor</h2><p class="mute" style="margin-top:0">These were encoded in Main today, but the doctor's name there did not match a doctor here.</p>${L.map((x, i) => `<div class="row"><div class="who"><b>${esc(x.r.name)}</b><small class="mute">${esc(x.r.no)} · ${esc(x.items.join(', '))} · Main says: ${esc(x.doctor || 'no doctor')}</small></div><div class="acts"><select data-mpdoc="${i}" aria-label="Doctor">${docsHere().map(d => `<option value="${d.id}">${esc(dname(d))}</option>`).join('')}</select><button class="btn sm pri" data-act="mp-add" data-i="${i}">Add</button></div></div>`).join('')}</div>` : ''}</div>`; };
setInterval(mainSync, 60000);
/* new patients made offline wait for their H number; this fills it in once online */
async function resolvePending() {
  if (!S.me || !navigator.onLine || (!DEMO && !S.links.mainKey)) return;
  try {
    const list = await db.find('patients', [['pending', '==', true]], 10);
    for (const p of list) {
      const r = await main('ensure', { name: regName(p), sex: p.sex, birthday: p.bday, contact: p.contact || '', by: 'EMR' }, 1);
      await db.set('patients', p.id, { no: r.no, pending: false });
      const vs = await db.find('visits', [['pid', '==', p.id]]);
      vs.forEach(v => db.set('visits', v.id, { pno: r.no }));
    }
  } catch (e) { console.warn('pending numbers', e); }
}
setInterval(resolvePending, 60000);

/* ---------------- printable sheet: one design; only the doctor's details change ---------------- */
/* print layout (Print queue › Edit): margins and the doctor's name size; remembered per doctor on this computer */
const ADJ_KEY = uid => 'hhPrintAdj_' + (uid || '');
function adjFor(D) {
  if (D && D.adj) return D.adj;
  try { return JSON.parse(localStorage.getItem(ADJ_KEY(((D || {}).doctor || {}).uid)) || 'null') || {}; } catch (e) { return {}; }
}
/* a sheet as a PDF file (the page drawn as a picture at print quality) */
function h2cLib() { if (window.html2canvas) return Promise.resolve(window.html2canvas); return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js'; s.onload = () => res(window.html2canvas); s.onerror = () => rej(new Error('Could not load the PDF tool. Check the internet.')); document.head.appendChild(s); }); }
async function sheetPdf(D, size) {
  let H, L;
  try { [H, L] = await Promise.all([h2cLib(), pdfLib()]); }
  catch (e) {   /* the PDF tool could not load (no internet): the browser's own print window can still save a PDF */
    pv = { D, qid: null, size }; $('#printRoot').innerHTML = sheetsHtml(D, size); $('#pageStyle').textContent = `@page{size:${size};margin:0}`;
    toast('In the print window, choose “Save as PDF” as the printer.'); setTimeout(() => window.print(), 300); return;
  }
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:-10000px;top:0;background:#fff';
  box.innerHTML = sheetsHtml(D, size); document.body.appendChild(box);
  try {
    box.querySelectorAll('.sheet.ape').forEach(fitApe);
    await Promise.all([document.fonts ? document.fonts.ready : null, ...Array.from(box.querySelectorAll('img')).map(i => i.complete ? null : new Promise(r => { i.onload = i.onerror = r; }))]);
    const doc = await L.PDFDocument.create(), wh = size === 'A4' ? [595.28, 841.89] : [419.53, 595.28];
    for (const sh of Array.from(box.querySelectorAll('.sheet'))) {   /* one PDF page per sheet (a long Rx has 2 or more) */
      const cv = await H(sh, { scale: 3, backgroundColor: '#ffffff', useCORS: true, logging: false });
      const b = atob(cv.toDataURL('image/jpeg', 0.92).split(',')[1]), u8 = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u8[i] = b.charCodeAt(i);
      doc.addPage(wh).drawImage(await doc.embedJpg(u8), { x: 0, y: 0, width: wh[0], height: wh[1] });
    }
    const name = (KIND[D.kind] || 'Document') + ' - ' + String((D.patient || {}).name || 'patient').replace(/[^\w ,.-]+/g, '') + ' - ' + (D.date || today()) + '.pdf';
    const u = URL.createObjectURL(new Blob([await doc.save()], { type: 'application/pdf' })), a = document.createElement('a');
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 8000);
  } finally { box.remove(); }
}
/* a long prescription continues on the next page instead of being cut off. Each page keeps the letterhead, patient, signature
   and number, with "Page 1 of 2"; the Rx note goes on the last page. The pages are measured off screen. */
function sheetsHtml(D, size) {
  const html = sheetHtml(D, size);
  if (D.kind !== 'rx' || !(D.rx || []).filter(r => String(r.g || '').trim()).length) return html;
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:-10000px;top:0;visibility:hidden;pointer-events:none';
  box.innerHTML = html; document.body.appendChild(box);
  try { splitRx(box.firstElementChild); return box.innerHTML; } catch (e) { return html; } finally { box.remove(); }
}
function splitRx(sh) {
  const over = el => el.scrollHeight > el.clientHeight + 1;
  if (!sh || !over(sh)) return;
  const pages = [sh]; let cur = sh, done = 0;
  for (let g = 0; g < 8 && over(cur); g++) {
    const ol = cur.querySelector('ol.its'); if (!ol || ol.children.length < 2) break;
    const nx = cur.cloneNode(true), moved = [];
    cur.querySelectorAll('.sbody .sx').forEach(x => x.remove());   /* Rx note: last page */
    while (over(cur) && ol.children.length > 1) { moved.unshift(ol.lastElementChild); ol.lastElementChild.remove(); }
    if (!moved.length) break;
    done += ol.children.length;
    const nol = nx.querySelector('ol.its'); nol.innerHTML = ''; moved.forEach(li => nol.appendChild(li)); nol.setAttribute('start', done + 1);
    cur.after(nx); pages.push(nx); cur = nx;
  }
  if (pages.length > 1) pages.forEach((p, i) => { const t = document.createElement('div'); t.className = 'pgno'; t.textContent = 'Page ' + (i + 1) + ' of ' + pages.length + (i < pages.length - 1 ? ' →' : ''); p.appendChild(t); });
}
function sheetHtml(D, size) {
  const d = { ...(D.doctor || {}) }; if (!d.sig && d.uid) d.sig = (staffById(d.uid) || {}).sig || '';
  const _d0 = 0, p = D.patient || {}, k0 = (D.clinic || {}), ln = x => x ? esc(x) : '______________';
  const ck = on => on ? '&#9745;' : '&#9744;', u = (x, w) => x ? `<b>${esc(x)}</b>` : `<span class="ul" style="min-width:${w || 30}mm">&nbsp;</span>`;
  let title = '', body = '', left = '';
  if (D.kind === 'rx') {
    const all = (D.rx || []).filter(r => String(r.g || '').trim()), items = all.filter(r => !isS2(r.g)), s2 = all.length - items.length;
    title = '<div class="rxs">&#8478;</div>';
    body = `<ol class="its">${items.map(r => `<li><span class="q">${r.q ? '#' + esc(r.q) : ''}</span><b>${esc(r.g)}</b>${r.b ? ' (' + esc(r.b) + ')' : ''} ${esc(r.f)}<div class="sg">Sig: ${esc(r.s)}</div></li>`).join('') || '<li style="list-style:none;color:#999">No medicines</li>'}</ol>${D.rxNote ? `<div class="sx">${br(D.rxNote)}</div>` : ''}${s2 ? `<div class="sx"><i>${s2} regulated drug(s) written separately on the DOH special prescription form.</i></div>` : ''}`;
    left = `<div><b>Follow-up on:</b> ${D.fu ? esc(fdate(D.fu)) : '<span class="ul" style="min-width:32mm">&nbsp;</span>'}</div>`;
  } else if (D.kind === 'lab') {
    const meta = (D.labMeta && D.labMeta.length ? D.labMeta : (D.labs || []).map(x => ({ n: x, k: labKind(x) })));
    const fast = meta.some(m => FASTING.includes(m.n) || /\bfbs\b|fasting|lipid|ogtt|chem\s*\d/i.test(m.n));
    const sec = (h, k) => { const t = meta.filter(m => m.k === k); return t.length ? `<h4>${h}</h4>` + t.map(m => `<div>&#9745; ${esc(m.n)}</div>`).join('') : ''; };
    const g = sec('Packages', 'pkg') + sec('Laboratory', 'lab') + sec('Imaging &amp; ECG', 'img');
    title = '<div class="lt">LABORATORY &amp; IMAGING REQUEST</div>';
    body = `<div class="lg${meta.length > 10 ? ' two' : ''}">${g || '<div style="color:#999">No tests selected</div>'}${D.labOther ? `<h4>Others</h4><div>${br(D.labOther)}</div>` : ''}</div>${D.a ? `<div class="sx"><b>Clinical impression:</b> ${esc(D.a)}</div>` : ''}${fast ? '<div class="sx"><b>Note:</b> Please fast for 8–10 hours before the blood extraction (water is allowed).</div>' : ''}`;
  } else if (D.kind === 'ape') {
    return apeSheet(D);
  } else if (D.kind === 'ref') {
    const r = D.ref || {};
    title = '<div class="lt">REFERRAL LETTER</div>';
    body = `<div class="mc ref"><div class="rto"><b>To:</b> ${r.to ? esc(r.to) : '<span class="ul" style="min-width:55mm">&nbsp;</span>'}${r.hosp ? '<br>' + esc(r.hosp) : ''}</div><p>Dear Doctor,</p><p>${br(r.open || '')}</p>
    <div class="mb"><b>Diagnosis / impression:</b><div class="mdx">${br(r.dx) || '&nbsp;'}</div></div>
    <div class="mb"><b>Reason for referral:</b><div class="mdx">${br(r.why) || '&nbsp;'}</div></div>
    ${r.rem ? `<div class="mb"><b>Remarks:</b><div class="mdx">${br(r.rem)}</div></div>` : ''}<p>Thank you very much.</p></div>`;
  } else {
    const m = D.mc || {}, f = m.fit || {};
    const remLines = String(m.rem || '').split('\n').filter(x => x.trim());
    const rl = remLines.map(x => `<div class="rl">${esc(x)}</div>`).join('') + '<div class="rl">&nbsp;</div>'.repeat(Math.max(0, 3 - remLines.length));
    title = `<div class="lt">MEDICAL CERTIFICATE</div>`;
    body = `<div class="mc"><p>To whom it may concern:</p><p>This is to certify that <b>${esc(p.full || p.name)}</b>, <b>${age(p.bday)}</b> years old, presently a resident of ${u(p.addr, 45)}, was seen on <b>${esc(fdate(D.date))}</b> due to ${u(m.due, 40)}.</p>
    <div class="mb"><b>Diagnosis:</b><div class="mdx">${br(m.dx) || '&nbsp;'}</div></div>
    <div class="mrem"><b>Remarks / recommendations:</b>${rl}</div>
    <p class="iss">This certificate is issued upon the request of the patient for ${m.purpose ? '<b>' + esc(m.purpose) + '</b>' : 'whatever purpose it may serve'}, except for medico-legal purposes.</p>
    <div class="mcc mcb"><div>${ck(f.work)} Fit to work</div><div>${ck(f.cls)} May return to class</div><div>${ck(f.fitOn)} Physically fit for ${f.fitOn && f.fitFor ? '<b>' + esc(f.fitFor) + '</b>' : f.fitOn ? u('', 22) : ''}</div><div>${ck(f.restOn)} Advised rest for ${f.restOn ? u(f.rest, 8) : '___'} day(s)</div><div>${ck(f.refOn && f.ref)} Referred to: ${f.refOn && f.ref ? '<b>' + esc(f.ref) + '</b>' : '<span class="ul" style="min-width:45mm">&nbsp;</span>'}</div></div></div>`;
  }
  const aj = adjFor(D);
  return `<div class="sheet ${size} k-${D.kind} adj-m-${aj.m || 'normal'} adj-n-${aj.n || 'normal'}"><img class="wm" src="${LOGO}" alt="">
  <div class="sh"><img src="${LOGO}" alt="HappyHearts Medical and Diagnostics Center"><div class="shl"><div>${esc(k0.addr || '')}</div><div>Contact No.: <b>${esc(k0.phone || '')}</b></div></div></div>
  <div class="sp"><div><b>Name:</b> <span>${esc(p.name)}</span></div><div><b>Date:</b> ${esc(fdate(D.date))}</div><div><b>Address:</b> <span>${esc(p.addr || '')}</span></div><div><b>Age/Sex:</b> ${p.age != null && p.age !== '' ? esc(p.age) : age(p.bday)} / ${esc(p.sex)}</div></div>
  ${title}<div class="sbody">${body}</div>
  <div class="sf2${D.kind === 'mc' ? ' mcf' : ''}">${D.kind === 'mc' ? `<div class="sfl">${left}</div>` : ''}<div class="sgi"><img class="sgw" src="${HH_NAME}" alt="">${d.sig ? `<img src="${d.sig}" alt="">` : '<div style="height:11mm"></div>'}<div class="sgl"></div></div>
  ${D.kind === 'mc' ? '' : `<div class="sfu">${left}</div>`}<div class="sgnm"><b>${esc(d.name)}${(D.kind === 'rx' || D.kind === 'mc' || D.kind === 'ref') && d.titles ? ', ' + esc(d.titles) : ''}</b></div>${D.kind === 'mc' ? '' : '<div></div>'}<div class="sgd">${esc(d.spec || '')}${d.sub ? ' · ' + esc(d.sub) : ''}<br>PRC Lic. No. ${ln(d.prc)}${d.ptr ? `<br>PTR No. ${esc(d.ptr)}` : ''}${d.s2 ? `<br>S2 No. ${esc(d.s2)}` : ''}</div></div>
  ${D.kind === 'rx' || D.kind === 'lab' ? `<div class="eref">E-Ref. No. <b>${D.eref ? esc(D.eref) : 'given when sent, printed or downloaded'}</b></div>` : ''}${D.kind === 'ref' ? `<div class="vfy"><span>Referral No. <b>${D.refNo ? esc(D.refNo) : 'given when sent, printed or downloaded'}</b></span></div>` : ''}${D.kind === 'mc' ? `<div class="vfy"><span>Certificate No. <b>${D.mcNo ? esc(D.mcNo) : 'given when sent, printed or downloaded'}</b></span></div>` : ''}</div>`;
}
const mcDx = n => n.mc && n.mc.dx != null ? n.mc.dx : n.a;
/* medical certificate numbers: MC-26-XXXXXC (random, last letter is a check letter) kept in a register so a certificate can be verified */
const CA = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const mcCheck = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 9973; return CA[h % CA.length]; };
function newMcNo() { const r = crypto.getRandomValues(new Uint8Array(5)); const b = 'MC-' + today().slice(2, 4) + '-' + Array.from(r, x => CA[x % CA.length]).join(''); return b + mcCheck(b); }
const mcNoValid = s => /^MC-\d{2}-[2-9A-HJ-NP-Z]{6}$/.test(s) && mcCheck(s.slice(0, -1)) === s.slice(-1);
function ensureMcNo(n, v) {
  if (!n.mcNo) { n.mcNo = newMcNo(); }
  const m = n.mc || {}, f = m.fit || {};
  const rec = [f.work && 'Fit to work', f.cls && 'May return to class', f.fitOn && 'Physically fit for ' + (f.fitFor || ''), f.restOn && 'Rest for ' + (f.rest || '') + ' day(s)', f.refOn && 'Referred to ' + (f.ref || '')].filter(Boolean).join('; ');
  db.set('certs', n.mcNo, { no: n.mcNo, pid: v.pid, pno: v.pno || '', pname: v.pname, date: n.date || v.date, doctorId: S.me.id, doctor: S.me.name, purpose: m.purpose || '', rec, issued: n.mcIssued || stamp(), updated: stamp() }, false).catch(fail);
  n.mcIssued = n.mcIssued || stamp(); saveNote();
}
/* ---------- Rx only: a prescription or lab request for someone who is not a clinic visit (e.g. a doctor's relative).
   Not a visit, not sent to HappyHearts Main or the Lab, no patient number, not counted. Saved with the doctor's own notes (notes, rxonly: true).
   Every paper sent or printed gets an E-Ref. No. (HH-R26-XXXXXX Rx, HH-L26-XXXXXX lab; last letter is a check letter), kept in the certificate
   register so the clinic can verify it (Patients › Verify). ---------- */
function newEref(k) { const r = crypto.getRandomValues(new Uint8Array(5)); const b = 'HH-' + ({ lab: 'L', ape: 'A' }[k] || 'R') + today().slice(2, 4) + '-' + Array.from(r, x => CA[x % CA.length]).join(''); return b + mcCheck(b); }
const erefValid = s => /^HH-[RLA]\d{2}-[2-9A-HJ-NP-Z]{6}$/.test(s) && mcCheck(s.slice(0, -1)) === s.slice(-1);
const rxoWho = () => ({ last: '', first: '', mid: '', age: '', sex: '', addr: '', note: '' });
const rxoNameOf = w => w && (String(w.last || '').trim() || String(w.first || '').trim()) ? pname(w) : '';
const rxoEmpty = n => !rxoNameOf(n.who) && !(n.rx || []).some(r => String(r.g || '').trim()) && !(n.labs || []).length && !n.labOther;
const rxoItems = (n, k) => k === 'lab' ? (n.labs || []).concat(n.labOther ? [n.labOther] : []).join(', ') : (n.rx || []).filter(r => String(r.g || '').trim()).map(r => [r.g, r.f, r.q ? '#' + r.q : ''].filter(Boolean).join(' ')).join('; ');
function rxoVisit(n) { const w = n.who || {}; return { id: n.id, rxo: true, pid: '', pno: '', pname: rxoNameOf(w), pfull: [w.first, w.mid, w.last].filter(x => String(x || '').trim()).join(' '), psex: w.sex || '', pbday: '', page: w.age || '', paddr: w.addr || '', clinicId: n.clinicId, date: n.date, time: n.time, status: 'in', doctorId: n.doctorId }; }
function rxoMissing(n, k) {
  const w = n.who || {};
  if (!String(w.last || '').trim() || !String(w.first || '').trim()) return 'Type the surname and first name under "For whom" first';
  if (k === 'rx' && !(n.rx || []).some(r => String(r.g || '').trim() && !isS2(r.g))) return 'Add at least one medicine first';
  if (k === 'lab' && !(n.labs || []).length && !n.labOther) return 'Tick at least one test first';
  if (n.void) return 'This Rx only was voided. Use "Copy as new" instead.';
  return '';
}
/* E-Ref. No. for a prescription, lab request or APE form (Rx only or a visit), kept in the register so it can be verified */
function ensureEref(n, k) {
  const v = S.visit || {}, w = n.who || {};
  n.eref = n.eref || {}; n.erefAt = n.erefAt || {};
  if (!n.eref[k]) { n.eref[k] = newEref(k); n.erefAt[k] = stamp(); }
  const no = n.eref[k], items = k === 'ape' ? ((n.ape || {}).cls ? 'Class ' + n.ape.cls : '') + ((n.ape || {}).co ? ' · ' + n.ape.co : '') : rxoItems(n, k);
  db.set('certs', no, { no, kind: (n.rxonly ? 'rxo-' : '') + k, rxo: !!n.rxonly, noteId: n.id, pid: n.rxonly ? '' : v.pid || '', pno: n.rxonly ? '' : v.pno || '', pname: n.rxonly ? rxoNameOf(w) : v.pname || '', page: n.rxonly ? w.age || '' : String(age(v.pbday) || ''), psex: n.rxonly ? w.sex || '' : v.psex || '', date: n.date || v.date, doctorId: S.me.id, doctor: S.me.name, items, issued: n.erefAt[k], updated: stamp(), void: false }, false).catch(fail);
  saveNote();
}
/* before a paper leaves the EMR (print queue, print here, download): is it filled in? */
function docReady(n, k) {
  if (n.rxonly) return rxoMissing(n, k);
  if (k === 'rx' && !(n.rx || []).some(r => String(r.g || '').trim() && !isS2(r.g))) return 'Add at least one medicine first';
  if (k === 'lab' && !(n.labs || []).length && !n.labOther) return 'Tick at least one test first';
  if (k === 'ref' && !String((n.ref || {}).to || '').trim() && !String((n.ref || {}).why || '').trim()) return 'Type who you are referring to and the reason';
  return '';
}
/* every paper gets its number: med cert MC-…, referral RF-…, prescription HH-R…, lab request HH-L…, APE HH-A… */
function numberFor(n, k) {
  if (k === 'mc') ensureMcNo(n, S.visit);
  else if (k === 'ref') ensureRefNo(n, S.visit);
  else if (['rx', 'lab', 'ape'].includes(k)) ensureEref(n, k);
  if (k === 'rx') { (n.rx || []).forEach(keepMed); useMeds(n.rx); }
}
function dlPdf(k, btn) {
  const n = S.note; if (!n) return;
  const er = docReady(n, k); if (er) return toast(er);
  numberFor(n, k);
  const l0 = btn ? btn.textContent : ''; if (btn) { btn.disabled = true; btn.textContent = 'Making PDF…'; }
  sheetPdf(sheetData(k, n, S.visit), k === 'ape' ? 'A4' : 'A5').then(() => { n.dl = { ...(n.dl || {}), [k]: stamp() }; saveNote(); toast('PDF downloaded. You can send it to the patient.'); render(); })
    .catch(fail).finally(() => { if (btn && btn.isConnected) { btn.disabled = false; btn.textContent = l0; } });
}
function rxoEdit(n) {
  n.who = { ...rxoWho(), ...(n.who || {}) };
  S.rxo = true; S.vid = n.id; S.hv = null; S.tab = S.rxoKeepTab ? 'lab' : 'rx'; S.rxoKeepTab = false; S.rxOff = {}; S.rxCopyHide = n.id; S.newMeds = new Set(); S.mcMode = '';
  S.labQ = null; S.labRes = null; S.scans = []; S.pat = null; S.note = n; S.hist = [n]; S.visit = rxoVisit(n); S.view = 'consult';
  sub('labq', null); sub('scans', null); render(); scrollTo(0, 0); rxoLoadAll();
}
function rxoNew(src) {
  if (!isDoc()) return;
  if (S.view === 'consult') saveNote();
  const n = { id: db.newId('notes'), rxonly: true, pid: '', pno: '', doctorId: S.me.id, clinicId: S.clinicId, date: today(), time: hm(), who: src ? { ...rxoWho(), ...clone(src.who || {}) } : rxoWho(),
    rx: src ? clone((src.rx || []).filter(r => String(r.g || '').trim())) : [], rxNote: src ? src.rxNote || '' : '', fu: '', labs: src ? clone(src.labs || []) : [], labOther: src ? src.labOther || '' : '', sent: {}, eref: {}, erefAt: {}, _new: true };
  if (src) S.rxoKeepTab = !(n.rx || []).length && !!((n.labs || []).length || n.labOther);
  rxoEdit(n); if (src) { saveNote(); toast('Copied. A new E-Ref. No. is given when you send or print.'); }
}
async function rxoOpen(id) {
  if (S.view === 'consult') saveNote();
  try { const n = await db.get('notes', id); if (!n || !n.rxonly) return toast('Not found'); n.id = n.id || id; S.rxoKeepTab = !(n.rx || []).some(r => r.g) && !!((n.labs || []).length || n.labOther); rxoEdit(n); } catch (e) { fail(e); }
}
async function rxoLoadAll() {
  try { S.rxoAll = (await db.find('notes', [['doctorId', '==', S.me.id], ['rxonly', '==', true]])).sort((a, b) => ((b.date || '') + (b.time || '')).localeCompare((a.date || '') + (a.time || ''))); } catch (e) { S.rxoAll = []; }
  const ae = document.activeElement;
  if (S.view === 'consult' && S.rxo && S.note && !rxoNameOf(S.note.who) && !(ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName))) render();
}
function rxoVoid() {
  const n = S.note; if (!n || !n.rxonly) return;
  if (!confirm('Void this Rx only?\n\nIts E-Ref. No. will show as VOIDED when someone verifies it. Use this when the paper was printed by mistake or must not be used.')) return;
  n.void = true; n.voidAt = stamp(); saveNote();
  Object.values(n.eref || {}).forEach(no => db.set('certs', no, { void: true, voidAt: n.voidAt, doctorId: S.me.id }).catch(fail));
  toast('Voided'); render();
}
const rxoBar = (k, n) => `<div class="acts" style="margin-top:14px"><button class="btn pri" data-act="send" data-k="${k}"${n.void ? ' disabled' : ''}>${(n.sent || {})[k] ? 'Send again / update' : 'Send to print queue'}</button><button class="btn" data-act="dl-pdf" data-kind="${k}"${n.void ? ' disabled' : ''}>⬇ Download PDF</button><button class="btn" data-act="preview-here" data-kind="${k}"${n.void ? ' disabled' : ''}>Print here</button>${sentState(n, k)}${dlState(n, k)}</div><small class="mute">${(n.eref || {})[k] ? 'E-Ref. No. <b>' + esc(n.eref[k]) + '</b>. ' : 'The E-Ref. No. is given when you send, print or download. '}Saved under My patients › Rx only.</small>`;
function rxoView() {
  const v = S.visit, n = S.note, w = n.who || {};
  const iv = (k, l, ph, more) => `<label class="f">${l}<input data-rw="${k}" value="${esc(w[k])}" placeholder="${ph || ''}" autocomplete="off"${more || ''}></label>`;
  const seen = new Set(), prev = (S.rxoAll || []).filter(x => x.id !== n.id && rxoNameOf(x.who)).filter(x => { const key = rxoNameOf(x.who).toUpperCase(); return !seen.has(key) && seen.add(key); });
  const pick = prev.length ? `<select data-act-sel="rxo-pick" class="rxopick" aria-label="Pick someone you wrote for before"><option value="">Pick someone you wrote for before (${prev.length})</option>${prev.map(x => `<option value="${esc(x.id)}">${esc(rxoNameOf(x.who))}${x.who.note ? ' (' + esc(x.who.note) + ')' : ''}</option>`).join('')}</select>` : '';
  const head = `<div class="head"><div><h1>Rx only</h1><div class="mute">${esc(short(S.me))} · ${esc(fdate(n.date))} · <b class="rxowarn">not a visit · not sent to HappyHearts Main or the Lab · no patient number · not counted</b></div></div><div class="acts">${Object.keys(n.eref || {}).length && !n.void ? '<button class="btn ghost" data-act="rxo-void" style="color:var(--red)">Void</button>' : ''}<button class="btn" data-act="rxo-copy" data-id="${esc(n.id)}">Copy as new</button><button class="btn pri" data-act="close-consult">Save &amp; close</button></div></div>`;
  const who = `<div class="card rxowho"><div class="head" style="margin:0 0 8px"><h2 style="margin:0">For whom</h2>${pick}</div>
  <div class="rxog">${iv('last', 'Surname', 'e.g. DELA CRUZ')}${iv('first', 'First name', '')}${iv('mid', 'Middle name', 'optional')}${iv('age', 'Age', 'e.g. 72', ' inputmode="numeric" maxlength="3"')}<label class="f">Sex<select data-rw="sex"><option value="">–</option><option value="F"${w.sex === 'F' ? ' selected' : ''}>F</option><option value="M"${w.sex === 'M' ? ' selected' : ''}>M</option></select></label></div>
  <div class="rxog2">${iv('addr', 'Address (prints on the paper)', 'optional')}${iv('note', 'Note for you only (does not print)', 'e.g. Mother')}</div></div>`;
  const T = [['rx', 'Prescription', (n.rx || []).filter(r => String(r.g || '').trim()).length, 'med'], ['lab', 'Lab request', (n.labs || []).length + (n.labOther ? 1 : 0), 'test']];
  const tabs = `<div class="st">${T.map(([k, l, c, u]) => `<button data-act="tab" data-t="${k}" class="${S.tab === k ? 'on' : ''}">${l}${c ? ` <span class="mute" style="font-weight:400">· ${c} ${u}${c === 1 ? '' : 's'}</span>` : ''}</button>`).join('')}</div>`;
  return head + (n.void ? `<div class="alert">Voided on ${esc(fdate(String(n.voidAt || '').slice(0, 10)))}. Its E-Ref. No. shows as voided when verified. Use <b>Copy as new</b> to write it again.</div>` : '') + who + tabs + (S.tab === 'lab' ? P.lab(n, v) : P.rx(n, v));
}
const rxoRow = x => { const w = x.who || {};
  return `<div class="prow"><div class="tm">${esc(x.time || '')}</div><div class="who"><b>${esc(rxoNameOf(w) || '(no name)')} <span class="chip rxochip">Rx only</span>${x.void ? ' <span class="chip rxochip">Voided</span>' : ''}</b><small class="mute">${[[w.age, w.sex].filter(Boolean).join(' / '), w.note, rxoItems(x, 'rx'), (x.labs || []).length || x.labOther ? 'Lab: ' + rxoItems(x, 'lab') : ''].filter(Boolean).map(esc).join(' · ')}</small></div><div class="acts"><button class="btn sm" data-act="rxo-open" data-id="${esc(x.id)}">Open / reprint</button><button class="btn sm" data-act="rxo-copy" data-id="${esc(x.id)}">Copy as new</button></div></div>`; };
/* referral letter numbers: RF-26-XXXXXC, kept in the same register so a referral can be verified */
function newRefNo() { const r = crypto.getRandomValues(new Uint8Array(5)); const b = 'RF-' + today().slice(2, 4) + '-' + Array.from(r, x => CA[x % CA.length]).join(''); return b + mcCheck(b); }
const refNoValid = s => /^RF-\d{2}-[2-9A-HJ-NP-Z]{6}$/.test(s) && mcCheck(s.slice(0, -1)) === s.slice(-1);
function ensureRefNo(n, v) {
  if (!n.refNo) { n.refNo = newRefNo(); n.refIssued = stamp(); }
  const r = n.ref || {};
  db.set('certs', n.refNo, { no: n.refNo, kind: 'ref', pid: v.pid, pno: v.pno || '', pname: v.pname, date: n.date || v.date, doctorId: S.me.id, doctor: S.me.name, to: r.to || '', hosp: r.hosp || '', dx: refDx(n) || '', why: r.why || '', issued: n.refIssued || stamp(), updated: stamp() }, false).catch(fail);
  saveNote();
}
/* APE / pre-employment form: one A4 page, same HappyHearts header, doctor's details at the signature */
function apeSheet(D) {
  const A = D.ape || {}, p = D.patient || {}, d = { ...(D.doctor || {}) }; if (!d.sig && d.uid) d.sig = (staffById(d.uid) || {}).sig || '';
  const _a0 = 0, vt = D.vitals || {}, ck = on => on ? '&#9745;' : '&#9744;', rd = on => on ? '(&#10003;)' : '(&nbsp;&nbsp;)';
  const val = x => x ? esc(x) : '';
  const cell = (l, v, span) => `<td${span ? ` colspan="${span}"` : ''}><span class="al">${l}</span> ${val(v)}</td>`;
  const sd = x => { if (!x) return ''; const [y, m, dd] = String(x).split('-'); return dd ? m + '/' + dd + '/' + y : String(x); };
  const sys = list => `<table class="at"><colgroup><col style="width:42%"><col style="width:5mm"><col style="width:5mm"><col></colgroup><tr><th>System</th><th>N</th><th>A</th><th>Findings</th></tr>${list.map(([k, l]) => { const x = (A.sys || {})[k] || {}; return `<tr><td>${l}</td><td class="c">${ck(x.s === 'N')}</td><td class="c">${ck(x.s === 'A')}</td><td>${val(x.f)}</td></tr>`; }).join('')}</table>`;
  const dx = list => `<table class="at"><colgroup><col style="width:34%"><col style="width:19mm"><col></colgroup><tr><th>Test</th><th>Date</th><th>Result / interpretation</th></tr>${list.map(([k, l]) => { const x = (A.dx || {})[k] || {}; return `<tr><td>${k === 'oth' ? 'Other: ' + val(x.name) : l}</td><td class="nw">${sd(x.date)}</td><td>${val(x.res)}</td></tr>`; }).join('')}</table>`;
  const co = A.company ? esc(A.company) : 'the company named above';
  const W = n2 => D.blank ? '<div class="wl"></div>'.repeat(n2) : '';
  return `<div class="sheet A4 ape${D.blank ? ' blank' : ''}"><img class="wm" src="${LOGO}" alt=""><div class="ah"><div><img src="${LOGO}" alt="HappyHearts"><div class="aa">${esc((D.clinic || {}).addr || '')} | ${esc((D.clinic || {}).phone || '')}</div></div>
  <div class="ar"><div class="atl">MEDICAL AND PHYSICAL EXAMINATION RECORD</div><div>Date: <b>${D.date ? esc(fdate(D.date)) : '______________'}</b> &nbsp; Patient No.: <b>${p.no ? esc(p.no) : '__________'}</b></div>
  <div>Purpose: ${rd(A.purpose === 'PRE')} Pre-employment &nbsp; ${rd(!D.blank && A.purpose !== 'PRE' && A.purpose !== 'OTH')} A.P.E./A.M.E. &nbsp; ${rd(A.purpose === 'OTH')} Others ${A.purpose === 'OTH' ? val(A.purposeOther) : ''}</div></div></div>
  <table class="ai"><colgroup><col style="width:25%"><col style="width:25%"><col style="width:22%"><col></colgroup>
  <tr>${cell('Last name:', p.last)}${cell('First name:', p.first)}${cell('Middle name:', p.mid)}${cell(D.blank ? 'Age / gender / nationality:' : 'Age / gender:', D.blank ? '' : age(p.bday) + ' / ' + (p.sex === 'M' ? 'Male' : p.sex === 'F' ? 'Female' : '') + (A.nat ? ' · ' + A.nat : ''))}</tr>
  <tr>${cell('Home address:', p.addr, 2)}${cell('Date of birth:', sd(p.bday))}${cell('Place of birth:', A.pob)}</tr>
  <tr>${cell('Contact no.:', p.contact)}${cell('Civil status:', A.civil)}${cell('Company / position:', [A.company, A.position].filter(Boolean).join(' · '), 2)}</tr></table>
  <div class="ab">I. MEDICAL HISTORY</div>
  <table class="ai"><tr><td colspan="2"><span class="al">Past medical history:</span> ${APE_PMH.map(x => `${ck((A.pmh || []).includes(x))} ${x}`).join(' &nbsp;')}${A.pmhOther ? ` &nbsp;${ck(1)} Other: ${esc(A.pmhOther)}` : ` &nbsp;${ck(0)} Other`}</td></tr>
  <tr><td style="width:50%"><span class="al">COVID-19 vaccine:</span> ${D.blank ? 'Brand ________ 1st ______ 2nd ______ Booster ______' : `${val((A.covid || {}).brand)} · 1st ${sd((A.covid || {}).d1)} · 2nd ${sd((A.covid || {}).d2)} · Booster ${sd((A.covid || {}).b)}${(A.covid || {}).oth ? ' · ' + esc(A.covid.oth) : ''}`}</td>
  <td><span class="al">Maintenance medication:</span> ${rd(A.maint === 'Y')} Yes${D.blank ? ', specify ______________' : ''}${A.maint === 'Y' && A.maintSpec ? ': ' + esc(A.maintSpec) : ''} &nbsp; ${rd(A.maint === 'N')} No</td></tr>
  <tr><td><span class="al">Personal / social:</span> ${rd(A.smoker)} Smoker &nbsp; ${rd(A.alcohol)} Alcoholic beverage drinker${A.social ? ' · ' + esc(A.social) : ''}</td>
  <td><span class="al">Family history:</span> ${val(A.fam)}</td></tr></table>
  <div class="acons">I hereby certify that I am the same person being examined, whose information appears in this record and that I have truthfully answered all questions asked regarding my health status. I hereby authorize ${co} and its officially designated medical examiner and the undersigned examining physician to furnish information that the company may need pertaining to my health status and other pertinent medical findings without any liability on their part. I also further certify that the medical history contained herein is true to the best of my knowledge and any false statement will disqualify me from my employment benefits and claims.</div>
  <div class="asig"><span>Signature over printed name of employee / examinee</span></div>
  <div class="ab">II. PHYSICAL EXAMINATION</div>
  <div class="av${D.blank ? ' avb' : ''}">BP: <b>${val(vt.bp)}</b> mmHg &nbsp; Pulse: <b>${val(vt.hr)}</b>/min &nbsp; RR: <b>${val(vt.rr)}</b>/min &nbsp; Temp: <b>${val(vt.temp)}</b> °C &nbsp; SpO₂: <b>${val(vt.spo2)}</b>% &nbsp; Height: <b>${val(vt.ht)}</b> cm &nbsp; Weight: <b>${val(vt.wt)}</b> kg &nbsp; BMI: <b>${bmiOf(vt)}</b> &nbsp; Visual acuity R <b>${val((A.va || {}).r)}</b> L <b>${val((A.va || {}).l)}</b></div>
  <div class="a2">${sys(APE_SYS.slice(0, 7))}${sys(APE_SYS.slice(7))}</div>
  <div class="ab">III. DIAGNOSTIC EXAMINATION</div>
  <div class="a2">${dx(APE_DX.slice(0, 5))}${dx(APE_DX.slice(5))}</div>
  <div class="aln"><span class="al">Pending / not performed tests:</span> ${val(A.pending)}</div>
  <div class="aln"><span class="al">Clinical assessment: diagnoses / significant findings:</span> ${br(A.assess)}${W(2)}</div>
  <div class="ab">IV. CERTIFICATION / CLASSIFICATION</div>
  <div class="aln">I hereby certify that I have examined the above named individual and found him/her to be physically and medically <b>${A.cls === 'D' ? 'UNFIT' : A.cls ? 'FIT' : 'FIT / UNFIT'}</b> for employment:</div>
  <div class="acl">${APE_CLASS.map(([k, t]) => `<div>${rd(A.cls === k)} <b>CLASS ${k}</b> ${t}</div>`).join('')}</div>
  <div class="aln"><span class="al">Recommendations / treatment / referral:</span> ${br(A.recom)}${W(1)}</div>
  <div class="aft"><div class="asg"><img class="sgw" src="${HH_NAME}" alt="">${d.sig ? `<img src="${d.sig}" alt="">` : '<div style="height:9mm"></div>'}<div class="sgl"></div><b>${d.name ? esc(d.name) : '&nbsp;'}</b><br>Examining physician · PRC Lic. No. ${d.prc ? esc(d.prc) : '__________'} · Date: ${D.date ? esc(fdate(D.date)) : '__________'}</div>
  <div class="aauth"><b>Employee authorization for employer release</b><br>${ck(A.release)} I authorize HappyHearts to release my fitness assessment and work restrictions to the company named above. Detailed clinical findings and test reports require separate authorization unless otherwise legally required.<div class="asig" style="margin-top:4mm"><span>Employee signature / date</span></div></div></div>
  <div class="anote">NOTE: This certificate does not cover conditions or diseases that will require procedure and examination for their detection and also those which are asymptomatic at the time of examination. Fitness certification is based only from the tests or procedures included in the medical package availed by the client; evaluated at the time of examination.</div>${D.blank ? '' : `<div class="eref">E-Ref. No. <b>${D.eref ? esc(D.eref) : 'given when sent, printed or downloaded'}</b></div>`}</div>`;
}
function sheetData(kind, n, v, doctor) {
  const d = doctor || S.me, c = cl(n.clinicId || v.clinicId);
  return { kind, date: n.date || v.date,
    patient: { name: v.pname, full: v.pfull || v.pname, no: v.pno || '', sex: v.psex, bday: v.pbday, addr: v.paddr || '', ...(v.rxo ? { age: v.page || '' } : {}), ...(S.pat && S.pat.id === v.pid ? { last: S.pat.last, first: S.pat.first, mid: S.pat.mid, contact: S.pat.contact, addr: S.pat.addr || v.paddr || '' } : {}) },
    doctor: { uid: d.id || '', name: baseName(d), titles: titlesOf(d), spec: d.spec || '', sub: d.sub || '', prc: d.prc || '', ptr: d.ptr || '', s2: d.s2 || '', sig: d.sig || '' },
    clinic: { name: c.name, addr: c.addr, phone: c.phone },
    rx: kind === 'rx' ? clone((n.rx || []).filter(r => String(r.g || '').trim())) : [], rxNote: kind === 'rx' ? n.rxNote || '' : '', fu: kind === 'rx' ? n.fu || '' : '',
    labs: kind === 'lab' ? clone(n.labs || []) : [], labMeta: kind === 'lab' ? (n.labs || []).map(x => { const c = catBy(x); return { n: x, k: labKind(x), id: c ? c.id : '' }; }) : [], labOther: kind === 'lab' ? n.labOther || '' : '', a: kind === 'lab' ? n.a || '' : '',
    mc: kind === 'mc' ? { ...clone(n.mc || {}), dx: mcDx(n) || '', rem: (n.mc || {}).rem || '' } : null,
    ref: kind === 'ref' ? { to: (n.ref || {}).to || '', hosp: (n.ref || {}).hosp || '', open: refOpen(n, v), dx: refDx(n) || '', why: (n.ref || {}).why || '', rem: (n.ref || {}).rem || '' } : null, mcNo: kind === 'mc' ? n.mcNo || '' : '', refNo: kind === 'ref' ? n.refNo || '' : '',
    ape: kind === 'ape' ? clone(n.ape || {}) : null, vitals: kind === 'ape' ? clone(n.vitals || {}) : null,
    rxo: !!n.rxonly, eref: ['rx', 'lab', 'ape'].includes(kind) ? (n.eref || {})[kind] || '' : '' };
}
function fit(box) {   /* every page of the preview, shrunk to the box width (a long Rx has 2 or more pages) */
  const ss = box.querySelectorAll('.sheet'); if (!ss.length) return; let tot = 0;
  ss.forEach((s, i) => { s.style.transform = ''; s.style.marginBottom = ''; const w = s.offsetWidth, h = s.offsetHeight, k = Math.min(1, box.clientWidth / w), gap = i < ss.length - 1 ? 12 : 0;
    s.style.transform = `scale(${k})`; s.style.marginLeft = k < 1 ? '0' : ''; s.style.marginBottom = (gap - (h - h * k)) + 'px'; tot += Math.ceil(h * k) + gap; });
  box.style.height = tot + 'px';
}
const apeBlank = () => { const c = cl(S.clinicId); return { kind: 'ape', blank: true, date: '', patient: {}, doctor: {}, clinic: { name: c.name, addr: c.addr, phone: c.phone }, ape: {}, vitals: {} }; };
/* APE must stay on one A4 page: if a long form overflows, its text is made a little smaller (not below 7.4 pt) */
function fitApe(el) { el.style.fontSize = ''; let f = 8.6; while (el.scrollHeight > el.clientHeight + 1 && f > 7.4) { f -= 0.2; el.style.fontSize = f.toFixed(1) + 'pt'; } }
const after = () => { document.querySelectorAll('.sheet.ape').forEach(fitApe); document.querySelectorAll('.prev').forEach(fit); };

/* ---------------- login / first-time setup ---------------- */
function showShell(on) { $('#top').hidden = !on; $('#nav').hidden = !on; document.body.classList.toggle('app-on', !!on); }
function viewLogin(msg, emailMode) {
  showShell(false);
  app.innerHTML = `<div class="card login"><img src="${LOGO}" alt="HappyHearts"><h1 style="text-align:center;margin-bottom:14px">Clinic EMR</h1><div id="lBody"><div class="boot" style="min-height:120px">Loading…</div></div></div>`;
  const done = (list) => {
    const b = $('#lBody'); if (!b) return;
    const L = (list || []).filter(x => x.active && x.email).sort((a, b2) => (a.role === 'doctor' ? 0 : 1) - (b2.role === 'doctor' ? 0 : 1) || a.name.localeCompare(b2.name));
    let last = ''; try { last = localStorage.getItem('hhLastLogin') || ''; } catch (e) { }
    const err = `<div id="lErr" class="alert" ${msg ? '' : 'hidden'}>${esc(msg || '')}</div>`;
    if (!L.length) {   /* nobody yet: only the one-time setup (the first person becomes admin) */
      b.innerHTML = `<p class="mute" style="text-align:center;margin:0 0 14px">No staff yet. The clinic admin sets up the EMR once, then adds everyone else with their own PIN.</p>${err}
      <button class="btn pri" data-act="setup" style="width:100%;justify-content:center">First-time clinic setup</button>
      <div class="acts" style="justify-content:center;margin-top:8px"><button class="btn ghost sm" data-act="tologin">↻ Check again</button></div>`;
      return;
    }
    b.innerHTML = `<form id="fLogin" class="one" data-mode="pin"><label class="f">Your name<select id="lWho">${L.map(x => `<option value="${esc(x.id)}" data-em="${esc(x.email)}"${x.id === last ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
    <label class="f">6-digit PIN<input id="lPin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="current-password" style="font-size:22px;letter-spacing:8px;text-align:center"></label>${err}
    <button type="button" class="btn pri" data-act="login" style="justify-content:center">Log in</button></form>
    <p class="mute" style="font-size:13px;text-align:center;margin:12px 0 0">Forgot your PIN? Ask the clinic admin to set a new one.</p>
`;
    setTimeout(() => { const x = $('#lPin'); if (x) x.focus(); }, 50);
  };
  db.find('logins', []).then(done).catch(() => done([]));
}
function viewSetup() {
  showShell(false);
  app.innerHTML = `<div class="card login" style="max-width:560px"><h2>First-time clinic setup</h2><p class="mute">Do this once. This account becomes the <b>admin</b>, who adds the other doctors and secretaries.</p>
  <form id="fSetup" class="one"><label class="f">Your name (add MD, FPCP… later in My Rx)<input id="sName" required placeholder="e.g. Jaxel C. Gilera"></label>
  <label class="f">You are a<select id="sRole"><option value="doctor">Doctor</option><option value="secretary">Secretary / staff</option></select></label>
  <label class="f">Choose a 6-digit PIN<input id="sPw" type="password" inputmode="numeric" maxlength="6" required></label><label class="f">Type the PIN again<input id="sPw2" type="password" inputmode="numeric" maxlength="6" required></label>
  <small class="mute">Tip: add a second admin later in Staff &amp; clinic, so someone can reset your PIN if you forget it.</small>
  <div id="sErr" class="alert" hidden></div><button type="button" class="btn pri" data-act="do-setup" style="justify-content:center">Create clinic and admin account</button></form>
  <button class="btn ghost sm" data-act="tologin" style="margin-top:10px">Back to log in</button></div>`;
}
async function doSetup() {
  /* read the form first: logging in replaces the screen */
  const f = { name: $('#sName').value.trim(), role: $('#sRole').value, email: hiddenEmail(), pw: $('#sPw').value.trim(), pw2: $('#sPw2').value.trim() };
  const g = k => f[{ sName: 'name' }[k]];
  const showErr = m => { const err = $('#sErr'); if (err) { err.hidden = false; err.textContent = m; } else toast(m); };
  if (!f.name) return showErr('Type your name.');
  const wk = weakPin(f.pw); if (wk) return showErr(wk);
  if (f.pw !== f.pw2) return showErr('The two PINs are not the same.');
  try {
    const { uid } = await busy(db.signUp(f.email, f.pw));
    const own = await db.get('config', 'owner').catch(() => null);
    if (own && own.uid !== uid) { await db.signOut(); throw new Error('This clinic is already set up. Ask the admin to make your account.'); }
    await db.set('config', 'owner', { uid, at: stamp() }, false);
    await db.set('clinics', 'c1', { name: 'HappyHearts Medical and Diagnostics Center', addr: 'National Highway, Brgy. Ibabao, Cuenca, Batangas', phone: '0910-692-1331' });
    const me0 = { name: g('sName'), titles: '', email: f.email, role: f.role, admin: true, active: true, clinics: ['c1'], spec: '', sub: '', prc: '', ptr: '', s2: '', sig: '', ownEmr: false, created: stamp() };
    await db.set('staff', uid, me0, false);
    await db.set('pins', uid, { pin: f.pw, at: stamp() }, false); await syncLogin({ id: uid, ...me0 });
    try { localStorage.setItem('hhLastLogin', uid); } catch (e) { }
    toast('Clinic set up. Welcome!');
  } catch (e) { showErr(errText(e)); }
}

/* ---------------- start after login ---------------- */
db.onUser(u => {
  unsubAll(); S.user = u; S.me = null; S.booted = false;
  if (!u) { if (DEMO) { app.innerHTML = '<div class="boot">Loading demo…</div>'; return; } return viewLogin(); }
  app.innerHTML = '<div class="boot">Loading…</div>';
  sub('me', db.watchDoc('staff', u.uid, me => {
    S.me = me; if (me) drugsDl();
    if (!me) { showShell(false); app.innerHTML = `<div class="card login"><h2>No staff profile</h2><p class="mute">This login (${esc(u.email)}) is not set up as clinic staff yet. Ask the admin to add you in <b>Staff &amp; settings</b>.</p><button class="btn" data-act="logout">Log out</button></div>`; return; }
    if (!me.active) { showShell(false); app.innerHTML = `<div class="card login"><h2>Account turned off</h2><p class="mute">Ask the admin to turn your account back on.</p><button class="btn" data-act="logout">Log out</button></div>`; return; }
    if (!S.booted) boot(); else renderTop();
  }, fail));
});
function boot() {
  S.booted = true;
  /* admin: keep the login screen list the same as Staff & clinic (adds missing names; removes old, merged or removed accounts) */
  if (isAdmin() && !DEMO) setTimeout(() => db.find('logins', []).then(have => {
    if (!S.staff.length || !S.staff.some(x => x.id === S.me.id)) return;   /* staff list not loaded yet: change nothing */
    const h = new Set(have.map(x => x.id)), by = {}; S.staff.forEach(x => { by[x.id] = x; });
    S.staff.filter(x => !h.has(x.id) && x.active && !x.mergedTo).forEach(x => syncLogin(x).catch(() => {}));
    have.forEach(l => { const st = by[l.id]; if (!st || st.mergedTo || st.noLogin) db.del('logins', l.id).catch(() => {}); else if (!st.active && l.active) db.set('logins', l.id, { active: false }).catch(() => {}); });
  }).catch(() => {}), 4000);
  setTimeout(fixDupPatients, 6000);
  sub('staff', db.watch('staff', [], l => { S.staff = l; if (S.booted) { renderTop(); if (['today', 'admin'].includes(S.view)) render(); } }, fail));
  sub('clinics', db.watch('clinics', [], l => { S.clinics = l.sort((a, b) => a.id.localeCompare(b.id)); if (!S.clinicId || !myClinics().some(c => c.id === S.clinicId)) { S.clinicId = (myClinics()[0] || {}).id || ''; watchClinic(); } renderTop(); }, fail));
  sub('links', db.watchDoc('config', 'links', d => { S.links = d || {}; resolvePending(); }, () => {}));
  if (isDoc()) db.find('visits', [['doctorId', '==', S.me.id], ['status', '==', 'in']]).then(l => { S.earlier = l.filter(v => v.date < today()); if (S.view === 'today') render(); }).catch(() => {});
  S.view = 'today'; renderTop(); watchClinic(); render();
}
function myClinics() { return S.clinics.slice(0, 1); } /* HappyHearts only for now */
function watchClinic() {
  const c = S.clinicId; if (!c || !S.me) return;
  const f = [['clinicId', '==', c], ['date', '==', today()]];
  if (isDoc()) f.push(['doctorId', '==', S.me.id]);
  let first = true;
  sub('today', db.watch('visits', f, l => { S.today = l.filter(v => v.status !== 'removed').sort((a, b) => (a.time || '').localeCompare(b.time || '')); if (['today'].includes(S.view)) render(); if (first) { first = false; setTimeout(mainSync, 800); } }, fail));
  if (!isDoc()) {
    sub('qnew', db.watch('queue', [['clinicId', '==', c], ['status', '==', 'new']], l => { S.qNew = l; renderTop(); if (S.view === 'queue' || S.view === 'today') render(); }, fail));
    sub('qday', db.watch('queue', [['clinicId', '==', c], ['day', '==', today()]], l => { S.qDay = l; if (S.view === 'queue') render(); }, fail));
  } else { sub('qnew', null); sub('qday', null); S.qNew = []; S.qDay = []; }
  if (isDoc()) sub('rxo', db.watch('notes', [['doctorId', '==', S.me.id], ['rxonly', '==', true], ['date', '==', today()]], l => { S.rxoToday = l.sort((a, b) => (b.time || '').localeCompare(a.time || '')); if (S.view === 'today') render(); }, () => {}));
  else { sub('rxo', null); S.rxoToday = []; }
  fuWatch();
}

/* one record per H number: the admin joins duplicates (visits, follow-ups, print queue move to the oldest record; the copy is marked merged).
   Notes, results and certificates can be moved only by their doctor (or the admin doctor), so each doctor's screen moves its own. */
async function fixDupPatients() {
  if (!S.me) return;
  try {
    const gate = 'hhDupFix-' + S.me.id, last = (() => { try { return localStorage.getItem(gate); } catch (e) { return ''; } })();
    if (isAdmin() || last !== today()) {   /* any staff may join duplicates (once a day per device); the admin each time */
      try { localStorage.setItem(gate, today()); } catch (e) {}
      const all = await db.find('patients', []), by = {}; let n = 0;
      all.filter(p => p.no && !p.mergedTo).forEach(p => { (by[p.no] = by[p.no] || []).push(p); });
      for (const no of Object.keys(by)) {
        const g = by[no]; if (g.length < 2) continue;
        g.sort((a, b) => String(a.created || '').localeCompare(String(b.created || '')) || a.id.localeCompare(b.id));
        const keep = g[0];
        for (const d of g.slice(1)) {
          for (const col of isDoc() && isAdmin() ? ['visits', 'followups', 'queue', 'notes', 'scans', 'certs'] : ['visits', 'followups', 'queue']) {   /* the admin doctor may move notes too */ const l = await db.find(col, [['pid', '==', d.id]]).catch(() => []); for (const x of l) await db.set(col, x.id, { pid: keep.id }).catch(() => {}); }
          const fill = {}; ['contact', 'addr', 'allergies', 'mid', 'bday', 'sex'].forEach(k => { if (!keep[k] && d[k]) fill[k] = d[k]; });
          if (Object.keys(fill).length) { await db.set('patients', keep.id, fill).catch(() => {}); Object.assign(keep, fill); }
          await db.set('patients', d.id, { mergedTo: keep.id, mergedNo: no, no: '', key: '', mergedAt: stamp() });
          n++;
        }
      }
      if (n) toast('Joined ' + n + ' duplicate patient record' + (n > 1 ? 's' : '') + ' (same H number)', 6000);
    }
    if (isDoc()) {
      const gone = await db.find('patients', [['mergedTo', '>=', '']]).catch(() => []);
      for (const d of gone) for (const col of ['notes', 'scans', 'certs']) {
        const l = await db.find(col, [['doctorId', '==', S.me.id], ['pid', '==', d.id]]).catch(() => []);
        for (const x of l) await db.set(col, x.id, { pid: d.mergedTo }).catch(() => {});
      }
    }
  } catch (e) { console.warn('duplicate patients', e); }
}

/* ---------------- top + nav ---------------- */
const ICON = {
  today: '<path d="M4 6h16v14H4z"/><path d="M4 10h16M8 3v4M16 3v4"/><path d="M8 14h3v3H8z"/>',
  queue: '<path d="M7 9V3h10v6"/><path d="M5 9h14a2 2 0 0 1 2 2v6h-4M7 17H3v-6a2 2 0 0 1 2-2"/><path d="M7 14h10v7H7z"/>',
  patients: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M17 14.5c2.4.2 4 1.8 4.5 4.5"/>',
  rxset: '<path d="M4 20c3-1 4-6 6-6s1 4 3 4 3-3 5-3 2 2 2 2"/><path d="M14 4l5 5-8 8H6v-5z"/>',
  settings: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  fu: '<path d="M5 4h14v16H5z"/><path d="M9 2v4M15 2v4M5 9h14"/><path d="M9 14l2 2 4-4"/>',
  admin: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>'
};
const ico = k => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
function renderTop() {
  if (!S.me) return;
  showShell(true);
  const cs = myClinics();
  $('#selClinic').innerHTML = cs.map(c => `<option value="${esc(c.id)}"${c.id === S.clinicId ? ' selected' : ''}>${esc(c.name)}</option>`).join('');
  const nm = esc(isDoc() ? dname(S.me) : S.me.name);
  if (DEMO) {
    $('#bOut').style.display = isDoc() ? '' : 'none';
    $('#who').innerHTML = isDoc() ? `<span class="whoname">${nm}</span>` : `<span class="whoname">Secretary</span><button class="btn sm pri" data-act="doc-login">Doctor login</button>`;
  } else { $('#who').innerHTML = `<span class="whoname">${nm}${isAdmin() ? ' · admin' : ''}</span>`; $('#bOut').style.display = ''; }
  const n = S.qNew.length;
  const tabs = isDoc() ? [['today', 'Today'], ['patients', 'My patients'], ['rxset', 'My Rx & e-signature']] : [['today', 'Today'], ['queue', 'Print queue', n], ['fu', 'Follow-ups', fuCount()], ['patients', 'Patients']];
  if (isAdmin()) tabs.push(['admin', 'Staff & clinic']);
  tabs.push(['settings', 'Settings']);
  const cur = S.view === 'consult' ? 'today' : S.view === 'patient' ? 'patients' : S.view;
  $('#nav').innerHTML = tabs.map(([k, l, b]) => `<button data-view="${k}" class="${cur === k ? 'on' : ''}"${cur === k ? ' aria-current="page"' : ''}>${ico(k)}<span>${l}</span>${b ? `<span class="badge">${b}</span>` : ''}</button>`).join('') + appLinks();
}
/* links to the other two HappyHearts apps (open in a new tab); change here if they move */
const MAIN_LINK = 'https://happyheartsmedicalcorp.github.io/happyhearts-main/', LABAPP_LINK = 'https://happyheartsmedicalcorp.github.io/results/staff.html';
const appLinks = () => `<div class="applinks"><span>Other HappyHearts apps</span><a href="${MAIN_LINK}" target="_blank" rel="noopener">📋 Main census ↗</a><a href="${LABAPP_LINK}" target="_blank" rel="noopener">🧪 Lab app ↗</a></div>`;
/* practice mode: secretary works without logging in; each doctor logs in with a password */
function docLoginForm(msg) {
  const docs = S.staff.filter(x => x.role === 'doctor' && x.active && !x.noLogin).sort((a, b) => a.name.localeCompare(b.name));
  return `<h2>Doctor login</h2><p class="mute" style="margin-top:4px">Practice PIN for every doctor: <b>135790</b></p>
  <form id="fDoc" class="one" style="margin-top:12px"><label class="f">Doctor<select id="dlEmail">${docs.map(d => `<option value="${esc(d.email)}">${esc(dname(d))}</option>`).join('')}</select></label>
  <label class="f">6-digit PIN<input id="dlPw" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password"></label>
  <div id="dlErr" class="alert"${msg ? '' : ' hidden'}>${esc(msg || '')}</div>
  <div class="acts"><button type="button" class="btn pri" data-act="doc-login-go">Log in</button><button type="button" class="btn" data-act="close">Cancel</button></div></form>`;
}
function docLoginGo() {
  const em = $('#dlEmail').value, pw = $('#dlPw').value;
  if (!pw) { const e = $('#dlErr'); e.hidden = false; e.textContent = 'Type the PIN.'; return; }
  db.signIn(em, pw).then(() => { closeModal(); S.view = 'today'; }).catch(x => { const e = $('#dlErr'); if (e) { e.hidden = false; e.textContent = errText(x); } });
}
function render() { if (!S.me) return; renderTop(); app.innerHTML = (V[S.view] || V.today)(); after(); }

/* ---------------- views ---------------- */
const V = {};
const ptLine = v => `<b>${esc(v.pname)}</b><small class="mute">${v.pno ? esc(v.pno) : '<span style="color:var(--warn)">number pending</span>'} · ${age(v.pbday)} / ${esc(v.psex)}${v.pallergies ? ' · <span style="color:var(--red)">Allergy: ' + esc(v.pallergies) + '</span>' : ''}</small>`;
const stChip = v => v.status === 'done' ? '<span class="chip ok">Done</span>' : v.status === 'in' ? '<span class="chip warn">With doctor</span>' : '<span class="chip">Waiting</span>';
const docsHere = () => S.staff.filter(d => d.role === 'doctor' && d.active);

const stat = (n, l, cls, act) => `<${act ? `button ${act}` : 'div'} class="stat ${cls || ''}"><b>${n}</b><span>${l}</span></${act ? 'button' : 'div'}>`;
const pRow = (v, acts, doc, extra) => `<div class="prow st-${v.status}"><div class="tm">${esc(v.time || '')}</div><div class="who">${ptLine(v)}${v.from === 'main' ? `<span class="mainchip" title="Encoded in HappyHearts Main${v.mainNo ? ' · ' + esc(v.mainNo) : ''}">From Main${v.mainNo ? ' · ' + esc(v.mainNo) : ''}${v.mainItems ? ' · ' + esc(v.mainItems) : ''}</span>` : ''}<span class="vmini">${doc ? `<b>${esc(short(staffById(v.doctorId)))}</b> · ` : ''}${vmini(v.vitals)}</span>${extra || ''}</div><div class="acts">${v.own && !String(acts).includes('data-act="owntog"') ? '<span class="chip warn">Own EMR</span>' : ''}${stChip(v)}${acts}</div></div>`;
V.today = () => {
  const c = cl(S.clinicId), t = today(), L = S.today, cnt = s => L.filter(v => v.status === s).length;
  if (isDoc()) {
    const acts = v => v.own && v.status !== 'done' ? `<button class="btn sm pri" data-act="owndone" data-vid="${v.id}">Mark done</button><button class="btn sm" data-act="open" data-vid="${v.id}">Use this EMR</button>` : `<button class="btn sm${v.status === 'done' ? '' : ' pri'}" data-act="open" data-vid="${v.id}">${v.status === 'done' ? 'View' : v.status === 'in' ? 'Continue' : 'Start consult'}</button>` + (v.status === 'done' ? `<button class="btn sm reop" data-act="reopen" data-vid="${v.id}" title="Back to Waiting, so the secretary can delete a duplicate">↺ Reopen</button>` : '');
    const roMsg = v => S.roErr === v.id ? '<div class="roerr"><b>Can’t reopen:</b> this visit has your notes (S·O·A·P, Rx, requests or follow-up). Open it and clear them first if it was a mistake.</div>' : '';
    const order = L.slice().sort((a, b) => (a.status === 'done') - (b.status === 'done') || (b.time || '').localeCompare(a.time || ''));
    return `<div class="head"><div><h1>${esc(greet(S.me))}</h1><div class="mute">${esc(c.name)} · ${fdate(t)}</div></div><div class="acts"><button class="btn rxob" data-act="rxo-new" title="A prescription or lab request for someone who is not a clinic visit (e.g. a relative). Not counted and not sent to Main.">✎ Rx only</button>${S.mainAt ? `<small class="mute">Updated ${esc(S.mainAt)}</small>` : ''}<button class="btn icon" data-act="main-now" title="Check HappyHearts Main for new patients now" aria-label="Refresh">↻</button></div></div>
    <div class="stats">${stat(cnt('waiting'), 'Waiting', 'wait')}${stat(cnt('in'), 'In consult', 'inc')}${stat(cnt('done'), 'Done', 'done')}</div>
    <div class="card"><h2>Your patients today</h2>${order.map(v => pRow(v, acts(v), false, roMsg(v))).join('') || '<div class="empty">No patients yet. They appear here as soon as reception encodes them in HappyHearts Main.</div>'}
    ${S.earlier.length ? '<div class="sec">UNFINISHED FROM EARLIER DAYS</div>' + S.earlier.map(v => pRow(v, acts(v))).join('') : ''}</div>
    ${(S.rxoToday || []).length ? `<div class="card rxocard"><h2>Rx only today <small class="mute" style="font-family:Inter;font-weight:400">· not visits, not counted, not in Main</small></h2>${S.rxoToday.map(rxoRow).join('')}</div>` : ''}`;
  }
  const docs = docsHere(), sp = S.sel, n = S.qNew.length, df = docs.some(d => d.id === S.df) ? S.df : '';
  const list = L.filter(v => !df || v.doctorId === df).sort((a, b) => (a.status === 'done') - (b.status === 'done') || (b.time || '').localeCompare(a.time || ''));
  const acts = v => `${v.own && v.status !== 'done' ? `<button class="btn sm pri" data-act="owndone" data-vid="${v.id}">Mark done</button>` : ''}${v.status !== 'done' ? `<button class="btn sm${v.own ? ' ownon' : ''}" data-act="owntog" data-vid="${v.id}" title="${v.own ? 'The doctor records this visit in their own EMR. Click to turn off.' : 'Click if the doctor records this visit in their own EMR'}">${v.own ? '✓ Own EMR' : 'Own EMR'}</button>` : ''}${v.own && v.status === 'done' ? `<button class="btn sm reop" data-act="reopen" data-vid="${v.id}" title="Back to Waiting">↺ Reopen</button>` : ''}<button class="btn sm" data-act="vitals" data-vid="${v.id}">Vitals</button>${v.status === 'waiting' ? `<button class="btn sm" data-act="chdoc" data-vid="${v.id}" title="Move to another doctor">⇄ Doctor</button><button class="btn sm ghost" data-act="delv" data-vid="${v.id}" style="color:var(--red)" title="Delete this entry (reason and PIN)">🗑 Delete</button>` : ''}`;
  const pill = (id, l, k) => `<button class="${df === id ? 'on' : ''}" data-act="df" data-d="${id}">${l} <span>${k}</span></button>`;
  const ao = !!S.addOpen;
  return `<div class="head"><div><h1>${esc(greet(S.me))}</h1><div class="mute">Today at the clinic · ${fdate(t)}</div></div><div class="acts"><button class="btn" data-act="main-now" title="Patients encoded at reception appear by themselves every minute">↻ Get from Main${S.mainAt ? ` <small class="mute" style="font-weight:400">· ${esc(S.mainAt)}</small>` : ''}</button></div></div>
  ${S.mainErr ? `<div class="alert" style="margin-bottom:12px">HappyHearts Main: ${esc(S.mainErr)}</div>` : ''}
  ${mainPendHtml()}
  <div class="stats">${stat(cnt('waiting'), 'Waiting', 'wait')}${stat(cnt('in'), 'With doctor', 'inc')}${stat(cnt('done'), 'Done', 'done')}${stat(n, 'To print', n ? 'print' : '', 'data-view="queue"')}</div>
  <div class="${ao ? 'grid2 listfirst' : ''}"><div class="card"><div class="head" style="margin:0 0 6px"><h2>Patients today</h2><small class="mute">${L.length} total</small></div>
  <div class="vt dfil">${pill('', 'All', L.length)}${docs.map(d => [d, L.filter(v => v.doctorId === d.id).length]).filter(([d, k]) => k > 0 || d.id === df).map(([d, k]) => pill(d.id, esc(short(d)), k)).join('')}</div>
  ${list.map(v => pRow(v, acts(v), !df)).join('') || `<div class="empty">${docs.length ? 'No patients yet. Patients encoded at reception (HappyHearts Main) appear here by themselves.' : 'No doctors added yet (Staff &amp; clinic).'}</div>`}
  ${ao ? '' : '<div style="margin-top:12px"><button class="btn ghost sm" data-act="add-open">Not in Main? Add manually</button></div>'}</div>
  ${ao ? `<div class="card sticky addcard" id="addCard"><div class="head" style="margin:0 0 6px"><h2>Add manually</h2><button class="btn ghost sm" data-act="add-close">Close</button></div><p class="mute" style="margin-top:0;font-size:13px">Only when the patient was not encoded at reception, or HappyHearts Main is down.</p>
  <div class="step${sp ? ' done' : ' cur'}"><div class="sth"><span class="stn">${sp ? '✓' : '1'}</span><b>Find the patient</b></div>
  ${sp ? `<div class="picked"><div class="who"><b>${esc(pname(sp))}</b><small>${sp.no ? esc(sp.no) : 'number pending'} · ${age(sp.bday)} / ${esc(sp.sex)}${sp.allergies ? ' · <span style="color:var(--red)">Allergy: ' + esc(sp.allergies) + '</span>' : ''}</small></div><button class="btn sm" data-act="unsel">Change</button></div>`
    : `<div class="findrow"><input id="wq" placeholder="Type surname or H26 number" value="${esc(S.q)}" autocomplete="off" aria-label="Search patient"><button class="btn" data-act="newpt">+ New</button></div><div id="wres"><div class="hint">Returning patient: type the surname, then click <b>Select</b>. First time here: click <b>+ New</b>.</div></div>`}</div>
  <div class="step${sp ? ' ready' : ' wait'}"><div class="sth"><span class="stn">2</span><b>Doctor</b></div>
  <div class="fg"><label class="f">Doctor<select id="ciDoc">${docs.map(d => `<option value="${d.id}"${(S.ci.doc || df) === d.id ? ' selected' : ''}>${esc(dname(d))}</option>`).join('') || '<option value="">No doctors yet</option>'}</select></label><label class="f">Time<input id="ciTime" type="time" value="${esc(S.ci.time || hm())}"></label></div>
  <label class="ck" style="margin-top:8px"><input type="checkbox" id="ciOwn"${(S.ci.own != null ? S.ci.own : (staffById(S.ci.doc) || docs[0] || {}).ownEmr) ? ' checked' : ''}> Doctor records this visit in their own EMR</label></div>
  <div class="step${sp ? ' ready' : ' wait'}"><div class="sth"><span class="stn">3</span><b>Vital signs</b><small class="mute">optional, can be added later</small></div>
  <div class="vit">${VIT.map(([k, l, ph]) => `<label class="f">${l}<input id="ci_${k}" data-ci="${k}" value="${esc((S.ci.v || {})[k])}" placeholder="${ph}" inputmode="decimal"></label>`).join('')}</div></div>
  <button class="btn pri addbtn" data-act="add-today"${sp ? '' : ' disabled'}><span id="addLbl">${sp ? 'Add to ' + esc(short(staffById(S.ci.doc || df) || docs[0])) + '’s list' : 'Find the patient first (step 1)'}</span></button></div>` : ''}</div>`;
};

/* patient search: this EMR's patients + HappyHearts Main's patient list (through the lab link) */
let sqT, sqN = 0;
function searchPatients(q, el, mode) {
  clearTimeout(sqT); const k = nkey(q), raw = q.trim().toUpperCase();
  if (k.length < 2 && !/^H\d/.test(raw)) { el.innerHTML = '<div class="hint">Type at least 2 letters of the surname.</div>'; return; }
  const n = ++sqN;
  sqT = setTimeout(async () => {
    let local = [], mainList = [], mainErr = '';
    try { local = /^H\d{2}-\d+$/.test(raw) ? await db.find('patients', [['no', '==', raw]], 10) : await db.find('patients', [['key', '>=', k], ['key', '<=', k + '']], 10); } catch (e) { console.warn(e); }
    try { mainList = await main('find', /^H\d{2}-\d+$/.test(raw) ? { no: raw } : { q }, 1); } catch (e) { mainErr = errText(e); }
    if (n !== sqN) return;
    { const seenNo = new Set(); local = local.filter(p => !p.mergedTo && (!p.no || (!seenNo.has(p.no) && seenNo.add(p.no)))); }
    const have = new Set(local.map(p => p.no).filter(Boolean));
    const extra = (mainList || []).filter(r => !have.has(r.no));
    const btn = (id, label) => `<button class="btn sm${mode === 'open' ? '' : ' pri'}" data-act="${mode === 'open' ? 'open-pt' : 'sel'}" data-pid="${id}">${label}</button>`;
    el.innerHTML = local.map(p => `<div class="row"><div class="who"><b>${esc(pname(p))}</b><small class="mute">${p.no ? esc(p.no) : 'number pending'} · ${age(p.bday)} / ${esc(p.sex)}${p.allergies ? ' · <span style="color:var(--red)">Allergy: ' + esc(p.allergies) + '</span>' : ''}</small></div>${btn(p.id, mode === 'open' ? 'Open' : 'Select')}</div>`).join('') +
      extra.map((r, i) => `<div class="row"><div class="who"><b>${esc(r.name)}</b><small class="mute">${esc(r.no)} · ${r.birthday ? age(r.birthday) : '?'} / ${esc(r.sex || '?')} · from HappyHearts Main</small></div><button class="btn sm${mode === 'open' ? '' : ' pri'}" data-act="from-main" data-i="${i}" data-mode="${mode || ''}">${mode === 'open' ? 'Open' : 'Select'}</button></div>`).join('') +
      (!local.length && !extra.length ? '<div class="empty">No match. Add as a new patient.</div>' : '') + (mainErr ? `<div class="note">Main's patient list not reached: ${esc(mainErr)}</div>` : '');
    searchPatients.extra = extra;
  }, 300);
}
/* a patient from Main who is not in the EMR yet: copied in with the same H number */
async function fromMain(r) {
  const [last, ...rest] = String(r.name || '').split(','), first = rest.join(',').trim();
  const ex = r.no ? (await db.find('patients', [['no', '==', r.no]], 1))[0] : null;
  if (ex) return ex;
  /* one record per H number: the record's id comes from the number, so two syncs at the same time write the same record */
  const hid = r.no ? 'h_' + String(r.no).replace(/[^A-Za-z0-9-]/g, '') : '';
  if (hid) { const ex2 = await db.get('patients', hid).catch(() => null); if (ex2) return ex2; }
  const id = hid || db.newId('patients'), toTitle = s => s.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  const p = { no: r.no || '', last: toTitle(last.trim()), first: toTitle(first), mid: '', sex: r.sex || '', bday: r.birthday || '', contact: r.contact || '', addr: r.address || '', allergies: '', key: nkey(last + first), pending: !r.no, created: stamp() };
  await db.set('patients', id, p).catch(fail);
  return { id, ...p };
}

/* ---------- Follow-ups to remind (secretary): who to text 1–3 days before the follow-up date ---------- */
const SMS_DEFAULT = 'Good day! This is HappyHearts Medical & Diagnostic Center. A reminder that {patient} has a follow-up check-up with {doctor} on {day}, {date}. Please bring your latest results. Reply or call us if you need to reschedule. Thank you!';
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const dayName = s => new Date(s + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' });
const titleCase = s => String(s || '').toLowerCase().replace(/(^|[\s\-'])([a-z])/g, (m, a, b) => a + b.toUpperCase());
const smsName = f => { const [l, r] = String(f.pname || '').split(','); return titleCase(((r || '').trim().replace(/\s+[A-Z]\.$/, '') + ' ' + (l || '').trim()).trim()); };
const telNo = s => String(s || '').replace(/[^0-9+]/g, '');
function fuMsg(f) { return (S.smsTpl || SMS_DEFAULT).replace(/\{patient\}/g, smsName(f)).replace(/\{doctor\}/g, f.doctor || 'your doctor').replace(/\{date\}/g, fdate(f.fu)).replace(/\{day\}/g, dayName(f.fu)); }
/* the doctor's note keeps the follow-up date; a small copy (no medical details) goes to "followups" so the secretary can see it */
function syncFollowup(n, v) {
  const fu = n.fu || '', why = (n.labs || []).length ? 'Bring results: ' + n.labs.join(', ') : '';
  const key = fu + '|' + why; if (n._fuKey === key || (!fu && !n._fuKey && !n.fuSynced)) { n._fuKey = key; return; }
  n._fuKey = key; n.fuSynced = !!fu;
  db.set('followups', v.id, { pid: v.pid, pname: v.pname, pno: v.pno || '', doctorId: S.me.id, doctor: dname(S.me), clinicId: v.clinicId || S.clinicId, fu, date: v.date, why, updated: stamp() }).catch(() => {});
}
function fuWatch() {
  if (isDoc() || !S.clinicId) { sub('fu', null); S.fu = []; return; }
  sub('fu', db.watch('followups', [['fu', '>=', addDays(today(), -14)]], l => { S.fu = l.filter(f => f.fu && (!f.clinicId || f.clinicId === S.clinicId)); fuLoad(); renderTop(); if (S.view === 'fu') render(); }, () => {}));
  db.get('config', 'sms').then(c => { S.smsTpl = (c && c.text) || ''; }).catch(() => {});
}
/* contact numbers come from the patient record (typed at Main reception); "came back" = a visit on or after the date */
async function fuLoad() {
  S.fuPt = S.fuPt || {}; S.fuSeen = S.fuSeen || {}; let ch = false; const t = today();
  for (const f of S.fu || []) {
    if (f.pid && !(f.pid in S.fuPt)) { S.fuPt[f.pid] = null; ch = true; try { S.fuPt[f.pid] = await db.get('patients', f.pid); } catch (e) {} }
    if (f.fu < t && !(f.id in S.fuSeen)) { ch = true; try { const vs = await db.find('visits', [['pid', '==', f.pid]]); S.fuSeen[f.id] = vs.some(x => x.id !== f.id && x.date > f.date && x.date >= addDays(f.fu, -7) && x.status !== 'removed'); } catch (e) { S.fuSeen[f.id] = false; } }
  }
  S.fuPtDone = true; if (ch && S.view === 'fu') render();
}
const fuDue = () => { const t = today(), e = addDays(t, 3); return (S.fu || []).filter(f => f.fu >= t && f.fu <= e); };
const fuCount = () => fuDue().filter(f => !f.remindedAt).length;
V.fu = () => {
  const t = today(), tab = S.fuTab || 'due', due = fuDue().sort((a, b) => a.fu.localeCompare(b.fu) || a.pname.localeCompare(b.pname));
  const missed = (S.fu || []).filter(f => f.fu < t && S.fuSeen && S.fuSeen[f.id] === false).sort((a, b) => b.fu.localeCompare(a.fu));
  const done = due.filter(f => f.remindedAt).sort((a, b) => (b.remindedAt || '').localeCompare(a.remindedAt || ''));
  const up = (S.fu || []).filter(f => f.fu > addDays(t, 3)).sort((a, b) => a.fu.localeCompare(b.fu) || a.pname.localeCompare(b.pname));
  const ct = f => { const P = S.fuPt || {}; return !(f.pid in P) || P[f.pid] === null && !S.fuPtDone ? null : (P[f.pid] && P[f.pid].contact) || ''; };
  const dd = f => { const n = Math.round((new Date(f.fu + 'T12:00:00') - new Date(t + 'T12:00:00')) / 864e5); return n === 0 ? ['Today', 'var(--red)'] : n === 1 ? ['Tomorrow', 'var(--red)'] : n > 1 ? ['In ' + n + ' days', 'var(--warn)'] : [(-n) + (n === -1 ? ' day' : ' days') + ' ago', 'var(--mute)']; };
  const reason = f => { const w = String(f.why || '').replace(/^Bring results:\s*/i, ''); return w ? esc(w) + ' result' + (/,/.test(w) ? 's' : '') : '<span class="mute">Check-up</span>'; };
  const row = f => { const c = ct(f), num = telNo(c), [dl, dc] = dd(f);
    const contact = c === null ? '<span class="mute">…</span>' : num ? `<a class="fuphone" href="tel:${esc(num)}">${esc(c)}</a><button class="fucopy" data-act="fu-copyno" data-fid="${esc(f.id)}">Copy number</button>` : '<span class="funo">No contact number</span>';
    const acts = f.remindedAt ? `<span class="chip ok">✓ Reminded ${esc((f.remindedAt || '').slice(5, 10).replace('-', '/'))} ${esc((f.remindedAt || '').slice(11, 16))}</span><button class="fuundo" data-act="fu-undo" data-fid="${esc(f.id)}" title="Undo" aria-label="Undo">↺</button>`
      : !num ? (c === null ? '' : `<button class="btn sm" data-act="fu-addno" data-fid="${esc(f.id)}">+ Add number</button>`)
      : `<button class="btn sm" data-act="fu-copysms" data-fid="${esc(f.id)}">Copy SMS</button><button class="btn sm pri" data-act="fu-done" data-fid="${esc(f.id)}">Mark reminded</button>`;
    return `<tr><td data-l="Due"><b style="color:${dc}">${dl}</b><small class="mute fusub">${esc(dayName(f.fu).slice(0, 3))} ${esc(fdate(f.fu))}</small></td><td data-l="Patient"><b>${esc(f.pname)}</b><small class="mute fusub">${esc(f.doctor || '')}</small></td><td data-l="Contact">${contact}</td><td data-l="Reason">${reason(f)}</td><td class="fuacts"><div>${acts}</div></td></tr>`; };
  const tbl = (L, empty) => L.length ? `<table class="tbl stack futbl"><colgroup><col style="width:120px"><col style="width:22%"><col style="width:150px"><col><col style="width:270px"></colgroup><thead><tr><th>Due</th><th>Patient</th><th>Contact</th><th>Reason</th><th></th></tr></thead><tbody>${L.map(row).join('')}</tbody></table>` : `<div class="empty">${empty}</div>`;
  const seg = (k, l, n) => `<button class="${tab === k ? 'on' : ''}" data-act="fu-tab" data-r="${k}">${l}<i>${n}</i></button>`;
  return `<div class="card"><div class="head" style="margin:0"><h1 style="font-size:22px">Follow-ups to remind</h1><button class="btn sm" data-act="fu-tpl">✎ Edit SMS message</button></div>
  <div class="rseg">${seg('due', 'Due in 3 days', due.length)}${seg('up', 'Upcoming', up.length)}${seg('missed', 'Missed (no visit yet)', missed.length)}${seg('done', 'Reminded', done.length)}</div>
  ${tab === 'due' ? tbl(due, 'Nobody to remind in the next 3 days.') : tab === 'up' ? tbl(up, 'No follow-ups after the next 3 days.') : tab === 'missed' ? tbl(missed, 'No missed follow-ups.') : tbl(done, 'Nobody marked as reminded yet.')}</div>`;
};
function fuTplModal() {
  modal(`<h2>SMS reminder message</h2><p class="mute" style="margin:4px 0 10px">One message for the whole clinic. These words are filled in for each patient: <b>{patient}</b> <b>{doctor}</b> <b>{date}</b> <b>{day}</b></p>
  <textarea id="fuTpl" rows="6" style="width:100%">${esc(S.smsTpl || SMS_DEFAULT)}</textarea>
  <div class="mute" style="font-size:12px;margin-top:6px">Sample: <span id="fuSample"></span></div>
  <div class="acts" style="margin-top:12px"><button class="btn pri" data-act="fu-tpl-save">Save</button><button class="btn" data-act="fu-tpl-reset">Reset to default</button><button class="btn" data-act="close">Cancel</button></div>`);
  fuTplSample();
}
function fuTplSample() { const el = $('#fuSample'), ta = $('#fuTpl'); if (!el || !ta) return; const keep = S.smsTpl; S.smsTpl = ta.value; el.textContent = fuMsg({ pname: 'DELA CRUZ, JUAN P.', doctor: 'Dr. Santos', fu: addDays(today(), 2) }); S.smsTpl = keep; }
function fuCopy(txt, what) { (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast(what + ' copied')).catch(() => { prompt('Copy this:', txt); }); }
function fuAct(a, t) {
  const f = (S.fu || []).find(x => x.id === t.dataset.fid);
  switch (a) {
    case 'fu-tab': S.fuTab = t.dataset.r; render(); return true;
    case 'fu-tpl': fuTplModal(); return true;
    case 'fu-tpl-reset': $('#fuTpl').value = SMS_DEFAULT; fuTplSample(); return true;
    case 'fu-tpl-save': { const v = $('#fuTpl').value.trim(); S.smsTpl = v === SMS_DEFAULT ? '' : v; db.set('config', 'sms', { text: S.smsTpl, by: S.me.name || '', at: stamp() }).then(() => toast('SMS message saved')).catch(fail); closeModal(); render(); return true; }
    case 'fu-copysms': if (f) fuCopy(fuMsg(f), 'SMS message'); return true;
    case 'fu-copyno': if (f) fuCopy(telNo((S.fuPt[f.pid] || {}).contact), 'Number'); return true;
    case 'fu-done': if (f) { f.remindedAt = stamp(); f.remindedBy = S.me.name || ''; db.set('followups', f.id, { remindedAt: f.remindedAt, remindedBy: f.remindedBy }).catch(fail); render(); renderTop();
      const id = f.id; toast('Marked reminded'); S.fuLastDone = id; } return true;
    case 'fu-undo': if (f) { f.remindedAt = ''; db.set('followups', f.id, { remindedAt: '', remindedBy: '' }).catch(fail); render(); renderTop(); } return true;
    case 'fu-addno': if (f) { const c = prompt('Contact number of ' + f.pname + ' (e.g. 0917 123 4567):'); const v = String(c || '').replace(/[^0-9+ \-\/]/g, '').trim().slice(0, 40);
      if (v) { db.set('patients', f.pid, { contact: v }).then(() => { S.fuPt[f.pid] = { ...(S.fuPt[f.pid] || {}), contact: v }; render(); toast('Number saved to the patient record'); }).catch(fail); } } return true;
  }
  return false;
}

const qTests = q => { const sh = q.sheet || {}, L = (sh.labs || []).slice(); if (sh.labOther) L.push(sh.labOther); return L.length ? `<small class="qtests">${esc(L.join(' · '))}</small>` : ''; };
V.queue = () => {
  setTimeout(() => draftStatus(), 50);
  const seen = new Set(), all = [...S.qNew, ...S.qDay].filter(q => !seen.has(q.id) && seen.add(q.id) && q.status !== 'deleted');
  const open = all.filter(q => q.status !== 'done').sort((a, b) => (b.at || '').localeCompare(a.at || ''));
  const done = all.filter(q => q.status === 'done').sort((a, b) => (b.doneAt || b.at || '').localeCompare(a.doneAt || a.at || ''));
  const chip = q => q.status === 'done' ? '<span class="chip">Done</span>' : q.status === 'new' ? '<span class="chip warn">To print</span>' : `<span class="chip ok">Printed${q.prints > 1 ? ' ×' + q.prints : ''}</span>`;
  const row = q => `<tr class="${q.status === 'done' ? 'qdone' : ''}"><td data-l="Sent">${esc((q.at || '').slice(11, 16))}${q.day && q.day !== today() ? ' · ' + esc(fdate(q.day)) : ''}</td><td data-l="Type"><span class="chip${q.kind === 'rx' ? ' red' : q.kind === 'ref' ? ' purple' : ''}">${KIND[q.kind]}</span></td><td data-l="Patient"><b>${esc(q.sheet.patient.name)}</b>${q.rxo ? ' <span class="chip">Rx only</span>' : ''}<br><small class="mute">${esc(q.sheet.patient.no)}${q.kind === 'lab' && q.labRef ? (S.dst[q.labRef] === 'Done' ? ' · done at reception' : ' · sent to reception') : ''}</small>${q.kind === 'lab' ? qTests(q) : ''}${q.kind === 'ref' && q.sheet.ref && q.sheet.ref.to ? `<small class="qtests">to ${esc(q.sheet.ref.to)}</small>` : ''}</td><td data-l="Doctor">${esc(short(q.sheet.doctor))}</td><td data-l="Status">${chip(q)}</td>
    <td><div class="acts">${q.status === 'done' ? `<button class="btn sm ghost" data-act="q-undone" data-qid="${q.id}">Back to queue</button>` : `<button class="btn sm${q.status === 'new' ? ' pri' : ''}" data-act="qprint" data-qid="${q.id}">${q.status === 'new' ? 'Print' : 'Reprint'}</button>${q.kind === 'lab' && !q.rxo ? (q.labRef ? (S.dst[q.labRef] === 'Done' ? '' : `<button class="btn sm ghost" data-act="q-withdrawlab" data-qid="${q.id}">Withdraw</button>`) : `<button class="btn sm" data-act="q-sendlab" data-qid="${q.id}">Send to reception</button>`) : ''}<button class="btn sm" data-act="q-edit" data-qid="${q.id}">Edit</button><button class="btn sm ok" data-act="q-done" data-qid="${q.id}">Done</button><button class="btn sm ghost icon" data-act="q-del" data-qid="${q.id}" style="color:var(--red)" title="Delete" aria-label="Delete"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/></svg></button>`}</div></td></tr>`;
  return `<div class="head"><div><h1>Print queue</h1><div class="mute">Prescriptions, lab requests, medical certificates and referral letters sent by the doctors. Click <b>Done</b> when finished; it moves to the bottom. For a lab &amp; imaging request, click <b>Send to reception</b> once the patient confirms it will be done at HappyHearts (it can be withdrawn while it waits); reception collects payment and Main sends the lab tests to the Lab.</div></div></div>
  <div class="card">${all.length ? `<table class="tbl stack qtbl"><thead><tr><th>Sent</th><th>Type</th><th>Patient</th><th>Doctor</th><th>Status</th><th></th></tr></thead><tbody>${open.map(row).join('') || '<tr><td colspan="6" class="mute">Nothing left to do.</td></tr>'}${done.length ? `<tr class="qsep"><td colspan="6">DONE TODAY (${done.length})</td></tr>` + done.map(row).join('') : ''}</tbody></table>` : '<div class="empty">Nothing here. When a doctor sends an Rx, lab request or certificate, it appears here right away.</div>'}</div>`;
};

/* doctor: My patients, one month at a time (nothing is listed until a month is chosen); one line per day, opened when tapped */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
async function mpLoad() {
  const M = S.mp; if (!M.m) { M.list = null; render(); return; }
  const a = M.y + '-' + M.m + '-01', b = M.y + '-' + M.m + '-31', key = a; M.loading = true; M.list = null; render();
  try {
    const l = await db.find('visits', [['date', '>=', a], ['date', '<=', b]]);
    if (S.mp.y + '-' + S.mp.m + '-01' !== key) return;
    M.list = l.filter(v => v.doctorId === S.me.id && v.status !== 'removed').sort((x, y) => (y.date + (y.time || '')).localeCompare(x.date + (x.time || '')));
    M.rxo = (await db.find('notes', [['doctorId', '==', S.me.id], ['rxonly', '==', true]]).catch(() => [])).filter(x => x.date >= a && x.date <= b).sort((x, y) => (y.date + (y.time || '')).localeCompare(x.date + (x.time || '')));
  } catch (e) { M.list = []; fail(e); }
  M.loading = false; if (S.view === 'patients') render();
}
async function mpNotes(day) {
  const M = S.mp, need = (M.list || []).filter(v => v.date === day && !(v.id in M.notes));
  for (const v of need) { M.notes[v.id] = null; try { M.notes[v.id] = await db.get('notes', v.id); } catch (e) { M.notes[v.id] = null; } }
  if (need.length && S.view === 'patients') render();
}
const myPts = () => {
  const M = S.mp || (S.mp = { m: '', y: today().slice(0, 4), list: null, open: {}, notes: {} }), y0 = +today().slice(0, 4);
  const yrs = []; for (let y = y0; y >= 2026; y--) yrs.push(String(y));
  let body;
  if (!M.m) body = '<div class="card"><div class="empty">Choose a month and year.</div></div>';
  else if (M.loading || !M.list) body = '<div class="card"><div class="empty">Loading…</div></div>';
  else if (!M.list.length) body = `<div class="card"><div class="empty">No patients in ${MONTHS[+M.m - 1]} ${esc(M.y)}.</div></div>`;
  else {
    const days = []; M.list.forEach(v => { let d = days.find(x => x.date === v.date); if (!d) days.push(d = { date: v.date, l: [] }); d.l.push(v); });
    body = `<div class="card mpdays">${days.map(d => { const op = !!M.open[d.date], wd = new Date(d.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      const np = new Set(d.l.map(v => v.pid)).size;
      return `<button class="mpday${op ? ' on' : ''}" data-act="mp-day" data-d="${d.date}"><b>${esc(wd)}</b><span class="mute">${np} patient${np === 1 ? '' : 's'}</span><span class="mpsw">${op ? 'Hide ▴' : 'Show ▾'}</span></button>` +
        (op ? `<div class="mplist"><table class="tbl stack"><thead><tr><th>Time</th><th>Patient</th><th>Diagnosis</th><th>Follow-up</th><th></th></tr></thead><tbody>${d.l.map(v => { const no = M.notes[v.id];
          return `<tr><td data-l="Time">${esc(v.time || '')}</td><td data-l="Patient"><b>${esc(v.pname)}</b><br><small class="mute">${esc(v.pno || '')} · ${age(v.pbday)} / ${esc(v.psex || '')}</small></td><td data-l="Diagnosis">${no === undefined ? '…' : esc((no && no.a) || '–')}</td><td data-l="Follow-up">${no && no.fu ? esc(fdate(no.fu)) : '–'}</td><td><button class="btn sm" data-act="open" data-vid="${v.id}">Open</button></td></tr>`; }).join('')}</tbody></table></div>` : '');
    }).join('')}</div>`;
  }
  const nPt = M.list ? new Set(M.list.map(v => v.pid)).size : 0;
  return `<div class="head"><div><h1>My patients</h1><div class="mute">${M.m && M.list ? `${MONTHS[+M.m - 1]} ${esc(M.y)} · ${nPt} patient${nPt === 1 ? '' : 's'} · ${M.list.length} consult${M.list.length === 1 ? '' : 's'}` : 'Choose a month to see the patients you saw'}</div></div></div>
  <div class="mpbar"><select id="mpM" aria-label="Month"><option value="">Month</option>${MONTHS.map((x, i) => `<option value="${String(i + 1).padStart(2, '0')}"${M.m === String(i + 1).padStart(2, '0') ? ' selected' : ''}>${x}</option>`).join('')}</select><select id="mpY" aria-label="Year">${yrs.map(y => `<option${M.y === y ? ' selected' : ''}>${y}</option>`).join('')}</select><div style="flex:1"></div><input id="pq" placeholder="Or search one patient (surname or H26 number)" value="${esc(S.q)}" autocomplete="off" style="max-width:380px"></div>
  <div id="pres" class="mpres"></div>${body}
  ${M.m && M.list && (M.rxo || []).length ? `<div class="card rxocard"><h2>Rx only · ${MONTHS[+M.m - 1]} ${esc(M.y)} <small class="mute" style="font-family:Inter;font-weight:400">· ${M.rxo.length} paper${M.rxo.length === 1 ? '' : 's'}, not counted as patients</small></h2>${M.rxo.map(x => rxoRow(x).replace('<div class="tm">' + esc(x.time || '') + '</div>', '<div class="tm">' + esc(fdate(x.date).slice(0, 5)) + '<br><small class="mute">' + esc(x.time || '') + '</small></div>').replace('</small></div><div class="acts">', ((x.eref || {}).rx || (x.eref || {}).lab ? ' · E-Ref. ' + [(x.eref || {}).rx, (x.eref || {}).lab].filter(Boolean).map(esc).join(', ') : '') + '</small></div><div class="acts">')).join('')}</div>` : ''}
  <div class="card"><h2>Verify a paper from HappyHearts</h2><p class="mute" style="margin-top:0">When an employer, school, hospital or pharmacy calls, type the number printed on the paper: MC-… (medical certificate), RF-… (referral), HH-… (E-Ref. No. on a prescription, lab request or APE form).</p><div class="acts"><input id="vcNo" placeholder="MC-26-… / RF-26-… / HH-R26-…" style="max-width:280px;text-transform:uppercase" autocomplete="off"><button class="btn pri" data-act="verify-mc">Check</button></div><div id="vcRes"></div></div>`;
};
V.patients = () => isDoc() ? myPts() : `<div class="head"><div><h1>Patients</h1><div class="mute">Search by surname or H26 number</div></div><button class="btn pri" data-act="newpt" data-then="open">+ New patient</button></div>
<div class="card"><input id="pq" placeholder="Search SURNAME, first name, or H26 number" value="${esc(S.q)}" autocomplete="off" style="margin-bottom:8px"><div id="pres"><div class="empty">Type at least 2 letters of the surname.</div></div></div>
<div class="card"><h2>Verify a paper from HappyHearts</h2><p class="mute" style="margin-top:0">When an employer, school, hospital or pharmacy calls, type the number printed on the paper: MC-… (medical certificate), RF-… (referral), HH-… (E-Ref. No. on a prescription, lab request or APE form).</p><div class="acts"><input id="vcNo" placeholder="MC-26-… / RF-26-… / HH-R26-…" style="max-width:280px;text-transform:uppercase" autocomplete="off"><button class="btn pri" data-act="verify-mc">Check</button></div><div id="vcRes"></div></div>`;
V.patient = () => {
  const p = S.pt; if (!p) return V.patients();
  const vs = S.ptVisits.slice().sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  return `<div class="head"><div><button class="btn ghost sm" data-view="patients">&larr; Patients</button><h1>${esc(pname(p))}</h1><div class="mute">${p.no ? esc(p.no) : 'number pending'} · ${age(p.bday)} yrs / ${p.sex === 'M' ? 'Male' : 'Female'} · Born ${fdate(p.bday)} · ${esc(p.contact) || 'no contact no.'}</div></div>
  <div class="acts"><button class="btn" data-act="editpt">Edit details</button>${!isDoc() ? `<button class="btn pri" data-act="sel-cur">Add for today</button>` : ''}</div></div>
  ${p.allergies ? `<div class="alert">Allergy: ${esc(p.allergies)}</div>` : ''}
  <div class="card"><h2>${isDoc() ? 'Your visits with this patient' : 'Visits'}</h2>${vs.map(v => `<div class="row"><div class="who"><b>${fdate(v.date)}</b><small class="mute">${esc(short(staffById(v.doctorId)))} · ${esc(cl(v.clinicId).name)} · ${vmini(v.vitals)}</small></div><div class="acts">${stChip(v)}${isDoc() && v.doctorId === S.me.id ? `<button class="btn sm" data-act="open" data-vid="${v.id}">Open</button>` : ''}</div></div>`).join('') || '<div class="empty">No visits yet.</div>'}</div>`;
};

/* ---------- consult: visit tabs + section tabs (doctor) ---------- */
V.consult = () => {
  const v = S.visit, n = S.note; if (!v || !n) return '<div class="boot">Loading…</div>';
  if (S.rxo) return rxoView();
  const h = S.hist, cur = S.hv ? h.find(x => x.id === S.hv) : n, ci = h.findIndex(x => x.id === cur.id) + 1;
  const byOth = x => x.doctorId && x.doctorId !== S.me.id ? short(staffById(x.doctorId)) || 'another doctor' : '';
  const tabBtn = (x, i) => `<button data-act="hv" data-vid="${x.id}" class="${x.id === cur.id ? 'on' : ''}${x.id === n.id ? ' today' : ''}${byOth(x) ? ' oth' : ''}"${byOth(x) ? ` title="Written by ${esc(dname(staffById(x.doctorId)) || 'another doctor')} (read only)"` : ''}>Visit ${i + 1} · ${x.id === n.id && x.date === today() ? 'Today' : x.date === today() ? 'Today' : esc(fdate(x.date))}${byOth(x) ? ` · <span class="vdoc">${esc(byOth(x))}</span>` : ''}</button>`;
  const ti = h.findIndex(x => x.id === n.id), pin = h.filter((x, i) => i >= 3 && x.id !== n.id && byOth(x) && x.date === n.date), more = h.slice(3).filter(x => x.id !== n.id && !pin.includes(x));   /* another doctor's notes from the same day: always a tab (same-day referral) */
  const vt = `<div class="vt">${h.slice(0, 3).map(tabBtn).join('')}${more.length ? `<select data-act-sel="hv" class="${more.includes(cur) ? 'on' : ''}" aria-label="Visit 4 and later"><option value="">Visit 4+ (${more.length})</option>${more.map(x => `<option value="${x.id}"${x.id === cur.id ? ' selected' : ''}>Visit ${h.indexOf(x) + 1} · ${esc(fdate(x.date))}${byOth(x) ? ' · ' + esc(byOth(x)) : ''}</option>`).join('')}</select>` : ''}${pin.map(x => tabBtn(x, h.indexOf(x))).join('')}${ti >= 3 ? tabBtn(n, ti) : ''}</div>`;
  const head = `<div class="head"><div><h1>${esc(v.pname)}</h1><div class="mute">${v.pno ? esc(v.pno) : 'number pending'} · ${age(v.pbday)} yrs / ${v.psex === 'M' ? 'Male' : 'Female'} · ${esc(cl(v.clinicId).name)}</div></div><div class="acts"><a class="btn" href="${esc(S.links.url || LAB_URL)}" target="_blank" rel="noopener">Open HappyHearts Lab ↗</a><button class="btn" data-act="close-consult">Save &amp; back</button></div></div>${v.pallergies ? `<div class="alert">Allergy: ${esc(v.pallergies)}</div>` : ''}`;
  if (cur.id !== n.id) return head + vt + pastVisit(cur, ci);
  const T = [['soap', 'S·O·A·P', n.s || n.a], ['rx', 'Prescription', (n.rx || []).some(r => r.g)], ['lab', 'Lab & imaging', (n.labs || []).length || n.labOther], ['scan', 'Results', S.scans.length], ['mc', 'Med cert / Referral', (n.mc || {}).rem || (n.sent || {}).mc || (n.ref || {}).why || (n.sent || {}).ref], ['ape', 'APE form', n.ape && (n.ape.cls || (n.sent || {}).ape)], ['pf', 'Finish', v.status === 'done']];
  return head + vt + `<div class="st">${T.map(([k, l, dot]) => `<button data-act="tab" data-t="${k}" class="${S.tab === k ? 'on' : ''}">${l}${dot ? '<span class="dot"></span>' : ''}</button>`).join('')}</div>` + (P[S.tab] || P.soap)(n, v);
};
const labHHState = () => { const q = S.labQ; return q && q.labRef ? `<div class="okn">The secretary sent this to HappyHearts reception on ${esc(fdate(q.labSentAt) + ' ' + String(q.labSentAt || '').slice(11))}. Lab results show in the Lab results tab once released.</div>` : '<small class="mute">Not sent to HappyHearts yet. The secretary does this when the patient confirms it will be done here.</small>'; };
const qChip = x => !x ? '' : x === 'new' ? '<span class="chip warn">In print queue</span>' : '<span class="chip ok">Printed</span>';
const sentState = (n, k) => (n.sent || {})[k] ? '<span class="chip warn">Sent to print queue</span>' : '';
const dlState = (n, k) => (n.dl || {})[k] ? `<span class="chip ok">Downloaded ${esc(String(n.dl[k]).slice(11))}</span>` : '';
const sendBar = (k, n, label) => `<div class="acts" style="margin-top:14px"><button class="btn pri" data-act="send" data-k="${k}">${(n.sent || {})[k] ? 'Send again / update' : 'Send to print queue'}</button>${isDoc() ? `<button class="btn" data-act="dl-pdf" data-kind="${k}" title="For an online consult: download the PDF and send it to the patient (no printing needed)">⬇ Download PDF</button>` : `<button class="btn" data-act="preview-here" data-kind="${k}">Print here</button>`}${sentState(n, k)}${dlState(n, k)}</div><small class="mute">${label}${isDoc() ? ' Online consult: use <b>Download PDF</b> and send it to the patient.' : ''}</small>`;
const prevCard = (k, n, title) => `<div class="sticky"><div class="card"><div class="head" style="margin:0 0 10px"><h2>${title}</h2><small class="mute">${k === 'ape' ? 'one A4 page' : 'same design for all doctors'}</small></div><div class="prev" id="livePrev" data-k="${k}">${sheetsHtml(sheetData(k, n, S.visit), k === 'ape' ? 'A4' : 'A5')}</div></div></div>`;
const autoPlanBox = n => { const t = autoPlan(n); return `<div class="autoplan">${t ? `<pre>${esc(t)}</pre>` : '<span class="mute">Labs, medicines and the follow-up date appear here by themselves once you fill in the Lab &amp; imaging and Prescription tabs.</span>'}</div>`; };
const gb = b => (b / 1073741824).toFixed(b < 1073741824 ? 2 : 1) + ' GB';
const drvHtml = d => { const pct = d.limit ? Math.round(d.used / d.limit * 100) : 0; return `<div class="meter"><i style="width:${Math.min(100, pct)}%;background:${pct >= 85 ? 'var(--red)' : pct >= 70 ? 'var(--warn)' : 'var(--ok, #15803d)'}"></i></div><p style="margin:6px 0 10px"><b>${gb(d.used)}</b> used of ${d.limit ? gb(d.limit) : 'unlimited'} (${pct}%)${pct >= 85 ? ' · <b style="color:var(--red)">almost full: buy more storage or move old files</b>' : ''}${d.emr != null ? ` · EMR uploads: ${gb(d.emr)}` : ''}</p>`; };
const P = {};
P.soap = n => {
  const fld = (k, ph) => `<textarea data-f="${k}" placeholder="${ph}">${esc(n[k])}</textarea>`;
  const last = S.hist.filter(x => x.id !== n.id && x.date <= n.date).slice(-1)[0];
  return `<div class="split"><div class="card">
  <div class="soap"><b>S</b><div><h3>Subjective</h3><small class="mute">Chief complaint, history of present illness</small>${fld('s', 'e.g. Headache and nape pain for 3 days, no chest pain…')}</div></div>
  <div class="soap"><b>O</b><div><h3>Objective</h3><small class="mute">Vitals from the secretary (you can correct them), then your exam</small><div class="vit" style="margin:8px 0">${VIT.map(([k, l, ph]) => `<label class="f">${l}<input data-vv="${k}" value="${esc((n.vitals || {})[k])}" placeholder="${ph}" inputmode="decimal"></label>`).join('')}</div>${fld('o', 'Physical exam findings')}</div></div>
  <div class="soap"><b>A</b><div><h3>Assessment</h3><small class="mute">Diagnosis. This also fills the medical certificate.</small><textarea data-f="a" style="min-height:52px" placeholder="e.g. Hypertension, stage 2">${esc(n.a)}</textarea></div></div>
  <div class="soap"><b>P</b><div><h3>Plan</h3>${autoPlanBox(n)}${fld('p', 'Advice, diet, other plans (the labs, meds and follow-up above fill in by themselves)')}<div class="acts" style="margin-top:8px"><button class="btn sm" data-act="tab" data-t="lab">Request lab / imaging →</button><button class="btn sm" data-act="tab" data-t="rx">Prescribe →</button><button class="btn sm" data-act="tab" data-t="mc">Medical certificate →</button><button class="btn sm" data-act="tab" data-t="ape">APE form →</button><button class="btn sm" data-act="tab" data-t="pf">Finish →</button></div></div></div></div>
  <div class="sticky">${last ? `<div class="card"><h2>Last visit · ${fdate(last.date)}</h2><div class="hist"><small class="mute">Assessment</small><div><b>${esc(last.a || '–')}</b></div></div><div class="hist"><small class="mute">Vitals</small><div>${vmini(last.vitals)}</div></div><div class="hist"><small class="mute">Meds</small><div>${(last.rx || []).filter(r => r.g).map(r => esc(r.g + ' ' + r.f + ' — ' + r.s)).join('<br>') || '–'}</div></div>${(last.labs || []).length || last.labOther ? `<div class="hist"><small class="mute">Labs requested</small><div>${esc((last.labs || []).concat(last.labOther ? [last.labOther] : []).join(', '))}</div></div>` : ''}</div>` : '<div class="card"><h2>First visit</h2><p class="mute" style="margin:0">No earlier visits with you yet.</p></div>'}</div></div>`;
};
/* last visit's medicines: tick the ones to repeat (maintenance meds), untick the rest, then copy */
const medKey = r => (String(r.g || '').trim() + '|' + String(r.f || '').trim()).toLowerCase();
const rxLast = n => S.hist.filter(x => x.id !== n.id && x.date <= (n.date || today()) && (x.rx || []).some(r => r.g)).slice(-1)[0];
const rxCopyCard = n => {
  const last = rxLast(n); if (!last || S.rxCopyHide === n.id) return '';
  const have = new Set((n.rx || []).filter(r => r.g).map(medKey)), L = last.rx.filter(r => String(r.g || '').trim());
  if (L.every(r => have.has(medKey(r)))) return '';   /* all already in this Rx */
  const off = S.rxOff || (S.rxOff = {}), on = L.filter((r, i) => !have.has(medKey(r)) && !off[i]).length;
  return `<div class="card rxcopy"><div class="head" style="margin:0 0 6px"><h2 style="margin:0">Last visit's medicines · ${esc(fdate(last.date))}</h2><div class="acts"><button class="btn sm pri" data-act="rx-copy"${on ? '' : ' disabled'}>Copy checked (${on})</button><button class="btn sm ghost" data-act="rx-copy-hide" title="Hide">✕</button></div></div>
  ${L.map((r, i) => { const inRx = have.has(medKey(r)); return `<label class="rxc${inRx ? ' in' : ''}"><input type="checkbox" data-rxoff="${i}"${inRx ? ' disabled checked' : off[i] ? '' : ' checked'}><span><b>${esc(r.g)}</b>${r.b ? ' (' + esc(r.b) + ')' : ''} ${esc(r.f)}</span><span class="mute">${r.q ? '#' + esc(r.q) : ''}</span><span class="mute">${esc(r.s)}</span>${inRx ? '<span class="chip ok">in this Rx</span>' : ''}</label>`; }).join('')}
  <small class="mute">Untick what you do not want to repeat, then Copy. You can still remove any line below.</small></div>`;
};
/* My medicines: medicines a doctor typed that are not in the built-in list are kept on the doctor's profile, ready to pick next time */
const myMeds = () => (S.me && S.me.meds) || [];
const drugList = () => { const own = myMeds().map(m => [m.g, m.f]); const seen = new Set(); return own.concat(DRUGS.map(d => [d[0], d[1]])).filter(x => { const k = String(x[0]).toLowerCase(); return x[0] && !seen.has(k) && seen.add(k); }); };
function drugsDl() { let dl = $('#drugs'); if (!dl) { dl = document.createElement('datalist'); dl.id = 'drugs'; document.body.appendChild(dl); } dl.innerHTML = drugList().map(d => `<option value="${esc(d[0])}">${esc(d[1] || '')}</option>`).join(''); }
function keepMed(r) {
  if (!isDoc() || !r || !String(r.g || '').trim() || !String(r.f || '').trim()) return;
  const k = medKey(r), L = myMeds().slice();
  if (L.some(m => medKey(m) === k)) return;
  if (DRUGS.some(d => (d[0] + '|' + d[1]).toLowerCase() === k)) return;   /* already in the built-in list */
  L.unshift({ g: String(r.g).trim(), b: String(r.b || '').trim(), f: String(r.f).trim(), q: String(r.q || '').trim(), s: String(r.s || '').trim(), n: 0, added: today() });
  S.me.meds = L.slice(0, 400); (S.newMeds = S.newMeds || new Set()).add(k);
  db.set('staff', S.me.id, { meds: S.me.meds }).catch(fail); drugsDl();
}
function useMeds(rx) { if (!isDoc()) return; const L = myMeds().slice(); let ch = 0; (rx || []).forEach(r => { const m = L.find(x => medKey(x) === medKey(r)); if (m) { m.n = (m.n || 0) + 1; ch++; } }); if (ch) { S.me.meds = L; db.set('staff', S.me.id, { meds: L }).catch(() => {}); } }
P.rx = n => {
  return `<div class="split"><div>${rxCopyCard(n)}<div class="card"><div class="head" style="margin:0 0 10px"><h2>Medicines</h2><div class="acts">${rxLast(n) && S.rxCopyHide === n.id ? '<button class="btn sm" data-act="rx-copy-show">Last visit\'s medicines</button>' : ''}<button class="btn sm pri" data-act="rx-add">+ Add medicine</button></div></div>
  <div id="rxlist">${rxRows(n)}</div><small class="mute">Type a generic name; common ones and your saved medicines fill in the dose you can edit. A new medicine is saved to <b>My medicines</b> (My Rx &amp; e-signature) once its strength is typed.</small>
  <label class="f" style="margin-top:12px">Note on Rx (optional)<textarea data-f="rxNote" placeholder="e.g. Low-salt diet. Bring this Rx on follow-up.">${esc(n.rxNote)}</textarea></label>
  ${S.rxo ? '' : `<label class="f" style="margin-top:10px;max-width:220px">Follow-up date<input type="date" data-f="fu" value="${esc(n.fu)}"></label>`}
  ${S.rxo ? rxoBar('rx', n) : sendBar('rx', n, 'The secretary sees it at once in her Print queue.')}</div></div>${prevCard('rx', n, 'Rx preview')}</div>`;
};
function rxRows(n) { return (n.rx || []).map((r, i) => `<div class="rxwrap"><div class="rxrow"><input data-rx="${i}" data-k="g" list="drugs" value="${esc(r.g)}" placeholder="Generic name" aria-label="Generic name"><input data-rx="${i}" data-k="b" value="${esc(r.b)}" placeholder="Brand (optional)" aria-label="Brand"><input data-rx="${i}" data-k="f" value="${esc(r.f)}" placeholder="Strength / form" aria-label="Strength and form"><input data-rx="${i}" data-k="q" value="${esc(r.q)}" placeholder="Qty" aria-label="Quantity" inputmode="numeric"><button class="btn sm" data-act="rx-del" data-i="${i}" aria-label="Remove">✕</button><input class="sig" data-rx="${i}" data-k="s" value="${esc(r.s)}" placeholder="Sig: how to take it" aria-label="Sig"></div>${S.newMeds && S.newMeds.has(medKey(r)) ? '<div class="rxnew">＋ saved to My medicines</div>' : ''}${isS2(r.g) ? '<div class="note">Regulated drug: write this on the DOH special prescription form. It is left off the regular Rx.</div>' : ''}</div>`).join('') || '<div class="empty">No medicines yet.</div>'; }
P.lab = n => {
  loadCat();
  const sel = n.labs || [], ck = it => `<label class="ck"><input type="checkbox" data-lab="${esc(it.name)}"${sel.includes(it.name) ? ' checked' : ''}> ${esc(it.name)}</label>`;   /* test names only: doctors see this */
  const pk = CAT.filter(x => x.pkg && !NOT_PKG.test(x.name)).sort((a, b) => (/^chem/i.test(b.name) - /^chem/i.test(a.name)) || a.name.localeCompare(b.name, undefined, { numeric: true })),   /* chem packages first */ bl = basicItems(BASIC_LAB, 'Lab'), bi = basicItems(BASIC_IMG, 'Procedure');
  const shown = new Set([...pk, ...bl, ...bi].map(x => x.name)), extra = sel.filter(x => !shown.has(x));
  return `<div class="split"><div class="card"><h2>Lab &amp; imaging to request</h2>
  <div class="labq"><input id="labQ" placeholder="Search all tests and imaging (e.g. TSH, KUB, thyroid ultrasound)" autocomplete="off" aria-label="Search tests and imaging"><div id="labRes"></div></div>
  ${extra.length ? `<div class="labsel"><h3>Also requested</h3>${extra.map(x => `<span class="chip">${esc(x)}<button class="cx" data-act="lab-rm" data-name="${esc(x)}" aria-label="Remove ${esc(x)}">✕</button></span>`).join('')}</div>` : ''}
  ${pk.length ? `<div class="labs"><h3>Packages</h3>${pk.map(ck).join('')}</div>` : ''}
  <div class="labs"><h3>Laboratory</h3>${bl.map(ck).join('')}</div>
  <div class="labs"><h3>Imaging &amp; ECG</h3>${bi.map(ck).join('')}</div>
  ${CAT.length ? '' : `<small class="mute">HappyHearts Main's list of tests is not loaded yet${navigator.onLine ? '' : ' (no internet)'}. Search works once it loads.</small>`}
  <label class="f" style="margin-top:10px">Others not in the list (typed)<input data-f="labOther" value="${esc(n.labOther)}" placeholder="e.g. a test done only outside"></label>
  ${S.rxo ? `<div class="sec">PRINTED ONLY</div><small class="mute">Not sent to HappyHearts Main or the Lab. If the tests are done here, the secretary encodes them in Main as usual.</small>${rxoBar('lab', n)}` : `<div class="sec">HAPPYHEARTS</div>
  <div id="labHHstate">${labHHState()}</div>
  ${sendBar('lab', n, 'Prints the request. If the patient will have it done at HappyHearts, the secretary sends it to reception from her print queue. Reception collects payment, and Main sends the lab tests to the Lab.')}`}</div>${prevCard('lab', n, 'Request preview')}</div>`;
};
const labResHtmlQ = q => { const l = catSearch(q), sel = (S.note && S.note.labs) || [];
  return !String(q || '').trim() ? '' : l.length ? `<div class="lres">${l.map((x, i) => `<button class="${i === 0 ? 'top' : ''}" data-act="lab-add" data-name="${esc(x.name)}"${sel.includes(x.name) ? ' disabled' : ''}><b>${esc(x.name)}</b><small class="mute">${x.pkg ? 'Package' : x.type === 'Procedure' ? 'Imaging' : 'Lab'}${sel.includes(x.name) ? ' · added' : ''}</small></button>`).join('')}</div>` : `<div class="lres"><div class="mute" style="padding:8px">${CAT.length ? 'Not in the HappyHearts list. Type it under "Others not in the list".' : 'List not loaded yet.'}</div></div>`; };
/* ---------- Results: Laboratory · Imaging (X-ray / ultrasound) · Cardio (ECG / 2D echo) · Other labs ---------- */
const IKIND = { xray: ['X-ray', '#1d4ed8'], utz: ['Ultrasound', '#0f766e'], ecg: ['ECG', '#b42318'], echo: ['2D Echo', '#7a2e8e'] };
const ikOf = m => IKIND[m.kind] ? m.kind : /echo/i.test(m.exam) ? 'echo' : /\becg\b|\bekg\b/i.test(m.exam) ? 'ecg' : /ultrasound|utz/i.test(m.exam) ? 'utz' : 'xray';
const ktag = k => `<span class="itag" style="color:${IKIND[k][1]};border-color:${IKIND[k][1]}44;background:${IKIND[k][1]}12">${IKIND[k][0]}</span>`;
/* same rules as the printed report: "Liver:" bold, a line in CAPITALS = bold heading */
const fmtFind = t => String(t || '').split('\n').map(l => { const s = l.trim(); let m;
  if (!s) return '<div style="height:6px"></div>';
  if (/^[A-Z0-9 ,&\/()\-]{3,60}:?$/.test(s) && /[A-Z]/.test(s)) return `<div style="font-weight:700;margin-top:6px">${esc(s)}</div>`;
  if ((m = /^([^:]{1,40}):\s*(.*)$/.exec(s))) return `<div><b>${esc(m[1])}:</b> ${esc(m[2])}</div>`;
  return `<div>${esc(s)}</div>`; }).join('');
function resultsCounts() {
  const R = S.labRes, c = { lab: 0, img: 0, cardio: 0, other: (S.scans || []).length };
  ((R && R.list) || []).forEach(x => { if ((x.results || []).length || (x.pending || []).length) c.lab++; [...(x.imaging || []), ...(x.pendingImg || [])].forEach(m => { const k = ikOf(m); c[k === 'ecg' || k === 'echo' ? 'cardio' : 'img']++; }); });
  return c;
}
function imgCards(grp) {
  const R = S.labRes; if (!R) return '<div class="empty">Loading…</div>';
  if (R.loading) return '<div class="empty">Loading HappyHearts results…</div>';
  if (R.err) return `<div class="note">${esc(R.err)}</div>`;
  const inG = m => { const k = ikOf(m); return (k === 'ecg' || k === 'echo') === (grp === 'cardio'); };
  const out = [];
  R.list.forEach(x => {
    (x.imaging || []).filter(inG).forEach(m => { const k = ikOf(m), ecg = k === 'ecg';
      out.push(`<div class="imr"><div class="ih">${ktag(k)}<b>${esc(m.exam)}</b><span class="who">${m.by ? esc(m.by) + ' · ' : ''}${esc(fdate(m.date || x.date))}</span><span class="grow"></span><button class="btn sm" data-act="lab-pdf" data-ref="${esc(x.ref)}" data-vid="${esc(x.vid || '')}" data-img="${esc(m.id)}">Open report</button></div>` +
        (m.findings || m.impression ? `<div class="ib">${ecg || !m.findings ? '' : `<div class="lbl">FINDINGS</div>${fmtFind(m.findings)}<div class="imp">`}<div class="lbl">${ecg ? 'INTERPRETATION' : 'IMPRESSION'}</div>${String(m.impression || '').split('\n').map(l => `<div>${esc(l)}</div>`).join('')}${ecg ? '<div class="mute" style="font-size:12px;margin-top:6px">The original ECG tracing is kept at the clinic.</div>' : m.findings ? '</div>' : ''}</div>` : `<div class="ib mute" style="font-size:13px">${grp === 'cardio' ? 'Uploaded report' : 'Radiologist\'s report'} (PDF) · press Open report</div>`) + '</div>'); });
    (x.pendingImg || []).filter(inG).forEach(m => { const k = ikOf(m); out.push(`<div class="imr"><div class="ih">${ktag(k)}<b>${esc(m.exam)}</b><span class="who">Requested ${esc(fdate(x.date))}</span><span class="grow"></span><span class="chip warn">⏳ Waiting for the ${grp === 'cardio' ? 'cardiologist' : 'radiologist'}</span></div></div>`); });
  });
  return out.join('') || `<div class="empty">No HappyHearts ${grp === 'cardio' ? 'ECG or 2D echo' : 'X-ray or ultrasound'} results for this patient yet.</div>`;
}
function labOnlyHtml() {
  const R = S.labRes; if (!R) return '<div class="empty">Loading…</div>';
  if (R.loading) return '<div class="empty">Loading HappyHearts results…</div>';
  if (R.err) return `<div class="note">${esc(R.err)}</div>`;
  const L = R.list.filter(x => (x.results || []).length || (x.pending || []).length);
  if (!L.length) return '<div class="empty">No HappyHearts Lab results for this patient yet.</div>';
  return L.map(x => `<div class="hist"><b>${esc(fdate(x.date))}</b> · <span class="chip${x.status === 'Released' ? ' ok' : ' warn'}">${esc(x.status)}</span>${x.pending && x.pending.length ? ` <small class="mute">pending: ${esc(x.pending.join(', '))}</small>` : ''}
    ${(x.results || []).map(g => `<div style="margin-top:6px"><b>${esc(g.name)}</b><table class="tbl" style="font-size:13px">${g.rows.map(r => `<tr><td>${esc(r.n)}</td><td style="text-align:right;${r.flag ? 'color:var(--red);font-weight:700' : ''}">${esc(r.v)} ${esc(r.u || '')}${r.flag ? ' ' + r.flag : ''}${r.cv ? ` <span class="mute">(${esc(r.cv)} ${esc(r.cu || '')})</span>` : ''}</td><td class="mute" style="text-align:right">${esc(r.ref || '')}</td></tr>`).join('')}</table></div>`).join('')}
    ${x.hasPdf ? `<button class="btn sm" data-act="lab-pdf" data-ref="${esc(x.ref)}" data-vid="${esc(x.vid || '')}" style="margin-top:6px">Open PDF result</button>` : ''}</div>`).join('');
}
P.scan = n => { const t = S.rtab || 'lab', c = resultsCounts(), seg = (k, l) => `<button class="${t === k ? 'on' : ''}" data-act="rtab" data-r="${k}">${l}<i>${c[k]}</i></button>`;
  return `<div class="card"><div class="head" style="margin:0 0 6px"><div><h2>Results</h2><small class="mute">HappyHearts Lab, X-ray, ultrasound and cardio results of this patient, newest first.</small></div><a class="btn" href="${esc(S.links.url || LAB_URL)}" target="_blank" rel="noopener">Open HappyHearts Lab ↗</a></div>
  <div class="rseg">${seg('lab', 'Laboratory')}${seg('img', 'Imaging · X-ray / Ultrasound')}${seg('cardio', 'Cardio · ECG / 2D Echo')}${seg('other', 'Other labs (uploaded / typed)')}</div>
  <div id="hhres">${t === 'lab' ? labOnlyHtml() : t === 'img' ? imgCards('img') : t === 'cardio' ? imgCards('cardio') : ''}</div>
  ${t !== 'other' ? '<button class="btn sm ghost" data-act="lab-results" style="margin-top:10px">↻ Refresh</button>' : `<div class="sec">SCAN OR UPLOAD</div><div class="drop"><div class="fg" style="text-align:left"><label class="f">From<select id="scSrc"><option value="other">Other laboratory / hospital</option><option value="hh">HappyHearts Lab</option></select></label><label class="f">What test? (optional)<input id="scTest" placeholder="e.g. CBC, Lipid profile, Chest X-ray"></label><label class="f">Result date<input id="scDate" type="date" value="${today()}"></label></div>
  <div class="acts" style="margin-top:12px;justify-content:center"><label class="btn pri">Scan or upload photo / PDF<input type="file" id="scFile" accept="image/*,application/pdf" multiple hidden></label><button class="btn" data-act="type-res">Type the results</button></div><div class="mute" style="font-size:13px;margin-top:6px">Uploads are saved in the clinic's Google Drive (needs internet; photos are made smaller, PDFs up to 5 MB); you see a preview first. Typed results are saved with this patient's record.</div></div>
  <div class="sec">THIS PATIENT'S RESULTS FROM OTHER LABS (UPLOADED / TYPED)</div>${scanGrid(S.scans, true)}`}</div>`; };
/* "Electronically signed and released …" note added to X-ray / ultrasound / ECG / 2D echo reports when opened */
function pdfLib() { if (window.PDFLib) return Promise.resolve(window.PDFLib); return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js'; s.onload = () => res(window.PDFLib); s.onerror = () => rej(new Error('Could not load the PDF tool.')); document.head.appendChild(s); }); }
/* the uploaded report drawn as pictures inside the card (pdf.js, loaded only when needed) */
function pdfJs() { if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib); return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/legacy/build/pdf.min.js'; s.onload = () => { try { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/legacy/build/pdf.worker.min.js'; } catch (e) { } res(window.pdfjsLib); }; s.onerror = () => rej(new Error('Could not load the PDF viewer. Use Open report.')); document.head.appendChild(s); }); }
async function pdfPages(el, b64) {
  if (!el) return; const L = await pdfJs(), bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const doc = await L.getDocument({ data: u8 }).promise; el.innerHTML = '';
  for (let n = 1; n <= Math.min(doc.numPages, 4); n++) { const pg = await doc.getPage(n), w = Math.min(el.clientWidth || 700, 820), vp0 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: w / vp0.width * (window.devicePixelRatio || 1) });
    const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; c.style.cssText = 'width:100%;max-width:820px;display:block;margin:0 auto 8px;border:1px solid var(--line);border-radius:6px;background:#fff'; el.appendChild(c);
    await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; }
}
async function stampFoot(b64, text) {
  if (!text) return b64;
  try {
    const L = await pdfLib(), bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const doc = await L.PDFDocument.load(u8, { ignoreEncryption: true }), f = await doc.embedFont(L.StandardFonts.Helvetica), t = String(text).replace(/[^\x20-\x7E -ÿ]/g, '');
    doc.getPages().forEach(pg => { const sz = pg.getSize(); let z = 7; while (z > 4.5 && f.widthOfTextAtSize(t, z) > sz.width - 40) z -= 0.25; const w = f.widthOfTextAtSize(t, z);
      pg.drawRectangle({ x: (sz.width - w) / 2 - 4, y: 7, width: w + 8, height: z + 5, color: L.rgb(1, 1, 1), opacity: 0.85 }); pg.drawText(t, { x: (sz.width - w) / 2, y: 9.5, size: z, font: f, color: L.rgb(0.33, 0.33, 0.33) }); });
    const out = await doc.save(); let s = ''; for (let i = 0; i < out.length; i += 0x8000) s += String.fromCharCode.apply(null, out.subarray(i, i + 0x8000)); return btoa(s);
  } catch (e) { return b64; }
}
const mcSeg = n => { const md = S.mcMode || ((n.ref || {}).why && !(n.mc || {}).rem ? 'ref' : 'mc'); return `<div class="seg mcseg"><button data-act="mcmode" data-m="mc" class="${md === 'mc' ? 'on' : ''}">Medical certificate</button><button data-act="mcmode" data-m="ref" class="${md === 'ref' ? 'on' : ''}">Referral letter</button></div>`; };
/* referral letter: same paper as the Rx and the medical certificate. The opening sentence fills in the patient's name, age and address and can be edited. */
const refFill = (tpl, v) => String(tpl || REF_OPEN).replace(/\{name\}/g, (v.pfull || v.pname || '')).replace(/\{age\}/g, String(age(v.pbday))).replace(/\{address\}/g, v.paddr || (S.pat && S.pat.addr) || '________');
const refOpen = (n, v) => (n.ref && n.ref.open != null) ? n.ref.open : refFill(S.me && S.me.refOpen, v);
const refDx = n => n.ref && n.ref.dx != null ? n.ref.dx : n.a;
P.ref = n => { const r = n.ref || {}, v = S.visit;
  return `<div class="split"><div class="card">${mcSeg(n)}<div class="head" style="margin:0 0 10px"><h2>Referral letter</h2>${n.refNo ? `<span class="chip ok">No. ${esc(n.refNo)}</span>` : '<span class="chip">Number given when sent, printed or downloaded</span>'}</div>
  <label class="f">Refer to<input data-rf="to" value="${esc(r.to)}" placeholder="e.g. Dr. Jose Ramos · ENT – Head and Neck Surgery"></label>
  <label class="f" style="margin-top:10px">Hospital / clinic (optional)<input data-rf="hosp" value="${esc(r.hosp)}" placeholder="e.g. Batangas Medical Center"></label>
  <label class="f" style="margin-top:10px">Opening text (you can edit this)<textarea data-rf="open" style="min-height:70px">${esc(refOpen(n, v))}</textarea></label>
  <div class="acts" style="margin-top:4px"><small class="mute">Name, age and address are filled in for you.</small>${r.open != null ? '<button class="btn sm ghost" data-act="ref-reset">↺ Use default</button>' : ''}<button class="btn sm ghost" data-act="ref-savedef">Save as my default wording</button></div>
  <label class="f" style="margin-top:10px">Diagnosis / impression ${r.dx == null ? '<span class="chip ok" style="align-self:start">Linked to SOAP assessment</span>' : '<span class="acts"><span class="chip warn">Edited for this letter</span><button class="btn sm ghost" data-act="ref-relink">Use SOAP diagnosis again</button></span>'}<textarea data-rf="dx">${esc(refDx(n))}</textarea></label>
  <label class="f" style="margin-top:10px">Reason for referral<textarea data-rf="why" placeholder="e.g. For further evaluation and management">${esc(r.why)}</textarea></label>
  <label class="f" style="margin-top:10px">Remarks (optional)<textarea data-rf="rem" placeholder="e.g. medicines given, results attached">${esc(r.rem)}</textarea></label>
  ${sendBar('ref', n, 'Same design as the Rx and the medical certificate. The patient number is not printed.')}</div>${prevCard('ref', n, 'Letter preview')}</div>`; };
P.mc = n => { if ((S.mcMode || ((n.ref || {}).why && !(n.mc || {}).rem ? 'ref' : 'mc')) === 'ref') return P.ref(n); const m = n.mc || {}, f = m.fit || {}, ckb = (k, l) => `<label class="ck"><input type="checkbox" data-mcck="${k}"${f[k] ? ' checked' : ''}> ${l}</label>`;
  return `<div class="split"><div class="card">${mcSeg(n)}<div class="head" style="margin:0 0 10px"><h2>Medical certificate</h2>${n.mcNo ? `<span class="chip ok">No. ${esc(n.mcNo)}</span>` : '<span class="chip">Number given when sent, printed or downloaded</span>'}</div>
  <label class="f">Seen due to<input data-mc="due" value="${esc(m.due)}" placeholder="e.g. fever and cough for 2 days / annual check-up"></label>
  <label class="f" style="margin-top:10px">Diagnosis ${m.dx == null ? '<span class="chip ok" style="align-self:start">Linked to SOAP assessment</span>' : '<span class="acts"><span class="chip warn">Edited for this certificate</span><button class="btn sm ghost" data-act="mc-relink">Use SOAP diagnosis again</button></span>'}<textarea data-mc="dx">${esc(mcDx(n))}</textarea></label>
  <label class="f" style="margin-top:10px">Remarks / recommendations<textarea data-mc="rem" placeholder="Optional. Each line prints on its own ruled line; blank lines stay for handwriting.">${esc(m.rem)}</textarea></label>
  <label class="f" style="margin-top:10px">Issued upon the request of the patient for<input data-mc="purpose" value="${esc(m.purpose)}" placeholder="e.g. employment, school, insurance (blank = whatever purpose it may serve)"></label>
  <div class="sec">RECOMMENDATION</div>
  ${ckb('work', 'Fit to work')}${ckb('cls', 'May return to class')}
  <div class="acts">${ckb('fitOn', 'Physically fit for')}<input data-mc="fit.fitFor" value="${esc(f.fitFor)}" placeholder="e.g. swimming, travel" style="max-width:240px"></div>
  <div class="acts">${ckb('restOn', 'Advised rest for')}<input data-mc="fit.rest" value="${esc(f.rest)}" placeholder="3" style="max-width:80px" inputmode="numeric"> days</div>
  <div class="acts">${ckb('refOn', 'Referred to')}<input data-mc="fit.ref" value="${esc(f.ref)}" placeholder="Leave blank to print a line" style="max-width:240px"></div>
  ${sendBar('mc', n, 'Same design as the Rx: HappyHearts logo on top, your name and signature at the bottom.')}</div>${prevCard('mc', n, 'Certificate preview')}</div>`; };
/* APE / pre-employment exam: tabs in the same order as the printed form */
P.ape = n => {
  const A = n.ape || {}, vt = n.vitals || {}, t = (p, l, ph, w) => `<label class="f"${w ? ` style="max-width:${w}"` : ''}>${l}<input data-ape="${p}" value="${esc(getP(A, p))}" placeholder="${ph || ''}"></label>`;
  const radio = (p, v, l) => `<label class="ck" style="display:inline-flex;margin-right:14px"><input type="radio" name="${p}" data-aperad="${p}" value="${v}"${getP(A, p) === v ? ' checked' : ''}> ${l}</label>`;
  const box = (p, l) => `<label class="ck" style="display:inline-flex;margin-right:14px"><input type="checkbox" data-apeck="${p}"${getP(A, p) ? ' checked' : ''}> ${l}</label>`;
  return `<div class="split"><div>
  <div class="card"><h2>Purpose &amp; company</h2>
    <div>${radio('purpose', 'APE', 'A.P.E. / A.M.E.')}${radio('purpose', 'PRE', 'Pre-employment')}${radio('purpose', 'OTH', 'Others')}</div>
    <div class="fg" style="margin-top:8px">${A.purpose === 'OTH' ? t('purposeOther', 'Other purpose') : ''}${t('company', 'Company name')}${t('position', 'Position')}
    <label class="f">Civil status<select data-ape="civil">${['', 'Single', 'Married', 'Widowed', 'Separated'].map(x => `<option${A.civil === x ? ' selected' : ''}>${x}</option>`).join('')}</select></label>${t('pob', 'Place of birth')}${t('nat', 'Nationality', 'Filipino')}</div>
    <small class="mute">Name, birthday, address and contact come from the patient record.</small></div>
  <div class="card"><h2>I. Medical history</h2>
    <div class="sec">PAST MEDICAL HISTORY</div><div>${APE_PMH.map(x => `<label class="ck" style="display:inline-flex;margin-right:14px"><input type="checkbox" data-apepmh="${esc(x)}"${(A.pmh || []).includes(x) ? ' checked' : ''}> ${x}</label>`).join('')}</div>${t('pmhOther', 'Other')}
    <div class="sec">COVID-19 VACCINE</div><div class="fg">${t('covid.brand', 'Brand')}<label class="f">1st dose<input type="date" data-ape="covid.d1" value="${esc(getP(A, 'covid.d1'))}"></label><label class="f">2nd dose<input type="date" data-ape="covid.d2" value="${esc(getP(A, 'covid.d2'))}"></label><label class="f">Booster<input type="date" data-ape="covid.b" value="${esc(getP(A, 'covid.b'))}"></label>${t('covid.oth', 'Others')}</div>
    <div class="sec">MAINTENANCE MEDICATION</div><div>${radio('maint', 'Y', 'Yes')}${radio('maint', 'N', 'No')}</div>${A.maint === 'Y' ? t('maintSpec', 'Specify', 'e.g. Amlodipine 5 mg once a day') : ''}
    <div class="sec">PERSONAL &amp; SOCIAL HISTORY</div><div>${box('smoker', 'Smoker')}${box('alcohol', 'Alcoholic beverage drinker')}</div>${t('social', 'Others')}
    <div class="sec">FAMILY HISTORY</div>${t('fam', '', 'e.g. Hypertension (father), Diabetes (mother)')}</div>
  <div class="card"><h2>II. Physical examination</h2>
    <div class="vit">${VIT.filter(([k]) => k !== 'wt').map(([k, l, ph]) => `<label class="f">${l}<input data-vv="${k}" value="${esc(vt[k])}" placeholder="${ph}" inputmode="decimal"></label>`).join('')}
    <label class="f">Height<input data-vv="ht" value="${esc(vt.ht)}" placeholder="cm" inputmode="decimal"></label><label class="f">Weight<input data-vv="wt" value="${esc(vt.wt)}" placeholder="kg" inputmode="decimal"></label><label class="f">BMI<input id="apeBmi" disabled value="${bmiOf(vt)}"></label>
    ${t('va.r', 'Visual acuity R', '20/20')}${t('va.l', 'Visual acuity L', '20/20')}</div>
    <div class="head" style="margin:14px 0 6px"><div class="sec" style="margin:0">BY SYSTEM</div><button class="btn sm" data-act="ape-allnormal">Mark all normal</button></div>
    ${APE_SYS.map(([k, l]) => { const x = (A.sys || {})[k] || {}; return `<div class="row" style="padding:6px 0"><span style="min-width:190px">${l}</span><span class="acts"><label class="ck"><input type="radio" name="sys-${k}" data-aperad="sys.${k}.s" value="N"${x.s === 'N' ? ' checked' : ''}> Normal</label><label class="ck"><input type="radio" name="sys-${k}" data-aperad="sys.${k}.s" value="A"${x.s === 'A' ? ' checked' : ''}> Abnormal</label></span><input data-ape="sys.${k}.f" value="${esc(x.f)}" placeholder="Findings" style="flex:1;min-width:160px"></div>`; }).join('')}</div>
  <div class="card"><div class="head" style="margin:0 0 6px"><h2>III. Diagnostic examination</h2><button class="btn sm" data-act="ape-fill">Fill from HappyHearts Lab results</button></div>
    ${APE_DX.map(([k, l]) => { const x = (A.dx || {})[k] || {}; return `<div class="row" style="padding:6px 0"><span style="min-width:170px">${k === 'oth' ? `<input data-ape="dx.oth.name" value="${esc(x.name)}" placeholder="Other test" style="max-width:160px">` : l}</span><input type="date" data-ape="dx.${k}.date" value="${esc(x.date)}" style="max-width:170px"><input data-ape="dx.${k}.res" value="${esc(x.res)}" placeholder="Result / interpretation" style="flex:1;min-width:160px"></div>`; }).join('')}
    ${t('pending', 'Pending / not performed tests')}
    <label class="f" style="margin-top:10px">Clinical assessment: diagnoses / significant findings ${A.assess ? '' : '<button class="btn sm ghost" data-act="ape-assess" style="align-self:start">Use SOAP assessment</button>'}<textarea data-ape="assess">${esc(A.assess)}</textarea></label></div>
  <div class="card"><h2>IV. Certification / classification</h2>
    ${APE_CLASS.map(([k, d]) => `<label class="ck" style="align-items:flex-start"><input type="radio" name="cls" data-aperad="cls" value="${k}"${A.cls === k ? ' checked' : ''}> <span><b>Class ${k}</b> · ${d}</span></label>`).join('')}
    <label class="f" style="margin-top:10px">Recommendations / treatment / referral<textarea data-ape="recom">${esc(A.recom)}</textarea></label>
    <div style="margin-top:8px">${box('release', 'Employee authorized release of the fitness assessment to the company')}</div>
    ${sendBar('ape', n, 'Prints on one A4 page. The employee signs the printed form.')}
    ${isDoc() ? '' : '<div style="margin-top:8px"><button class="btn sm ghost" data-act="ape-blank">Print a blank APE form (to fill by hand)</button></div>'}</div>
  </div>${prevCard('ape', n, 'APE form preview')}</div>`;
};
P.pf = (n, v) => `<div class="split"><div class="card"><h2>Finish consult</h2><p class="mute" style="margin-top:0">Fees are recorded by the secretary in HappyHearts Main.</p>
  <div class="sec">FOLLOW-UP</div><div class="fufin"><label class="f" style="max-width:220px;margin:0">Follow-up date<input type="date" data-f="fu" value="${esc(n.fu || '')}" min="${today()}"></label>
  <button class="btn sm${n.fu ? '' : ' pri'}" data-act="nofu">${n.fu ? 'No follow-up' : '✓ No follow-up'}</button></div>
  <small class="mute" style="display:block;margin:4px 0 12px">Same date as on the prescription. The secretary sees it in Follow-ups to remind, even without a prescription.</small>
  <div class="acts"><button class="btn pri" data-act="finish">${v.status === 'done' ? 'Save changes' : 'Finish consult'}</button>${v.status === 'done' ? '<span class="chip ok">Finished</span>' : ''}</div></div>
  <div class="card"><h2>Sent to the secretary</h2>${['rx', 'lab', 'mc'].map(k => `<div class="row"><span>${KIND[k]}</span>${sentState(n, k) || '<span class="chip">Not sent</span>'}</div>`).join('')}</div></div>`;
function pastVisit(x, num) {
  const od = x.doctorId && x.doctorId !== S.me.id ? staffById(x.doctorId) || { name: 'another doctor' } : null;
  return `${od ? `<div class="othnote">📋 Written by <b>${esc(dname(od) || 'another doctor')}</b>${od.spec ? ' · ' + esc(od.spec) : ''} on ${esc(fdate(x.date))}${x.time ? ' ' + esc(x.time) : ''}. <span class="mute">Read only: only ${esc(short(od) || 'that doctor')} can change these notes.</span></div>` : ''}<div class="split"><div class="card"><h2>Visit ${num} · ${fdate(x.date)}${od ? ` <small class="mute" style="font-family:Inter;font-weight:400">· ${esc(dname(od))}</small>` : ''}</h2>
  <div class="soap"><b>S</b><div>${br(x.s) || '–'}</div></div><div class="soap"><b>O</b><div><div class="vmini" style="margin-bottom:4px">${vmini(x.vitals)}</div>${br(x.o) || '–'}</div></div><div class="soap"><b>A</b><div><b>${br(x.a) || '–'}</b></div></div><div class="soap"><b>P</b><div>${autoPlan(x) ? `<pre class="autoplan">${esc(autoPlan(x))}</pre>` : ''}${br(x.p) || (autoPlan(x) ? '' : '–')}</div></div>
  ${(x.labs || []).length || x.labOther ? `<div class="sec">LAB &amp; IMAGING REQUESTED</div><div>${esc((x.labs || []).concat(x.labOther ? [x.labOther] : []).join(', '))}</div>` : ''}
  ${(x.mc || {}).rem ? `<div class="sec">MEDICAL CERTIFICATE</div><div>${br(x.mc.rem)}</div>` : ''}
  <div class="acts" style="margin-top:14px">${(x.rx || []).some(r => r.g) ? `<button class="btn" data-act="copy-from" data-vid="${x.id}">Copy these meds to today</button>` : ''}${od ? '' : ['rx', 'lab', 'mc'].filter(k => k === 'rx' ? (x.rx || []).some(r => r.g) : k === 'lab' ? (x.labs || []).length || x.labOther : (x.mc || {}).rem).map(k => `<button class="btn" data-act="reprint-old" data-kind="${k}" data-vid="${x.id}">Reprint ${KIND[k].toLowerCase()}</button>`).join('')}</div></div>
  <div class="card"><h2>Prescription${od ? ' <small class="mute" style="font-family:Inter;font-weight:400">by ' + esc(dname(od)) + '</small>' : ''}</h2><div class="prev">${sheetsHtml(sheetData('rx', x, S.visit, od || undefined), 'A5')}</div></div></div>`;
}
const PDF_ICON = '<svg width="44" height="54" viewBox="0 0 44 54"><path d="M4 2h26l10 10v38a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#f3efee" stroke="#a3001e" stroke-width="2"/><text x="22" y="38" font-size="11" font-family="Arial" font-weight="700" text-anchor="middle" fill="#a3001e">PDF</text></svg>';
const TXT_ICON = '<svg width="44" height="54" viewBox="0 0 44 54"><path d="M4 2h26l10 10v38a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#eef3fd" stroke="#1c2e5a" stroke-width="2"/><path d="M9 22h24M9 29h24M9 36h16" stroke="#1c2e5a" stroke-width="2.4"/></svg>';
function scanGrid(list, del) { return list.length ? `<div class="scans">${list.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(s => `<div class="scan"><button class="th" data-act="view-scan" data-sid="${s.id}" aria-label="Open ${esc(s.test || s.name)}">${s.kind === 'typed' ? TXT_ICON : s.thumb ? `<img src="${s.thumb}" alt="">` : PDF_ICON}</button><div class="meta"><b>${esc(s.test || s.name)}</b><span class="mute">${esc(fdate(s.date))}</span><span class="chip${s.src === 'hh' ? ' red' : ''}" style="justify-self:start">${s.src === 'hh' ? 'HappyHearts Lab' : 'Other lab'}</span>${del && s.vid === S.vid ? `<button class="btn sm ghost" data-act="del-scan" data-sid="${s.id}">Delete</button>` : ''}</div></div>`).join('')}</div>` : '<div class="empty">No uploaded or typed results yet.</div>'; }

V.rxset = () => {
  const d = S.me, demo = { id: 'x', date: today(), fu: '', rx: [{ g: 'Amlodipine', b: '', f: '5 mg tablet', q: '30', s: '1 tab once a day' }, { g: 'Atorvastatin', b: '', f: '40 mg tablet', q: '30', s: '1 tab at bedtime' }] };
  const dv = { pname: 'DELA CRUZ, Juan M.', pno: 'H26-000', psex: 'M', pbday: '1968-04-12', paddr: 'Cuenca, Batangas', clinicId: S.clinicId };
  const i = (k, l, ph = '') => `<label class="f">${l}<input data-ds="${k}" value="${esc(k === 'name' ? baseName(d) : k === 'titles' ? titlesOf(d) : d[k])}" placeholder="${ph}"></label>`;
  return `<div class="head"><div><h1>My Rx &amp; e-signature</h1><div class="mute">Your name and these details print at the signature of every Rx, lab request and certificate. The titles (MD, FPCP…) print on the prescription and the medical certificate. PTR prints only if you fill it in.</div></div></div>
  <div class="split"><div><div class="card"><h2>Details</h2><div class="one">${i('name', 'Name (without MD)', 'e.g. Juan A. Dela Cruz')}${i('titles', 'Titles after your name (Rx and medical certificate)', 'e.g. MD, FPCP')}${i('spec', 'Specialty', 'e.g. Internal Medicine')}${i('sub', 'Subspecialty (optional)', 'e.g. Nephrology')}</div>
  <div class="fg" style="margin-top:10px">${i('prc', 'PRC Lic. No.')}${i('ptr', 'PTR No. (optional)')}${i('s2', 'S2 No. (optional)')}</div></div>
  <div class="card"><h2>E-signature</h2>
  <div class="sigbox">${d.sig ? `<img src="${d.sig}" alt="Your signature">` : '<span class="mute">No signature yet. Papers print with a blank line for signing by hand.</span>'}</div>
  <div class="acts" style="margin-top:10px"><label class="btn pri">Upload photo of signature<input type="file" id="sigfile" accept="image/*" hidden></label><button class="btn" data-act="sig-draw">Sign on screen</button>${d.sig ? '<button class="btn ghost" data-act="sig-clear">Remove</button>' : ''}</div>
  <small class="mute">Photo: sign with a black or blue pen on plain white paper. The white background is removed automatically. On a tablet or phone, <b>Sign on screen</b> with your finger or stylus.</small></div>
  <div class="card"><h2>My PIN</h2><p class="mute" style="margin-top:0">You log in with your name and a 6-digit PIN.</p><button class="btn sm" data-act="mypin">Change my PIN</button></div>
  ${isDoc() ? `<div class="card"><h2>My medicines</h2><p class="mute" style="margin-top:0">Medicines you typed that are not in the built-in list. They show first when you type a generic name. Change a box and click outside it to save.</p>${myMeds().length ? `<table class="tbl mmtbl"><thead><tr><th>Generic name</th><th>Brand</th><th>Strength / form</th><th>Qty</th><th>Sig</th><th>Used</th><th></th></tr></thead><tbody>${myMeds().map((m, i) => `<tr>${['g', 'b', 'f', 'q', 's'].map(k => `<td><input data-mm="${i}" data-k="${k}" value="${esc(m[k] || '')}" aria-label="${k}"></td>`).join('')}<td>${m.n || 0}</td><td><button class="btn sm ghost" data-act="mm-del" data-i="${i}" style="color:var(--red)">✕</button></td></tr>`).join('')}</tbody></table>` : '<div class="empty">None yet. When you type a medicine that is not in the list, it is saved here.</div>'}</div>` : ''}</div>
  <div class="sticky"><div class="card"><h2>Live preview</h2><div class="prev" id="livePrev" data-demo="1">${sheetHtml(sheetData('rx', demo, dv), 'A5')}</div><small class="mute">Sample patient shown.</small></div></div></div>`;
};
/* signature image: make the paper transparent, keep the ink, trim the empty edges */
function cleanSig(src) {
  const W = src.width, H = src.height, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.drawImage(src, 0, 0); const im = x.getImageData(0, 0, W, H), a = im.data;
  let lum = 0, cnt = 0; for (let i = 0; i < a.length; i += 40) { lum += a[i + 3] < 20 ? 255 : (a[i] + a[i + 1] + a[i + 2]) / 3; cnt++; }
  const paper = cnt ? lum / cnt : 255, cut = Math.max(90, Math.min(200, paper - 45));
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const i = (y * W + X) * 4, L = (a[i] + a[i + 1] + a[i + 2]) / 3;
    if (a[i + 3] === 0 || L > cut) { a[i + 3] = 0; continue; }
    a[i + 3] = Math.min(255, a[i + 3] * Math.min(1, (cut - L) / 60 + .35)); if (X < x0) x0 = X; if (X > x1) x1 = X; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) throw new Error('No signature found in the picture. Try a clearer photo.');
  x.putImageData(im, 0, 0); const pd = 6; x0 = Math.max(0, x0 - pd); y0 = Math.max(0, y0 - pd); x1 = Math.min(W - 1, x1 + pd); y1 = Math.min(H - 1, y1 + pd);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, k = Math.min(1, 600 / w, 220 / h), o = document.createElement('canvas'); o.width = Math.round(w * k); o.height = Math.round(h * k);
  o.getContext('2d').drawImage(c, x0, y0, w, h, 0, 0, o.width, o.height); return o.toDataURL('image/png');
}
function sigPad() {
  modal(`<h2>Sign on screen</h2><p class="mute" style="margin-top:4px">Sign inside the box with your finger, stylus or mouse.</p><canvas id="sigpad" width="900" height="300" class="sigpad"></canvas>
  <div class="acts" style="margin-top:10px"><button class="btn pri" data-act="sig-pad-save">Use this signature</button><button class="btn" data-act="sig-pad-clear">Clear</button><button class="btn" data-act="close">Cancel</button></div>`);
  const cv = $('#sigpad'), x = cv.getContext('2d'); x.lineWidth = 4.5; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#13237a';
  let on = false; const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
  cv.onpointerdown = e => { on = true; cv.setPointerCapture(e.pointerId); const [a, b] = pt(e); x.beginPath(); x.moveTo(a, b); x.lineTo(a + .1, b + .1); x.stroke(); cv.dataset.ink = '1'; };
  cv.onpointermove = e => { if (!on) return; const [a, b] = pt(e); x.lineTo(a, b); x.stroke(); };
  cv.onpointerup = cv.onpointercancel = () => { on = false; };
}
const saveSig = (uid, url) => db.set('staff', uid, { sig: url }).then(() => { toast('E-signature saved'); if (uid === S.me.id) S.me.sig = url; render(); });
const ACCENTS = [['', 'HappyHearts red', '#a3001e'], ['purple', 'Purple', '#6d28d9'], ['blue', 'Blue', '#1d4ed8'], ['teal', 'Teal', '#0f766e'], ['green', 'Green', '#15803d'], ['pink', 'Pink', '#be185d'], ['orange', 'Orange', '#c2410c']];
const pref = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
function setPref(k, attr, v) { const r = document.documentElement; if (v && v !== 'auto') r.dataset[attr] = v; else delete r.dataset[attr]; try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} render(); }
V.settings = () => {
  const th = pref('hhTheme') || 'light', ac = pref('hhAccent');
  const opt = (v, l, d) => `<button class="thopt${th === v ? ' on' : ''}" data-act="set-theme" data-v="${v}" aria-pressed="${th === v}"><span class="thsw th-${v || 'auto'}"></span><b>${l}</b><small>${d}</small></button>`;
  return `<div class="head"><div><h1>Settings</h1><div class="mute">Display choices are saved on this device only. Printed papers always keep the HappyHearts red.</div></div></div>
  <div class="card setapps"><h2>Other HappyHearts apps</h2><p class="mute" style="margin-top:0">They open in a new tab.</p>${appLinks()}</div>
  <div class="card"><h2>Mode</h2><div class="thopts">${opt('light', 'Light', 'White background (default)')}${opt('dark', 'Dark', 'Easy on the eyes at night')}${opt('auto', 'Auto', 'Follows this device')}</div></div>
  <div class="card"><h2>Colour</h2><p class="mute" style="margin-top:0">Used for buttons, tabs and highlights.</p><div class="accs">${ACCENTS.map(([v, l, hex]) => `<button class="acc${ac === v ? ' on' : ''}" data-act="set-accent" data-v="${v}" aria-pressed="${ac === v}"><span style="background:${hex}"></span>${l}</button>`).join('')}</div></div>
  ${isDoc() ? '<div class="card"><h2>Rx details and e-signature</h2><button class="btn" data-view="rxset">Open My Rx &amp; e-signature</button></div>' : ''}
  ${DEMO ? '' : `<div class="card"><h2>Switch user</h2><p class="mute" style="margin-top:0">Logged in as <b>${esc(loginName(S.me))}</b> on this device. Log out to let someone else log in here with their name and PIN.</p><button class="btn" data-act="switch-user">Log out of this device</button></div>`}`;
};
/* ---------- admin restore: two confirmations + restore passcode ---------- */
const RS_COLS = ['patients', 'visits', 'notes', 'certs', 'staff', 'clinics', 'queue', 'followups'];
async function sha(s) {
  try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join(''); }
  catch (e) { let h = 5381; for (const ch of s) h = (h * 33 + ch.charCodeAt(0)) >>> 0; return 'x' + h.toString(16); }
}
async function rsConfig() { const c0 = await db.get('config', 'restore').catch(() => null); S.rsSet = !!(c0 && c0.hash); return c0; }
function rsPassForm(has, msg) {
  modal(`<h2>${has ? 'Change' : 'Set'} restore passcode</h2><p class="mute" style="margin-top:4px">Needed every time a backup is restored. At least 6 numbers or letters. Keep it with the clinic owner, not on the PC.</p>
  <div class="one" style="margin-top:12px">${has ? '<label class="f">Current passcode<input id="rpOld" type="password" autocomplete="off"></label>' : ''}<label class="f">New passcode<input id="rpNew" type="password" autocomplete="new-password"></label><label class="f">Type the new passcode again<input id="rpNew2" type="password" autocomplete="new-password"></label>
  <div id="rpErr" class="alert"${msg ? '' : ' hidden'}>${esc(msg || '')}</div></div>
  <div class="acts" style="margin-top:12px"><button class="btn pri" data-act="rs-pass-save">Save passcode</button><button class="btn" data-act="close">Cancel</button></div>`);
}
async function rsPassSave() {
  const c0 = await rsConfig(), err = m => { const e = $('#rpErr'); e.hidden = false; e.textContent = m; };
  const nw = $('#rpNew').value, nw2 = $('#rpNew2').value;
  if (c0 && c0.hash && (await sha(c0.salt + ($('#rpOld') || {}).value)) !== c0.hash) return err('The current passcode is wrong.');
  if (nw.length < 6) return err('Use at least 6 numbers or letters.');
  if (nw !== nw2) return err('The two new passcodes are not the same.');
  const salt = Array.from(crypto.getRandomValues(new Uint8Array(12)), x => x.toString(16).padStart(2, '0')).join('');
  await db.set('config', 'restore', { salt, hash: await sha(salt + nw), by: S.me.name, at: stamp() }, false);
  S.rsSet = true; closeModal(); toast('Restore passcode saved'); render();
}
let RS = null;
async function rsPick(file) {
  let j; try { j = JSON.parse(await file.text()); } catch (e) { return toast('That file is not a HappyHearts EMR backup.'); }
  if (!j || j.app !== 'HappyHearts Clinic EMR' || !j.data) return toast('That file is not a HappyHearts EMR backup.');
  const c0 = await rsConfig(); if (!c0 || !c0.hash) return rsPassForm(false, 'Set a restore passcode first, then choose the backup file again.');
  RS = { j, file: file.name };
  const n = k => (j.data[k] || []).length;
  modal(`<h2>Restore from backup · step 1 of 2</h2>
  <div class="note" style="margin-top:10px">Backup file <b>${esc(file.name)}</b>, made ${esc(j.made || '?')} by ${esc(j.by || '?')}.<br>${n('patients')} patients · ${n('visits')} visits · ${n('notes')} consultation notes · ${n('certs')} certificates · ${n('staff')} staff</div>
  <p>Restoring puts every record in this backup back the way it was in the file. Records <b>added after</b> the backup are kept. Records <b>changed after</b> the backup go back to the backup version.</p>
  <p class="mute">Before anything changes, a safety copy of today's records downloads to this computer.</p>
  <div class="acts"><button class="btn pri" data-act="rs-step2">Yes, continue</button><button class="btn" data-act="close">Cancel</button></div>`);
}
function rsStep2(msg) {
  const lock = +(localStorage.getItem('hhRsLock') || 0); if (lock > Date.now()) return modal(`<h2>Restore locked</h2><p>Too many wrong passcodes. Try again after ${Math.ceil((lock - Date.now()) / 60000)} minute(s).</p><button class="btn" data-act="close">Close</button>`);
  modal(`<h2>Restore from backup · step 2 of 2</h2><p class="mute" style="margin-top:4px">Final check. This cannot be undone except with the safety copy.</p>
  <div class="one" style="margin-top:10px"><label class="f">Type the word RESTORE<input id="rsWord" autocomplete="off" style="text-transform:uppercase"></label><label class="f">Restore passcode<input id="rsCode" type="password" autocomplete="off"></label>
  <div id="rsErr" class="alert"${msg ? '' : ' hidden'}>${esc(msg || '')}</div></div>
  <div class="acts" style="margin-top:12px"><button class="btn pri" data-act="rs-go">Restore now</button><button class="btn" data-act="close">Cancel</button></div>`);
}
async function rsGo() {
  if (!RS) return closeModal();
  if ($('#rsWord').value.trim().toUpperCase() !== 'RESTORE') return rsStep2('Type the word RESTORE.');
  const c0 = await rsConfig(), code = $('#rsCode').value;
  if (!c0 || (await sha(c0.salt + code)) !== c0.hash) {
    const k = 'hhRsBad', bad = +(localStorage.getItem(k) || 0) + 1; localStorage.setItem(k, bad);
    if (bad >= 5) { localStorage.setItem('hhRsLock', Date.now() + 10 * 60000); localStorage.removeItem(k); return rsStep2(); }
    return rsStep2('Wrong passcode (' + (5 - bad) + ' tries left).');
  }
  localStorage.removeItem('hhRsBad');
  if (!DEMO && !navigator.onLine) return rsStep2('Restoring needs internet.');
  modal('<h2>Restoring…</h2><p id="rsProg" class="mute">Downloading a safety copy first…</p>');
  const prog = t => { const e = $('#rsProg'); if (e) e.textContent = t; };
  try {
    const { out: cur } = await readAll();
    saveFile('happyhearts-emr-SAFETY-COPY-before-restore-' + today() + '.json', JSON.stringify({ app: 'HappyHearts Clinic EMR', made: stamp(), by: S.me.name, note: 'Automatic copy made just before a restore', data: cur }, null, 1), 'application/json');
    const now = {}; RS_COLS.forEach(k => { now[k] = {}; (cur[k] || []).forEach(d => { now[k][d.id] = JSON.stringify(d); }); });
    const todo = []; RS_COLS.forEach(k => (RS.j.data[k] || []).forEach(d => { if (d && d.id && now[k][d.id] !== JSON.stringify(d)) todo.push([k, d]); }));
    if (todo.length > 18000) throw new Error('This backup needs ' + todo.length + ' changes, more than the free daily limit. Run the restore again tomorrow to finish; records already restored are skipped.');
    let done = 0, failed = 0;
    for (const [k, d] of todo) { const { id, ...rest } = d; try { await db.set(k, id, rest, false); } catch (e) { failed++; } done++; if (done % 20 === 0) prog('Restored ' + done + ' of ' + todo.length + ' records…'); }
    RS = null;
    modal(`<h2>Restore finished</h2><p>${todo.length ? (todo.length - failed) + ' record(s) put back' : 'Nothing to change: today\'s records already match the backup'}.${failed ? ' <b>' + failed + ' could not be restored</b> (your account is not allowed to change them).' : ''}</p><p class="mute">A safety copy of the records before the restore was downloaded to this computer.</p><button class="btn pri" data-act="close">Done</button>`);
  } catch (e) { modal(`<h2>Restore stopped</h2><p>${esc(errText(e))}</p><button class="btn" data-act="close">Close</button>`); }
}
async function clearGo() {
  if ($('#clWord').value.trim().toUpperCase() !== 'CLEAR') return clearForm('Type the word CLEAR.');
  const c0 = await rsConfig();
  if (!c0 || !c0.hash) return clearForm('Set a restore passcode first (Backup & export).');
  if ((await sha(c0.salt + $('#clCode').value)) !== c0.hash) return clearForm('Wrong passcode.');
  modal('<h2>Clearing…</h2><p id="clProg" class="mute">Downloading a backup first…</p>');
  try {
    const { out } = await readAll(); let sc = []; try { sc = await db.find('scans', []); } catch (e) {}
    out.scans = sc;
    saveFile('happyhearts-emr-BACKUP-before-clearing-' + today() + '.json', JSON.stringify({ app: 'HappyHearts Clinic EMR', made: stamp(), by: S.me.name, note: 'Automatic copy made just before clearing practice records', data: out }, null, 1), 'application/json');
    let n = 0, bad = 0;
    for (const col of ['queue', 'followups', 'certs', 'scans', 'notes', 'visits', 'patients']) for (const d of out[col] || []) { try { await db.del(col, d.id); n++; } catch (e) { bad++; } if (n % 20 === 0) { const el = $('#clProg'); if (el) el.textContent = 'Deleted ' + n + ' records…'; } }
    modal(`<h2>Practice records cleared</h2><p>${n} record(s) deleted.${bad ? ' <b>' + bad + ' could not be deleted</b> (re-publish the Firebase rules, then try again).' : ''}</p><p class="mute">Staff, e-signatures and settings were kept. A backup of what was deleted downloaded to this computer.</p><button class="btn pri" data-act="close">Done</button>`);
  } catch (e) { modal(`<h2>Clearing stopped</h2><p>${esc(errText(e))}</p><button class="btn" data-act="close">Close</button>`); }
}
function clearForm(msg) {
  modal(`<h2>Clear practice records</h2><p>Deletes <b>every patient, visit, consultation note, certificate and print-queue item</b>. Use this once, just before the clinic starts using the EMR for real. Staff accounts, e-signatures and settings stay.</p>
  <div class="one"><label class="f">Type the word CLEAR<input id="clWord" autocomplete="off" style="text-transform:uppercase"></label><label class="f">Restore passcode<input id="clCode" type="password" autocomplete="off"></label>
  <div id="clErr" class="alert"${msg ? '' : ' hidden'}>${esc(msg || '')}</div></div>
  <div class="acts" style="margin-top:12px"><button class="btn pri" data-act="clear-go" style="background:var(--red);border-color:var(--red)">Delete practice records</button><button class="btn" data-act="close">Cancel</button></div>`);
}
/* ---------- admin backup / export ---------- */
function saveFile(name, text, mime) {
  const u = URL.createObjectURL(new Blob([text], { type: mime })), a = document.createElement('a');
  a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
}
async function readAll() {
  const out = {}, skipped = [];
  for (const col of ['patients', 'visits', 'notes', 'certs', 'staff', 'clinics', 'queue', 'followups']) {
    try { out[col] = await db.find(col, []); } catch (e) { out[col] = []; skipped.push(col); }
  }
  return { out, skipped };
}
async function backupJson() {
  const m = $('#bkMsg'); if (m) m.innerHTML = '<div class="note">Preparing backup…</div>';
  const { out, skipped } = await readAll();
  saveFile('happyhearts-emr-backup-' + today() + '.json', JSON.stringify({ app: 'HappyHearts Clinic EMR', made: stamp(), by: S.me.name, data: out }, null, 1), 'application/json');
  const n = k => (out[k] || []).length;
  if (m) m.innerHTML = `<div class="okn">Backup downloaded: ${n('patients')} patients, ${n('visits')} visits, ${n('notes')} consultation notes, ${n('certs')} certificates.${skipped.length ? ' Not included (your account cannot read them): ' + skipped.join(', ') + '.' : ''}</div>`;
}
async function exportCsv() {
  const m = $('#bkMsg'); if (m) m.innerHTML = '<div class="note">Preparing export…</div>';
  const { out } = await readAll(), notes = {}; (out.notes || []).forEach(n => { notes[n.id] = n; });
  const cell = v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const csv = rows => '\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n');
  const pts = [['Patient No.', 'Surname', 'First name', 'Middle name', 'Sex', 'Birthday', 'Contact', 'Address', 'Allergies', 'Added']].concat(
    (out.patients || []).sort((a, b) => (a.last + a.first).localeCompare(b.last + b.first)).map(p => [p.no, p.last, p.first, p.mid, p.sex, p.bday, p.contact, p.addr, p.allergies, p.created]));
  const vs = [['Date', 'Time', 'Patient No.', 'Patient', 'Doctor', 'Status', 'Own EMR', 'BP', 'HR', 'RR', 'Temp', 'O2 sat', 'Weight', 'Diagnosis', 'Medicines', 'Lab & imaging requested', 'Plan', 'Follow-up', 'Med cert / referral / E-Ref no.']].concat(
    (out.visits || []).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)).map(v => { const n = notes[v.id] || {}, vt = { ...(v.vitals || {}), ...(n.vitals || {}) };
      return [v.date, v.time, v.pno, v.pname, (staffById(v.doctorId) || {}).name || '', v.status, v.own ? 'Yes' : '', vt.bp, vt.hr, vt.rr, vt.temp, vt.spo2, vt.wt, n.a || '', (n.rx || []).filter(r => r.g).map(r => r.g + ' ' + (r.f || '')).join('; '), (n.labs || []).concat(n.labOther ? [n.labOther] : []).join('; '), [autoPlan(n), n.p || ''].filter(Boolean).join('\n'), n.fu || '', [n.mcNo, n.refNo, ...['rx', 'lab', 'ape'].map(k => (n.eref || {})[k])].filter(Boolean).join(' ')]; }));
  (out.notes || []).filter(n => n.rxonly && !rxoEmpty(n)).sort((a, b) => ((b.date || '') + (b.time || '')).localeCompare((a.date || '') + (a.time || ''))).forEach(n => vs.push([n.date, n.time, '', rxoNameOf(n.who), (staffById(n.doctorId) || {}).name || '', n.void ? 'Rx only (voided)' : 'Rx only', '', '', '', '', '', '', '', '', rxoItems(n, 'rx'), rxoItems(n, 'lab'), (n.who || {}).note ? 'For: ' + n.who.note : '', '', ['rx', 'lab'].map(k => (n.eref || {})[k]).filter(Boolean).join(' ')]));
  saveFile('happyhearts-patients-' + today() + '.csv', csv(pts), 'text/csv');
  setTimeout(() => saveFile('happyhearts-visits-' + today() + '.csv', csv(vs), 'text/csv'), 600);
  if (m) m.innerHTML = `<div class="okn">Two files downloaded: patients (${pts.length - 1}) and visits (${vs.length - 1}). Open them in Excel or Google Sheets.</div>`;
}
V.admin = () => {
  const st = S.staff.filter(x => !x.mergedTo).sort((a, b) => (a.role + a.name).localeCompare(b.role + b.name));
  if (!S.pinsAt || Date.now() - S.pinsAt > 30000) { S.pinsAt = Date.now(); db.find('pins', []).then(l => { S.pins = {}; l.forEach(x => { S.pins[x.id] = x; }); if (S.view === 'admin') render(); }).catch(() => {}); }
  const P = S.pins || {};
  return `<div class="head"><div><h1>Staff &amp; clinic</h1><div class="mute">Admin only</div></div></div>
  <div class="card"><h2>Staff</h2><table class="tbl stack"><thead><tr><th>Name</th><th>Role</th><th>Login</th><th>E-signature</th><th>Options</th><th></th></tr></thead><tbody>${st.map(s => `<tr><td data-l="Name"><input data-staff="${s.id}" data-k="name" value="${esc(baseName(s))}" aria-label="Name of ${esc(baseName(s))}" style="min-width:250px">${s.role === 'doctor' ? `<input data-staff="${s.id}" data-k="titles" value="${esc(titlesOf(s))}" placeholder="Titles on Rx &amp; med cert, e.g. MD, FPCP" aria-label="Titles of ${esc(baseName(s))}" style="margin-top:4px">` : ''}${s.email && !/@staff\.happyhearts-emr\.app$/.test(s.email) ? `<small class="mute">${esc(s.email)}</small>` : ''}</td>
    <td data-l="Role"><select data-staff="${s.id}" data-k="role" style="width:auto"><option value="doctor"${s.role === 'doctor' ? ' selected' : ''}>Doctor</option><option value="secretary"${s.role !== 'doctor' ? ' selected' : ''}>Secretary</option></select></td>
    <td data-l="Login">${s.noLogin ? `<span class="chip">No login · own EMR</span><br><button class="btn sm" data-act="give-login" data-sid="${s.id}" style="margin-top:4px">Give EMR login</button>` : `<span class="chip ${P[s.id] ? 'ok' : ''}">${P[s.id] ? 'PIN set' : 'Email / password'}</span><br><button class="btn sm" data-act="set-pin" data-sid="${s.id}" style="margin-top:4px">${s.id === S.me.id ? 'Change my PIN' : 'Set new PIN'}</button>`}</td>
    <td data-l="E-signature">${s.role === 'doctor' ? `<div class="acts">${s.sig ? `<img class="sigthumb" src="${s.sig}" alt="Signature of ${esc(s.name)}">` : '<span class="mute" style="font-size:13px">None</span>'}<label class="btn sm">Upload<input type="file" data-sigfor="${s.id}" accept="image/*" hidden></label></div>` : '<span class="mute">–</span>'}</td>
    <td data-l="Options">${s.role === 'doctor' ? `<label class="ck"><input type="checkbox" data-staff="${s.id}" data-k="ownEmr"${s.ownEmr ? ' checked' : ''}> Uses own EMR</label>` : ''}<label class="ck"><input type="checkbox" data-staff="${s.id}" data-k="admin"${s.admin ? ' checked' : ''}${s.id === S.me.id ? ' disabled' : ''}> Admin</label></td>
    <td><label class="ck"><input type="checkbox" data-staff="${s.id}" data-k="active"${s.active ? ' checked' : ''}${s.id === S.me.id ? ' disabled' : ''}> Active</label>${s.id === S.me.id ? '' : `<button class="btn sm ghost" data-act="staff-rm" data-sid="${s.id}" style="margin-top:4px;color:var(--red)">Remove</button>`}</td></tr>`).join('')}</tbody></table>
  <small class="mute">To change a name, click the name box, type, then click outside the box. It saves by itself.</small>
</div>
  <div class="card"><h2>Add staff</h2><div class="addst">
    <label class="f">Full name<input id="nsName" placeholder="e.g. Juan A. Dela Cruz"></label>
    <label class="f">Role<select id="nsRole"><option value="doctor">Doctor</option><option value="secretary">Secretary</option></select></label>
    <label class="f" id="nsTitlesBox">Titles (printed on Rx &amp; med cert)<input id="nsTitles" placeholder="e.g. MD, FPCP"></label>
    <label class="f">EMR login<select id="nsLogin"><option value="pin">Yes – name + 6-digit PIN</option><option value="none">No login – own EMR / paper</option></select></label>
    <label class="f" id="nsPwBox">6-digit PIN<input id="nsPw" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password" placeholder="Tell them; they can change it"></label>
  </div><button class="btn pri" data-act="add-staff" style="margin-top:14px">Add staff</button></div>
  <div class="card"><h2>Clinic details</h2><p class="mute" style="margin-top:0">Printed at the top of every Rx, lab request and certificate.</p>${S.clinics.slice(0, 1).map(c => `<div class="fg" style="margin-bottom:10px"><label class="f">Clinic name<input data-cf="${c.id}" data-k="name" value="${esc(c.name)}"></label><label class="f">Address<input data-cf="${c.id}" data-k="addr" value="${esc(c.addr)}"></label><label class="f">Contact no.<input data-cf="${c.id}" data-k="phone" value="${esc(c.phone)}"></label></div>`).join('')}</div>
  <div class="card"><h2>Backup &amp; export</h2><p class="mute" style="margin-top:0">Download a copy of the clinic's EMR records. Keep backups in a safe place: they contain patient health information.</p>
  <div class="acts"><button class="btn pri" data-act="backup-json">Full backup (.json)</button><button class="btn" data-act="export-csv">Export to Excel (.csv)</button><label class="btn">Restore from backup…<input type="file" id="rsFile" accept=".json,application/json" hidden></label><button class="btn ghost" data-act="rs-pass">${S.rsSet ? 'Change' : 'Set'} restore passcode</button></div>
  <div class="sec">BEFORE GOING LIVE</div><button class="btn ghost" data-act="clear-practice" style="color:var(--red)">Clear practice records…</button><small class="mute" style="display:block">Deletes every patient, visit, note, certificate and print-queue item made while testing. Staff accounts, e-signatures and settings stay. A backup downloads first. Needs the restore passcode.</small>
  <small class="mute">Full backup: every patient, visit, consultation note, certificate and staff profile in one file. Excel export: a patients list and a visits list (with diagnosis) that open in Excel or Google Sheets. Scanned lab results are already in Google Drive.</small><div id="bkMsg"></div></div>
  <div class="card"><h2>Google Drive storage</h2><p class="mute" style="margin-top:0">Uploaded lab results and the Lab's PDF results are kept in the HappyHearts Lab Google Drive. Free accounts have 15 GB (shared with Gmail).</p><div id="drvUse">${S.drv ? drvHtml(S.drv) : ''}</div><button class="btn" data-act="drive-usage">Check storage</button></div>
  <div class="card"><h2>Link to HappyHearts Main &amp; Lab</h2>
  <p class="mute" style="margin-top:0"><b>Main</b>: patients of the day and vitals, patient numbers, the list of tests, and lab &amp; imaging requests to reception. Key: Main's Apps Script → run <b>registryNewKeyEmr</b>.</p>
  <div class="fg"><label class="f">Main web app address (…/exec)<input id="lkMainUrl" value="${esc(S.links.mainUrl || '')}" autocomplete="off"></label><label class="f">Main key (HHR-…)<input id="lkMainKey" value="${esc(S.links.mainKey || '')}" autocomplete="off"></label></div>
  <p class="mute"><b>Lab</b>: lab results and scanned results in Google Drive. Key: Lab's Apps Script → EmrLink.gs → run <b>emrNewKey</b>.</p>
  <div class="fg"><label class="f">Lab web app address (…/exec)<input id="lkUrl" value="${esc(S.links.url || LAB_URL)}"></label><label class="f">Lab key (HH-…)<input id="lkKey" value="${esc(S.links.key || '')}" autocomplete="off"></label></div>
  <div class="acts" style="margin-top:10px"><button class="btn pri" data-act="save-link">Save link</button><button class="btn" data-act="test-link">Test</button></div></div>`;
};

/* ---------------- modals ---------------- */
function modal(html) { $('#mbox').innerHTML = html; $('#modal').classList.add('on'); after(); }
let blobs = [];
function closeModal() { $('#modal').classList.remove('on'); $('#mbox').innerHTML = ''; $('#mbox').oninput = null; S.qe = null; blobs.forEach(u => URL.revokeObjectURL(u)); blobs = []; }
function ptForm(p, then) {
  p = p || {};
  return `<h2>${p.id ? 'Edit patient' : 'New patient'}</h2><div class="fg" style="margin-top:14px">
  <label class="f">Surname *<input id="pf_last" value="${esc(p.last)}"></label><label class="f">First name *<input id="pf_first" value="${esc(p.first)}"></label><label class="f">Middle name<input id="pf_mid" value="${esc(p.mid)}"></label>
  <label class="f">Sex *<select id="pf_sex"><option value="">–</option><option value="M"${p.sex === 'M' ? ' selected' : ''}>Male</option><option value="F"${p.sex === 'F' ? ' selected' : ''}>Female</option></select></label><label class="f">Birthday *<input id="pf_bday" type="date" value="${esc(p.bday)}"></label><label class="f">Contact no.<input id="pf_contact" value="${esc(p.contact)}" inputmode="tel"></label></div>
  ${p.id && isAdmin() ? `<label class="f" style="margin-top:10px">Patient No. <small class="mute">(admin only: correct a wrong H number; checked with HappyHearts Main)</small><input id="pf_no" value="${esc(p.no || '')}" placeholder="H26-123" style="max-width:200px;text-transform:uppercase"></label>` : ''}
  <label class="f" style="margin-top:10px">Address<input id="pf_addr" value="${esc(p.addr)}"></label><label class="f" style="margin-top:10px">Allergies<input id="pf_all" value="${esc(p.allergies)}" placeholder="Leave blank if none"></label>
  <p class="mute" style="font-size:13px">${p.id ? '' : 'The patient number (H26-…) comes from HappyHearts Main: a returning patient keeps their number. '}By saving, the patient agrees to the clinic keeping these records under the Data Privacy Act.</p><div id="pf_err" class="alert" hidden></div>
  <div class="acts"><button class="btn pri" data-act="save-pt" data-pid="${p.id || ''}" data-then="${then || ''}">Save</button><button class="btn" data-act="close">Cancel</button></div>`;
}
/* admin: correct a patient's H number (e.g. HappyHearts Main gave a second number by mistake). Main must know the number as this same person.
   The patient, their visits, follow-ups and (for the admin doctor) notes move to the right number; a record already using it is joined. */
async function changePno(id, old, newNo, data, showErr) {
  if (!/^H\d{2}-\d+$/.test(newNo)) { showErr('Patient No. must look like H26-123.'); return false; }
  let hit = null;
  try { hit = ((await main('find', { no: newNo })) || [])[0] || null; } catch (e) { showErr('Could not check with HappyHearts Main: ' + errText(e)); return false; }
  if (!hit) { showErr(newNo + ' is not a patient number in HappyHearts Main. Check the number.'); return false; }
  const same = nkey(hit.name).indexOf(nkey(data.last + data.first)) === 0 || nkey(data.last + data.first).indexOf(nkey(hit.name)) === 0;
  const bdOk = !hit.birthday || !data.bday || hit.birthday === data.bday;
  const msg = `Change ${pname(data)} from ${old.no || 'no number'} to ${newNo}?\n\nIn HappyHearts Main, ${newNo} is ${hit.name}${hit.birthday ? ', born ' + fdate(hit.birthday) : ''}.` + (same && bdOk ? '' : '\n\nWARNING: the name or birthday is different. Continue only if this is surely the same person.') + '\n\nThe visits and results here will follow the new number.';
  if (!confirm(msg)) return false;
  await busy((async () => {
    await db.set('patients', id, { no: newNo, pending: false, oldNo: old.no || '', noChangedBy: S.me.name, noChangedAt: stamp() });
    for (const col of ['visits', 'followups']) for (const x of await db.find(col, [['pid', '==', id]]).catch(() => [])) await db.set(col, x.id, { pno: newNo }).catch(() => {});
    if (isDoc()) for (const x of await db.find('notes', isAdmin() ? [['pid', '==', id]] : [['doctorId', '==', S.me.id], ['pid', '==', id]]).catch(() => [])) await db.set('notes', x.id, { pno: newNo }).catch(() => {});
    if (S.pt && S.pt.id === id) S.pt.no = newNo;
    (S.ptVisits || []).forEach(v => { v.pno = newNo; });
  })());
  toast(pname(data) + ' is now ' + newNo + '. Results under ' + newNo + ' will show here.', 6000);
  setTimeout(fixDupPatients, 500);   /* another record here with the same number: joined */
  return true;
}
let pv = null;
function preview(D, qid) { pv = { D, qid, size: D.kind === 'ape' ? 'A4' : 'A5' }; drawPv(); }
function qeSize(q) { return q.kind === 'ape' ? 'A4' : 'A5'; }
function qeSheet(q) {   /* the sheet as typed in the Edit window (not saved yet) */
  const sh = clone(q.sheet), g = id => ($('#' + id) || {}).value;
  if ($('#qeName')) { const nm = g('qeName').trim() || (sh.patient || {}).name; sh.patient = { ...sh.patient, name: nm, full: nm === (q.sheet.patient || {}).name ? (q.sheet.patient || {}).full : nm, bday: g('qeBday'), sex: g('qeSex'), addr: (g('qeAddr') || '').trim() }; sh.date = g('qeDate') || sh.date; }
  if (q.kind !== 'ape' && S.qe) sh.adj = { m: S.qe.m, n: S.qe.n };
  return sh;
}
function qeDraw(q) { const b = $('#qePrev'); if (!b) return; b.innerHTML = sheetsHtml(qeSheet(q), qeSize(q)); b.querySelectorAll('.sheet.ape').forEach(fitApe); fit(b); }
function drawPv() {
  modal(`<div class="head" style="margin-bottom:12px"><h2>${KIND[pv.D.kind]} · ${esc(pv.D.patient.name)}</h2><div class="acts">${pv.D.kind === 'ape' ? '<span class="chip">A4</span>' : `<select id="pvsize" style="width:auto" aria-label="Paper size"><option${pv.size === 'A5' ? ' selected' : ''}>A5</option><option${pv.size === 'A4' ? ' selected' : ''}>A4</option></select>`}<button class="btn pri" data-act="do-print">Print</button><button class="btn" data-act="pv-pdf">⬇ PDF</button><button class="btn" data-act="close">Close</button></div></div>
  <div class="prev">${sheetsHtml(pv.D, pv.size)}</div><small class="mute">In the printer dialog choose paper ${pv.size} and turn off "Headers and footers".</small>`);
}
function vitalsForm(v) { return `<h2>Vital signs · ${esc(v.pname)}</h2><div class="vit" style="margin:14px 0">${VIT.map(([k, l, ph]) => `<label class="f">${l}<input id="vf_${k}" value="${esc((v.vitals || {})[k])}" placeholder="${ph}" inputmode="decimal"></label>`).join('')}</div><div class="acts"><button class="btn pri" data-act="save-vitals" data-vid="${v.id}">Save</button><button class="btn" data-act="close">Cancel</button></div>`; }

/* ---------------- actions ---------------- */
function visitSnap(p) { return { pid: p.id, pno: p.no || '', pname: pname(p), pfull: [p.first, p.mid ? p.mid[0] + '.' : '', p.last].filter(Boolean).join(' '), psex: p.sex, pbday: p.bday, paddr: p.addr || '', pallergies: p.allergies || '' }; }
async function savePt(id, then) {
  const g = k => $('#pf_' + k).value.trim(), err = $('#pf_err');
  const showErr = m => { err.hidden = false; err.textContent = m; };
  if (!g('last') || !g('first') || !g('sex') || !g('bday')) return showErr('Please fill in surname, first name, sex and birthday.');
  const data = { last: g('last'), first: g('first'), mid: g('mid'), sex: g('sex'), bday: g('bday'), contact: g('contact'), addr: g('addr'), allergies: g('all'), key: nkey(g('last') + g('first')) };
  if (id) {
    const noEl = $('#pf_no'), newNo = noEl ? noEl.value.trim().toUpperCase().replace(/\s/g, '') : '', old = S.pt && S.pt.id === id ? S.pt : await db.get('patients', id).catch(() => null);
    if (noEl && newNo && old && newNo !== (old.no || '')) { const ok = await changePno(id, old, newNo, data, showErr); if (!ok) return; }
    db.set('patients', id, data).catch(fail); if (S.pt && S.pt.id === id) Object.assign(S.pt, data); closeModal(); render(); return;
  }
  const same = await db.find('patients', [['key', '==', data.key], ['bday', '==', data.bday]], 1).catch(() => []);
  if (same.length && !err.dataset.ok) { err.dataset.ok = '1'; return showErr(`${pname(same[0])} (${same[0].no || 'number pending'}) has the same name and birthday. Click Save again only if this is a different person.`); }
  const nid = db.newId('patients'), p = { ...data, no: '', pending: true, created: stamp(), by: S.me.name };
  try { const r = await main('ensure', { name: regName(data), sex: data.sex, birthday: data.bday, contact: data.contact, by: 'EMR' }); p.no = r.no; p.pending = false; }
  catch (e) { toast('Saved. Patient number will come from Main when online (' + errText(e) + ')'); }
  db.set('patients', nid, p).catch(fail);
  closeModal();
  const full = { id: nid, ...p };
  if (then === 'open') { openPatient(full); } else { S.sel = full; S.view = 'today'; render(); }
}
async function openPatient(p) {
  S.pt = p; S.view = 'patient'; S.ptVisits = []; render();
  const f = [['pid', '==', p.id]]; if (isDoc()) f.push(['doctorId', '==', S.me.id]);
  S.ptVisits = (await db.find('visits', f).catch(() => [])).filter(v => v.status !== 'removed'); if (S.view === 'patient') render();   /* entries deleted at reception are not visits */
}
function addToday() {
  const p = S.sel, did = $('#ciDoc').value;
  if (!p) { toast('First choose the patient: click Select on a search result, or + New patient'); const w = $('#wq'); if (w) w.focus(); return; }
  if (!did) return toast('No doctor is assigned to this clinic yet (Staff & settings)');
  if (S.today.some(v => v.pid === p.id && v.doctorId === did && v.status !== 'done')) return toast('Already in this doctor’s list today');
  const vitals = {}; VIT.forEach(([k]) => { const x = $('#ci_' + k).value.trim(); if (x) vitals[k] = x; });
  const id = db.newId('visits');
  db.set('visits', id, { ...visitSnap(p), doctorId: did, clinicId: S.clinicId, date: today(), time: $('#ciTime').value || hm(), status: 'waiting', vitals, own: $('#ciOwn').checked, by: S.me.name, created: stamp() }).catch(fail);
  S.sel = null; S.q = ''; S.ci = {}; render(); toast('Added to ' + short(staffById(did)) + '’s list');
}
async function openVisit(vid) {
  S.rxo = false; S.vid = vid; S.hv = null; S.tab = 'soap'; S.rxOff = {}; S.rxCopyHide = null; S.newMeds = new Set(); S.mcMode = ''; S.view = 'consult'; S.visit = null; S.note = null; S.labRes = null; S.rtab = 'lab'; S.imgView = {}; S.imgPdf = {}; render(); scrollTo(0, 0);
  try {
    const v = await db.get('visits', vid); if (!v) throw new Error('Visit not found');
    if (v.status === 'removed') { toast('The secretary deleted this entry (' + (v.removeReason || 'no reason given') + ').'); S.view = 'today'; render(); return; }
    S.visit = v;
    S.pat = await db.get('patients', v.pid).catch(() => null);
    let n = await db.get('notes', vid);
    if (!n) n = { id: vid, pid: v.pid, doctorId: S.me.id, clinicId: v.clinicId, date: v.date, time: v.time, vitals: clone(v.vitals || {}), s: '', o: '', a: '', p: '', rx: [], rxNote: '', fu: '', labs: [], labOther: '', mc: { dx: null, rem: '' }, sent: {}, _new: true };
    if (n.void) { delete n.void; delete n.voidAt; }   /* reopened, then seen after all */
    S.note = n;
    if (v.status === 'waiting' && v.doctorId === S.me.id) { v.status = 'in'; db.set('visits', vid, { status: 'in' }).catch(fail); }
    /* shared chart: every doctor reads all past notes of this patient (read-only); only the writer can change a note */
    const h0 = await db.find('notes', [['pid', '==', v.pid]]).catch(() => db.find('notes', [['doctorId', '==', S.me.id], ['pid', '==', v.pid]]).catch(() => []));
    /* also earlier visits saved under the same H number on another copy of the patient record */
    const h1 = v.pno ? await db.find('notes', [['pno', '==', v.pno]]).catch(() => db.find('notes', [['doctorId', '==', S.me.id], ['pno', '==', v.pno]]).catch(() => [])) : [];
    const seenN = new Set(), h = h0.concat(h1).filter(x => !x.rxonly && (!x.void || x.id === vid) && (x.id === vid || x.doctorId === S.me.id || x.s || x.a || x.o || (x.rx || []).some(r => r.g) || (x.labs || []).length) && !seenN.has(x.id) && seenN.add(x.id));
    S.hist = mergeHist(h);
    S.labQ = null; sub('labq', db.watch('queue', [['visitId', '==', vid], ['kind', '==', 'lab']], l => { S.labQ = l.find(x => x.labRef) || l[0] || null; const el = $('#labHHstate'); if (el) el.innerHTML = labHHState(); }, () => {}));
    sub('scans', db.watch('scans', [['doctorId', '==', S.me.id], ['pid', '==', v.pid]], l => { S.scans = l; if (S.view === 'consult' && S.tab === 'scan' && !S.hv) render(); }, () => {}));
    if (S.view === 'consult' && S.vid === vid) render();
  } catch (e) { fail(e); S.view = 'today'; render(); }
}
const mergeHist = h => { const m = h.filter(x => x.id !== S.note.id).concat([S.note]); return m.sort((a, b) => ((a.date || '') + (a.time || '')).localeCompare((b.date || '') + (b.time || ''))); };
let saveT;
function touch() { const n = S.note; if (!n) return; clearTimeout(saveT); saveT = setTimeout(saveNote, 700); }
function saveNote() { clearTimeout(saveT); const n = S.note; if (!n) return; if (n.rxonly && n._new && rxoEmpty(n)) return; const data = clone(n); delete data.id; delete data._new; data.pname = S.visit.pname; data.pno = S.visit.pno || ''; data.updated = stamp(); delete data._fuKey; db.set('notes', n.id, data, false).catch(fail); delete n._new; if (S.visit && !n.rxonly) syncFollowup(n, S.visit); }
function sendQ(k) {
  const n = S.note, v = S.visit;
  const er = docReady(n, k); if (er) return toast(er);
  numberFor(n, k);
  const D = sheetData(k, n, v), qid = (n.qids || {})[k];
  const go = existing => {
    const id = existing && existing.status === 'new' ? existing.id : db.newId('queue');
    db.set('queue', id, { kind: k, visitId: v.id, ...(n.rxonly ? { rxo: true } : {}), clinicId: v.clinicId || S.clinicId, doctorId: S.me.id, day: today(), at: stamp(), status: 'new', prints: (existing && existing.status === 'new' && existing.prints) || 0, sheet: { ...D, doctor: { ...D.doctor, sig: '' } } }, false).catch(fail);
    n.qids = { ...(n.qids || {}), [k]: id }; n.sent = { ...(n.sent || {}), [k]: stamp() }; saveNote();
    toast(existing && existing.status === 'new' ? 'Updated in the print queue' : KIND[k] + ' sent to the secretary'); render();
  };
  if (qid) db.get('queue', qid).then(go).catch(() => go(null)); else go(null);
}
/* the secretary sends a doctor's lab & imaging request to HappyHearts reception (Main) once the patient confirms it will be done here.
   Reception encodes and collects; saving in Main sends the lab tests to the Lab app with this request's reference (for the results here). */
async function secSendLab(q) {
  if (q && q.rxo) return toast('This is an Rx only request. It is printed only and not sent to reception.');
  const D = q.sheet, P0 = D.patient || {}, meta = D.labMeta && D.labMeta.length ? D.labMeta : (D.labs || []).map(x => ({ n: x, id: (catBy(x) || {}).id || '' }));
  if (!meta.length) return toast('Nothing to send: only "Others" were typed (' + (D.labOther || '') + '). Reception can add them by hand.', 7000);
  if (!navigator.onLine && !DEMO) return toast('No internet. Send it when the clinic is online again.');
  const v0 = await db.get('visits', q.visitId).catch(() => null);
  const [last, ...rest] = String(P0.name || '').split(',');
  await main('draft', { ref: q.visitId, no: P0.no || (v0 && v0.pno) || '', name: regName({ last, first: rest.join(',').replace(/\s+\S\.$/, '') }), birthday: P0.bday || '', sex: P0.sex || '',
    doctor: [(D.doctor || {}).name, (D.doctor || {}).titles].filter(Boolean).join(', '), items: meta.map(m => ({ id: m.id || '', name: m.n })), note: D.labOther ? 'Also: ' + D.labOther : '',
    address: P0.addr || (v0 && v0.paddr) || (v0 && v0.pid ? ((await db.get('patients', v0.pid).catch(() => null)) || {}).addr || '' : '') });
  await db.set('queue', q.id, { labRef: q.visitId, labSentAt: stamp(), labBy: S.me.name, labTo: 'main' });
  S.dst[q.visitId] = 'Pending';
  toast('Sent to HappyHearts reception. They will see it under "From the clinic EMR".', 6000);
}
/* where each sent request is in Main: Pending (waiting at reception), Done (encoded & paid), Withdrawn */
let dstAt = 0;
async function draftStatus(force) {
  if (!force && Date.now() - dstAt < 30000) return; dstAt = Date.now();
  const refs = [...new Set(S.qNew.concat(S.qDay).filter(q => q.kind === 'lab' && q.labRef).map(q => q.labRef))]; if (!refs.length) return;
  try { (await main('draft_status', { refs }, 1)).forEach(x => { S.dst[x.ref] = x.status; }); if (S.view === 'queue') render(); } catch (e) { dstAt = 0; }
}
/* lab request references for this patient: sent by the secretary (print queue) or, for older visits, by the doctor */
async function labRefs() {
  const ids = new Set(S.hist.map(x => x.id)), refs = new Set(S.hist.map(x => x.labRef).filter(Boolean));
  const qs = await db.find('queue', [['doctorId', '==', S.me.id], ['kind', '==', 'lab']]).catch(() => []);
  qs.forEach(q => { if (q.labRef && ids.has(q.visitId)) refs.add(q.labRef); });
  return [...refs];
}
/* APE: diagnostics from the HappyHearts Lab results requested for this patient (normal / flagged summary) */
async function apeFill() {
  const n = S.note; n.ape = n.ape || {};
  const refs = await labRefs();
  if (!refs.length) return toast('No HappyHearts Lab requests sent for this patient yet');
  try {
    const r = await lab('emr_results', { refs }), map = { cbc: 'cbc', ua: 'ua', fa: 'fa', chem: 'chem', abo: 'abo' }; let k2 = 0;
    r.filter(x => x.results && x.results.length).sort((a, b) => (a.date || '').localeCompare(b.date || '')).forEach(x => x.results.forEach(g => {
      const key = map[g.test]; if (!key) return;
      const flagged = g.rows.filter(rw => rw.flag).map(rw => rw.n + ' ' + rw.v + (rw.u ? ' ' + rw.u : '') + ' (' + rw.flag + ')');
      const res = key === 'abo' ? g.rows.map(rw => rw.v).join(' ') : flagged.length ? 'Abnormal: ' + flagged.join(', ') : 'Normal';
      setP(n.ape, 'dx.' + key + '.res', res); setP(n.ape, 'dx.' + key + '.date', x.date); k2++;
    }));
    touch(); render(); toast(k2 ? 'Filled ' + k2 + ' test(s) from HappyHearts Lab' : 'No released results yet');
  } catch (e) { fail(e); }
}
/* all HappyHearts Lab results of this patient: lab tests, X-ray and ultrasound — the ones requested from this EMR
   and the ones encoded straight at reception (found by the patient's number, or name + birthday) */
async function loadLabResults() {
  const refs = await labRefs(), pt = S.pat || {};
  S.labRes = { list: [] };
  try {
    const [a, b] = await Promise.all([
      refs.length ? lab('emr_results', { refs }) : [],
      (pt.no || pt.bday) ? lab('emr_patient_results', { pno: pt.no || '', last: pt.last || '', first: pt.first || '', bday: pt.bday || '' }) : []]);
    const seen = new Set(), list = [];
    [...a.filter(x => x.status !== 'NotFound'), ...b].forEach(x => { const k = x.vid || x.ref; if (seen.has(k)) return; seen.add(k); list.push(x); });
    list.sort((x, y) => String(y.date).localeCompare(String(x.date)));
    S.labRes = { list };
  } catch (e) { S.labRes = { err: errText(e) }; }
  render();
}
const b64Blob = (b64, mime) => { const bin = atob(b64), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type: mime }); };
const blobB64 = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(b); });
function shrink(img, max, mime, q) { const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); const x = c.getContext('2d'); if (mime === 'image/jpeg') { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); } x.drawImage(img, 0, 0, c.width, c.height); return c; }
const loadImg = f => new Promise((res, rej) => { const i = new Image(), u = URL.createObjectURL(f); i.onload = () => { URL.revokeObjectURL(u); res(i); }; i.onerror = rej; i.src = u; });
/* type results by hand (e.g. from a paper result of another lab): one text box, saved exactly as typed */
function typeResForm() {
  modal(`<h2>Type the results</h2><div class="fg" style="margin-top:10px"><label class="f">What test / group<input id="trTest" value="${esc(($('#scTest') || {}).value || '')}" placeholder="e.g. Blood chemistry"></label><label class="f">From<select id="trSrc"><option value="other">Other laboratory</option><option value="hh">HappyHearts Lab</option></select></label><label class="f">Result date<input id="trDate" type="date" value="${esc(($('#scDate') || {}).value || today())}"></label></div>
  <label class="f" style="margin-top:10px">Results<textarea id="trText" rows="9" style="font-size:15px;line-height:1.5" placeholder="e.g.&#10;FBS 6.1 mmol/L (H)&#10;Creatinine 98 umol/L&#10;Lipid profile: TC 5.8, TG 2.1, HDL 1.0, LDL 3.9"></textarea></label>
  <div class="acts" style="margin-top:12px"><button class="btn pri" data-act="tr-save">Save results</button><button class="btn" data-act="close">Cancel</button></div>`);
  setTimeout(() => { const x = $('#trText'); if (x) x.focus(); }, 50);
}
function typeResSave() {
  const v = S.visit, text = $('#trText').value.trim();
  if (!text) return toast('Type the results first');
  const id = db.newId('scans');
  db.set('scans', id, { kind: 'typed', pid: v.pid, vid: v.id, doctorId: S.me.id, fileId: '', name: 'typed', test: $('#trTest').value.trim() || text.split('\n')[0].slice(0, 60), src: $('#trSrc').value, date: $('#trDate').value || today(), text: text.slice(0, 5000), thumb: '', mime: '', added: stamp() }, false)
    .then(() => { closeModal(); toast('Results saved to this patient'); }).catch(fail);
}
/* uploads: show what will be uploaded first */
let pendFiles = [];
function previewScans(files) {
  pendFiles = files.filter(f => f.type.startsWith('image/') || f.type === 'application/pdf');
  if (!pendFiles.length) return toast('Choose a photo or a PDF');
  const urls = pendFiles.map(f => URL.createObjectURL(f)); blobs.push(...urls);
  modal(`<h2>Check before uploading</h2><p class="mute" style="margin-top:4px">${pendFiles.length} file(s). Make sure the result is clear and is this patient's.</p>
  <div class="upprev">${pendFiles.map((f, i) => `<figure>${f.type === 'application/pdf' ? `<iframe src="${urls[i]}" title="${esc(f.name)}"></iframe>` : `<img src="${urls[i]}" alt="${esc(f.name)}">`}<figcaption>${esc(f.name)}</figcaption></figure>`).join('')}</div>
  <div class="acts" style="margin-top:12px"><button class="btn pri" data-act="up-go">Upload ${pendFiles.length > 1 ? pendFiles.length + ' files' : ''}</button><button class="btn" data-act="close">Cancel</button></div>`);
}
async function addScans(files) {
  const v = S.visit, src = $('#scSrc').value, test = $('#scTest').value.trim(), date = $('#scDate').value || today();
  if (!navigator.onLine && !DEMO) return toast('Uploading needs internet');
  for (const f of files) {
    try {
      let blob = f, thumb = '', mime = f.type;
      if (f.type.startsWith('image/')) { const img = await loadImg(f); thumb = shrink(img, 150, 'image/jpeg').toDataURL('image/jpeg', 0.6); blob = await new Promise(r => shrink(img, 1600, 'image/jpeg').toBlob(r, 'image/jpeg', 0.7));   /* about 150-300 KB: still easy to read, saves Drive space */ mime = 'image/jpeg'; }
      else if (f.type !== 'application/pdf') { toast(f.name + ' is not a photo or PDF'); continue; }
      else if (f.size > 5e6) { toast(f.name + ' is larger than 5 MB. Take a photo of it or type the results instead.', 7000); continue; }
      toast('Uploading ' + f.name + '…');
      const r = await lab('emr_scan_upload', { pno: v.pno || 'NO-NUMBER', pname: v.pname, name: f.name, mime, b64: await blobB64(blob), test, date });
      const id = db.newId('scans');
      db.set('scans', id, { pid: v.pid, vid: v.id, doctorId: S.me.id, fileId: r.fileId, name: f.name, test, src, date, thumb, mime, added: stamp() }).catch(fail);
    } catch (e) { toast('Could not upload ' + f.name + ': ' + errText(e)); }
  }
  toast('Saved to this patient’s lab results');
}
async function viewScan(sid) {
  const s = S.scans.find(x => x.id === sid); if (!s) return;
  if (s.kind === 'typed') return modal(`<div class="head" style="margin-bottom:12px"><div><h2>${esc(s.test || 'Lab results')}</h2><small class="mute">${esc(fdate(s.date))} · ${s.src === 'hh' ? 'HappyHearts Lab' : 'Other lab'} · typed</small></div><button class="btn" data-act="close">Close</button></div>
    ${s.text ? `<pre class="typedres">${esc(s.text)}</pre>` : ''}${(s.rows || []).length ? `<table class="tbl"><thead><tr><th>Test</th><th>Result</th><th>Unit</th><th>Normal</th></tr></thead><tbody>${s.rows.map(r => `<tr><td>${esc(r.n)}</td><td><b>${esc(r.v)}</b></td><td>${esc(r.u)}</td><td class="mute">${esc(r.ref)}</td></tr>`).join('')}</tbody></table>` : ''}${s.note ? `<p>${esc(s.note)}</p>` : ''}`);
  modal(`<div class="head" style="margin-bottom:12px"><div><h2>${esc(s.test || s.name)}</h2><small class="mute">${esc(fdate(s.date))} · ${s.src === 'hh' ? 'HappyHearts Lab' : 'Other lab'}</small></div><button class="btn" data-act="close">Close</button></div><div id="scanBody" class="empty">Loading from Google Drive…</div>`);
  try {
    const r = await lab('emr_scan_get', { fileId: s.fileId }), u = URL.createObjectURL(b64Blob(r.b64, r.mime)); blobs.push(u);
    $('#scanBody').outerHTML = r.mime === 'application/pdf' ? `<a class="btn pri" href="${u}" target="_blank" rel="noopener">Open PDF</a>` : `<img src="${u}" alt="" style="width:100%;border-radius:8px;background:#fff">`;
  } catch (e) { const b = $('#scanBody'); if (b) b.outerHTML = `<div class="note">${esc(errText(e))}</div>`; }
}
let pvT;
function refreshPrev() { clearTimeout(pvT); pvT = setTimeout(() => { const b = $('#livePrev'); if (!b) return; if (b.dataset.demo) { app.innerHTML = V.rxset(); after(); return; } b.innerHTML = sheetsHtml(sheetData(b.dataset.k, S.note, S.visit), b.dataset.k === 'ape' ? 'A4' : 'A5'); b.querySelectorAll('.sheet.ape').forEach(fitApe); fit(b); }, 250); }
async function addStaff() {
  const name = $('#nsName').value.trim(), titles = ($('#nsRole').value === 'doctor' && $('#nsTitles') ? $('#nsTitles').value.trim() : ''), pin = $('#nsPw').value.trim(), role = $('#nsRole').value, noLogin = $('#nsLogin').value === 'none';
  if (!name) return toast('Type the name');
  if (noLogin && role !== 'doctor') return toast('"No login" is for doctors who use their own EMR or paper');
  const base = { name, titles, role, admin: false, active: true, clinics: [S.clinicId].filter(Boolean), spec: '', sub: '', prc: '', ptr: '', s2: '', sig: '', created: stamp() };
  try {
    if (noLogin) {
      const id = db.newId('staff');
      await db.set('staff', id, { ...base, email: '', noLogin: true, ownEmr: true }, false);
      toast('Added ' + name + ' (no login). Their patients from Main show as "Own EMR".'); render(); return;
    }
    const wk = weakPin(pin); if (wk) return toast(wk);
    const email = hiddenEmail(), uid = await busy(db.createAccount(email, pin));
    const x = { ...base, email, ownEmr: false };
    await db.set('staff', uid, x, false);
    await db.set('pins', uid, { pin, at: stamp() }, false); await syncLogin({ id: uid, ...x });
    S.pins = S.pins || {}; S.pins[uid] = { id: uid, pin };
    toast('Added. ' + name + ' logs in with their name and the PIN you set.'); render();
  } catch (e) { fail(e); }
}
/* admin: new PIN for someone (uses the PIN saved when it was last set) */
function setPinForm(id) {
  const x = staffById(id), mine = id === S.me.id, p = (S.pins || {})[id];
  if (!x) return;
  if (!mine && !p) return modal(`<h2>Set new PIN · ${esc(loginName(x))}</h2><p>This login was made with an email and password, so the EMR cannot change it for them. Ask ${esc(firstName(x) || 'them')} to log in with email once and choose a PIN in <b>My Rx &amp; e-signature → Change my PIN</b>.</p><div class="acts"><button class="btn" data-act="close">Close</button></div>`);
  modal(`<h2>${mine ? 'Change my PIN' : 'Set new PIN · ' + esc(loginName(x))}</h2><div class="one" style="margin-top:12px">${mine ? '<label class="f">Current PIN (or password)<input id="spOld" type="password"></label>' : ''}<label class="f">New 6-digit PIN<input id="spNew" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></label><label class="f">New PIN again<input id="spNew2" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></label><div id="spErr" class="alert" hidden></div></div>
  <div class="acts" style="margin-top:12px"><button class="btn pri" data-act="set-pin-go" data-sid="${esc(id)}">Save PIN</button><button class="btn" data-act="close">Cancel</button></div>`);
}
async function setPinGo(btn) {
  const id = btn.dataset.sid, x = staffById(id), mine = id === S.me.id, n = $('#spNew').value.trim(), e2 = $('#spErr'), sh = m => { e2.hidden = false; e2.textContent = m; };
  const wk = weakPin(n); if (wk) return sh(wk); if (n !== $('#spNew2').value.trim()) return sh('The two PINs are not the same.');
  btn.disabled = true;
  try {
    if (mine) await busy(db.changePw($('#spOld').value, n)); else await busy(db.setPwFor(x.email, S.pins[id].pin, n));
    await db.set('pins', id, { pin: n, at: stamp() }, false); S.pins[id] = { id, pin: n };
    closeModal(); toast(mine ? 'PIN changed' : 'New PIN saved. Tell ' + (firstName(x) || 'them') + ' the new PIN.'); render();
  } catch (e) { btn.disabled = false; sh(/invalid-credential|wrong-password/.test(e.code || e.message) ? (mine ? 'The current PIN is wrong.' : 'Their saved PIN did not work. They can change it themselves in My Rx & e-signature.') : errText(e)); }
}
/* admin: a doctor who used their own EMR now gets a login; their visits move to the new login */
async function giveLoginGo(btn) {
  const id = btn.dataset.sid, x = staffById(id), n = $('#spNew').value.trim(), e2 = $('#spErr'), sh = m => { e2.hidden = false; e2.textContent = m; };
  const wk = weakPin(n); if (wk) return sh(wk); if (n !== $('#spNew2').value.trim()) return sh('The two PINs are not the same.');
  btn.disabled = true;
  try {
    const email = hiddenEmail(), uid = await busy(db.createAccount(email, n)), { id: _old, ...rest } = x;
    const y = { ...rest, email, noLogin: false, ownEmr: !!$('#glOwn').checked };
    await db.set('staff', uid, y, false);
    await db.set('pins', uid, { pin: n, at: stamp() }, false); await syncLogin({ id: uid, ...y });
    S.pins = S.pins || {}; S.pins[uid] = { id: uid, pin: n };
    const vs = await db.find('visits', [['doctorId', '==', id]]).catch(() => []);
    for (const v of vs) await db.set('visits', v.id, { doctorId: uid }).catch(() => {});
    await db.set('staff', id, { active: false, mergedTo: uid });
    closeModal(); toast(loginName(y) + ' can now log in with their name and PIN.'); render();
  } catch (e) { btn.disabled = false; sh(errText(e)); }
}

/* ---------------- events ---------------- */
/* buttons (not form submit): works inside preview windows that block forms; Enter key still works */
function doLogin() {
  const el = $('#lErr'), show = m => { el.hidden = false; el.textContent = m; };
  if ($('#lPin')) {
    const o = $('#lWho').selectedOptions[0], pin = $('#lPin').value.trim();
    if (!PIN_RE.test(pin)) return show('Type your 6-digit PIN.');
    try { localStorage.setItem('hhLastLogin', o.value); } catch (e) { }
    busy(db.signIn(o.dataset.em, pin)).catch(x => { $('#lPin').value = ''; show(/invalid-credential|wrong-password/.test(x.code || x.message) ? 'Wrong PIN.' : errText(x)); });
    return;
  }
}
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'fLogin') doLogin(); if (e.target.id === 'fSetup') doSetup(); });
document.addEventListener('keydown', e => { if (e.key !== 'Enter') return;
  if (e.target.id === 'labQ') { e.preventDefault(); const b = $('#labRes .lres button:not([disabled])'); if (b) b.click(); return; } const f = e.target.closest && e.target.closest('form'); if (!f) return; e.preventDefault(); if (f.id === 'fLogin') doLogin(); if (f.id === 'fSetup') doSetup(); if (f.id === 'fDoc') docLoginGo(); });
document.addEventListener('click', e => {
  const t = e.target.closest('[data-view],[data-act]'); if (!t || t.tagName === 'SELECT') return;
  if (document.body.classList.contains('busy')) { e.preventDefault(); return; }   /* still working on the last click */
  if (t._lastClick && Date.now() - t._lastClick < 600) return;   /* a quick double click counts once */
  t._lastClick = Date.now();
  if (t.dataset.view) { if (S.view === 'consult') saveNote(); if (t.dataset.view === 'admin') rsConfig().then(() => { if (S.view === 'admin') render(); }).catch(() => {}); S.view = t.dataset.view; S.q = ''; render(); scrollTo(0, 0); return; }
  const a = t.dataset.act, n = S.note;
  if (a && a.startsWith('fu-') && fuAct(a, t)) return;
  switch (a) {
    case 'setup': viewSetup(); break;
    case 'login': doLogin(); break;
    case 'doc-login': modal(docLoginForm()); setTimeout(() => { const x = $('#dlPw'); if (x) x.focus(); }, 30); break;
    case 'doc-login-go': docLoginGo(); break;
    case 'df': S.df = t.dataset.d; render(); break;
    case 'add-open': S.addOpen = true; render(); setTimeout(() => { const a = $('#addCard'); if (a) a.scrollIntoView({ behavior: 'smooth', block: 'start' }); const w = $('#wq'); if (w) w.focus({ preventScroll: true }); }, 200); break;
    case 'add-close': S.addOpen = false; S.sel = null; S.q = ''; S.ci = {}; render(); break;
    case 'main-now': if (!DEMO && !S.links.mainKey) { toast(errText(new Error('NOLINK'))); break; } t.disabled = true; mainBusy = false; busy(mainSync()).then(() => { render(); toast(S.mainErr ? 'HappyHearts Main: ' + S.mainErr : 'Up to date with HappyHearts Main'); }); break;
    case 'mp-add': { const x = (S.mainPend || [])[+t.dataset.i], d = staffById($(`[data-mpdoc="${t.dataset.i}"]`).value); if (!x || !d) break;
      t.disabled = true; addFromMain(x.r, d, x.items).then(() => { S.mainPend = S.mainPend.filter(y => y !== x); const el = $('#mainPend'); if (el) el.outerHTML = mainPendHtml(); }).catch(fail); break; }
    case 'backup-json': backupJson().catch(fail); break;
    case 'rs-pass': rsConfig().then(c0 => rsPassForm(!!(c0 && c0.hash))).catch(fail); break;
    case 'rs-pass-save': rsPassSave().catch(fail); break;
    case 'rs-step2': rsStep2(); break;
    case 'rs-go': rsGo(); break;
    case 'clear-practice': clearForm(); break;
    case 'clear-go': clearGo(); break;
    case 'export-csv': exportCsv().catch(fail); break;
    case 'set-theme': setPref('hhTheme', 'theme', t.dataset.v); break;
    case 'set-accent': setPref('hhAccent', 'accent', t.dataset.v); break;
    case 'go-add': { const a = $('#addCard'); if (a) a.scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(() => { const w = $('#wq'); if (w) w.focus({ preventScroll: true }); }, 350); break; }
    case 'do-setup': doSetup(); break;
    case 'tologin': viewLogin(); break;
    case 'mypin': modal(`<h2>Change my PIN</h2><div class="one" style="margin-top:12px"><label class="f">Current PIN (or password)<input id="mpOld" type="password" autocomplete="current-password"></label><label class="f">New 6-digit PIN<input id="mpNew" type="password" inputmode="numeric" maxlength="6"></label><label class="f">New PIN again<input id="mpNew2" type="password" inputmode="numeric" maxlength="6"></label><div id="mpErr" class="alert" hidden></div></div><div class="acts" style="margin-top:12px"><button class="btn pri" data-act="mypin-go">Save new PIN</button><button class="btn" data-act="close">Cancel</button></div>`); break;
    case 'mypin-go': { const o = $('#mpOld').value, n = $('#mpNew').value.trim(), e2 = $('#mpErr'), sh = m => { e2.hidden = false; e2.textContent = m; };
      const wk = weakPin(n); if (wk) return sh(wk); if (n !== $('#mpNew2').value.trim()) return sh('The two new PINs are not the same.');
      t.disabled = true; busy(db.changePw(o, n)).then(() => db.set('pins', S.me.id, { pin: n, at: stamp() }, false)).then(() => { syncLogin(S.me); closeModal(); toast('PIN changed'); })
        .catch(x => { t.disabled = false; sh(/invalid-credential|wrong-password/.test(x.code || x.message) ? 'The current PIN is wrong.' : errText(x)); }); break; }
    case 'logout': db.signOut(); break;
    case 'switch-user': if (confirm('Log out ' + loginName(S.me) + ' on this device?\n\nTo log in again you need the name and 6-digit PIN.')) { if (S.view === 'consult') saveNote(); db.signOut(); } break;
    case 'open': openVisit(t.dataset.vid); break;
    case 'rxo-new': rxoNew(); break;
    case 'rxo-open': rxoOpen(t.dataset.id); break;
    case 'rxo-copy': { const id = t.dataset.id, src = S.note && S.note.id === id ? S.note : (S.rxoToday || []).concat(S.rxoAll || [], (S.mp && S.mp.rxo) || []).find(x => x.id === id); if (src) rxoNew(src); else db.get('notes', id).then(x => x && rxoNew(x)).catch(fail); break; }
    case 'rxo-void': rxoVoid(); break;
    case 'reopen': t.disabled = true; reopenVisit(t.dataset.vid).finally(() => { t.disabled = false; }); break;
    case 'owndone': db.set('visits', t.dataset.vid, { status: 'done', finished: stamp() }).catch(fail); toast('Marked done'); break;
    case 'hv': S.hv = t.dataset.vid === S.vid ? null : t.dataset.vid; render(); break;
    case 'tab': S.tab = t.dataset.t; S.hv = null; render(); scrollTo(0, 0); if (S.tab === 'scan' && !S.labRes) { S.labRes = { loading: true }; render(); loadLabResults(); } break;   /* Lab results tab: loads the HappyHearts results at once */
    case 'close-consult': saveNote(); S.rxo = false; S.view = 'today'; render(); toast('Saved'); break;
    case 'sel': db.get('patients', t.dataset.pid).then(p => { S.sel = p; render(); }).catch(fail); break;
    case 'from-main': { const r = (searchPatients.extra || [])[+t.dataset.i]; if (!r) break; fromMain(r).then(p => { if (t.dataset.mode === 'open') openPatient(p); else { S.sel = p; render(); } }).catch(fail); break; }
    case 'mp-day': { const M = S.mp, d = t.dataset.d; M.open[d] = !M.open[d]; render(); if (M.open[d]) mpNotes(d); break; }
    case 'open-pt': db.get('patients', t.dataset.pid).then(openPatient).catch(fail); break;
    case 'sel-cur': S.sel = S.pt; S.view = 'today'; render(); break;
    case 'unsel': S.sel = null; render(); break;
    case 'add-today': addToday(); break;
    case 'remove': { const v = S.today.find(x => x.id === t.dataset.vid); if (v && v.from === 'main') db.set('visits', v.id, { status: 'removed', removedBy: S.me.name, removedAt: stamp() }).catch(fail); else db.del('visits', t.dataset.vid).catch(fail); break; }
    case 'vitals': { const v = S.today.find(x => x.id === t.dataset.vid); if (v) modal(vitalsForm(v)); break; }
    case 'delv': { const v = S.today.find(x => x.id === t.dataset.vid); if (!v) break; if (v.status !== 'waiting') { toast('Only a waiting patient can be deleted'); break; }
      const fm = v.from === 'main' && v.mainRef;
      modal(`<h2 style="color:var(--red)">Delete this entry?</h2><p class="mute">${esc(v.pname)} · ${esc(v.pno || 'number pending')} · today ${esc(v.time || '')} · ${esc(short(staffById(v.doctorId)) || '')}</p>
      <div class="one">${fm ? `<label class="ck"><input type="checkbox" id="dvMain"> Also delete in HappyHearts Main${v.mainNo ? ' (' + esc(v.mainNo) + (v.mainItems ? ' · ' + esc(v.mainItems) : '') + ')' : ''}</label><small class="mute" style="display:block;margin:-4px 0 6px 26px">Tick only if the Main entry itself is wrong. It is kept there as Void with your name and reason, and no longer counted in the census or income.</small>` : ''}
      <label class="f">Reason for deleting *<input id="dvWhy" maxlength="200" placeholder="e.g. Wrong patient, duplicate entry"></label>
      <label class="f">Your PIN *<input id="dvPin" type="password" inputmode="numeric" maxlength="6" autocomplete="off"></label>
      <div class="note">Only a waiting patient (not yet seen). The patient record and earlier visits stay.${fm ? ' If the Main entry also has lab tests or procedures, delete it in Main instead.' : ''}</div><div id="dvErr" class="alert" hidden></div></div>
      <div class="acts" style="margin-top:12px"><button class="btn pri" data-act="delv-go" data-vid="${v.id}" style="background:var(--red);border-color:var(--red)">Delete entry</button><button class="btn" data-act="close">Cancel</button></div>`); setTimeout(() => { const w = $('#dvWhy'); if (w) w.focus(); }, 50); break; }
    case 'delv-go': t.disabled = true; busy(delVisit(t.dataset.vid)).finally(() => { t.disabled = false; }); break;
    case 'owntog': { const v = S.today.find(x => x.id === t.dataset.vid); if (!v || v.status === 'done') break; db.set('visits', v.id, { own: !v.own }).catch(fail); toast(v.own ? v.pname + ': back to this EMR' : v.pname + ': Own EMR (the secretary marks it done)'); break; }
    case 'chdoc': { const v = S.today.find(x => x.id === t.dataset.vid); if (!v) break; if (v.status !== 'waiting') { toast('Only a waiting patient can move to another doctor'); break; }
      const ds = docsHere().filter(d => d.id !== v.doctorId); if (!ds.length) { toast('No other doctor in Staff'); break; }
      modal(`<h2>Change doctor · ${esc(v.pname)}</h2><p class="mute">${esc(v.pno || 'number pending')}${v.from === 'main' ? ' · From Main' + (v.mainNo ? ' · ' + esc(v.mainNo) : '') : ''} · now with <b>${esc(short(staffById(v.doctorId)) || '—')}</b></p>
      <div class="one"><label class="f">Move to<select id="cdDoc">${ds.map(d => `<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select></label>
      <label class="ck"><input type="checkbox" id="cdOwn"${ds[0].ownEmr ? ' checked' : ''}> Doctor records this visit in their own EMR</label>
      <div class="note">Vitals stay with the patient. Only while the patient is <b>Waiting</b> (not yet seen).${v.from === 'main' ? ' For the doctor’s fee, also change the doctor in HappyHearts Main.' : ''}</div></div>
      <div class="acts" style="margin-top:12px"><button class="btn pri" id="cdGo" data-act="chdoc-go" data-vid="${v.id}">Move to ${esc(short(ds[0]))}</button><button class="btn" data-act="close">Cancel</button></div>`); break; }
    case 'chdoc-go': { const v = S.today.find(x => x.id === t.dataset.vid), nd = staffById($('#cdDoc').value); if (!v || !nd) break;
      if (v.status !== 'waiting') { closeModal(); toast('The doctor already started this consult; it cannot move'); break; }
      db.set('visits', v.id, { doctorId: nd.id, own: $('#cdOwn').checked, movedFrom: v.doctorId, movedBy: S.me.name, movedAt: stamp() }).catch(fail); closeModal(); toast(v.pname + ' moved to ' + short(nd) + '’s list'); break; }
    case 'save-vitals': { const vitals = {}; VIT.forEach(([k]) => { vitals[k] = $('#vf_' + k).value.trim(); }); db.set('visits', t.dataset.vid, { vitals, vitalsSrc: 'emr' }).catch(fail); closeModal(); toast('Vitals updated'); break; }
    case 'newpt': { const parts = String(S.q || '').split(','), pre = parts.length > 1 ? { last: parts[0].trim(), first: parts.slice(1).join(',').trim() } : { last: String(S.q || '').trim() };
      const cap = x => String(x || '').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
      modal(ptForm({ last: cap(pre.last), first: cap(pre.first) }, t.dataset.then)); $(pre.last ? (pre.first ? '#pf_sex' : '#pf_first') : '#pf_last').focus(); break; }
    case 'editpt': modal(ptForm(S.pt)); break;
    case 'save-pt': t.disabled = true; savePt(t.dataset.pid, t.dataset.then).finally(() => { t.disabled = false; }); break;
    case 'close': closeModal(); break;
    case 'rx-copy': { const last = rxLast(n); if (!last) break; const have = new Set((n.rx || []).filter(r => r.g).map(medKey)), off = S.rxOff || {};
      const add = last.rx.filter(r => String(r.g || '').trim()).filter((r, i) => !have.has(medKey(r)) && !off[i]).map(r => ({ ...r }));
      n.rx = (n.rx || []).filter(r => r.g).concat(add); touch(); render(); toast(add.length + ' medicine' + (add.length === 1 ? '' : 's') + ' copied from ' + fdate(last.date)); break; }
    case 'rx-copy-hide': S.rxCopyHide = n.id; render(); break;
    case 'rx-copy-show': S.rxCopyHide = null; render(); break;
    case 'mm-del': { const L = myMeds().slice(), i = +t.dataset.i; if (!L[i]) break; if (!t.dataset.sure) { t.dataset.sure = '1'; t.textContent = 'Click again to remove'; break; } L.splice(i, 1); S.me.meds = L; db.set('staff', S.me.id, { meds: L }).then(() => { toast('Removed from My medicines'); render(); drugsDl(); }).catch(fail); break; }
    case 'rx-add': n.rx = n.rx || []; n.rx.push({ g: '', b: '', f: '', q: '', s: '' }); touch(); $('#rxlist').innerHTML = rxRows(n); $('#rxlist .rxwrap:last-child input').focus(); break;
    case 'rx-del': n.rx.splice(+t.dataset.i, 1); touch(); $('#rxlist').innerHTML = rxRows(n); refreshPrev(); break;
    case 'copy-last': case 'copy-from': {
      const src = a === 'copy-from' ? S.hist.find(x => x.id === t.dataset.vid) : S.hist.filter(x => x.id !== n.id && (x.rx || []).some(r => r.g)).slice(-1)[0]; if (!src) break;
      n.rx = (n.rx || []).filter(r => r.g).concat(src.rx.filter(r => r.g).map(r => ({ ...r }))); touch(); S.hv = null; S.tab = 'rx'; render(); toast('Copied meds from ' + fdate(src.date)); break; }
    case 'send': sendQ(t.dataset.k); break;
    case 'q-sendlab': { const q = S.qNew.concat(S.qDay).find(x => x.id === t.dataset.qid); if (!q) break;
      if (!DEMO && !S.links.mainKey) { toast(errText(new Error('NOMAIN'))); break; }
      t.disabled = true; t.classList.add('working'); t.innerHTML = '<span class="spin" aria-hidden="true"></span> Sending to reception…'; secSendLab(q).catch(fail).finally(() => render()); break; }
    case 'q-withdrawlab': { const q = S.qNew.concat(S.qDay).find(x => x.id === t.dataset.qid); if (!q) break;
      if (!t.dataset.sure) { t.dataset.sure = '1'; t.textContent = 'Click again to withdraw'; break; }
      t.disabled = true; t.classList.add('working'); t.innerHTML = '<span class="spin" aria-hidden="true"></span> Withdrawing…';
      main('draft_cancel', { ref: q.labRef }).then(r => {
        if (r.status === 'Done') { S.dst[q.labRef] = 'Done'; render(); return toast('Already encoded and paid at reception. Ask reception to cancel it in Main.', 8000); }
        delete S.dst[q.labRef];
        return db.set('queue', q.id, { labRef: '', labSentAt: '', labWithdrawn: stamp() }).then(() => toast('Withdrawn: removed from reception\'s list'));
      }).catch(fail); break; }
    case 'lab-results': loadLabResults(); break;
    case 'lab-add': { if (!n) break; const nm = t.dataset.name; n.labs = n.labs || []; if (!n.labs.includes(nm)) n.labs.push(nm); touch(); render(); setTimeout(() => { const x = $('#labQ'); if (x) x.focus(); }, 30); break; }
    case 'lab-rm': { if (!n) break; n.labs = (n.labs || []).filter(x => x !== t.dataset.name); touch(); render(); break; }
    case 'lab-pdf': { const w = window.open('', '_blank'); lab('emr_pdf', { ref: t.dataset.ref, vid: t.dataset.vid || '', img: t.dataset.img || '' }).then(r => stampFoot(r.b64, r.foot)).then(b => { const u = URL.createObjectURL(b64Blob(b, 'application/pdf')); if (w) w.location = u; else window.open(u, '_blank'); }).catch(e => { if (w) w.close(); fail(e); }); break; }
    case 'rtab': S.rtab = t.dataset.r; render(); break;
    case 'nofu': if (n) { n.fu = ''; touch(); render(); } break;
    case 'staff-rm': staffRemove(t.dataset.sid); break;
    case 'staff-rm-go': staffRemoveGo(t.dataset.sid); break;
    case 'img-show': { S.imgView = S.imgView || {}; S.imgView[t.dataset.img] = 1; const id = t.dataset.img, rq = { ref: t.dataset.ref, vid: t.dataset.vid || '', img: id }; render();
      (S.imgPdf && S.imgPdf[id] ? Promise.resolve(S.imgPdf[id]) : lab('emr_pdf', rq).then(r => stampFoot(r.b64, r.foot)).then(b => { S.imgPdf = S.imgPdf || {}; S.imgPdf[id] = b; return b; }))
        .then(b => pdfPages($('#ipv-' + id), b)).catch(e => { const el = $('#ipv-' + id); if (el) el.innerHTML = '<span class="mute">' + esc(errText(e)) + '</span>'; }); break; }
    case 'img-hide': if (S.imgView) delete S.imgView[t.dataset.img]; render(); break;
    case 'mc-relink': n.mc.dx = null; touch(); render(); break;
    case 'mcmode': S.mcMode = t.dataset.m; render(); break;
    case 'ref-relink': n.ref = n.ref || {}; n.ref.dx = null; touch(); render(); break;
    case 'ref-reset': n.ref = n.ref || {}; n.ref.open = null; touch(); render(); break;
    case 'ref-savedef': { const v = S.visit, cur = refOpen(n, v), esc2 = x => String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      let tpl = cur; [[v.pfull || v.pname, '{name}'], [String(age(v.pbday)), '{age}'], [v.paddr || (S.pat && S.pat.addr) || '', '{address}']].forEach(([x, ph]) => { if (x) tpl = tpl.replace(new RegExp(esc2(x), 'g'), ph); });
      S.me.refOpen = tpl; db.set('staff', S.me.id, { refOpen: tpl }).then(() => toast('Saved. New referral letters start with this wording.')).catch(fail);
      n.ref = n.ref || {}; n.ref.open = null; touch(); render(); break; }
    case 'ape-allnormal': n.ape = n.ape || {}; APE_SYS.forEach(([k]) => { setP(n.ape, 'sys.' + k + '.s', 'N'); }); touch(); render(); break;
    case 'ape-assess': n.ape = n.ape || {}; n.ape.assess = n.a || ''; touch(); render(); break;
    case 'ape-fill': apeFill(); break;
    case 'ape-blank': preview(apeBlank()); break;
    case 'finish': { saveNote(); const vv = S.visit; S.view = 'today'; render();
      db.get('visits', vv.id).then(live => {
        if (live && live.status === 'removed') { toast('Saved your notes. The secretary had deleted this entry, so it stays off the list. Ask her if it was a mistake.', 8000); return; }
        vv.status = 'done'; return db.set('visits', vv.id, { status: 'done', finished: stamp() }).then(() => toast('Consult finished'));
      }).catch(fail); break; }
    case 'dl-pdf': dlPdf(t.dataset.kind, t); break;
    case 'preview-here': if (n && isDoc()) { const er = docReady(n, t.dataset.kind); if (er) { toast(er); break; } numberFor(n, t.dataset.kind); } preview(sheetData(t.dataset.kind, n, S.visit)); render(); break;
    case 'reprint-old': { const x = S.hist.find(h => h.id === t.dataset.vid); preview(sheetData(t.dataset.kind, x, S.visit)); break; }
    case 'qprint': { const q = S.qNew.concat(S.qDay).find(x => x.id === t.dataset.qid); if (q) preview(q.sheet, q.id); break; }
    case 'qf': S.qf = t.dataset.f; render(); break;
    case 'q-done': db.set('queue', t.dataset.qid, { status: 'done', doneAt: stamp(), doneBy: S.me.name, day: today() }).then(() => toast('Done: moved to the bottom')).catch(fail); break;
    case 'q-undone': { const q = S.qNew.concat(S.qDay).find(x => x.id === t.dataset.qid); db.set('queue', t.dataset.qid, { status: q && q.prints ? 'printed' : 'new', doneAt: '' }).catch(fail); break; }
    case 'q-del': { const q = S.qNew.concat(S.qDay).find(x => x.id === t.dataset.qid); if (!q) break;
      if (q.labRef) { toast(S.dst[q.labRef] === 'Done' ? 'This request was already paid at reception. Ask reception to cancel it in Main first.' : 'This request was sent to reception. Click Withdraw first.', 6000); break; }
      if (!t.dataset.sure) { t.dataset.sure = '1'; t.classList.add('sure'); toast('Click the trash icon again to delete'); break; }
      db.set('queue', q.id, { status: 'deleted', deletedAt: stamp(), deletedBy: S.me.name, day: today() }).then(() => toast('Deleted from the print queue')).catch(fail); break; }
    case 'q-edit': { const q = S.qNew.concat(S.qDay).find(x => x.id === t.dataset.qid); if (!q) break; const P0 = q.sheet.patient || {};
      const a0 = adjFor(q.sheet), dn = short(q.sheet.doctor) || 'this doctor', ape = q.kind === 'ape'; S.qe = { qid: q.id, m: a0.m || 'normal', n: a0.n || 'normal' };
      const seg = (k, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button type="button" class="${S.qe[k] === v ? 'on' : ''}" data-act="qe-${k}" data-v="${v}" aria-pressed="${S.qe[k] === v}">${l}</button>`).join('')}</div>`;
      modal(`<div class="qewrap"><div class="qeform"><h2>Edit before printing · ${KIND[q.kind]}</h2><p class="mute" style="margin-top:4px">Patient details and date only. To change medicines, tests or the diagnosis, ask ${esc(short(q.sheet.doctor))} to change it in the consult and send it again.</p>
      <div class="fg" style="margin-top:12px"><label class="f">Patient name<input id="qeName" value="${esc(P0.name)}"></label><label class="f">Date<input id="qeDate" type="date" value="${esc(q.sheet.date || '')}"></label>
      <label class="f">Birthday<input id="qeBday" type="date" value="${esc(P0.bday || '')}"></label><label class="f">Sex<select id="qeSex"><option value="M"${P0.sex === 'M' ? ' selected' : ''}>M</option><option value="F"${P0.sex === 'F' ? ' selected' : ''}>F</option></select></label></div>
      <label class="f" style="margin-top:10px">Address<input id="qeAddr" value="${esc(P0.addr || '')}"></label>
      ${ape ? '' : `<div class="qesec">PRINT LAYOUT</div><div class="fg"><div class="f">Page margins${seg('m', [['narrow', 'Narrow'], ['normal', 'Normal'], ['wide', 'Wide']])}</div><div class="f">Doctor's name${seg('n', [['normal', 'Normal'], ['small', 'Smaller'], ['two', '2 lines']])}</div></div>
      <label class="ck" style="margin-top:10px"><input type="checkbox" id="qeRem"> Remember this for ${esc(dn)}’s prints on this computer</label>
      <div class="note" style="margin-top:8px">Long names wrap by themselves. Use these if the printer still cuts something.</div>`}
      <div class="acts" style="margin-top:14px"><button class="btn pri" data-act="q-edit-save" data-qid="${q.id}">Save</button><button class="btn" data-act="qe-pdf" data-qid="${q.id}">⬇ Download PDF</button><button class="btn" data-act="close">Cancel</button></div>
      <small class="mute">PDF: open it in any PDF app to choose the printer, paper size or “Fit to page”, or send it by email or Messenger.</small></div>
      <div class="qepv"><b>Preview</b><div class="prev" id="qePrev">${sheetsHtml(qeSheet(q), qeSize(q))}</div></div></div>`);
      $('#mbox').oninput = () => qeDraw(q); break; }
    case 'qe-m': case 'qe-n': { if (!S.qe) break; S.qe[t.dataset.act.slice(3)] = t.dataset.v; t.parentNode.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b === t); b.setAttribute('aria-pressed', b === t); }); const q = S.qNew.concat(S.qDay).find(x => x.id === S.qe.qid); if (q) qeDraw(q); break; }
    case 'qe-pdf': { const q = S.qNew.concat(S.qDay).find(x => x.id === t.dataset.qid); if (!q) break; t.disabled = true; const l0 = t.textContent; t.textContent = 'Making PDF…';
      sheetPdf(qeSheet(q), qeSize(q)).then(() => toast('PDF downloaded')).catch(fail).finally(() => { t.disabled = false; t.textContent = l0; }); break; }
    case 'pv-pdf': { if (!pv) break; t.disabled = true; const l0 = t.textContent; t.textContent = 'Making PDF…'; sheetPdf(pv.D, pv.size).then(() => toast('PDF downloaded')).catch(fail).finally(() => { t.disabled = false; t.textContent = l0; }); break; }
    case 'q-edit-save': { const q = S.qNew.concat(S.qDay).find(x => x.id === t.dataset.qid); if (!q) break;
      const sh = clone(q.sheet), nm = $('#qeName').value.trim(); if (!nm) { toast('Type the patient name'); break; }
      sh.patient = { ...sh.patient, name: nm, full: nm === sh.patient.name ? sh.patient.full : nm, bday: $('#qeBday').value, sex: $('#qeSex').value, addr: $('#qeAddr').value.trim() }; sh.date = $('#qeDate').value || sh.date;
      if (q.kind !== 'ape' && S.qe) { sh.adj = { m: S.qe.m, n: S.qe.n }; if ($('#qeRem') && $('#qeRem').checked) { try { localStorage.setItem(ADJ_KEY((sh.doctor || {}).uid), JSON.stringify(sh.adj)); } catch (e) { } } }
      db.set('queue', q.id, { sheet: sh, editedBy: S.me.name, editedAt: stamp() }).then(() => { closeModal(); toast('Saved. Print it to see the change.'); }).catch(fail); break; }
    case 'verify-mc': { const no = $('#vcNo').value.trim().toUpperCase().replace(/\s/g, '').replace(/^E-?REF\.?(NO\.?)?/, ''), out = $('#vcRes');
      if (/^RF-/.test(no)) {
        if (!refNoValid(no)) { out.innerHTML = '<div class="alert">Not a valid HappyHearts referral number. Check each letter, or the letter may be fake.</div>'; break; }
        db.get('certs', no).then(x => { out.innerHTML = x ? `<div class="okn"><b>Genuine.</b> Referral letter for <b>${esc(x.pname)}</b>${x.pno ? ' (' + esc(x.pno) + ')' : ''}, dated ${esc(fdate(x.date))}, by ${esc(x.doctor)}.${x.to || x.hosp ? '<br>To: ' + esc([x.to, x.hosp].filter(Boolean).join(', ')) : ''}${x.dx ? '<br>Diagnosis: ' + esc(x.dx) : ''}${x.why ? '<br>Reason: ' + esc(x.why) : ''}<br><small>Compare these with the paper. Any difference means it was altered.</small></div>` : '<div class="alert">No referral with this number was issued by HappyHearts.</div>'; }).catch(fail); break; }
      if (/^HH-/.test(no)) {
        if (!erefValid(no)) { out.innerHTML = '<div class="alert">Not a valid HappyHearts E-Ref. No. Check each letter, or the paper may be fake.</div>'; break; }
        db.get('certs', no).then(x => { out.innerHTML = !x ? '<div class="alert">No paper with this E-Ref. No. was issued by HappyHearts.</div>' : x.void ? `<div class="alert"><b>VOIDED.</b> This E-Ref. No. was cancelled by ${esc(x.doctor)} on ${esc(fdate(String(x.voidAt || '').slice(0, 10)))}. The paper must not be honored.</div>` : `<div class="okn"><b>Genuine.</b> ${/lab$/.test(x.kind) ? 'Lab request' : /ape$/.test(x.kind) ? 'APE / medical exam form' : 'Prescription'}${x.rxo ? ' (Rx only)' : ''} for <b>${esc(x.pname)}</b>${x.pno ? ' (' + esc(x.pno) + ')' : ''}${x.page ? ', ' + esc(x.page) + ' yrs' : ''}${x.psex ? ' / ' + esc(x.psex) : ''}, dated ${esc(fdate(x.date))}, by ${esc(x.doctor)}.<br>${/lab$/.test(x.kind) ? 'Tests' : /ape$/.test(x.kind) ? 'Result' : 'Medicines'}: ${esc(x.items || '–')}<br><small>Compare these with the paper. Any difference means it was altered.</small></div>`; }).catch(fail); break; }
      if (!mcNoValid(no)) { out.innerHTML = '<div class="alert">Not a valid HappyHearts certificate number. Check each letter, or the certificate may be fake.</div>'; break; }
      db.get('certs', no).then(x => { out.innerHTML = x ? `<div class="okn"><b>Genuine.</b> Issued to <b>${esc(x.pname)}</b> (${esc(x.pno)}) on ${esc(fdate(x.date))} by ${esc(x.doctor)}.${x.rec ? '<br>Recommendation: ' + esc(x.rec) : ''}${x.purpose ? '<br>Purpose: ' + esc(x.purpose) : ''}<br><small>Compare these with the paper. Any difference means it was altered.</small></div>` : '<div class="alert">No certificate with this number was issued by HappyHearts.</div>'; }).catch(fail); break; }
    case 'do-print': {
      const fs = (($('#mbox .sheet.ape') || {}).style || {}).fontSize || '';
      $('#printRoot').innerHTML = sheetsHtml(pv.D, pv.size); $('#pageStyle').textContent = `@page{size:${pv.size};margin:0}`;
      if (fs) $('#printRoot .sheet').style.fontSize = fs;
      if (pv.qid) { const q = S.qNew.concat(S.qDay).find(x => x.id === pv.qid); db.set('queue', pv.qid, { status: 'printed', prints: ((q && q.prints) || 0) + 1, printedAt: stamp(), printedBy: S.me.name, day: today() }).catch(fail); }
      closeModal(); setTimeout(() => { try { window.print(); } catch (x) {} }, 50); break; }
    case 'view-scan': viewScan(t.dataset.sid); break;
    case 'type-res': typeResForm(); break;
    case 'drive-usage': lab('emr_storage', {}).then(d => { S.drv = d; const el = $('#drvUse'); if (el) el.innerHTML = drvHtml(d); }).catch(fail); break;
    case 'tr-save': typeResSave(); break;
    case 'up-go': { const f = pendFiles; pendFiles = []; closeModal(); busy(addScans(f)); break; }
    case 'del-scan': if (t.dataset.sure) db.del('scans', t.dataset.sid).catch(fail); else { t.dataset.sure = '1'; t.textContent = 'Click again to delete'; } break;
    case 'sig-clear': db.set('staff', S.me.id, { sig: '' }).catch(fail); break;
    case 'sig-draw': sigPad(); break;
    case 'sig-pad-clear': { const cv = $('#sigpad'); cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); delete cv.dataset.ink; break; }
    case 'sig-pad-save': { const cv = $('#sigpad'); if (!cv.dataset.ink) { toast('Sign in the box first'); break; } try { const u = cleanSig(cv); closeModal(); saveSig(S.me.id, u).catch(fail); } catch (x) { fail(x); } break; }
    case 'add-staff': addStaff(); break;
    case 'set-pin': setPinForm(t.dataset.sid); setTimeout(() => { const f = $('#spOld') || $('#spNew'); if (f) f.focus(); }, 30); break;
    case 'set-pin-go': setPinGo(t); break;
    case 'give-login': { const x = staffById(t.dataset.sid); modal(`<h2>Give EMR login · ${esc(loginName(x))}</h2><p class="mute">They will log in with their name and this PIN. Their patients so far stay with them.</p><div class="one"><label class="f">6-digit PIN<input id="spNew" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></label><label class="f">PIN again<input id="spNew2" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></label><label class="ck"><input type="checkbox" id="glOwn"> Still records visits in their own EMR (only views lists here)</label><div id="spErr" class="alert" hidden></div></div><div class="acts" style="margin-top:12px"><button class="btn pri" data-act="give-login-go" data-sid="${esc(x.id)}">Give login</button><button class="btn" data-act="close">Cancel</button></div>`); break; }
    case 'give-login-go': giveLoginGo(t); break;
    case 'add-clinic': db.set('clinics', 'c' + Date.now().toString(36), { name: 'New clinic', addr: '', phone: '' }).catch(fail); break;
    case 'save-link': db.set('config', 'links', { url: $('#lkUrl').value.trim(), key: $('#lkKey').value.trim(), mainUrl: $('#lkMainUrl').value.trim(), mainKey: $('#lkMainKey').value.trim() }).then(() => { toast('Link saved'); catAt = 0; }).catch(fail); break;
    case 'test-link': { const old = S.links; S.links = { url: $('#lkUrl').value.trim(), key: $('#lkKey').value.trim(), mainUrl: $('#lkMainUrl').value.trim(), mainKey: $('#lkMainKey').value.trim() };
      const ok = [], bad = [];
      busy(Promise.all([main('ping', {}, 1).then(() => ok.push('Main')).catch(e => bad.push('Main: ' + errText(e))), lab('emr_ping', {}, 1).then(() => ok.push('Lab')).catch(e => bad.push('Lab: ' + errText(e)))]))
        .then(() => toast((ok.length ? 'Connected: ' + ok.join(' and ') + '. ' : '') + bad.join(' · '), bad.length ? 9000 : 4000)).finally(() => { S.links = old; }); break; }
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'fuTpl') { fuTplSample(); return; }
  const t = e.target, n = S.note;
  if (S.view === 'consult' && n) {
    if (t.id === 'labQ') { const r = $('#labRes'); if (r) r.innerHTML = labResHtmlQ(t.value); return; }
    if (t.dataset.rw && n.rxonly) { n.who = n.who || rxoWho(); n.who[t.dataset.rw] = t.dataset.rw === 'last' ? t.value.toUpperCase() : t.value; S.visit = rxoVisit(n); touch(); refreshPrev(); return; }
    if (t.dataset.f) { n[t.dataset.f] = t.value; touch(); refreshPrev(); return; }
    if (t.dataset.vv) { n.vitals = n.vitals || {}; n.vitals[t.dataset.vv] = t.value; touch(); const bm = $('#apeBmi'); if (bm) bm.value = bmiOf(n.vitals); refreshPrev(); db.set('visits', S.visit.id, { vitals: { [t.dataset.vv]: t.value } }).catch(() => {}); return; }
    if (t.dataset.rx) { n.rx[+t.dataset.rx][t.dataset.k] = t.value; touch(); refreshPrev(); return; }
    if (t.dataset.mc) { n.mc = n.mc || { dx: null, rem: '' }; setP(n.mc, t.dataset.mc, t.value); touch(); refreshPrev(); return; }
    if (t.dataset.rf) { n.ref = n.ref || { dx: null, open: null }; n.ref[t.dataset.rf] = t.value; touch(); refreshPrev(); return; }
    if (t.dataset.ape) { n.ape = n.ape || {}; setP(n.ape, t.dataset.ape, t.value); touch(); refreshPrev(); return; }
  }
  if (t.dataset.ci) { S.ci.v = S.ci.v || {}; S.ci.v[t.dataset.ci] = t.value; return; }
  if (t.id === 'ciTime') { S.ci.time = t.value; return; }
  if (t.id === 'wq') { S.q = t.value; searchPatients(t.value, $('#wres'), 'sel'); }
  else if (t.id === 'pq') { S.q = t.value; searchPatients(t.value, $('#pres'), 'open'); }
  else if (t.dataset.ds) { clearTimeout(t._t); if (t.dataset.ds === 'name' && (S.me.titles == null || S.me.titles === '') && titlesOf(S.me)) { S.me.titles = titlesOf(S.me); db.set('staff', S.me.id, { titles: S.me.titles }).catch(fail); } S.me[t.dataset.ds] = t.value; t._t = setTimeout(() => db.set('staff', S.me.id, { [t.dataset.ds]: t.value }).then(() => { if (['name', 'titles'].includes(t.dataset.ds)) syncLogin(S.me); }).catch(fail), 600); refreshPrevDemo(); }
  else if (t.dataset.cf) { clearTimeout(t._t); t._t = setTimeout(() => db.set('clinics', t.dataset.cf, { [t.dataset.k]: t.value }).catch(fail), 600); }
});
function refreshPrevDemo() { clearTimeout(pvT); pvT = setTimeout(() => { const b = $('#livePrev'); if (!b) return; const nb = document.createElement('div'); nb.innerHTML = V.rxset(); const src = nb.querySelector('#livePrev'); if (src) { b.innerHTML = src.innerHTML; fit(b); } }, 250); }
document.addEventListener('change', e => {
  if (e.target.id === 'nsRole' || e.target.id === 'nsLogin') {   /* add staff: show only the boxes that apply */
    const doc = $('#nsRole').value === 'doctor';
    if (!doc && $('#nsLogin').value === 'none') $('#nsLogin').value = 'pin';
    $('#nsTitlesBox').hidden = !doc; $('#nsLogin').options[1].disabled = !doc; $('#nsPwBox').hidden = $('#nsLogin').value === 'none';
  }
  const t = e.target, n = S.note;
  if (t.id === 'demoUser') { if (S.view === 'consult') saveNote(); S.view = 'today'; S.sel = null; S.q = ''; S.ci = {}; db.signIn(t.value, '135790').catch(fail); return; }
  if (t.id === 'mpM' || t.id === 'mpY') { S.mp[t.id === 'mpM' ? 'm' : 'y'] = t.value; S.mp.open = {}; mpLoad(); return; }
  if (t.id === 'selClinic') { S.clinicId = t.value; watchClinic(); if (S.view === 'consult') S.view = 'today'; render(); }
  else if (t.dataset.actSel === 'rxo-pick' && t.value && n) { const x = (S.rxoAll || []).find(y => y.id === t.value); if (x) { n.who = { ...rxoWho(), ...clone(x.who || {}) }; S.visit = rxoVisit(n); touch(); render(); } }
  else if (t.dataset.actSel === 'hv' && t.value) { S.hv = t.value === S.vid ? null : t.value; render(); }
  else if (t.dataset.rx && t.dataset.k === 'g' && n) { const r = n.rx[+t.dataset.rx], v0 = t.value.trim().toLowerCase(), own = myMeds().filter(x => x.g.toLowerCase() === v0).sort((a, b) => (b.n || 0) - (a.n || 0))[0], m = DRUGS.find(x => x[0].toLowerCase() === v0);
    if (own && !r.f && !r.s) { r.f = own.f; r.s = own.s; r.q = r.q || own.q; if (!r.b && own.b) r.b = own.b; touch(); $('#rxlist').innerHTML = rxRows(n); refreshPrev(); }
    else if (m && !r.f && !r.s) { r.f = m[1]; r.s = m[2]; r.q = r.q || m[3]; touch(); $('#rxlist').innerHTML = rxRows(n); refreshPrev(); } else if (isS2(t.value)) $('#rxlist').innerHTML = rxRows(n);
    else { const had = (S.newMeds || new Set()).size; keepMed(r); if ((S.newMeds || new Set()).size !== had) { const w = t.closest('.rxwrap'); if (w && !w.querySelector('.rxnew')) w.insertAdjacentHTML('beforeend', '<div class="rxnew">＋ saved to My medicines</div>'); } } }
  else if (t.dataset.rx && n && ['f', 's', 'q', 'b'].includes(t.dataset.k)) { const r = n.rx[+t.dataset.rx]; if (r && !(S.newMeds && S.newMeds.has(medKey(r)))) { const had = (S.newMeds || new Set()).size; keepMed(r); if ((S.newMeds || new Set()).size !== had) { const w = t.closest('.rxwrap'); if (w && !w.querySelector('.rxnew')) w.insertAdjacentHTML('beforeend', '<div class="rxnew">＋ saved to My medicines</div>'); } } }
  else if (t.dataset.rxoff != null) { S.rxOff = S.rxOff || {}; S.rxOff[t.dataset.rxoff] = !t.checked; render(); }
  else if (t.dataset.mm != null) { const L = myMeds().slice(), i = +t.dataset.mm; if (L[i]) { L[i] = { ...L[i], [t.dataset.k]: t.value.trim() }; S.me.meds = L; db.set('staff', S.me.id, { meds: L }).then(() => toast('Saved')).catch(fail); drugsDl(); } }
  else if (t.dataset.mcck && n) { n.mc = n.mc || { dx: null, rem: '' }; setP(n.mc, 'fit.' + t.dataset.mcck, t.checked); touch(); refreshPrev(); }
  else if (t.dataset.ape && t.tagName === 'SELECT' && n) { n.ape = n.ape || {}; setP(n.ape, t.dataset.ape, t.value); touch(); refreshPrev(); }
  else if (t.dataset.aperad && n) { n.ape = n.ape || {}; setP(n.ape, t.dataset.aperad, t.value); touch(); if (/^(purpose|maint)$/.test(t.dataset.aperad)) render(); else refreshPrev(); }
  else if (t.dataset.apeck && n) { n.ape = n.ape || {}; setP(n.ape, t.dataset.apeck, t.checked); touch(); refreshPrev(); }
  else if (t.dataset.apepmh && n) { n.ape = n.ape || {}; const s2 = new Set(n.ape.pmh || []); t.checked ? s2.add(t.dataset.apepmh) : s2.delete(t.dataset.apepmh); n.ape.pmh = [...s2]; touch(); refreshPrev(); }
  else if (t.dataset.lab && n) { const s = new Set(n.labs || []); t.checked ? s.add(t.dataset.lab) : s.delete(t.dataset.lab); n.labs = [...s]; touch(); refreshPrev(); }
  else if (t.id === 'ciDoc') { const d = staffById(t.value); S.ci.doc = t.value; S.ci.own = !!(d && d.ownEmr); $('#ciOwn').checked = S.ci.own; const L = $('#addLbl'); if (L && S.sel) L.textContent = 'Add to ' + short(d) + '’s list'; }
  else if (t.id === 'ciOwn') { S.ci.own = t.checked; }
  else if (t.id === 'cdDoc') { const d = staffById(t.value), o = $('#cdOwn'), g = $('#cdGo'); if (o) o.checked = !!(d && d.ownEmr); if (g) g.textContent = 'Move to ' + short(d); }
  else if (t.id === 'pvsize') { pv.size = t.value; drawPv(); }
  else if (t.id === 'scFile' && t.files.length) { previewScans([...t.files]); t.value = ''; }
  else if (t.id === 'sigfile' && t.files[0]) loadImg(t.files[0]).then(img => saveSig(S.me.id, cleanSig(shrink(img, 1400, 'image/png')))).catch(fail);
  else if (t.id === 'rsFile' && t.files[0]) { rsPick(t.files[0]); t.value = ''; }
  else if (t.dataset.sigfor && t.files[0]) loadImg(t.files[0]).then(img => saveSig(t.dataset.sigfor, cleanSig(shrink(img, 1400, 'image/png')))).catch(fail);
  else if (t.dataset.staff) { const k = t.dataset.k, val = t.type === 'checkbox' ? t.checked : t.value.trim(), o = staffById(t.dataset.staff) || {}, up = { [k]: val }; if (k === 'name') { if (!val) return toast('The name cannot be blank'); if ((o.titles == null || o.titles === '') && titlesOf(o)) up.titles = titlesOf(o); } db.set('staff', t.dataset.staff, up).then(() => syncLogin({ ...o, ...up, id: t.dataset.staff })).catch(fail); }
  else if (t.dataset.staffclinic) { const s = staffById(t.dataset.staffclinic), set = new Set(s.clinics || []); t.checked ? set.add(t.dataset.c) : set.delete(t.dataset.c); db.set('staff', s.id, { clinics: [...set] }).catch(fail); }
});
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
addEventListener('resize', () => { clearTimeout(pvT); pvT = setTimeout(after, 150); });
addEventListener('beforeunload', () => { if (S.view === 'consult') saveNote(); });
$('#bOut').onclick = () => { if (!DEMO && S.me && !confirm('Log out ' + loginName(S.me) + ' on this device?\n\nTo log in again you need the name and 6-digit PIN.')) return; if (S.view === 'consult') saveNote(); if (DEMO) { S.view = 'today'; db.signIn('secretary@demo.ph', '135790').catch(fail); } else db.signOut(); };
const net = () => { const on = navigator.onLine, el = $('#net'); el.textContent = on ? 'Online' : 'Offline · saving on this device'; el.classList.toggle('off', !on); if (on) resolvePending(); };
addEventListener('online', net); addEventListener('offline', net); net();
drugsDl();

/* ---------------- practice mode: ready-made clinic, no login ---------------- */
async function demoSeed() {
  if (await db.get('config', 'owner')) return;
  const mk = async (name, email, role, admin, extra) => {
    const uid = await db.createAccount(email, '135790'); await db.set('pins', uid, { pin: '135790', at: stamp() }, false);
    await db.set('staff', uid, { name, email, role, admin, active: true, clinics: ['c1'], spec: '', sub: '', prc: '', ptr: '', s2: '', sig: '', ownEmr: false, created: stamp(), ...(extra || {}) }, false);
    return uid;
  };
  await db.set('clinics', 'c1', { name: 'HappyHearts Medical and Diagnostics Center', addr: 'National Highway, Brgy. Ibabao, Cuenca, Batangas', phone: '0910-692-1331' });
  const j = await mk('Jaxel C. Gilera, MD', 'jaxel@demo.ph', 'doctor', true, { spec: 'General and Laparoscopic Surgery' });
  await db.set('config', 'owner', { uid: j, at: stamp() }, false);
  const d = await mk('Ma. Darlene Lea D. Gnilo-Dimaculangan, MD', 'darlene@demo.ph', 'doctor', false, { spec: 'Internal Medicine', sub: 'Non-invasive Cardiology' });
  const m = await mk('Mariean Rocielle D. Gnilo-Gilera, MD', 'mariean@demo.ph', 'doctor', false, { spec: 'Internal Medicine', sub: 'Nephrology' });
  await mk('Clinic Secretary', 'secretary@demo.ph', 'secretary', false);
  await db.set('staff', 'nologin1', { name: 'Pamela Grace S. Sucaldito-Purugganan', titles: 'MD', email: '', role: 'doctor', admin: false, active: true, clinics: ['c1'], spec: 'Pediatrics', sub: '', prc: '', ptr: '', s2: '', sig: '', noLogin: true, ownEmr: true, created: stamp() }, false);
  await demoPatients(j, d, m);
}
/* sample patients (all fake) so every screen has something to look at */
async function demoPatients(j, d, m) {
  const ago = n => { const x = new Date(); x.setDate(x.getDate() - n); return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate()); };
  const pt = async (no, last, first, mid, sex, bday, extra) => { const id = db.newId('patients'); const p = { no, last, first, mid, sex, bday, contact: '0917-000-0000', addr: 'Brgy. Poblacion, Cuenca, Batangas', allergies: '', key: nkey(last + first), pending: false, created: stamp(), by: 'Sample data', ...(extra || {}) }; await db.set('patients', id, p, false); return { id, ...p }; };
  const visit = async (p, doc, date, time, status, vitals) => { const id = db.newId('visits'); await db.set('visits', id, { ...visitSnap(p), doctorId: doc, clinicId: 'c1', date, time, status, vitals, own: false, by: 'Clinic Secretary', created: date + ' ' + time }, false); return id; };
  const note = (id, p, doc, date, time, vitals, x) => db.set('notes', id, { pid: p.id, doctorId: doc, clinicId: 'c1', date, time, vitals, s: '', o: '', a: '', p: '', rx: [], rxNote: '', fu: '', labs: [], labOther: '', mc: { dx: null, rem: '' }, sent: {}, pname: pname(p), pno: p.no, updated: date + ' ' + time, ...x }, false);
  /* 1. Juan: hypertension + diabetes follow-up with Dr. Darlene, 3 earlier visits so the Visit 1-3 tabs fill up */
  const juan = await pt('H26-001', 'Dela Cruz', 'Juan', 'Santos', 'M', '1968-04-12', { allergies: 'Penicillin' });
  const losartan = { g: 'Losartan', b: '', f: '50 mg tablet', q: '30', s: '1 tablet once a day in the morning' };
  const metformin = { g: 'Metformin', b: '', f: '500 mg tablet', q: '60', s: '1 tablet twice a day after meals' };
  const past = [
    [ago(90), '09:10', { bp: '160/100', hr: '88', rr: '18', temp: '36.6', spo2: '98', wt: '78' }, { s: 'Occasional headache at the nape for 2 weeks. No chest pain. Smoker, 10 pack-years.', o: 'Alert, not in distress. Heart: regular rhythm, no murmur. Lungs clear.', a: 'Hypertension stage 2, newly diagnosed', p: 'Start losartan. Low-salt diet. Stop smoking. Baseline labs.', rx: [losartan], labs: ['CBC with platelet count', 'FBS', 'Creatinine', 'Lipid profile', 'Urinalysis'], fu: 'After 1 month with lab results' }],
    [ago(60), '10:05', { bp: '142/90', hr: '80', rr: '18', temp: '36.5', spo2: '98', wt: '77' }, { s: 'Headache resolved. Taking losartan daily.', o: 'No edema. FBS 7.4 mmol/L, LDL 3.9 mmol/L, creatinine normal.', a: 'Hypertension, improving. Type 2 diabetes mellitus, new. Dyslipidemia.', p: 'Continue losartan. Start metformin. Diet counselling. HbA1c in 3 months.', rx: [losartan, metformin, { g: 'Atorvastatin', b: '', f: '20 mg tablet', q: '30', s: '1 tablet at bedtime' }], fu: 'After 1 month' }],
    [ago(30), '09:40', { bp: '134/84', hr: '76', rr: '16', temp: '36.7', spo2: '99', wt: '75' }, { s: 'No complaints. Mild bloating with metformin, now better.', o: 'Weight down 3 kg since first visit.', a: 'Hypertension, controlled. Type 2 DM. Dyslipidemia.', p: 'Continue all meds. Request HbA1c and lipid profile before next visit.', rx: [losartan, metformin, { g: 'Atorvastatin', b: '', f: '20 mg tablet', q: '30', s: '1 tablet at bedtime' }], labs: ['HbA1c', 'Lipid profile', 'SGPT (ALT)'], fu: 'After 1 month with lab results' }]
  ];
  for (const [date, time, vt, x] of past) { const id = await visit(juan, d, date, time, 'done', vt); await note(id, juan, d, date, time, vt, x); }
  await visit(juan, d, today(), '08:30', 'waiting', { bp: '130/80', hr: '74', rr: '16', temp: '36.5', spo2: '99', wt: '74' });
  /* 2. Maria: new surgical consult with Dr. Jaxel */
  const maria = await pt('H26-002', 'Santos', 'Maria Clara', 'Reyes', 'F', '1985-09-23', { allergies: '' });
  /* her first visit 2 weeks ago, so today opens as Visit 2 */
  const mv1 = { bp: '120/80', hr: '88', rr: '18', temp: '37.0', spo2: '99', wt: '59' }, d1 = ago(14);
  const m1 = await visit(maria, j, d1, '10:15', 'done', mv1);
  await note(m1, maria, j, d1, '10:15', mv1, {
    s: 'Right upper abdominal pain for 3 months, comes 30 minutes to 1 hour after fatty meals, lasts about 2 hours. With nausea, no vomiting. No fever, no yellowing of eyes, normal stool color. Mother had gallstones.',
    o: 'Not jaundiced. Abdomen: soft, tender at the right upper quadrant, Murphy sign positive. No palpable mass.',
    a: 'Symptomatic cholelithiasis, to consider',
    p: 'Whole abdomen ultrasound. Baseline labs. Low-fat diet. Pain reliever as needed. Return with results.',
    rx: [{ g: 'Hyoscine N-butylbromide', b: '', f: '10 mg tablet', q: '10', s: '1 tablet three times a day as needed for abdominal pain' }, { g: 'Omeprazole', b: '', f: '40 mg capsule', q: '14', s: '1 capsule once a day before breakfast' }],
    rxNote: 'Avoid fatty and fried food. Go to the ER if with fever, yellowing of eyes or severe pain.', fu: today(),
    labs: ['CBC with platelet count', 'SGPT (ALT)', 'SGOT (AST)', 'Bilirubin (total / direct)', 'Alkaline phosphatase'], labOther: 'Whole abdomen ultrasound',
    mc: { dx: null, due: 'right upper abdominal pain', rem: 'Advised to rest and to follow a low-fat diet.', fit: { restOn: true, rest: '2' } } });
  await visit(maria, j, today(), '09:00', 'waiting', { bp: '110/70', hr: '76', rr: '16', temp: '36.8', spo2: '99', wt: '58' });
  /* 3. Pedro: pre-employment exam with Dr. Mariean (try the APE form tab) */
  const pedro = await pt('H26-003', 'Reyes', 'Pedro', 'Garcia', 'M', '1999-01-30');
  await visit(pedro, m, today(), '09:30', 'waiting', { bp: '118/76', hr: '70', rr: '16', temp: '36.4', spo2: '99', wt: '68' });
  /* 4. Follow-ups to remind (secretary page): due today / tomorrow / in 3 days, one missed, one with no number */
  const fwd = n => ago(-n);
  const fuP = async (no, last, first, sex, bday, contact, doc, fu, seen, why) => { const p = await pt(no, last, first, '', sex, bday, { contact }); const vid = await visit(p, doc, seen, '10:00', 'done', {});
    await db.set('followups', vid, { pid: p.id, pname: pname(p), pno: no, doctorId: doc, doctor: 'Dr. ' + (doc === d ? 'Gnilo-Dimaculangan' : 'Gnilo-Gilera'), clinicId: 'c1', fu, date: seen, why: why || '', updated: seen + ' 10:00' }, false); };
  await fuP('H26-004', 'Bautista', 'Rosa', 'F', '1959-03-14', '0917 555 0142', d, today(), ago(14), 'Bring results: Lipid profile, FBS');
  await fuP('H26-005', 'Villanueva', 'Carlos', 'M', '1972-11-02', '0928 333 7711', m, fwd(1), ago(7), 'Bring results: Creatinine, Urinalysis');
  await fuP('H26-006', 'Mendoza', 'Ana', 'F', '1990-06-21', '', d, fwd(1), ago(7), '');
  await fuP('H26-007', 'Garcia', 'Lito', 'M', '1965-08-09', '0915 222 9090', m, fwd(3), ago(11), 'Bring results: 2D Echo');
  await fuP('H26-008', 'Ramos', 'Elena', 'F', '1980-01-17', '0999 101 2020', d, ago(2), ago(16), '');
  await fuP('H26-009', 'Torres', 'Mila', 'F', '1975-04-30', '0920 888 4455', d, fwd(12), ago(2), 'Bring results: HbA1c');
}
/* practice data is rebuilt whenever the sample patients change (keeps the theme choice) */
const DEMO_DATA_V = '6';
let demoStale = false;
if (DEMO) { try { if (localStorage.getItem('hhDemoV') !== DEMO_DATA_V) { const th = localStorage.getItem('hhTheme'), ac = localStorage.getItem('hhAccent'); localStorage.clear(); sessionStorage.clear(); if (th) localStorage.setItem('hhTheme', th); if (ac) localStorage.setItem('hhAccent', ac); localStorage.setItem('hhDemoV', DEMO_DATA_V); demoStale = true; } } catch (x) {} }
if (demoStale) location.reload();
else if (DEMO) {
  const bar = $('#demoBar');
  bar.innerHTML += ' <button class="btn sm ghost" data-act="demo-reset" style="min-height:26px;padding:2px 8px">Start over</button>';
  document.addEventListener('click', e => { if (e.target.closest('[data-act=demo-reset]')) { try { const th = localStorage.getItem('hhTheme'), ac = localStorage.getItem('hhAccent'); localStorage.clear(); sessionStorage.clear(); if (th) localStorage.setItem('hhTheme', th); if (ac) localStorage.setItem('hhAccent', ac); localStorage.setItem('hhDemoV', DEMO_DATA_V); } catch (x) {} location.reload(); } });
  await demoSeed();
  if (!S.user) await db.signIn('secretary@demo.ph', '135790');
}
