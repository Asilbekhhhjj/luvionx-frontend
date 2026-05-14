# 🗄️ LUVIONX-7+ SUPABASE SETUP GUIDE
## Step-by-Step Supabase Database Configuration

---

## 📋 BOSHLANG'ICH: Nima kerak?

```
1. Supabase account (free) → supabase.com
2. PostgreSQL database (automatic)
3. API keys (SUPABASE_URL, ANON_KEY)
4. SQL knowledge (minimal - copy-paste)
```

---

## 🚀 STEP 1: SUPABASE ACCOUNT VA PROJECT YARATISH

### **1.1 Account Yaratish**

```
1. https://supabase.com ga boring
2. "Start your project" boshing
3. Google yoki email bilan ro'yxat qiling
4. Verification email open qiling
```

### **1.2 New Project Yaratish**

```
1. Supabase dashboard ga kiring
2. "New project" boshing
3. Quyidagi info kiritish:
   ├─ Project name: "luvionx-7-plus"
   ├─ Database password: Strong password (copy qib qoying!)
   ├─ Region: Singapore yoki Europe (qisqa latency uchun)
   └─ "Create new project" boshing
```

### **1.3 Database Tayyorlash**

```
Supabase database auto-create qiladi.
Kutish: 2-3 minut...

✅ Database ready bo'lgach, "Continue" boshing
```

---

## 🔑 STEP 2: API KEYS OLISH

### **2.1 API Keys Location**

```
1. Dashboard → Project settings (gear icon)
2. Left menu → "API"
3. Copy quyidagilarni:
   ├─ Project URL → VITE_SUPABASE_URL
   └─ Anon (public) Key → VITE_SUPABASE_ANON_KEY

⚠️ HECH QACHON shared qilmang!
```

### **2.2 .env.local File Yaratish**

Proyekt root'iga `.env.local` fayl yarating:

```env
# .env.local
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📊 STEP 3: DATABASE TABLES YARATISH

### **3.1 SQL Editor Oching**

```
1. Supabase dashboard → SQL Editor (left menu)
2. "New query" boshing
3. Quyidagi SQL paste qilish
```

### **3.2 USERS TABLE**

```sql
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'student',
  -- Options: 'owner', 'admin', 'teacher', 'student'
  
  full_name VARCHAR(255),
  avatar_url TEXT,
  
  -- Student info
  university VARCHAR(255),
  faculty VARCHAR(255),
  direction VARCHAR(255),
  bio TEXT,
  
  -- Status
  is_blocked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_login TIMESTAMP,
  
  -- Indexes
  CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);

-- Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_created_at ON users(created_at DESC);

-- Comments
COMMENT ON TABLE users IS 'All users: Owner, Admin, Teacher, Student';
COMMENT ON COLUMN users.role IS 'User role: owner, admin, teacher, student';
```

### **3.3 SUBJECTS TABLE**

```sql
CREATE TABLE IF NOT EXISTS subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_subjects_created_by ON subjects(created_by);

COMMENT ON TABLE subjects IS 'Academic subjects/courses';
```

### **3.4 STUDENT_TESTS TABLE** (⭐ UNIQUE)

```sql
CREATE TABLE IF NOT EXISTS student_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  
  topic_number INTEGER NOT NULL CHECK (topic_number >= 1 AND topic_number <= 20),
  question TEXT NOT NULL,
  
  -- Store options as JSON: [{"id": "uuid", "text": "option 1"}]
  options JSONB NOT NULL,
  correct_answer VARCHAR(255) NOT NULL,
  
  difficulty VARCHAR(50) DEFAULT 'medium',
  -- Options: 'easy', 'medium', 'hard'
  
  status VARCHAR(50) DEFAULT 'draft',
  -- Options: 'draft', 'pending', 'approved', 'rejected'
  
  teacher_comment TEXT,
  approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_student_tests_student_id ON student_tests(student_id);
CREATE INDEX idx_student_tests_subject_id ON student_tests(subject_id);
CREATE INDEX idx_student_tests_status ON student_tests(status);
CREATE INDEX idx_student_tests_created_at ON student_tests(created_at DESC);

