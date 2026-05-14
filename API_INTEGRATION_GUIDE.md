# 🔗 LUVIONX 7+ - API Integration Guide

Bu dokumentda **Frontend** ni **Real Backend API** ga ulantirishni o'rgatamiz.

---

## 🎯 Boshlang'ich Setup

### 1. **Environment Variables O'rnatish**

`.env` faylini yarating:
```env
VITE_API_BASE_URL=http://localhost:3001
VITE_API_TIMEOUT=5000
VITE_APP_NAME=LUVIONX 7+
```

### 2. **API Service Yaratish**

`src/services/api.ts` faylini yarating:

```typescript
import axios, { AxiosInstance } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor (Token qo'shish)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response Interceptor (Error handling)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

### 3. **npm packages o'rnatish**

```bash
npm install axios
npm install -S axios
```

---

## 🔐 Authentication API Integration

### **Login API Integratsiyasi**

`src/context/AuthContext.tsx` da o'zgarish:

```typescript
import api from '../services/api';

const login = async (username: string, password: string) => {
  try {
    const response = await api.post('/auth/login', {
      username,
      password,
    });

    const { data } = response.data;
    localStorage.setItem('authToken', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    setUser(data.user);
    setIsAuthenticated(true);
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Login xatosi');
  }
};
```

### **Register API Integratsiyasi**

```typescript
const register = async (
  username: string,
  email: string,
  password: string,
  role: UserRole
) => {
  try {
    const response = await api.post('/auth/register', {
      username,
      email,
      password,
      role,
    });

    const { data } = response.data;
    localStorage.setItem('authToken', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    setUser(data.user);
    setIsAuthenticated(true);
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Registratsiya xatosi');
  }
};
```

### **Logout API Integratsiyasi**

```typescript
const logout = async () => {
  try {
    await api.post('/auth/logout');
  } catch (error) {
    console.error('Logout xatosi:', error);
  } finally {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    setUser(null);
    setIsAuthenticated(false);
  }
};
```

---

## 🧪 Student Tests API Integration

### **Test Yaratish (POST)**

`src/components/StudentTestCreator.tsx` da:

```typescript
import api from '../services/api';

const handleSaveTest = async () => {
  try {
    const response = await api.post('/student-tests', {
      student_id: user?.id,
      subject_id: selectedSubject,
      topic_number: selectedTopic,
      question: formData.question,
      options: formData.options,
      correct_answer: formData.correctAnswer,
    });

    const newTest = response.data.data;
    setTests((prev) => [newTest, ...prev]);

    // Form reset
    setFormData({ /* ... */ });
    setShowForm(false);

    alert('Test muvaffaqiyatli saqlandi!');
  } catch (error) {
    console.error('Xato:', error.response?.data);
    alert(error.response?.data?.message || 'Test saqlanmadi');
  }
};
```

### **Testlarni Olish (GET)**

```typescript
import { useEffect, useState } from 'react';
import api from '../services/api';

const [tests, setTests] = useState([]);

useEffect(() => {
  const fetchTests = async () => {
    try {
      const response = await api.get(`/student-tests`, {
        params: {
          student_id: user?.id,
          subject_id: selectedSubject,
          topic_number: selectedTopic,
        },
      });
      setTests(response.data.data);
    } catch (error) {
      console.error('Testlarni olishda xato:', error);
    }
  };

  fetchTests();
}, [selectedSubject, selectedTopic, user?.id]);
```

### **Testni O'zgartirish (PUT)**

```typescript
const handleUpdateTest = async (testId: string) => {
  try {
    const response = await api.put(`/student-tests/${testId}`, {
      question: updatedQuestion,
      options: updatedOptions,
      correct_answer: updatedCorrectAnswer,
    });

    alert('Test yangilandi!');
  } catch (error) {
    alert('Xato:', error.response?.data?.message);
  }
};
```

### **Testni O'chirish (DELETE)**

```typescript
const handleDeleteTest = async (testId: string) => {
  if (!window.confirm('Testni o\'chirishni xohlaysizmi?')) return;

  try {
    await api.delete(`/student-tests/${testId}`);
    setTests((prev) => prev.filter((t) => t.id !== testId));
    alert('Test o\'chirildi');
  } catch (error) {
    alert('Xato:', error.response?.data?.message);
  }
};
```

### **Testni Tasdiqlash (APPROVE)**

```typescript
const handleApproveTest = async (testId: string) => {
  try {
    await api.put(`/student-tests/${testId}/approve`, {
      teacher_comment: 'Yaxshi savol!',
    });

    // Update local state
    setTests((prev) =>
      prev.map((t) =>
        t.id === testId ? { ...t, status: 'approved' } : t
      )
    );

    alert('Test tasdiqlandi!');
  } catch (error) {
    alert('Xato:', error.response?.data?.message);
  }
};
```

---

## 📊 Teacher Dashboard API Integration

### **Talabalarni Olish**

`src/pages/TeacherDashboard.tsx` da:

```typescript
import api from '../services/api';

useEffect(() => {
  const fetchStudents = async () => {
    try {
      const response = await api.get('/teacher/students', {
        params: { teacher_id: user?.id },
      });
      setStudents(response.data.data);
    } catch (error) {
      console.error('Talabalarni olishda xato:', error);
    }
  };

  fetchStudents();
}, [user?.id]);
```

### **Statistika Olish**

```typescript
useEffect(() => {
  const fetchStatistics = async () => {
    try {
      const response = await api.get('/teacher/statistics', {
        params: {
          teacher_id: user?.id,
          subject_id: selectedSubject,
        },
      });

      setChartData(response.data.data.chartData);
      setStudentScores(response.data.data.scores);
    } catch (error) {
      console.error('Statistika olishda xato:', error);
    }
  };

  fetchStatistics();
}, [selectedSubject]);
```

### **Kutilayotgan Testlarni Olish**

```typescript
useEffect(() => {
  const fetchPendingTests = async () => {
    try {
      const response = await api.get('/student-tests', {
        params: {
          status: 'pending',
          subject_id: selectedSubject,
        },
      });
      setPendingTests(response.data.data);
    } catch (error) {
      console.error('Pending testlarni olishda xato:', error);
    }
  };

  fetchPendingTests();
}, [selectedSubject]);
```

---

## 👥 Admin Dashboard API Integration

### **Foydalanuvchilarni Olish**

```typescript
useEffect(() => {
  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data.data);
    } catch (error) {
      console.error('Foydalanuvchilarni olishda xato:', error);
    }
  };

  fetchUsers();
}, []);
```

### **Yangi Foydalanuvchi Qo'shish**

```typescript
const handleAddUser = async () => {
  try {
    const response = await api.post('/users', {
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      password: 'default_password_123',
    });

    setUsers([...users, response.data.data]);
    setNewUser({ name: '', email: '', role: 'student' });

    alert('Foydalanuvchi qo\'shildi!');
  } catch (error) {
    alert('Xato:', error.response?.data?.message);
  }
};
```

### **Foydalanuvchini Bloklash**

```typescript
const handleBlockUser = async (userId: string) => {
  try {
    await api.put(`/users/${userId}/block`);

    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, isBlocked: !u.isBlocked } : u
      )
    );

    alert('Foydalanuvchi holati o\'zgartirildi!');
  } catch (error) {
    alert('Xato:', error.response?.data?.message);
  }
};
```

### **Loglarni Olish**

```typescript
useEffect(() => {
  const fetchLogs = async () => {
    try {
      const response = await api.get('/logs', {
        params: { limit: 100, offset: 0 },
      });
      setLogs(response.data.data);
    } catch (error) {
      console.error('Loglarni olishda xato:', error);
    }
  };

  fetchLogs();
}, []);
```

---

## 👑 Owner Dashboard API Integration

### **Adminlarni Olish**

```typescript
useEffect(() => {
  const fetchAdmins = async () => {
    try {
      const response = await api.get('/owner/admins');
      setAdmins(response.data.data);
    } catch (error) {
      console.error('Adminlarni olishda xato:', error);
    }
  };

  fetchAdmins();
}, []);
```

### **Yangi Admin Qo'shish**

```typescript
const handleAddAdmin = async () => {
  try {
    const response = await api.post('/owner/admins', {
      name: newAdmin.name,
      email: newAdmin.email,
      role: 'admin',
      password: 'default_password_123',
    });

    setAdmins([...admins, response.data.data]);
    setNewAdmin({ name: '', email: '' });

    alert('Admin qo\'shildi!');
  } catch (error) {
    alert('Xato:', error.response?.data?.message);
  }
};
```

### **Admin Bloklash**

```typescript
const handleBlockAdmin = async (adminId: string) => {
  try {
    await api.put(`/owner/admins/${adminId}/block`);

    setAdmins((prev) =>
      prev.map((a) =>
        a.id === adminId ? { ...a, isBlocked: !a.isBlocked } : a
      )
    );

    alert('Admin holati o\'zgartirildi!');
  } catch (error) {
    alert('Xato:', error.response?.data?.message);
  }
};
```

---

## 🛡️ Error Handling

### **Global Error Handler**

`src/services/errorHandler.ts` yarating:

```typescript
export const handleApiError = (error: any): string => {
  if (error.response) {
    // Server response, lekin status >= 400
    return error.response.data?.message || 'Server xatosi';
  } else if (error.request) {
    // Request qilindi lekin response yo'q
    return 'Server bilan aloqa mavjud emas';
  } else {
    // Boshqa xato
    return error.message || 'Noma\'lum xato';
  }
};
```

---

## 📝 Request/Response Examples

### **Talaba Test Yaratish**

**Request:**
```json
POST /api/student-tests
{
  "student_id": 5,
  "subject_id": 1,
  "topic_number": 5,
  "question": "CPU nima?",
  "options": [
    {"id": "uuid-1", "text": "Markaziy Ishlov Birligi"},
    {"id": "uuid-2", "text": "Xotira"}
  ],
  "correct_answer": "uuid-1"
}
```

**Response:**
```json
{
  "status": "success",
  "code": 201,
  "data": {
    "test_id": 42,
    "student_id": 5,
    "subject_id": 1,
    "status": "draft",
    "created_at": "2024-01-25T10:30:00Z"
  }
}
```

---

## 🔄 Real-time Updates (WebSocket - Optional)

Agar real-time updates kerak bo'lsa:

```typescript
import io from 'socket.io-client';

const socket = io(API_BASE_URL, {
  reconnectionDelay: 1000,
  reconnection: true,
  maxHttpBufferSize: 1e6,
});

// Listen for test approvals
socket.on('test-approved', (data) => {
  // Update UI
});
```

---

## ✅ Integration Checklist

- [ ] Environment variables set
- [ ] API service created
- [ ] Authentication integrated
- [ ] Student tests CRUD integrated
- [ ] Teacher dashboard data fetch
- [ ] Admin users management
- [ ] Owner admins management
- [ ] Error handling implemented
- [ ] Loading states added
- [ ] Token refresh logic
- [ ] Logout on 401
- [ ] Unit tests written

---

## 🚀 Testing API Integration

```bash
# API server ishlatib turadi (port 3001)
npm run dev

# Separate terminal: Frontend
npm run dev

# Browser: http://localhost:5173
# Login bilan tekshirish
```

---

**API Integration muvaffaqiyatli bo'lsin!** 🎉
