// إعدادات الموقع: عبّي القيم اللي فيها "ضعي" بعد ما تسوين خطوات SETUP.md

// 1) إعدادات Firebase (من Project settings > Your apps > Web app)
export const firebaseConfig = {
  apiKey: "AIzaSyAiEvK5_pswa6o78xHXUzTdTDRuoz1cqzY",
  authDomain: "luqma-haniya-89e47.firebaseapp.com",
  projectId: "luqma-haniya-89e47",
  appId: "1:471032171547:web:e0b64dca85dd53c747bcbe"
};

// 2) إيميل المسؤولة (أنتِ): تتحكمين في المحلين ثنينهم. نفس الإيميل لازم ينكتب في firestore.rules
export const ADMIN_EMAILS = ["utasjana@gmail.com"];

// 3) بيانات المحلين المبدئية. كل بائع يغيرها من لوحته (seller.html)
export const SHOPS = {
  cookiezu: { email: "J@.com", transfer: "00000000" },
  rudsfork: { email: "J@.com", transfer: "00000000" },
  collab: { email: "J@.com", transfer: "00000000" }
};

// 4) EmailJS لإرسال إيميل الطلب للبائع (مجاني)
export const EMAILJS = {
  publicKey: "Vp3OPPR_ADfB0HfCc",
  serviceId: "luqma_mail",
  templateId: "template_qe2deji"
};

export const isSet = v => typeof v === "string" && v.length > 0 && !v.startsWith("ضعي");
export const firebaseReady = isSet(firebaseConfig.apiKey) && isSet(firebaseConfig.projectId);
export const emailReady = isSet(EMAILJS.publicKey) && isSet(EMAILJS.serviceId) && isSet(EMAILJS.templateId);
export const validEmail = e => /^[^@\s]+@[^@\s.]+(\.[^@\s.]+)+$/.test(e || "");
