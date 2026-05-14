# 🎨 LUVIONX-7+ PROFESSIONAL DESIGN GUIDE
## Premium SaaS Style - Sodda ko'rinishdan Voz Kechish

---

## 🎯 DESIGN PHILOSOPHY (Asosiy Falsafa)

### **ESKI (Sodda) vs YAŊ (Premium)**

| Eski | Yangi (LUVIONX) |
|-----|-----------------|
| Gray buttons | Gradient buttons (Blue → Purple) |
| Flat colors | Glassmorphism + Depth |
| No shadows | Layered shadows (subtle) |
| Regular radius | Rounded-3xl (24px) |
| Static pages | Smooth animations |
| Simple icons | Professional Lucide icons |
| Basic layout | Enterprise-grade layout |
| No background | 4K office imagery (subtle) |

---

## 🎨 COLOR PALETTE (EXACT)

### **Primary Colors**

```tailwind
Blue-600:     #2563eb (Main accent, buttons, links)
Blue-500:     #3b82f6 (Hover state)
Purple-600:   #9333ea (Secondary accent, gradients)
Purple-500:   #a855f7 (Gradient end)
```

### **Neutral Colors**

```tailwind
Slate-950:    #0f172a (Sidebar dark)
Slate-900:    #0f1729 (Text dark)
Slate-600:    #475569 (Text secondary)
Gray-50:      #f9fafb (Background light)
White:        #ffffff (Cards, main content)
```

### **Status Colors**

```tailwind
Green-500:    #10b981 (Success, approved)
Green-600:    #059669 (Hover state)
Red-500:      #ef4444 (Error, rejected)
Red-600:      #dc2626 (Hover state)
Yellow-500:   #eab308 (Warning, pending)
Yellow-600:   #ca8a04 (Hover state)
```

### **Usage Examples**

```tailwind
/* Buttons */
bg-blue-600 hover:bg-blue-700

/* Success */
bg-green-500 hover:bg-green-600

/* Error */
bg-red-500 hover:bg-red-600

/* Gradients */
bg-gradient-to-r from-blue-600 to-purple-600
```

---

## 🎭 GLASSMORPHISM EFFECT

### **CSS Kod**

```css
/* Glassmorphism Card */
.glassmorphic-card {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border-radius: 24px;
}

/* Dark Glassmorphism */
.glassmorphic-dark {
  background: rgba(15, 23, 42, 0.8); /* Slate-950 */
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}
```

### **Tailwind Version**

```tailwind
<!-- Glassmorphic Card -->
<div className="bg-white/80 backdrop-blur-md border border-white/20 shadow-lg rounded-3xl p-6">
  Content here
</div>

<!-- Dark Glassmorphic -->
<div className="bg-slate-950/80 backdrop-blur-md border border-white/10 shadow-xl rounded-3xl p-6">
  Content here
</div>
```

---

## 🔘 COMPONENT STYLES (EXACT)

### **1. BUTTON - Premium Style**

#### **Code (React + Tailwind)**

```tsx
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: React.ReactNode;
}

export const Button = ({ 
  variant = 'primary', 
  size = 'md', 
  loading,
  children,
  ...props 
}: ButtonProps) => {
  const baseStyles = 'font-semibold rounded-3xl transition duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl';
  
  const variants = {
    primary: 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700',
    secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-200',
    danger: 'bg-red-500 text-white hover:bg-red-600',
    success: 'bg-green-500 text-white hover:bg-green-600',
  };
  
  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };
  
  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]}`}
      disabled={loading}
      {...props}
    >
      {loading ? <Spinner /> : children}
    </button>
  );
};
```

#### **Visual Example**

```
Primary Button:
┌─────────────────────────────┐
│  Create Test  →             │  (Blue → Purple gradient)
└─────────────────────────────┘
  Hover: Darker gradient + bigger shadow

Secondary Button:
┌─────────────────────────────┐
│  Cancel                     │  (Light gray)
└─────────────────────────────┘
  Hover: Darker gray

Danger Button:
┌─────────────────────────────┐
│  Delete  ✕                  │  (Red)
└─────────────────────────────┘
  Hover: Darker red
```

---

### **2. CARD - Glassmorphic Style**

```tsx
interface CardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export const Card = ({ title, children, className }: CardProps) => {
  return (
    <div className={`bg-white/80 backdrop-blur-md border border-white/20 rounded-3xl p-8 shadow-lg hover:shadow-xl transition-all ${className}`}>
      {title && (
        <h2 className="text-2xl font-bold text-slate-900 mb-6">
          {title}
        </h2>
      )}
      {children}
    </div>
  );
};
```

#### **Usage**

```tsx
<Card title="System Health">
  <div className="space-y-4">
    <div className="flex justify-between">
      <span className="text-slate-600">CPU Usage</span>
      <span className="font-bold text-blue-600">45%</span>
    </div>
    <div className="w-full bg-gray-200 rounded-full h-2">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full" style={{width: '45%'}}></div>
    </div>
  </div>
