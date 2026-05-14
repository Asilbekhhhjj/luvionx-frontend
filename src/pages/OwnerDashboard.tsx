import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Trash2, Shield, AlertTriangle } from 'lucide-react';

interface Admin {
  id: string;
  name: string;
  email: string;
  createdDate: string;
  isBlocked: boolean;
  restrictions: string[];
}

export const OwnerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'admins' | 'system'>('overview');
  const [admins, setAdmins] = useState<Admin[]>([
    {
      id: '1',
      name: 'Rauf Administrator',
      email: 'admin1@luvionx.com',
      createdDate: '2024-01-10',
      isBlocked: false,
      restrictions: [],
    },
    {
      id: '2',
      name: 'Laylo Administrator',
      email: 'admin2@luvionx.com',
      createdDate: '2024-01-15',
      isBlocked: false,
      restrictions: ['Adminni o\'chirish', 'Foydalanuvchini o\'chirish'],
    },
  ]);

  const [showAddAdminForm, setShowAddAdminForm] = useState(false);
  const [newAdmin, setNewAdmin] = useState({
    name: '',
    email: '',
  });

  const handleAddAdmin = () => {
    if (!newAdmin.name || !newAdmin.email) {
      alert('Barcha maydonlarni to\'ldiring');
      return;
    }

    const admin: Admin = {
      id: Date.now().toString(),
      name: newAdmin.name,
      email: newAdmin.email,
      createdDate: new Date().toISOString().split('T')[0],
      isBlocked: false,
      restrictions: [],
    };

    setAdmins([...admins, admin]);
    setNewAdmin({ name: '', email: '' });
    setShowAddAdminForm(false);
  };

  const handleBlockAdmin = (id: string) => {
    setAdmins(
      admins.map((a) =>
        a.id === id ? { ...a, isBlocked: !a.isBlocked } : a
      )
    );
  };

  const handleDeleteAdmin = (id: string) => {
    if (window.confirm('Adminni o\'chirishni xohlaysizmi?')) {
      setAdmins(admins.filter((a) => a.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-blue-700 text-white p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <div className="text-5xl">{user?.avatar}</div>
            <div>
              <h1 className="text-3xl font-bold">Tizim Egasi</h1>
              <p className="text-indigo-100">Mutloq Boshqaruvchi Panel</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 bg-white rounded-lg p-2 shadow">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-lg font-semibold transition flex items-center gap-2 ${
              activeTab === 'overview'
                ? 'bg-purple-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            📊 Ko'rikchisi
          </button>
          <button
            onClick={() => setActiveTab('admins')}
            className={`px-4 py-2 rounded-lg font-semibold transition flex items-center gap-2 ${
              activeTab === 'admins'
                ? 'bg-purple-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Shield size={18} />
            Adminlar
          </button>
          <button
            onClick={() => setActiveTab('system')}
            className={`px-4 py-2 rounded-lg font-semibold transition flex items-center gap-2 ${
              activeTab === 'system'
                ? 'bg-purple-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            ⚙️ Tizim
          </button>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Warning Alert */}
            <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertTriangle className="text-yellow-600 mt-0.5" size={24} />
                <div>
                  <h3 className="font-bold text-yellow-900">⚠️ Ogohlantirish</h3>
                  <p className="text-yellow-800 text-sm mt-1">
                    Siz tizimning mutloq boshqaruvchisisiz. Siz Adminlarni qo'shish, bloklash va ularni o'chirishingiz mumkin.
                    Ehtiyot bo'ling!
                  </p>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid md:grid-cols-4 gap-4">
              <div className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500">
                <p className="text-gray-600 text-sm font-semibold">Jami Adminlar</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">{admins.length}</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow border-l-4 border-green-500">
                <p className="text-gray-600 text-sm font-semibold">Faol Adminlar</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">
                  {admins.filter((a) => !a.isBlocked).length}
                </p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow border-l-4 border-red-500">
                <p className="text-gray-600 text-sm font-semibold">Bloklangan Adminlar</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">
                  {admins.filter((a) => a.isBlocked).length}
                </p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow border-l-4 border-purple-500">
                <p className="text-gray-600 text-sm font-semibold">Tizim Holati</p>
                <p className="text-3xl font-bold text-green-600 mt-2">✓ Ishlaydi</p>
              </div>
            </div>

            {/* System Performance */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-bold text-gray-800 mb-4">📈 Tizim Ko'rsatkichlari</h3>
                <div className="space-y-3">
                  {[
                    { label: 'CPU Ishlatish', value: 32 },
                    { label: 'Xotira Ishlatish', value: 48 },
                    { label: 'Ma\'lumotlar Bazasi Sifati', value: 95 },
                  ].map((stat, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between mb-1">
                        <span className="font-semibold text-gray-700">{stat.label}</span>
                        <span className="text-gray-700 font-bold">{stat.value}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all"
                          style={{ width: `${stat.value}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-bold text-gray-800 mb-4">🔐 Xavfsizlik Holati</h3>
                <div className="space-y-2">
                  <p className="flex items-center gap-2 text-green-700">
                    <span className="w-2 h-2 bg-green-600 rounded-full"></span>
                    SSL Sertifikati: Faol
                  </p>
                  <p className="flex items-center gap-2 text-green-700">
                    <span className="w-2 h-2 bg-green-600 rounded-full"></span>
                    Backup: Oxirgi 2 soat avval
                  </p>
                  <p className="flex items-center gap-2 text-green-700">
                    <span className="w-2 h-2 bg-green-600 rounded-full"></span>
                    Firewall: Faol
                  </p>
                  <p className="flex items-center gap-2 text-yellow-700 mt-3 text-sm">
                    <span className="w-2 h-2 bg-yellow-600 rounded-full"></span>
                    Ehtiyot: Login urinishlari 3 marta
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Admins Tab */}
        {activeTab === 'admins' && (
          <div className="space-y-6">
            {/* Add Admin Button */}
            <button
              onClick={() => setShowAddAdminForm(!showAddAdminForm)}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition"
            >
              <Plus size={20} />
              Yangi Admin Qo'shish
            </button>

            {/* Add Admin Form */}
            {showAddAdminForm && (
              <div className="bg-white p-6 rounded-lg shadow border-2 border-purple-300">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Yangi Administrator</h3>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="To'liq ismi"
                    value={newAdmin.name}
                    onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <input
                    type="email"
                    placeholder="Email manzili"
                    value={newAdmin.email}
                    onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleAddAdmin}
                      className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg font-semibold transition"
                    >
                      Qo'shish
                    </button>
                    <button
                      onClick={() => setShowAddAdminForm(false)}
                      className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-lg font-semibold transition"
                    >
                      Bekor qilish
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Admins Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="w-full">
                <thead className="bg-purple-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">#</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">Ismi</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">Email</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">Qo'shildi</th>
                    <th className="px-6 py-3 text-center text-sm font-semibold text-gray-800">Cheklovlar</th>
                    <th className="px-6 py-3 text-center text-sm font-semibold text-gray-800">Status</th>
                    <th className="px-6 py-3 text-center text-sm font-semibold text-gray-800">Harakat</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {admins.map((admin, idx) => (
                    <tr key={admin.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 text-gray-800 font-semibold">{idx + 1}</td>
                      <td className="px-6 py-4 text-gray-800 font-semibold">{admin.name}</td>
                      <td className="px-6 py-4 text-gray-700">{admin.email}</td>
                      <td className="px-6 py-4 text-gray-700">{admin.createdDate}</td>
                      <td className="px-6 py-4 text-center">
                        {admin.restrictions.length > 0 ? (
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-200 text-yellow-800">
                            {admin.restrictions.length} ta
                          </span>
                        ) : (
                          <span className="text-gray-500 text-sm">Yoq</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            admin.isBlocked
                              ? 'bg-red-200 text-red-800'
                              : 'bg-green-200 text-green-800'
                          }`}
                        >
                          {admin.isBlocked ? '🚫 Bloklangan' : '✓ Faol'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleBlockAdmin(admin.id)}
                          className={`px-3 py-1 rounded-lg font-semibold text-sm transition ${
                            admin.isBlocked
                              ? 'bg-green-100 text-green-600 hover:bg-green-200'
                              : 'bg-red-100 text-red-600 hover:bg-red-200'
                          }`}
                        >
                          {admin.isBlocked ? 'Bloklashi' : 'Bloklash'}
                        </button>
                        <button
                          onClick={() => handleDeleteAdmin(admin.id)}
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

        {/* System Tab */}
        {activeTab === 'system' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-bold text-gray-800 mb-6">🔧 Tizim Konfiguratsiyasi</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Tizim nomi
                  </label>
                  <input
                    type="text"
                    defaultValue="LUVIONX 7+ Ta'lim Platformasi"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Versiya
                  </label>
                  <input
                    type="text"
                    defaultValue="7.1.0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Maksimal o'qituvchi soni
                  </label>
                  <input
                    type="number"
                    defaultValue="500"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Maksimal talaba soni
                  </label>
                  <input
                    type="number"
                    defaultValue="5000"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              <div className="mt-6 pt-6 border-t space-y-3">
                <button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg font-semibold transition">
                  Sozlamalarni Saqlash
                </button>
                <button className="w-full bg-red-100 hover:bg-red-200 text-red-700 py-2 rounded-lg font-semibold transition">
                  Tizimni Qayta Yuklash
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
