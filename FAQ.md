# ❓ LUVIONX 7+ - Frequently Asked Questions (FAQ)

---

## 🎓 Talaba Uchun FAQ

### **Q1: O'zi test yaratishni qanday boshlash kerak?**

**A:** 
1. Dashboard ga kiring (`student` / `password`)
2. **"🧪 Testlar"** tabini bosing
3. **"Yangi Test Qo'shish"** tugmasini bosing
4. Fan va mavzuni tanlang (20 ta mavzu x 10 ta test)
5. Savol va javob variantlarini yozing
6. To'g'ri javobni tanlang
7. **"Saqlash"** tugmasini bosing

### **Q2: Necha ta test yaratim?**
**A:** Har bir fan uchun **20 ta mavzuda 10 ta test** (jami **200 ta test**). Hamma fanlar uchun 400+ ta test yaratish mumkin.

### **Q3: O'qituvchi test tasdiqlash uchun necha vaqt ketadi?**
**A:** Vaqt o'qituvchiga bog'liq. Odatda 24-48 soat ichida tasdiqlash kerak.

### **Q4: Reyiting qanday hisoblanyapti?**
**A:** O'rtacha ball = (Barchasi jami ball / Jami test) × 100%

### **Q5: Profilni o'zgartirishni qanday qilish kerak?**
**A:** Dashboard → **"👤 Profil"** → Ma'lumotlarni o'zgartiring → **"Profilni o'zgartirish"**

