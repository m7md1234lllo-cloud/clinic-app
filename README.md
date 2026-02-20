# عيادة د. عبد القادر — تطبيق Expo

## خطوات تشغيل وبناء التطبيق

### 1. تثبيت المتطلبات

```bash
# تثبيت Node.js من nodejs.org
# ثم:
npm install -g expo-cli eas-cli

cd clinic-app
npm install
```

### 2. تشغيل محلي للاختبار

```bash
npx expo start
```
ثم افتح Expo Go على هاتفك وامسح الـ QR Code.

---

### 3. بناء APK (بدون Store)

#### أ. سجّل حساب على expo.dev

```bash
eas login
```

#### ب. اضبط الـ project:

```bash
eas build:configure
```

#### ج. ابن الـ APK:

```bash
eas build -p android --profile preview
```

ستحصل على رابط تحميل APK مباشر من موقع expo.dev

---

### 4. تثبيت APK على الهاتف

1. حمّل APK من رابط expo.dev
2. في هاتف Android: الإعدادات → الأمان → السماح بمصادر غير معروفة
3. افتح ملف APK وثبّته

---

## الميزات

- ✅ قاعدة بيانات SQLite محلية على الجهاز
- ✅ إدارة المرضى الكاملة
- ✅ سجل الزيارات الطبية
- ✅ إدارة المواعيد
- ✅ إدارة الأطباء
- ✅ التقارير المالية (ديون / أرباح)
- ✅ بحث سريع
- ✅ واجهة عربية RTL كاملة
- ✅ يعمل offline بدون إنترنت