COMMENT ON TABLE student_tests IS 'Tests created by students themselves';
COMMENT ON COLUMN student_tests.topic_number IS 'Topic 1-20 per subject';
COMMENT ON COLUMN student_tests.status IS 'draft, pending, approved, rejected';
```

### **3.5 STUDENT_SCORES TABLE**

```sql
CREATE TABLE IF NOT EXISTS student_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  test_id UUID NOT NULL REFERENCES student_tests(id) ON DELETE CASCADE,
  
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_student_scores_student_id ON student_scores(student_id);
CREATE INDEX idx_student_scores_test_id ON student_scores(test_id);
CREATE INDEX idx_student_scores_created_at ON student_scores(created_at DESC);

COMMENT ON TABLE student_scores IS 'Student scores on tests';
```

### **3.6 LOGS TABLE**

```sql
CREATE TABLE IF NOT EXISTS logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  
  action VARCHAR(255) NOT NULL,
  -- Examples: 'login', 'logout', 'create_test', 'approve_test'
  
  ip_address INET,
  user_agent TEXT,
  
  status VARCHAR(50) DEFAULT 'success',
  -- Options: 'success', 'failed'
  
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_logs_user_id ON logs(user_id);
CREATE INDEX idx_logs_created_at ON logs(created_at DESC);
CREATE INDEX idx_logs_ip_address ON logs(ip_address);

COMMENT ON TABLE logs IS 'System logs: logins, actions, IP addresses';
```

### **3.7 Run Queries**

```
1. Har bir SQL query copy qilish
2. SQL Editor'ga paste qilish
3. "Run" button boshing
4. ✅ Success message ko'rish
```

---

## 🔐 STEP 4: ROW LEVEL SECURITY (RLS) QILISH

### **4.1 RLS Enable qilish**

```
1. Supabase → Authentication (left menu)
2. "Policies" tab
3. Har bir table uchun:
   ├─ Click table name
   ├─ "Enable RLS" boshing
   └─ Confirm
```

### **4.2 Policies Yaratish (Users Table)**

```sql
-- Anyone can sign up
CREATE POLICY "Users can insert their own profile"
ON users
FOR INSERT
WITH CHECK (auth.uid()::text = id::text);

-- Users can view their own info
CREATE POLICY "Users can view own profile"
ON users
FOR SELECT
USING (auth.uid()::text = id::text OR role = 'admin' OR role = 'owner');

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
ON users
FOR UPDATE
USING (auth.uid()::text = id::text)
WITH CHECK (auth.uid()::text = id::text);

-- Admins can delete users
CREATE POLICY "Only admins can delete users"
ON users
FOR DELETE
USING (auth.role() = 'authenticated' AND EXISTS (
  SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'owner')
));
```

### **4.3 Policies for Student Tests**

```sql
-- Students can create tests
CREATE POLICY "Students can create tests"
ON student_tests
FOR INSERT
WITH CHECK (student_id = auth.uid());

-- Students can view their own tests
CREATE POLICY "Students can view own tests"
ON student_tests
FOR SELECT
USING (student_id = auth.uid() OR 
       EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'teacher')));

-- Students can update drafts
CREATE POLICY "Students can update own draft tests"
ON student_tests
FOR UPDATE
USING (student_id = auth.uid() AND status = 'draft')
WITH CHECK (student_id = auth.uid());

-- Teachers can approve
CREATE POLICY "Teachers can approve tests"
ON student_tests
FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM users WHERE id = auth.uid() AND role = 'teacher'
) AND status = 'pending')
WITH CHECK (status IN ('approved', 'rejected'));
```

---

## 📝 STEP 5: TEST DATA QILISH

### **5.1 Sample Users Insert**

```sql
-- Owner
INSERT INTO users (email, password_hash, role, full_name) VALUES
('owner@luvionx.com', '$2b$10$...hashed_password...', 'owner', 'System Owner');

-- Teacher
INSERT INTO users (email, password_hash, role, full_name) VALUES
('teacher@luvionx.com', '$2b$10$...hashed_password...', 'teacher', 'John Teacher');

