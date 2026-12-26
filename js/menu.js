// المنتجات والأسعار كما في منيو كل محل
// v = الأحجام/الأنواع {t: الاسم, p: السعر بالريال, l: السعر كما في المنيو}، o = خيارات بدون سعر
export const shops = [
 {id:'cookiezu',name:'cookiezu',handle:'cookiezu_',url:'https://www.instagram.com/cookiezu_/',logo:'img/cookielogo.jpg',bio:['مسقط - العامرات'],theme:{c1:'#cbb7dc',c2:'#2e1428',c3:'#f6f0fa'},color:'#e4572e',products:[
  {name:'كوكيز بايتس',note:'20 حبه + صوص شوكولاته',img:'img/bites.jpg',v:[{t:'',p:3,l:'3 ريال'}]},
  {name:'كوكيز سكوب',img:'img/scoop.jpg',v:[{t:'',p:1,l:'1 ريال'}]},
  {name:'كلاسيك كوكيز',img:'img/classic.jpg',v:[{t:'للحبه',p:0.5,l:'0.500'},{t:'بوكس ١٢ حبه',p:5,l:'5 ريال'}]},
  {name:'سينابون',img:'img/cinna.jpg',v:[{t:'للقطعة',p:0.8,l:'0.800'}]}
 ]},
 {id:'rudsfork',name:'ruds fork',handle:'ruds_fork',url:'https://www.instagram.com/ruds_fork/',logo:'img/rudlogo-sq.jpg',about:'ورق عنب بطرق مختلفة',bio:['باني بوري ورق عنب','مسقط / العامرات','الطلب قبل بيوم على الأقل'],theme:{c1:'#f4e6cf',c2:'#3d1119',c3:'#fbf6ee'},color:'#2a9d8f',products:[
  {name:'باني بوري ورق عنب',img:'img/panipuri.jpg',v:[{t:'الحجم الصغير',p:1.5,l:'1.500'},{t:'الحجم الكبير',p:3,l:'3 ريالات'}],
   o:[{t:'اختياراتك',i:['ورق عنب','رمان','بطاطس عمان','باني بوري','صوص'],r:['باني بوري']},{t:'الصوص',i:['صوص بطاطس عمان','الصوص الاخضر']}]},
  {name:'ورق عنب',img:'img/warak.jpg',v:[{t:'صغير',p:1.2,l:'1.200'},{t:'كبير',p:2.4,l:'2.400'}]},
  {name:'فتة ورق عنب',img:'img/fatteh.jpg',v:[{t:'الحجم الكبير بصوص',p:1.2,l:'1.200'},{t:'الحجم الكبير بدون صوص',p:1,l:'1'},{t:'الحجم الصغير بصوص',p:0.8,l:'800'},{t:'الحجم الصغير بدون صوص',p:0.6,l:'600'}]},
  {name:'ورق عنب بالصوص',img:'img/waraksauce.jpg',v:[{t:'بصوص بطاطس عمان',p:1.2,l:'1.200'},{t:'بالصوص الاخضر',p:1.2,l:'1.200'}]}
 ]},
 // قسم التعاون بين المحلين: المسؤولة تضيف أطباقه وتظهره أو تخفيه من اللوحة
 {id:'collab',name:'تعاون cookiezu × ruds fork',handle:'',url:'',color:'#7b4fd6',collab:true,about:'أطباق مشتركة من المحلين',products:[]}
];
// رقم ثابت لكل منتج يُستخدم في المخزون
export const pid = (shopId, i) => shopId + '-' + i;
export const omr = n => Number(n).toFixed(3) + ' ر.ع';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// حالات الطلب، والمتابعة برقم هاتف المشتري: track/{آخر 8 أرقام}/o/{رقم الطلب}
export const STATUSES = { new: 'وصل الطلب', preparing: 'قيد التحضير', ready: 'جاهز', done: 'تم التسليم', cancelled: 'ملغي' };
export const trackPhone = phone => String(phone).replace(/\D/g, '').slice(-8);
// وقت الجاهزية "16:00" → "الساعة 4:00 PM"
export const readyText = r => {
  const m = /^(\d{2}):(\d{2})$/.exec(r || ''); if (!m) return '';
  const h = +m[1];
  return `الساعة ${h % 12 || 12}:${m[2]} ${h < 12 ? 'AM' : 'PM'}`;
};

// تنبيهات المتصفح (تشتغل والصفحة مفتوحة، حتى لو بالخلفية)
export const notifyOk = () => 'Notification' in window && 'serviceWorker' in navigator;
export async function notifyEnable() {
  if (!notifyOk()) return 'unsupported';
  const r = await Notification.requestPermission();
  if (r === 'granted') await navigator.serviceWorker.register('sw.js');
  return r;
}
export async function notify(title, body, url, tag) {
  if (!notifyOk() || Notification.permission !== 'granted') return;
  try {
    const reg = await navigator.serviceWorker.register('sw.js');
    await reg.showNotification(title, { body, tag, icon: 'img/logo.png', badge: 'img/logo.png', data: { url } });
  } catch (e) { console.warn('notify', e); }
}

// اسم المحل والكلام تحت الاسم: البائعة تعدلها من لوحتها (shops/{id})، وإذا فاضية نستخدم الأصلي
export const BUILTIN = ['cookiezu', 'rudsfork', 'collab'];
export const PREFIX = { cookiezu: 'C', rudsfork: 'R', collab: 'T' };
export function applyShopInfo(info) {
  // المتاجر اللي تضيفها المسؤولة من اللوحة (shops/{id} فيها custom: true)
  const added = Object.entries(info).filter(([id, i]) => i && i.custom === true && /^[a-z0-9]{3,20}$/.test(id) && !BUILTIN.includes(id))
    .sort((a, b) => (a[1].created?.seconds || 0) - (b[1].created?.seconds || 0));
  for (let k = shops.length - 1; k >= 0; k--) if (shops[k].custom && !added.some(([id]) => id === shops[k].id)) shops.splice(k, 1);
  added.forEach(([id, i]) => {
    if (shops.some(s => s.id === id)) return;
    const at = shops.findIndex(s => s.collab);
    shops.splice(at < 0 ? shops.length : at, 0, { id, name: id, handle: '', url: '', bio: [], about: '', theme: { c1: '#f7efe3', c2: '#4a2c21', c3: '#fbf7f2' }, color: '#4a2c21', products: [], custom: true });
  });
  shops.forEach(s => {
    if (s.custom) { const i = info[s.id] || {}; s.hidden = i.hidden === true; s.prefix = /^[A-Z]{1,3}$/.test(i.prefix || '') ? i.prefix : 'X'; }
    s._d ||= { name: s.name, handle: s.handle, url: s.url, about: s.about, bio: s.bio };
    const i = info[s.id] || {}, d = s._d, str = (v, n) => typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : '';
    s.name = str(i.name, 40) || d.name;
    const h = str(i.handle, 30).replace(/^@/, '');
    if (h && /^[A-Za-z0-9._]+$/.test(h)) { s.handle = h; s.url = 'https://www.instagram.com/' + h + '/'; } else { s.handle = d.handle; s.url = d.url; }
    s.about = typeof i.about === 'string' ? i.about.trim().slice(0, 100) : d.about;
    s.bio = Array.isArray(i.bio) ? i.bio.filter(x => typeof x === 'string' && x.trim()).map(x => x.trim().slice(0, 80)).slice(0, 4) : d.bio;
  });
}