### **Q6: Parolni esdan chiqardim, nima qilish kerak?**
**A:** "Parolni qayta tiklash" funksiyasini ishlatish (Backend qo'shilgach)

---

## 👨‍🏫 O'qituvchi Uchun FAQ

### **Q1: Talabalarning testlarini qanday tasdiqlash kerak?**
**A:**
1. Dashboard ga kiring (`teacher` / `password`)
2. **"📊 Ko'rikchisi"** → "Yaqinda yaratilgan testlar" bo'limida ko'ring
3. Yoki **"📋 Loglar"** tabida barchasi ko'ring
4. Test ustiga bosib, **"✓ Tasdiqlash"** yoki **"✗ Rad etish"** qilish

### **Q2: Talabalarning statistikasini qanday ko'rish kerak?**
**A:**
1. **"👥 Talabalar"** tabini bosing
2. Talaba ustiga **"Ko'rish →"** tugmasini bosing
3. Yoki **"📈 Monitoring"** tabida diagrammalarni ko'ring

### **Q3: Qaysi talabalarni guruhga biriktirim?**
**A:** Hozircha Frontend da bu funksiya MockData orqali ko'rsatiladi. Backend qo'shilgach, to'liq integrasiya bo'ladi.

### **Q4: O'rtacha ball qanday hisoblanyapti?**
**A:** Barcha talabalarning o'rtacha ballini automatik hisoblanadi: = Jami ball / Talaba soni

### **Q5: Test rad etishim mumkinmi?**
**A:** Ha! Agar savol noto'g'ri bo'lsa, **"✗ Rad etish"** tugmasini bosing va kommentariya yozing.

---

## 🔐 Admin Uchun FAQ

### **Q1: Yangi o'qituvchi yoki talabalani qanday qo'shish kerak?**
**A:**
1. **"👥 Foydalanuvchilar"** → **"Yangi Foydalanuvchi Qo'shish"**
2. To'liq ismi, email va rolini kiriting
3. **"Qo'shish"** tugmasini bosing

### **Q2: Foydalanuvchini bloklash kerak bo'lsa?**
**A:** Foydalanuvchi ro'yxatida, **"Ban"** tugmasini bosing. Bloklangan foydalanuvchi login qila olmaydi.

### **Q3: IP-manzil nima uchun kerak?**
**A:** Xavfsizlik uchun. Shubhali aktiviteler bo'lsa, IP-manzildan bilish mumkin bo'ladi.

### **Q4: Login loglarini qanday ko'rish kerak?**
**A:** **"📋 Loglar"** tabini bosing. Barcha kirish va log-outlar ko'rinadi.

### **Q5: Foydalanuvchini o'chira olaman?**
**A:** Ha, lekin ehtiyot bo'ling! O'chira olganidan so'ng, u qayta tiklash mumkin emas.

---

## 👑 Ega (Owner) Uchun FAQ

### **Q1: Admin qo'shish va o'chirish qanday?**
**A:**
1. **"Adminlar"** tabini bosing
2. **"Yangi Admin Qo'shish"** → To'liq ismi va emailni kiriting
3. O'chirish uchun **"🗑️"** tugmasini bosing

### **Q2: Adminni nima uchun bloklash kerak?**
**A:** Agar admin ko'tarimaning qoidalarini buzsachon yoki xavfsizlik muammosi bo'lsa, uni bloklash kerak.

### **Q3: Cheklovelarni qanday qo'yish kerak?**
**A:** Admin rowida **"🔗"** (cheklovelar) tugmasini bosib, cheklovlarni qo'ying:
- Adminni o'chirish
- Foydalanuvchini o'chirish
- Va boshqalar

### **Q4: Tizim loglarini nima uchun ko'rish kerak?**
**A:** Barcha aktiviteleriga nazar solish uchun. SQL injection, brute force attack va boshqa xavflar aniqlash uchun.

### **Q5: Backup olish kerakmi?**
**A:** **Ha!** Haftada 1 marta backing olish juda muhim. (Backend qo'shilgach)

---

## 🔧 Technical FAQ

### **Q1: Frontend va Backend alohida amalga oshirilganmi?**
**A:** Ha! Frontend **React + Vite** da, Backend hozircha MockData orqali. Real Backend qo'shish uchun `BACKEND_PROMPT.md` qarang.

### **Q2: Ma'lumotlar qayerda saqlanadi?**
**A:** Hozircha **LocalStorage** da. Production da **Database** (PostgreSQL/MySQL) ishlatiladi.

### **Q3: Face ID haqiqiy ishlayapti?**
**A:** Hozircha simulyatsiya. Real Face ID integration uchun **WebAuthn API** ishlatish kerak.

### **Q4: Necha talaba qo'shish mumkin?**
**A:** Cheklov yo'q. Server resursi mos keladigan qadar.

### **Q5: O'qituvchi talabaning barcha testlarini ko'rishi mumkinmi?**
**A:** Ha, faqat o'ziga biriktirilgan fanning testlarini.

---

## 🐛 Common Issues & Solutions

### **Problem: Login qila olmayman**

**Solution:**
```
Demo credentials:
- owner / password
- admin / password
- teacher / password
- student / password

Agar bu ishlamasa:
1. Browser cache o'chirish (Ctrl+Shift+Delete)
2. Sahifani qayta yuklash (F5)
3. DevTools console da xatomni ko'ring
```

### **Problem: Test qo'sha olmayman**

**Solution:**
```
Sabablar:
1. Savol bo'sh bo'lsa ❌
2. Javob variantlari bo'sh bo'lsa ❌
3. To'g'ri javob tanlabgan bo'lmasangiz ❌

Hammasini to'ldiring va qayta urinib ko'ring.
```

### **Problem: Diagrammalar ko'rinmayapti (O'qituvchi)**

**Solution:**
```
1. JavaScript enabledi bo'lishini tekshiring
2. Recharts kutubxonasi to'g'ri o'rnatilganini tekshiring
3. Console da xatomlarni ko'ring
```

### **Problem: Face ID qo'ng'iroq qilmayapti**

**Solution:**
```
1. JavaScript enabledi
2. HTTPS orqali kirish (localhost OK)
3. Brauzer permissioni berganini tekshiring
```

### **Problem: Reyiting xato hisoblanmoqda**

**Solution:**
```
Backend integrasiya bo'lmagan bo'lsa, mock data ishlatiladi.
Real reytinglar backend qo'shilgach to'g'ri bo'ladi.
```

---

## 💡 Pro Tips

### **O'qituvchi uchun:**
- 📌 Haftada 1 marta talabalarning statistikasini ko'rib turing
- 📌 Tez tasdiqlash qilsangiz, talabalar o'ratlandi bo'ladi
- 📌 Diagrammalardan trend aniqlang

### **Talaba uchun:**
- 📌 Savollari aniq va tushunarliroq yozing
- 📌 Variantlarni deyarli bir xil qiyinlikda qiling
- 📌 Ko'p test yaratib, o'rtacha ballni oshiring

### **Admin uchun:**
- 📌 Oylik 1 marta foydalanuvchi sanini tekshiring
- 📌 Bloklangan akkauntlarni tekshirib turing
- 📌 Loglardan xavfli aktivitelerni toping

---

## 📞 Qo'shimcha Yordam

Agar savol javob topilmasa:

1. **GitHub Issues** ochish
2. **Email** yuborish: support@luvionx.com
3. **Discord** server ga qo'shilish

---

**Happy Learning! 🚀**
