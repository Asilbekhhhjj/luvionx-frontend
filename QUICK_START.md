# 🚀 LUVIONX 7+ - Quick Start Guide

Loyihani 5 minut ichida ishga tushiring!

---

## 1️⃣ **Fayl Yuklab Olish & Sozlash** (1 min)

```bash
# Proyektni clone qiling
git clone https://github.com/yourusername/luvionx7.git
cd luvionx7

# Dependencies o'rnatish
npm install
```

---

## 2️⃣ **Development Server Ishga Tushirish** (1 min)

```bash
npm run dev
```

**Browser:**
```
http://localhost:5173
```

---

## 3️⃣ **Login Qilish** (1 min)

4 ta demo account tanlang:

### **👑 Ega Ro'li:**
```
Username: owner
Password: password
```
**Panel:** Admin boshqaruvi, bloklash, cheklovlar

### **🔐 Admin Ro'li:**
```
Username: admin
Password: password
```
**Panel:** Foydalanuvchilar, logging, sozlamalar

### **👨‍🏫 O'qituvchi Ro'li:**
```
Username: teacher
Password: password
```
**Panel:** Talabalarni monitoring, test tasdiqlash, diagrammalar

### **👨‍🎓 Talaba Ro'li:** ⭐ MAIN
```
Username: student
Password: password
```
**Panel:** O'zi test yaratish, statistika, reyiting

---

## 4️⃣ **Talaba: Test Yaratish** (2 min)

1. **"🧪 Testlar"** tabini bosing
2. **"Yangi Test Qo'shish"** tugmasini bosing
3. **Fan va Mavzuni tanlang:**
   - Fan: Axborot xavfsizligi yoki Matematika
   - Mavzu: 1-20
4. **Savol yozing** (masalan: "CPU nima?")
5. **Javob variantlarini yozing:**
   - A) Variant 1
   - B) Variant 2
   - C) Variant 3
   - D) Variant 4
6. **To'g'ri javobni tanlang** (masalan: A)
7. **"Saqlash"** tugmasini bosing

✅ Test sohifaning pastida **"draft"** holatida ko'rinadi

---

## 5️⃣ **O'qituvchi: Test Tasdiqlash** (30 sec)

1. **Logout qilip**, `teacher` bilan login qiling
2. **"📊 Ko'rikchisi"** ko'ring
3. **"Yaqinda yaratilgan testlar"** bo'limida pending testlarni toping
4. Test ustida **"✓ Tasdiqlash"** yoki **"✗ Rad etish"** qilish

✅ Status **"approved"** yoki **"rejected"** ga o'zgaradi

---

## 6️⃣ **Talaba: Statistikani Ko'rish** (1 min)

