# 🎓 LUVIONX 7+ - Ta'lim Platformasi

Ushbu loyiha **zamonaviy ta'lim platformasi**sining to'liq Full-Stack ilovasi bo'lib, 4 ta rolla qurilgan: **Ega (Owner)**, **Admin**, **O'qituvchi** va **Talaba**.

---

## 🎯 Noyob G'oyalar

### ⭐ **Talaba O'zi Test Yaratish Sistemasi** (Unique Feature)
- Har bir talaba o'zini testish uchun **20 ta mavzuning har birida 10 ta savol** yaratishi mumkin
- Jami **200 ta test** asosida talabaning bilimini o'z-o'zini nazorat qilish
- O'qituvchi bu testlarni **tasdiqlash yoki rad etish** imkoniyatiga ega

### 🔐 **Ega (Owner) Panel - Admin Bloklash Tizimi**
- **Tizimning mutloq boshqaruvchisi**: Adminlarni qo'shish, bloklash, o'chirish
- **Cheklov qo'yish**: Admin qilish huquqini cheklash
- **IP Logging**: Barcha login va faoliyat loglarini ko'rish

---

## 📋 Rolar va Funksiyalar

### 1️⃣ **Ega (Owner) - Tizim Boshqaruvchisi** 👑

**Huquqlari:**
- ✅ Adminlarni qo'shish va o'chirish
- ✅ Adminlarni bloklash/blokni olib tashlash
- ✅ Adminlarga cheklov qo'yish
- ✅ Tizim statistikasini ko'rish
- ✅ IP-manzil va login loglarini ko'rish

**Login:** `owner` / Password: `password`

---

### 2️⃣ **Admin - Foydalanuvchi Menejeri** 🔐

**Huquqlari:**
- ✅ O'qituvchi va talabalarni qo'shish/o'chirish
- ✅ Bloklash funksiyasi
- ✅ Tizim loglarini ko'rish
- ✅ IP-manzil tracking
- ✅ Login va faoliyat loglarini tekshirish

**Login:** `admin` / Password: `password`

---

### 3️⃣ **O'qituvchi - Talaba Monitoringi** 👨‍🏫

**Huquqlari:**
- ✅ O'ziga biriktirilgan **fanlarni boshqarish** (masalan: Axborot xavfsizligi, Matematika)
- ✅ Guruhlarni va talabalarni biriktirish
- ✅ Talabalar tuzgan testlarni **tasdiqlash/rad etish**
- ✅ Talabalar balllarini nazorat qilish
- ✅ **Diagrammalar** (Charts) orqali statistika ko'rish:
  - 📊 Talabalar reytingi
  - 📈 Haftalik dinamika

**Login:** `teacher` / Password: `password`

---

### 4️⃣ **Talaba - Fikr Tugatish va Test Yaratish** 👨‍🎓

**Huquqlari:**
- ✅ **Faqat o'ziga biriktirilgan fanlarni ko'rish**
- ✅ **O'zi savol va javob variantlarini tuzish** (Noyob!)
  - 20 ta mavzu
  - Har mavzuda 10 ta test
  - Jami 200 ta test
- ✅ Yaratgan testlarini ko'rish (Taslitda, kutilmoqda, tasdiqlangan)
- ✅ Profil ma'lumotlarini ko'rish:
  - Universitet
  - Fakultet
  - Yo'nalish
- ✅ Reyting tizimida o'rnini ko'rish
- ✅ Ballarni yig'ish va kuzatish

**Login:** `student` / Password: `password`

---

## 🛠️ Texnik Tafsilotlar

### Frontend Stack:
- **React 19.2** + TypeScript
- **Vite** (Zamonaviy build tool)
- **Tailwind CSS 4** (Styling)
- **React Router** (Navigation)
- **Recharts** (Diagrammalar va grafiklar)
- **Lucide React** (Icons)
- **UUID** (Unique ID)

### Backend Simulyatsiya:
- **Context API** - Authentication va state management
- **LocalStorage** - User session saqlash
- **Mock Data** - Testish uchun to'liq ma'lumotlar

### Xavfsizlik:
- ✅ Face ID simulyatsiyasi
- ✅ IP Logging
- ✅ Session Management
- ✅ Role-Based Access Control (RBAC)

---

## 🚀 Boshlash

### O'rnatish:
```bash
npm install
```

### Ishlatish:
```bash
npm run dev
```

### Build:
```bash
npm run build
```

---

## 📊 Diagrammalar va Monitoring

### O'qituvchi Panel:
1. **📈 Haftalik Dinamika** - Talabalar o'rtacha ballining o'zgarishi
2. **👥 Talabalar Reytingi** - Barcha talabalarning balllari
3. **📋 Yaqinda yaratilgan testlar** - Real-time aktiviteler

### Talaba Panel:
1. **📊 Ko'rikchisi** - Jami statistika
2. **🧪 Test Yaratish** - Interactive test builder
3. **👤 Profil** - Shaxsiy ma'lumotlar

---

## 🗂️ Fayl Struktura

```
src/
├── context/
│   └── AuthContext.tsx          # Authentication logikasi
├── pages/
│   ├── Login.tsx                # Login/Register sahifasi
│   ├── StudentDashboard.tsx     # Talaba paneli
│   ├── TeacherDashboard.tsx     # O'qituvchi paneli
│   ├── AdminDashboard.tsx       # Admin paneli
│   └── OwnerDashboard.tsx       # Ega (Owner) paneli
├── components/
│   └── StudentTestCreator.tsx   # Test yaratish komponen
├── App.tsx                      # Asosiy routing
└── utils/
    └── cn.ts                    # Utility function
```

---

## 🔐 Demo Akkauntlar

| Rol | Username | Password | Huquqi |
|-----|----------|----------|--------|
| 👑 Ega | `owner` | `password` | Mutloq boshqaruv |
| 🔐 Admin | `admin` | `password` | Tizim boshqaruvi |
| 👨‍🏫 O'qituvchi | `teacher` | `password` | Monitoring va tasdiqlash |
| 👨‍🎓 Talaba | `student` | `password` | Test yaratish va o'zini test qilish |

---

## 🎨 Dizayn Xususiyatlari

✨ **Modern va Silliq (Smooth) UI:**
- Gradient backgrounds
- Hover animations
- Responsive design (Mobile, Tablet, Desktop)
- Dark theme ready
- Accessible (WCAG)

---

## 📱 Face ID Simulyatsiyasi

Talaba **"Face ID bilan kirish"** tugmasini bosib, biometrik autentifikatsiya simulyatsiyasini sinab ko'rishi mumkin.

---

## 🔄 State Management

**Context API** orqali:
- User authentication
- Role-based navigation
- Local state management

---

## ⚠️ Eslatma

Bu loyiha **Frontend prototype** sifatida qurilgan. Shaxsiy infrassruktura uchun:
1. **Backend API** (Node.js/Express, Django, etc.)
2. **Ma'lumotlar bazasi** (PostgreSQL, MySQL)
3. **Email notification**
4. **Real Face ID integration**
5. **Secure token management** (JWT, OAuth)

qo'shish kerak bo'ladi.

---

## 📞 Iletisim

Agar biron savol yoki taklif bo'lsa, to'g'ridan-to'g'ri murojaat qiling!

---

**Kodlar sifati:** ✅ TypeScript strict mode
**Performance:** ✅ Vite optimization
**Accessibility:** ✅ Semantic HTML + ARIA labels
**Responsiveness:** ✅ Mobile-first design

---

**Built with ❤️ by Coding Team**
"# luvionx-frontend" 