</Card>
```

---

### **3. INPUT - Modern Style**

```tsx
interface InputProps {
  label?: string;
  placeholder?: string;
  type?: 'text' | 'email' | 'password' | 'number';
  error?: string;
}

export const Input = ({ label, placeholder, type = 'text', error }: InputProps) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-semibold text-slate-700 mb-2">
          {label}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        className="w-full px-4 py-3 bg-white/80 backdrop-blur-md border border-gray-200 rounded-3xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-slate-900 placeholder-slate-400"
      />
      {error && (
        <p className="text-red-500 text-sm mt-2">
          ✕ {error}
        </p>
      )}
    </div>
  );
};
```

---

### **4. ALERT BOX - Premium Style**

```tsx
type AlertType = 'info' | 'warning' | 'error' | 'success';

interface AlertProps {
  type: AlertType;
  title: string;
  message: string;
  onClose?: () => void;
}

export const Alert = ({ type, title, message, onClose }: AlertProps) => {
  const styles = {
    info: 'bg-blue-50/80 border-blue-200 text-blue-900',
    warning: 'bg-yellow-50/80 border-yellow-200 text-yellow-900',
    error: 'bg-red-50/80 border-red-200 text-red-900',
    success: 'bg-green-50/80 border-green-200 text-green-900',
  };
  
  const icons = {
    info: 'ℹ️',
    warning: '⚠️',
    error: '✕',
    success: '✓',
  };
  
  return (
    <div className={`backdrop-blur-md border rounded-3xl p-4 ${styles[type]}`}>
      <div className="flex gap-3">
        <span className="text-2xl">{icons[type]}</span>
        <div>
          <h3 className="font-bold">{title}</h3>
          <p className="text-sm mt-1">{message}</p>
        </div>
        {onClose && (
          <button onClick={onClose} className="ml-auto text-xl">✕</button>
        )}
      </div>
    </div>
  );
};
```

---

### **5. BADGE - Status Indicator**

```tsx
interface BadgeProps {
  status: 'active' | 'pending' | 'approved' | 'rejected' | 'blocked';
  label: string;
}

export const Badge = ({ status, label }: BadgeProps) => {
  const styles = {
    active: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-blue-100 text-blue-800',
    rejected: 'bg-red-100 text-red-800',
    blocked: 'bg-slate-200 text-slate-800',
  };
  
  const icons = {
    active: '✓',
    pending: '⏳',
    approved: '✓',
    rejected: '✕',
    blocked: '🚫',
  };
  
  return (
    <span className={`px-4 py-1 rounded-full text-sm font-semibold inline-flex items-center gap-2 ${styles[status]}`}>
      {icons[status]} {label}
    </span>
  );
};
```

---

### **6. TABLE - Enterprise Style**

```tsx
interface TableProps {
  headers: string[];
  rows: any[][];
  actions?: (row: any) => React.ReactNode;
}

