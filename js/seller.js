import { shops, pid, omr, esc } from './menu.js';
import { SHOPS, firebaseConfig, firebaseReady, ADMIN_EMAILS, validEmail } from './config.js';

const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
const $ = id => document.getElementById(id);
let auth, db, A, F, me = null, isAdmin = false, myShop = null, cur = null, unsub = [];

if (!firebaseReady) { $('notReady').hidden = false; }
else init().catch(e => { console.error(e); $('notReady').hidden = false; });

async function init() {
  const { initializeApp } = await import(FB + 'firebase-app.js');
  A = await import(FB + 'firebase-auth.js');
  F = await import(FB + 'firebase-firestore.js');
  const app = initializeApp(firebaseConfig);
  auth = A.getAuth(app); db = F.getFirestore(app);
  A.onAuthStateChanged(auth, onUser);

  $('lf').addEventListener('submit', async e => {
    e.preventDefault(); $('lmsg').textContent = '';
    try { await A.signInWithEmailAndPassword(auth, $('le').value.trim(), $('lp').value); }
    catch (er) { $('lmsg').textContent = 'الإيميل أو كلمة المرور غلط.'; }
  });
  $('signup').onclick = async () => {
    $('lmsg').textContent = '';
    if (!$('le').value || $('lp').value.length < 6) return $('lmsg').textContent = 'اكتب الإيميل وكلمة مرور 6 أحرف أو أكثر، وبعدها اضغط هنا.';
    try { await A.createUserWithEmailAndPassword(auth, $('le').value.trim(), $('lp').value); }
    catch (er) { $('lmsg').textContent = er.code === 'auth/email-already-in-use' ? 'هذا الإيميل عنده حساب، اضغط دخول.' : 'ما قدرنا نسوي الحساب.'; }
  };
  $('forgot').onclick = async () => {
    if (!$('le').value) return $('lmsg').textContent = 'اكتب إيميلك أول.';
    try { await A.sendPasswordResetEmail(auth, $('le').value.trim()); $('lmsg').textContent = 'أرسلنا رابط تغيير كلمة المرور لإيميلك.'; }
    catch (er) { $('lmsg').textContent = 'ما قدرنا نرسل الرابط.'; }
  };
  $('google').onclick = async () => {
    $('lmsg').textContent = '';
    try { await A.signInWithPopup(auth, new A.GoogleAuthProvider()); }
    catch (er) {
      if (er.code === 'auth/popup-blocked' || er.code === 'auth/operation-not-supported-in-this-environment') A.signInWithRedirect(auth, new A.GoogleAuthProvider());
      else if (er.code !== 'auth/popup-closed-by-user' && er.code !== 'auth/cancelled-popup-request') $('lmsg').textContent = 'ما قدرنا ندخل بحساب Google.';
    }
  };
  $('out').onclick = () => A.signOut(auth);
  $('bigClose').onclick = () => $('big').close();
}

async function onUser(u) {
  unsub.forEach(f => f()); unsub = [];
  me = u; $('out').hidden = !u; $('who').textContent = u ? u.email : '';
  ['login', 'noRole', 'dash'].forEach(id => $(id).hidden = true);
  if (!u) { $('login').hidden = false; return; }
  isAdmin = ADMIN_EMAILS.map(x => x.toLowerCase()).includes((u.email || '').toLowerCase());
  myShop = null;
  if (!isAdmin) {
    try { const r = await F.getDoc(F.doc(db, 'roles', u.email)); myShop = r.exists() ? r.data().shop : null; } catch (e) {}
    if (!myShop) { $('noRole').hidden = false; return; }
  }
  $('dash').hidden = false;
  $('adminBox').hidden = !isAdmin;
  const allowed = isAdmin ? shops : shops.filter(s => s.id === myShop);
  $('shopTabs').innerHTML = allowed.map(s => `<button type="button" class="alt" data-shop="${s.id}">${esc(s.name)}</button>`).join('');
  $('shopTabs').onclick = e => { const b = e.target.closest('button'); if (b) openShop(b.dataset.shop); };
  if (isAdmin) setupAdmin();
  openShop(allowed[0].id);
}

