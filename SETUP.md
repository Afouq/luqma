# تشغيل الطلبات ولوحة البائع في لقمه هنيه

كل شي مجاني (خطة Spark في Firebase، والخطة المجانية في EmailJS).

## 1. مشروع Firebase جديد
1. افتحي https://console.firebase.google.com واضغطي **Add project**، سمّيه مثلًا `luqma-hania` (بدون Google Analytics).
2. من **Build > Authentication** اضغطي **Get started**، وفعّلي **Email/Password** و **Google**.
3. من **Build > Firestore Database** اضغطي **Create database**، اختاري **Production mode**، واختاري أقرب موقع.
4. من **Firestore > Rules** امسحي اللي فيه، والصقي محتوى ملف `firestore.rules`، وغيّري `ضعي_ايميلك@example.com` لإيميلك، واضغطي **Publish**.
5. من **Project settings** (الترس) > **Your apps** اضغطي أيقونة الويب `</>`، سمّي التطبيق `luqma`، وانسخي قيم `apiKey` و `authDomain` و `projectId` و `appId`.
6. من **Authentication > Settings > Authorized domains** اضغطي **Add domain** واكتبي `afouq.github.io`.

## 2. EmailJS (إيميل الطلب للبائع، وإيميل تأكيد للزبون)
1. سوي حساب مجاني في https://www.emailjs.com
2. **Email Services > Add New Service** واختاري Gmail واربطي إيميلك. انسخي **Service ID**.
3. **Email Templates > Create New Template**:
   - To Email: `{{to_email}}`
   - Subject: `{{subject}}`
   - Content: `{{invoice}}`
   احفظيه وانسخي **Template ID**. نفس القالب يروح للبائع وللزبون.
4. من **Account > General** انسخي **Public Key**.

## 3. عبّي الإعدادات
افتحي `js/config.js` وحطي القيم مكان كل "ضعي"، وإيميلك في `ADMIN_EMAILS`.
(أو ارسلي القيم وأحطها أنا.)

## 4. الحسابات
1. افتحي `https://afouq.github.io/shops-window/seller.html` وادخلي بحساب Google، أو اكتبي إيميلك (نفس إيميل المسؤولة) وكلمة مرور واضغطي **أول مرة؟ سوّي حساب**.
2. تحت **البائعين** أضيفي إيميل كل بائع واختاري محله.
3. البائع يفتح نفس الصفحة ويدخل بحساب Google أو يسوي حساب بنفس الإيميل، وبعدها يغير إيميل الطلبات ورقم التحويل من **بيانات المحل**.

## ملاحظات
- إيميل الطلبات المبدئي `J@.com` ورقم التحويل `00000000` لين كل بائع يغيرها. ما دام الإيميل `J@.com` ما توصل إيميلات، والطلبات تظهر في لوحة البائع.
- صورة الإيصال تتصغر وتنحفظ مع الطلب في Firestore (بدون Storage لأنه يحتاج خطة مدفوعة).
- الزبون يكتب إيميله، ويوصله تأكيد الطلب مع الفاتورة، وتطلع له الفاتورة في الموقع بعد الطلب.
- خطة EmailJS المجانية فيها 200 إيميل في الشهر، وكل طلب يرسل إيميلين (للبائع وللزبون)، يعني تقريبًا 100 طلب في الشهر.
