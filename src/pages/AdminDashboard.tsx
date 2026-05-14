import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Settings, Plus, Trash2, Ban, Eye } from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'teacher' | 'student';
  joinDate: string;
  isBlocked: boolean;
  ipAddress: string;
  lastLogin: string;
}

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'users' | 'logs' | 'settings'>('users');
  const [users, setUsers] = useState<User[]>([
    {
      id: '1',
      name: 'Qoshidjon O\'qituvchi',
      email: 'teacher1@luvionx.com',
      role: 'teacher',
      joinDate: '2024-01-15',
      isBlocked: false,
      ipAddress: '192.168.1.10',
      lastLogin: '2024-01-25 14:30',
    },
    {
      id: '2',
      name: 'Sitora Talaba',
      email: 'student1@luvionx.com',
      role: 'student',
      joinDate: '2024-02-01',
      isBlocked: false,
      ipAddress: '192.168.1.20',
      lastLogin: '2024-01-25 09:15',
    },
    {
      id: '3',
      name: 'Bobur Talaba',
      email: 'student2@luvionx.com',
      role: 'student',
      joinDate: '2024-02-05',
      isBlocked: true,
      ipAddress: '192.168.1.30',
      lastLogin: '2024-01-20 11:45',
    },
  ]);

  const [showAddUserForm, setShowAddUserForm] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'student' as 'student' | 'teacher',
  });

  const [logs] = useState([
    { id: 1, user: 'student1@luvionx.com', action: 'Kirish', ip: '192.168.1.20', time: '2024-01-25 09:15' },
    { id: 2, user: 'teacher1@luvionx.com', action: 'Test tasdiqlash', ip: '192.168.1.10', time: '2024-01-25 14:30' },
    { id: 3, user: 'student2@luvionx.com', action: 'Kirish urinishi (MUVAFFAQIYATSIZ)', ip: '192.168.1.30', time: '2024-01-25 15:45' },
    { id: 4, user: 'admin@luvionx.com', action: 'Talabani bloklash', ip: '192.168.1.5', time: '2024-01-25 16:00' },
    { id: 5, user: 'teacher1@luvionx.com', action: 'Test yaratish', ip: '192.168.1.10', time: '2024-01-25 16:20' },
  ]);

  const handleAddUser = () => {
    if (!newUser.name || !newUser.email) {
      alert('Barcha maydonlarni to\'ldiring');
      return;
    }

    const user: User = {
      id: Date.now().toString(),
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      joinDate: new Date().toISOString().split('T')[0],
      isBlocked: false,
      ipAddress: '192.168.1.' + Math.floor(Math.random() * 255),
      lastLogin: new Date().toLocaleString('uz-UZ'),
    };

    setUsers([...users, user]);
    setNewUser({ name: '', email: '', role: 'student' });
    setShowAddUserForm(false);
  };

  const handleBlockUser = (id: string) => {
    setUsers(
      users.map((u) =>
        u.id === id ? { ...u, isBlocked: !u.isBlocked } : u
      )
    );
  };

  const handleDeleteUser = (id: string) => {
    setUsers(users.filter((u) => u.id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-pink-600 text-white p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <div className="text-5xl">{user?.avatar}</div>
            <div>
              <h1 className="text-3xl font-bold">{user?.username}</h1>
              <p className="text-red-100">Admin Paneli</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 bg-white rounded-lg p-2 shadow">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-lg font-semibold transition flex items-center gap-2 ${
              activeTab === 'users'
                ? 'bg-red-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            👥 Foydalanuvchilar
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`px-4 py-2 rounded-lg font-semibold transition flex items-center gap-2 ${
              activeTab === 'logs'
                ? 'bg-red-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            📋 Loglar
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 rounded-lg font-semibold transition flex items-center gap-2 ${
              activeTab === 'settings'
                ? 'bg-red-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Settings size={18} />
            Sozlamalar
          </button>
        </div>

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500">
                <p className="text-gray-600 text-sm font-semibold">Jami Foydalanuvchilar</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">{users.length}</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow border-l-4 border-green-500">
                <p className="text-gray-600 text-sm font-semibold">Faol</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">
                  {users.filter((u) => !u.isBlocked).length}
                </p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow border-l-4 border-red-500">
                <p className="text-gray-600 text-sm font-semibold">Bloklangan</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">
                  {users.filter((u) => u.isBlocked).length}
                </p>
              </div>
            </div>

            {/* Add User Button */}
            <button
              onClick={() => setShowAddUserForm(!showAddUserForm)}
              className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition"
            >
              <Plus size={20} />
              Yangi Foydalanuvchi Qo'shish
            </button>

            {/* Add User Form */}
            {showAddUserForm && (
              <div className="bg-white p-6 rounded-lg shadow border-2 border-red-300">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Yangi Foydalanuvchi</h3>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="To'liq ismi"
                    value={newUser.name}
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <input
                    type="email"
                    placeholder="Email manzili"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value as 'student' | 'teacher' })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <option value="student">Talaba</option>
                    <option value="teacher">O'qituvchi</option>
                  </select>
                  <div className="flex gap-2">
                    <button
                      onClick={handleAddUser}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-semibold transition"
                    >
                      Qo'shish
                    </button>
                    <button
                      onClick={() => setShowAddUserForm(false)}
                      className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-lg font-semibold transition"
                    >
                      Bekor qilish
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Users Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="w-full">
                <thead className="bg-red-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">#</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">Ismi</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">Email</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">Rol</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">IP Manzili</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">Oxirgi Kirish</th>
                    <th className="px-6 py-3 text-center text-sm font-semibold text-gray-800">Status</th>
                    <th className="px-6 py-3 text-center text-sm font-semibold text-gray-800">Harakat</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {users.map((usr, idx) => (
                    <tr key={usr.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 text-gray-800 font-semibold">{idx + 1}</td>
                      <td className="px-6 py-4 text-gray-800 font-semibold">{usr.name}</td>
                      <td className="px-6 py-4 text-gray-700">{usr.email}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          usr.role === 'teacher' 
                            ? 'bg-blue-200 text-blue-800' 
                            : 'bg-green-200 text-green-800'
                        }`}>
                          {usr.role === 'teacher' ? 'O\'qituvchi' : 'Talaba'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-700 font-mono text-sm">{usr.ipAddress}</td>
                      <td className="px-6 py-4 text-gray-700">{usr.lastLogin}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          usr.isBlocked
                            ? 'bg-red-200 text-red-800'
                            : 'bg-green-200 text-green-800'
                        }`}>
                          {usr.isBlocked ? '🚫 Bloklangan' : '✓ Faol'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleBlockUser(usr.id)}
                          className={`p-2 rounded-lg transition ${
                            usr.isBlocked
                              ? 'bg-green-100 text-green-600 hover:bg-green-200'
                              : 'bg-red-100 text-red-600 hover:bg-red-200'
                          }`}
                          title={usr.isBlocked ? 'Blokni olib tashlash' : 'Bloklash'}
                        >
                          <Ban size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(usr.id)}
                          className="p-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-lg transition"
                          title="O'chirish"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Logs Tab */}
        {activeTab === 'logs' && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-lg font-bold text-gray-800 mb-4">🔍 Tizim Logları (IP va Login vaqti)</h3>
            </div>
            <div className="space-y-2">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="bg-white p-4 rounded-lg border-l-4 border-blue-500 flex justify-between items-center"
                >
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">{log.user}</p>
                    <p className="text-sm text-gray-600">{log.action}</p>
                    <div className="flex gap-4 mt-2 text-xs text-gray-500">
                      <span className="font-mono bg-gray-100 px-2 py-1 rounded">{log.ip}</span>
                      <span>{log.time}</span>
                    </div>
                  </div>
                  <button className="text-blue-600 hover:text-blue-800 p-2">
                    <Eye size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="bg-white p-6 rounded-lg shadow max-w-2xl">
            <h3 className="text-lg font-bold text-gray-800 mb-6">⚙️ Tizim Sozlamalari</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Tizim nomi
                </label>
                <input
                  type="text"
                  defaultValue="LUVIONX 7+ Ta'lim Platformasi"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Maksimal o'qituvchi soni
                </label>
                <input
                  type="number"
                  defaultValue="100"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Maksimal talaba soni
                </label>
                <input
                  type="number"
                  defaultValue="1000"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div className="pt-4 border-t">
                <button className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-semibold transition">
                  Saqlash
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