**Student bilan login qiling:**
1. **"📊 Ko'rikchisi"** tabida:
   - Jami testlar
   - O'rtacha ball
   - Reyiting (#8)
2. **"Fan bo'ycha statistika"** ko'ring
3. **"Yaqinda yaratilgan testlar"** ko'ring

---

## 7️⃣ **O'qituvchi: Diagrammalarni Ko'rish** (1 min)

**Teacher bilan login qiling:**
1. **"📈 Monitoring"** tabini bosing
2. **Line Chart:** Haftalik dinamika
3. **Bar Chart:** Talabalar reytingi

---

## 🎯 Asosiy Features Cheklisti

- [x] Login/Register (4 ta rol)
- [x] Talaba test yaratish
- [x] Test tasdiqlash
- [x] Statistika diagrammalar
- [x] Reyiting tizimi
- [x] Admin foydalanuvchi boshqaruvi
- [x] Owner admin boshqaruvi
- [x] Responsive design
- [x] Beautiful UI

---

## 🔍 Kod Strukturasi Tezko Ko'rish

```
src/
├── App.tsx                  → Main routing
├── context/AuthContext.tsx  → Login, register, logout
├── pages/
│   ├── Login.tsx            → Auth page
│   ├── StudentDashboard.tsx → Talaba paneli + test yaratish
│   ├── TeacherDashboard.tsx → O'qituvchi monitoring
│   ├── AdminDashboard.tsx   → Admin panel
│   └── OwnerDashboard.tsx   → Owner control
└── components/
    └── StudentTestCreator.tsx → Test yaratish logika
```

---

## 💻 Development Commands

```bash
# Dev server
npm run dev

# Production build
npm run build

# Preview build
npm run preview

# Format code
npm run lint
```

---

## 📱 Responsive Test

```bash
npm run dev
```

Brauzerda:
- Desktop: Toliq ekran ko'rish
- Mobile: DevTools (F12) → Toggle device toolbar (Ctrl+Shift+M)
- Tablet: 768px width

---

## 🐛 Common Issues

### **Login qila olmadi?**
```
✅ Parol: password (tog'ri yozilganini tekshiring)
✅ Username: owner, admin, teacher, yoki student
✅ Cache o'chirish: Ctrl+Shift+Delete
```

### **Test qo'sha olmadi?**
```
✅ Savol bo'sh bo'lmasligini tekshiring
✅ Javob variantlarini to'ldiring
✅ To'g'ri javobni tanlang
```

### **Diagrammalar ko'rinmadi?**
```
✅ JavaScript enabled
✅ Konsol da xatolarni ko'ring
✅ Sayfa qayta yuklang (F5)
```

---

## 🚀 Production ga Jo'natish

### Vercelga 1 klikda deploy:
```bash
npm i -g vercel
vercel --prod
```

### Netlifyga:
```bash
npm i -g netlify-cli
netlify deploy --prod
```

### Docker bilan:
```bash
docker build -t luvionx7 .
docker run -p 3000:3000 luvionx7
```

---

## 📚 Ko'proq Ma'lumot

| Dokument | Maqsadi |
|----------|--------|
| `README.md` | Batafsil ta'rif |
| `FAQ.md` | Savol-javoblar |
| `BACKEND_PROMPT.md` | API schema |
| `API_INTEGRATION_GUIDE.md` | Backend ulantirlash |
| `DEPLOYMENT_GUIDE.md` | Deploy qadam-qadam |
| `PROJECT_SUMMARY.md` | Loyiha xulasasi |

---

## 🎓 Role-Based Flow

### **Talaba (Student):**
```
Login → Dashboard → Testlar → Test Yaratish 
→ Statistika → Profil → Logout
```

### **O'qituvchi (Teacher):**
```
Login → Dashboard → Pending Testlar → Tasdiqlash/Rad Etish
→ Statistika Diagrammalar → Talabalar → Logout
```

### **Admin:**
```
Login → Foydalanuvchilar → Qo'shish/Bloklash/O'chirish
→ Loglar → Sozlamalar → Logout
```

### **Ega (Owner):**
```
Login → Dashboard → Adminlar → Qo'shish/Bloklash/Cheklovelar
→ Tizim Holati → Logout
```

---

## ⏱️ Expected Timeline

| Qadam | Vaqt | Natiija |
|-------|------|--------|
| 1. Setup | 1 min | npm install |
| 2. Dev Server | 1 min | http://localhost:5173 |
| 3. Login | 1 min | Panelga kirish |
| 4. Test Yaratish | 2 min | 1 ta test |
| 5. Tasdiqlash | 1 min | Test approved |
| 6. Ko'rish | 1 min | Statistika |
| **Jami** | **~7 min** | **Full demo** |

---

## 🎯 Keyingi Qadam

### Agar qo'shimcha o'rganmoqchi bo'lsangiz:

1. **Backend qo'shish:**
   - `BACKEND_PROMPT.md` o'qing
   - Node.js + Express setup qiling
   - Database (PostgreSQL/MySQL) o'rnatish
   - `API_INTEGRATION_GUIDE.md` qo'llanmasini follow qiling

2. **Deploy qilish:**
   - `DEPLOYMENT_GUIDE.md` qo'llanmasini follow qiling
   - Vercel yoki Netlifyga deploy qiling

3. **Kodda o'zgartirish:**
   - `src/pages/` va `src/components/` fayllari o'zgartiring
   - Tailwind CSS bilan styling qilish
   - Yangi pages qo'shish
   - API calls integratsiya qilish

---

## 💡 Pro Tips

1. **TypeScript:** Error oldini olish uchun strict types ishlatish
2. **Tailwind:** Colors, spacing, responsive klasslarini qo'llang
3. **Components:** Reusable components qiling
4. **State:** Context API or Redux uchun Redux Toolkit
5. **Performance:** React DevTools bilan debug qiling

---

## 🔐 Security Reminder

⚠️ **Hozir hamma narsa MockData!**
- Parollar Real hash bo'lmaydi
- Database yo'q
- Authentication token yo'q

**Production uchun:**
- Backend API yarating
- Password hashing (bcrypt)
- JWT tokens
- HTTPS
- CORS configured
- Rate limiting
- SQL injection protection

---

## 🎉 Tayyor!

```
✅ Loyiha setup
✅ Demo account ready
✅ 4 ta panel tayyor
✅ Test yaratish funksiyasi
✅ Monitoring sistema
✅ Beautiful UI
```

**Eng oxirgi:**
```
npm run dev
→ http://localhost:5173
→ Login: student / password
→ Test yarating!
```

---

## 📞 Yordam Kerakmi?

1. **Konsol errors:** F12 → Console tab
2. **Kod:** `src/` papkasida ko'ring
3. **Docs:** README.md va boshqa `.md` fayllar

---

**Xush Kelibsiz LUVIONX 7+ ga! 🎓✨**

*Hayot uzun, o'rganib turish kerak.* 📚