let shopUnsub = [];
function openShop(sid) {
  shopUnsub.forEach(f => f()); shopUnsub = [];
  cur = sid;
  document.querySelectorAll('#shopTabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.shop === sid));
  const s = shops.find(x => x.id === sid);

  // بيانات المحل
  shopUnsub.push(F.onSnapshot(F.doc(db, 'shops', sid), d => {
    const v = { ...SHOPS[sid], ...(d.exists() ? d.data() : {}) };
    $('se').value = v.email || ''; $('st').value = v.transfer || '';
    $('emailWarn').hidden = validEmail(v.email);
  }));
  $('sf').onsubmit = async e => {
    e.preventDefault();
    const email = $('se').value.trim(), transfer = $('st').value.trim();
    if (!validEmail(email)) return $('smsg').textContent = 'اكتب إيميل صحيح.';
    if (!transfer) return $('smsg').textContent = 'اكتب رقم التحويل.';
    try { await F.setDoc(F.doc(db, 'shops', sid), { email, transfer }); $('smsg').textContent = 'انحفظ ✓'; }
    catch (er) { $('smsg').textContent = 'ما انحفظ. تأكدي إن حسابك مربوط بهذا المحل.'; }
  };

  // المنتجات
  let stock = {};
  const drawProds = () => {
    $('prods').innerHTML = s.products.map((p, i) => {
      const id = pid(sid, i), d = stock[id] || {};
      const avail = d.available !== false, limit = !!d.limit, sold = !!d.soldOut || (limit && (d.qty ?? 0) <= 0);
      const tag = !avail ? '<span class="tag off">غير متوفر اليوم</span>' : sold ? '<span class="tag off">نفذ</span>' : limit ? `<span class="tag">باقي ${d.qty}</span>` : '<span class="tag">متوفر</span>';
      return `<div class="prod" data-id="${id}"><img src="${esc(p.img)}" alt=""><div>
        <h3>${esc(p.name)} ${tag}</h3>
        <label class="sw"><input type="checkbox" data-k="available" ${avail ? 'checked' : ''}>متوفر اليوم</label>
        <label class="sw"><input type="checkbox" data-k="limit" ${limit ? 'checked' : ''}>كمية محددة</label>
        <span ${limit ? '' : 'hidden'}><input class="qty" type="number" min="0" step="1" data-k="qty" value="${d.qty ?? 0}" aria-label="الكمية"></span>
        <div class="row" style="margin-top:6px">${d.soldOut ? '<button type="button" class="alt" data-sold="0">رجّعه متوفر</button>' : '<button type="button" class="red" data-sold="1">نفذ</button>'}</div>
      </div></div>`;
    }).join('');
  };
  shopUnsub.push(F.onSnapshot(F.query(F.collection(db, 'stock'), F.where('shop', '==', sid)), snap => {
    stock = {}; snap.forEach(d => stock[d.id] = d.data()); drawProds();
  }, e => { console.error(e); drawProds(); }));
  drawProds();
  const write = async (id, patch) => {
    const d = stock[id] || {};
    const next = { shop: sid, available: d.available !== false, limit: !!d.limit, qty: d.qty ?? 0, soldOut: !!d.soldOut, ...patch };
    try { await F.setDoc(F.doc(db, 'stock', id), next); } catch (er) { alert('ما انحفظ التغيير.'); }
  };
  $('prods').onchange = e => {
    const t = e.target, id = t.closest('.prod')?.dataset.id; if (!id) return;
    if (t.dataset.k === 'qty') write(id, { qty: Math.max(0, parseInt(t.value || '0', 10) || 0), soldOut: false });
    else write(id, { [t.dataset.k]: t.checked });
  };
  $('prods').onclick = e => {
    const b = e.target.closest('button[data-sold]'); if (!b) return;
    write(b.closest('.prod').dataset.id, { soldOut: b.dataset.sold === '1' });
  };

  // الطلبات
  shopUnsub.push(F.onSnapshot(F.query(F.collection(db, 'orders'), F.where('shop', '==', sid)), snap => {
    const list = []; snap.forEach(d => list.push({ id: d.id, ...d.data() }));
    list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    $('orders').innerHTML = list.length ? list.map(o => `<div class="order">
      <b>طلب <span dir="ltr">${esc(o.no)}</span></b> · ${o.createdAt ? esc(new Date(o.createdAt.seconds * 1000).toLocaleString('ar-OM')) : ''}<br>
      ${esc(o.name)} · <a href="tel:${esc(o.phone)}" dir="ltr">${esc(o.phone)}</a>${o.email ? ` · <span dir="ltr">${esc(o.email)}</span>` : ''}
      <ul>${(o.items || []).map(x => `<li>${x.q} × ${esc(x.name)}${x.vt ? ' (' + esc(x.vt) + ')' : ''}${x.opts?.length ? ' [' + esc(x.opts.join(' / ')) + ']' : ''} = ${omr(x.p * x.q)}</li>`).join('')}</ul>
      <b>المجموع: ${omr(o.total)}</b> · ${o.pay === 'transfer' ? 'الإيصال مرفوع' : 'الإيصال في انستقرام'}
      ${o.receipt ? `<img src="${o.receipt}" alt="إيصال الدفع" data-big="1">` : ''}
    </div>`).join('') : '<p>ما في طلبات للحين.</p>';
  }, e => { console.error(e); $('orders').innerHTML = '<p>ما قدرنا نجيب الطلبات.</p>'; }));
  $('orders').onclick = e => { const i = e.target.closest('img[data-big]'); if (i) { $('bigImg').src = i.src; $('big').showModal(); } };
}

function setupAdmin() {
  $('rs').innerHTML = shops.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('');
  unsub.push(F.onSnapshot(F.collection(db, 'roles'), snap => {
    const rows = []; snap.forEach(d => rows.push([d.id, d.data().shop]));
    $('roles').innerHTML = rows.length ? rows.map(([e, s]) => `<div class="row" style="border-top:1px solid var(--line);padding:8px 0"><span style="flex:1" dir="ltr">${esc(e)}</span><span>${esc(shops.find(x => x.id === s)?.name || s)}</span><button type="button" class="alt" data-del="${esc(e)}">احذف</button></div>`).join('') : '<p>ما في بائعين للحين.</p>';
  }));
  $('rf').onsubmit = async e => {
    e.preventDefault();
    const email = $('re').value.trim().toLowerCase();
    if (!validEmail(email)) return $('rmsg').textContent = 'اكتبي إيميل صحيح.';
    try { await F.setDoc(F.doc(db, 'roles', email), { shop: $('rs').value }); $('rmsg').textContent = 'انضاف ✓'; $('re').value = ''; }
    catch (er) { $('rmsg').textContent = 'ما انضاف. تأكدي إن إيميلك مكتوب في القواعد.'; }
  };
  $('roles').onclick = async e => {
    const b = e.target.closest('button[data-del]'); if (!b) return;
    if (!confirm('تحذفين ' + b.dataset.del + '؟')) return;
    try { await F.deleteDoc(F.doc(db, 'roles', b.dataset.del)); } catch (er) {}
  };
}