export const Table = ({ headers, rows, actions }: TableProps) => {
  return (
    <div className="overflow-x-auto rounded-3xl border border-gray-200">
      <table className="w-full">
        <thead className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <tr>
            {headers.map((header, i) => (
              <th key={i} className="px-6 py-4 text-left font-semibold">
                {header}
              </th>
            ))}
            {actions && <th className="px-6 py-4">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((row, i) => (
            <tr key={i} className="hover:bg-blue-50 transition">
              {row.map((cell, j) => (
                <td key={j} className="px-6 py-4 text-slate-800">
                  {cell}
                </td>
              ))}
              {actions && (
                <td className="px-6 py-4">
                  {actions(row)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
```

---

## 📐 LAYOUT STRUCTURE

### **Sidebar + Main Layout**

```tsx
export const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex h-screen bg-gray-50">
      {/* SIDEBAR */}
      <aside className="w-64 bg-gradient-to-b from-slate-950 to-slate-900 text-white shadow-2xl fixed h-full left-0">
        <div className="p-6 border-b border-white/10">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            LUVIONX
          </h1>
          <p className="text-xs text-slate-400 mt-1">7+ EdTech</p>
        </div>
        
        <nav className="p-6 space-y-3">
          {/* Navigation items */}
          {navItems.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className="flex items-center gap-3 px-4 py-3 rounded-3xl hover:bg-white/10 transition text-slate-300 hover:text-white"
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </a>
          ))}
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <div className="ml-64 flex-1 flex flex-col">
        {/* TOP NAVBAR */}
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm sticky top-0 z-40">
          <div className="px-8 py-4 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
            <div className="flex items-center gap-4">
              <button className="p-2 hover:bg-gray-100 rounded-full transition">
                🔔
              </button>
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-600 to-purple-600"></div>
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <main className="flex-1 overflow-auto p-8">
          {children}
        </main>
      </div>
    </div>
  );
};
```

---

## 🎬 ANIMATIONS (Framer Motion)

### **1. Page Transition**

```tsx
import { motion } from 'framer-motion';

export const PageTransition = ({ children }: { children: React.ReactNode }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
};
```

### **2. Hover Card Animation**

```tsx
<motion.div
  whileHover={{ y: -5, boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}
  transition={{ duration: 0.2 }}
  className="bg-white rounded-3xl p-6 cursor-pointer"
>
  Card content
</motion.div>
```

### **3. Button Press**

```tsx
<motion.button
  whileTap={{ scale: 0.95 }}
  whileHover={{ scale: 1.05 }}
  className="bg-blue-600 text-white px-6 py-3 rounded-3xl"
>
  Click me
</motion.button>
```

### **4. Loading Spinner**

```tsx
export const Spinner = () => (
  <motion.div
    animate={{ rotate: 360 }}
    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
    className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full"
  />
);
```

---

## 📊 CHART STYLING (Recharts)

```tsx
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const CustomLineChart = ({ data }: { data: any[] }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <defs>
          <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8} />
            <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis stroke="#9ca3af" />
        <YAxis stroke="#9ca3af" />
        <Tooltip 
          contentStyle={{
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
            border: '1px solid #e5e7eb',
            borderRadius: '16px',
          }}
        />
        <Line 
          type="monotone" 
          dataKey="value" 
          stroke="#2563eb" 
          strokeWidth={3}
          dot={{ fill: '#2563eb', r: 5 }}
          activeDot={{ r: 7 }}
          fillOpacity={1} 
          fill="url(#colorGradient)"
        />
      </LineChart>
    </ResponsiveContainer>
  );
};
```

---

## 🖼️ BACKGROUND & IMAGERY

### **Background Setup**

```html
<!-- HTML -->
<body style="background: url('office-4k.jpg') center/cover fixed; opacity: 0.95;">
  <div style="background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(10px);">
    <!-- Your app -->
  </div>
</body>
```

### **Tailwind Approach**

```tailwind
<div className="fixed inset-0 -z-10" style={{
  backgroundImage: "url('https://images.unsplash.com/photo-1497694712202-cfb541cdc96d?w=1920&q=80')",
  backgroundAttachment: 'fixed',
  backgroundSize: 'cover',
  opacity: '0.08',
}}></div>

<div className="relative">
  Your app content
</div>
```

---

## 🎨 TYPOGRAPHY

### **Font Sizes**

```tailwind
<!-- Page Title -->
<h1 className="text-4xl font-bold text-slate-900">Welcome to LUVIONX</h1>

<!-- Section Title -->
<h2 className="text-2xl font-bold text-slate-900">System Health</h2>

<!-- Subsection -->
<h3 className="text-lg font-semibold text-slate-800">Last 30 Days</h3>

<!-- Body -->
<p className="text-base text-slate-600">Content text here</p>

<!-- Small -->
<span className="text-sm text-slate-500">Metadata or helper text</span>

<!-- Extra Small -->
<p className="text-xs text-slate-400">Timestamps, labels</p>
```

### **Font Weights**

```tailwind
font-light      /* 300 - Not used */
font-normal     /* 400 - Body text */
font-medium     /* 500 - Labels */
font-semibold   /* 600 - Headings */
font-bold       /* 700 - Main headings */
```

---

## 🌈 GRADIENT COMBINATIONS

```tailwind
<!-- Blue to Purple (Primary) -->
bg-gradient-to-r from-blue-600 to-purple-600

<!-- Blue to Cyan (Secondary) -->
bg-gradient-to-r from-blue-600 to-cyan-500

<!-- Purple to Pink (Accent) -->
bg-gradient-to-r from-purple-600 to-pink-500

<!-- Green Success -->
bg-gradient-to-r from-green-500 to-emerald-600

<!-- Text Gradient -->
bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent

<!-- Vertical Gradient -->
bg-gradient-to-b from-slate-950 to-slate-900
```

---

## ✨ SHADOW SYSTEM

```tailwind
shadow-sm      /* Light shadow - Cards on hover */
shadow         /* Default shadow - Most elements */
shadow-md      /* Medium shadow - Dropdowns */
shadow-lg      /* Large shadow - Active cards */
shadow-xl      /* Extra large - Modals */
shadow-2xl     /* Huge shadow - Sidebar */

<!-- Custom shadow -->
shadow-[0_8px_32px_rgba(0,0,0,0.1)]
```

---

## 📱 RESPONSIVE BREAKPOINTS

```tailwind
<!-- Mobile First -->
<div className="p-4 md:p-6 lg:p-8">
  Padding: 16px (mobile), 24px (tablet), 32px (desktop)
</div>

<!-- Grid Layout -->
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  Cards
</div>

<!-- Sidebar -->
<aside className="fixed left-0 w-64 hidden lg:block">
  Sidebar hidden on mobile
</aside>

<!-- Full width on mobile, max-width on desktop -->
<main className="w-full max-w-7xl mx-auto">
  Content
</main>
```

---

## 🎯 COMPLETE PAGE EXAMPLE

```tsx
import { motion } from 'framer-motion';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

export const OwnerDashboard = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-600 mt-2">Welcome back! Here's your system overview.</p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'System Health', value: '98.5%', color: 'text-green-600' },
          { label: 'Active Users', value: '2,341', color: 'text-blue-600' },
          { label: 'Pending Tests', value: '47', color: 'text-yellow-600' },
          { label: 'CPU Usage', value: '45%', color: 'text-purple-600' },
        ].map((kpi, i) => (
          <motion.div
            key={i}
            whileHover={{ y: -5 }}
            transition={{ duration: 0.2 }}
          >
            <Card className="text-center">
              <p className="text-slate-600 text-sm font-medium mb-3">{kpi.label}</p>
              <p className={`text-4xl font-bold ${kpi.color}`}>{kpi.value}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Section */}
        <Card title="System Health Trend" className="lg:col-span-2">
          <LineChart data={chartData} />
        </Card>

        {/* Alerts Section */}
        <Card title="Alerts">
          <div className="space-y-3">
            {alerts.map((alert, i) => (
              <div key={i} className="flex items-start gap-3 pb-3 border-b last:border-0">
                <span className="text-xl">{alert.icon}</span>
                <div className="flex-1">
                  <p className="font-semibold text-slate-900">{alert.title}</p>
                  <p className="text-sm text-slate-600">{alert.message}</p>
                  <Badge status={alert.status} label={alert.statusText} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <Button variant="primary">Generate Report</Button>
        <Button variant="secondary">View Documentation</Button>
      </div>
    </motion.div>
  );
};
```

---

## 🎨 TAILWIND CONFIG (tailwind.config.js)

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        secondary: {
          600: '#9333ea',
          700: '#7e22ce',
        },
      },
      borderRadius: {
        '3xl': '24px',
      },
      boxShadow: {
        'glass': '0 8px 32px rgba(0, 0, 0, 0.1)',
        'glass-lg': '0 8px 32px rgba(0, 0, 0, 0.15)',
      },
      backdropFilter: {
        'glass': 'blur(10px)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
```

---

## 📝 GLOBAL STYLES (src/index.css)

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Glassmorphism */
@layer components {
  .glass-card {
    @apply bg-white/80 backdrop-blur-md border border-white/20 rounded-3xl shadow-lg;
  }

  .glass-dark {
    @apply bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-3xl shadow-xl;
  }

  /* Smooth transitions */
  * {
    @apply transition-all duration-300;
  }

  /* Scrollbar */
  ::-webkit-scrollbar {
    width: 8px;
  }

  ::-webkit-scrollbar-track {
    background: rgba(0, 0, 0, 0.05);
  }

  ::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.2);
    border-radius: 4px;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: rgba(0, 0, 0, 0.3);
  }
}

/* Animations */
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Loading animation */
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
```

---

## 🚀 DESIGN CHECKLIST

```
✅ Colors: Blue-600, Purple-600, correct grays
✅ Border radius: 24px (rounded-3xl) everywhere
✅ Shadows: Glassmorphism effect
✅ Typography: Proper font sizes and weights
✅ Spacing: 4px increments
✅ Buttons: Gradient, hover effects
✅ Cards: Glassmorphic with backdrop blur
✅ Animations: Smooth, professional
✅ Responsive: Mobile-first approach
✅ Icons: Lucide React professional
✅ Backgrounds: Subtle, not distracting
✅ Charts: Styled with gradients
```

---

## 🎬 BEFORE & AFTER

### **BEFORE (Sodda)**
```
- Gray buttons
- Flat colors
- No animations
- Basic shadows
- Simple layout
- Boring appearance
```

### **AFTER (Premium)**
```
✅ Gradient buttons (Blue → Purple)
✅ Glassmorphism + depth
✅ Smooth animations
✅ Layered shadows
✅ Enterprise layout
✅ Professional appearance
```

---

**Dizayn shu ko'rinishda bo'ladi - Premium, Modern, Professional!** 🎨✨

Endi loyiha **enterprise-grade** darajada ko'rinadi!
