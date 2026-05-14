# 🔧 LUVIONX 7+ Backend & Database Prompt

Ushbu dokumentda **Frontend ilovamiz uchun Backend API** va **Ma'lumotlar Bazasi strukturasi** tavsiya etilgan.

---

## 📊 Ma'lumotlar Bazasi (SQL Schema)

### 1. **Users Jadvali**
```sql
CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(100) UNIQUE NOT NULL,  
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('owner', 'admin', 'teacher', 'student') NOT NULL,
    avatar VARCHAR(500),
    university VARCHAR(255),
    faculty VARCHAR(255),
    direction VARCHAR(255),
    is_blocked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 2. **Subjects Jadvali** (Fanlar)
```sql
CREATE TABLE subjects (
    subject_id INT PRIMARY KEY AUTO_INCREMENT,
    subject_name VARCHAR(255) NOT NULL,
    description TEXT,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(user_id)
);
```

### 3. **Subject_Teacher Jadvali** (O'qituvchi-Fan Bog'lanishi)
```sql
CREATE TABLE subject_teacher (
    id INT PRIMARY KEY AUTO_INCREMENT,
    teacher_id INT NOT NULL,
    subject_id INT NOT NULL,
    FOREIGN KEY (teacher_id) REFERENCES users(user_id),
    FOREIGN KEY (subject_id) REFERENCES subjects(subject_id),
    UNIQUE KEY unique_assignment (teacher_id, subject_id)
);
```

### 4. **Groups Jadvali** (Guruhlar)
```sql
CREATE TABLE groups (
    group_id INT PRIMARY KEY AUTO_INCREMENT,
    group_name VARCHAR(100) NOT NULL,
    subject_id INT NOT NULL,
    teacher_id INT NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_id) REFERENCES subjects(subject_id),
    FOREIGN KEY (teacher_id) REFERENCES users(user_id)
);
```

### 5. **Student_Tests Jadvali** ⭐ (Talaba O'zi Yaratgan Testlar)
```sql
CREATE TABLE student_tests (
    test_id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    subject_id INT NOT NULL,
    topic_number INT NOT NULL CHECK (topic_number BETWEEN 1 AND 20),
    question TEXT NOT NULL,
    options JSON NOT NULL, -- [{"id": "uuid", "text": "variant 1"}, ...]
    correct_answer VARCHAR(36) NOT NULL,
    status ENUM('draft', 'pending', 'approved', 'rejected') DEFAULT 'draft',
    teacher_comment TEXT,
    approved_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(user_id),
    FOREIGN KEY (subject_id) REFERENCES subjects(subject_id),
    FOREIGN KEY (approved_by) REFERENCES users(user_id),
    INDEX idx_student_subject (student_id, subject_id),
    INDEX idx_status (status)
);
```

### 6. **Student_Scores Jadvali** (Talaba Ballari)
```sql
CREATE TABLE student_scores (
    score_id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    test_id INT NOT NULL,
    scored_points INT NOT NULL,
    total_points INT NOT NULL,
    percentage INT NOT NULL,
    attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(user_id),
    FOREIGN KEY (test_id) REFERENCES student_tests(test_id),
    INDEX idx_student_score (student_id, scored_points)
);
```

### 7. **Admin_Restrictions Jadvali** (Adminlarga Cheklovlar)
```sql
CREATE TABLE admin_restrictions (
    restriction_id INT PRIMARY KEY AUTO_INCREMENT,
    admin_id INT NOT NULL,
    can_delete_users BOOLEAN DEFAULT TRUE,
    can_delete_tests BOOLEAN DEFAULT TRUE,
    can_modify_scores BOOLEAN DEFAULT FALSE,
    can_block_users BOOLEAN DEFAULT TRUE,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_id) REFERENCES users(user_id),
    FOREIGN KEY (created_by) REFERENCES users(user_id)
);
```

### 8. **Logs Jadvali** (IP va Login Loglar)
```sql
CREATE TABLE logs (
    log_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    action VARCHAR(255) NOT NULL,
    ip_address VARCHAR(45) NOT NULL, -- IPv4 va IPv6
    user_agent TEXT,
    status ENUM('success', 'failed') DEFAULT 'success',
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    INDEX idx_ip (ip_address),
    INDEX idx_timestamp (timestamp)
);
```

---

## 🔌 API Endpoints (REST)

### **Authentication**
```
POST   /api/auth/register      - Ro'yxatdan o'tish
POST   /api/auth/login         - Kirish
POST   /api/auth/logout        - Chiqish
POST   /api/auth/faceid        - Face ID kirish
GET    /api/auth/me            - Hozirgi foydalanuvchi
```

### **Users (Admin)**
```
GET    /api/users              - Barcha foydalanuvchilar
GET    /api/users/:id          - Foydalanuvchining ma'lumoti
POST   /api/users              - Yangi foydalanuvchi
PUT    /api/users/:id          - Foydalanuvchini o'zgartirish
DELETE /api/users/:id          - Foydalanuvchini o'chirish
PUT    /api/users/:id/block    - Foydalanuvchini bloklash
```

### **Student Tests** ⭐
```
GET    /api/student-tests          - Barchasi
GET    /api/student-tests/:id      - Bitta test
POST   /api/student-tests          - Yangi test yaratish
PUT    /api/student-tests/:id      - Testni o'zgartirish
DELETE /api/student-tests/:id      - Testni o'chirish
PUT    /api/student-tests/:id/approve - O'qituvchi tasdiqlash
PUT    /api/student-tests/:id/reject  - O'qituvchi rad etish
```

### **Scores**
```
GET    /api/scores/student/:id     - Talabaning ballari
GET    /api/scores/ranking         - Reytingli ro'yxat
POST   /api/scores                 - Yangi ball
```

### **Subjects & Groups**
```
GET    /api/subjects               - Fanlar
GET    /api/subjects/:id/groups    - Fanning guruhlari
POST   /api/subjects               - Yangi fan
```

### **Teacher Dashboard**
```
GET    /api/teacher/students       - O'qituvchining talabalarial
GET    /api/teacher/statistics     - Statistika va grafiklar
GET    /api/teacher/pending-tests  - Tasdiqlashga kutilayotgan testlar
```

### **Owner Panel**
```
GET    /api/owner/admins           - Barcha adminlar
POST   /api/owner/admins           - Admin qo'shish
PUT    /api/owner/admins/:id       - Admin o'zgartirish
DELETE /api/owner/admins/:id       - Admin o'chirish
PUT    /api/owner/admins/:id/block - Admin bloklash
```

### **Logs**
```
GET    /api/logs                   - Barcha loglar
GET    /api/logs/user/:id          - Foydalanuvchining logları
GET    /api/logs/ip/:ip            - IP-manzil bo'yicha loglar
```

---

## 🔐 Authentication (JWT)

### Request Header:
```
Authorization: Bearer <jwt_token>
```

### JWT Payload:
```json
{
    "user_id": 1,
    "username": "student",
    "role": "student",
    "email": "student@luvionx.com",
    "iat": 1643000000,
    "exp": 1643086400
}
```

---

## 📱 Response Format

### Success Response:
```json
{
    "status": "success",
    "code": 200,
    "data": { /* actual data */ },
    "message": "Operation successful"
}
```

### Error Response:
```json
{
    "status": "error",
    "code": 400,
    "error": "Invalid input",
    "details": { /* validation errors */ }
}
```

---

## 🚀 Tech Stack Tafsiyasi

### Backend Framework:
- **Node.js + Express** (JavaScript)
- Yoki **Python + Django/Flask** 
- Yoki **PHP + Laravel**
- Yoki **Go + Gin**

### Database:
- **PostgreSQL** (Recommended) yoki **MySQL**

### Additional Libraries:
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT tokens
- **dotenv** - Environment variables
- **cors** - Cross-Origin Resource Sharing
- **helmet** - Security headers
- **multer** - File uploads

### Deployment:
- **Docker** containers
- **Nginx** reverse proxy
- **AWS/DigitalOcean/Heroku**

---

## 🔄 Example: Student Test Creation Flow

### 1. Frontend → Backend:
```json
POST /api/student-tests
{
    "student_id": 5,
    "subject_id": 1,
    "topic_number": 5,
    "question": "CPU nima?",
    "options": [
        {"id": "uuid-1", "text": "Markaziy Ishlov Birligi"},
        {"id": "uuid-2", "text": "Xotira Qurilmasi"},
        {"id": "uuid-3", "text": "Displeyi"},
        {"id": "uuid-4", "text": "Klaviaturasi"}
    ],
    "correct_answer": "uuid-1"
}
```

### 2. Backend Database:
```sql
INSERT INTO student_tests (student_id, subject_id, topic_number, question, options, correct_answer, status)
VALUES (5, 1, 5, "CPU nima?", '[...]', 'uuid-1', 'draft');
```

### 3. Teacher Reviews:
```json
PUT /api/student-tests/42/approve
{
    "approved_by": 3,
    "teacher_comment": "Yaxshi savol!"
}
```

### 4. Database Updates:
```sql
UPDATE student_tests 
SET status = 'approved', approved_by = 3, teacher_comment = 'Yaxshi savol!'
WHERE test_id = 42;
```

---

## 📈 Performance Tips

1. **Indexing:** `subject_id`, `status`, `student_id` lar indexlangan bo'lsa yaxshi
2. **Caching:** Redis orqali talaba ballari keshda saqlash
3. **Pagination:** API large datasets uchun pagination qilish
4. **Compression:** Gzip compression yoqish
5. **Rate Limiting:** API rate limit qo'yish

---

## 🛡️ Security Best Practices

✅ **SQL Injection dan himoya:**
```javascript
// Parameterized queries (NOT string concatenation)
db.query('SELECT * FROM users WHERE user_id = ?', [userId]);
```

✅ **Password Hashing:**
```javascript
const hashedPassword = await bcrypt.hash(password, 10);
```

✅ **JWT Token Refresh:**
```
Access Token: 15 minutes
Refresh Token: 7 days
```

✅ **CORS Policy:**
```javascript
app.use(cors({
    origin: ['https://yourdomain.com', 'https://www.yourdomain.com'],
    credentials: true
}));
```

✅ **Rate Limiting:**
```javascript
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // 100 requests per windowMs
});
app.use('/api/', limiter);
```

---

## 📞 Qo'shimcha Tavsiyalar

### Frontend bilan integrasiya uchun:
1. API endpoint URLs **environment variables** qiling (`.env`)
2. **Error handling** qo'shish
3. **Loading states** qo'shish
4. **Validation** qo'shish
5. **Session timeout** qo'yish (inactivity uchun)

### Production uchun:
1. **SSL/HTTPS** ishlating
2. **GDPR** compliance qilish
3. **Regular backups** ta'minlash
4. **Monitoring** qo'yish (errors, performance)
5. **CDN** ishlatish

---

## 🎯 Tugallash Jadvali

- [ ] Database schema yaratish
- [ ] Backend API endpoints yozish
- [ ] Authentication qo'shish
- [ ] Input validation qo'shish
- [ ] Error handling qo'shish
- [ ] Logging qo'shish
- [ ] Testing (unit, integration)
- [ ] Documentation yozish
- [ ] Deployment setup qo'yish

---

**Bu prompt orqali **Production-ready Backend** tuzish mumkin!** 🚀