-- Student
INSERT INTO users (email, password_hash, role, full_name, university, faculty) VALUES
('student@luvionx.com', '$2b$10$...hashed_password...', 'student', 'Ali Student', 'TATU', 'Computer Science');
```

### **5.2 Sample Subjects**

```sql
INSERT INTO subjects (name, description, created_by) VALUES
('Axborot xavfsizligi', 'Information Security Fundamentals', (SELECT id FROM users WHERE role = 'owner' LIMIT 1)),
('Matematika', 'Advanced Mathematics', (SELECT id FROM users WHERE role = 'owner' LIMIT 1));
```

---

## 🔗 STEP 6: FRONTEND INTEGRATION

### **6.1 Supabase Client Yaratish**

`src/api/supabaseClient.ts`:

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseKey);
```

### **6.2 Auth Hook Yaratish**

`src/hooks/useAuth.ts`:

```typescript
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
```

### **6.3 Login Function**

`src/api/auth.ts`:

```typescript
import { supabase } from './supabaseClient';

export async function login(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
}

export async function register(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) throw error;
  return data;
}

export async function logout() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
```

### **6.4 Student Tests CRUD**

`src/api/tests.ts`:

```typescript
import { supabase } from './supabaseClient';

export async function createTest(studentId: string, testData: any) {
  const { data, error } = await supabase
    .from('student_tests')
    .insert([
      {
        student_id: studentId,
        ...testData,
      },
    ])
    .select();

  if (error) throw error;
  return data[0];
}

export async function getStudentTests(studentId: string) {
  const { data, error } = await supabase
    .from('student_tests')
    .select('*')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function approveTest(testId: string, comment?: string) {
  const { data, error } = await supabase
    .from('student_tests')
    .update({
      status: 'approved',
      teacher_comment: comment,
      approved_by: (await supabase.auth.getSession()).data.session?.user.id,
    })
    .eq('id', testId)
    .select();

  if (error) throw error;
  return data[0];
}
```

---

## 🔄 STEP 7: REAL-TIME UPDATES (Optional)

```typescript
// Subscribe to test changes
supabase
  .from('student_tests')
  .on('*', (payload: any) => {
    console.log('Test updated:', payload);
    // Update UI here
  })
  .subscribe();
```

---

## ✅ VERIFICATION CHECKLIST

```
[ ] Supabase account created
[ ] Project setup complete
[ ] API keys copied to .env.local
[ ] All 6 tables created
[ ] RLS enabled on all tables
[ ] Sample data inserted
[ ] Frontend connected
[ ] Login works
[ ] Tests can be created
[ ] Data persists in database
```

---

## 🚨 TROUBLESHOOTING

### **Agar connection error bo'lsa:**

```
1. .env.local da SUPABASE_URL va KEY to'g'ri yozilganini check qiling
2. Key umuman expire bo'lmaydi, lekin check qiling
3. Browser console'da error message ko'ring
4. Supabase dashboard → Database → Connections
```

### **Agar test create qila olmasa:**

```
1. User authenticated bo'lganini check qiling (auth.uid())
2. RLS policy correct bo'lganini verify qiling
3. student_id = auth.uid() bo'lganini check qiling
4. Log'lari Supabase dashboard'da ko'rish
```

### **Agar login qila olmasa:**

```
1. Email + password correct bo'lganini check qiling
2. Supabase Auth → Users da user bo'lganini verify qiling
3. Password hash to'g'ri bo'lganini tekshiring
4. CORS policy correct bo'lganini check qiling
```

---

## 📚 SUPABASE RESOURCES

```
Official Docs: https://supabase.com/docs
JavaScript Client: https://supabase.com/docs/reference/javascript
Auth: https://supabase.com/docs/guides/auth
Database: https://supabase.com/docs/guides/database
Realtime: https://supabase.com/docs/guides/realtime
```

---

## 🎯 NEXT STEPS

```
1. ✅ Database setup complete
2. Next: Frontend bilan integrate qiling
3. Test: Login → Create test → Approve test
4. Deploy: Vercel ga push qiling
```

---

**Supabase Setup Complete!** 🗄️✨

Endi Frontend code bilan integrate qilish mumkin!
