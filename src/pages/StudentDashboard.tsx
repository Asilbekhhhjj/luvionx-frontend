import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { StudentTestCreator } from '../components/StudentTestCreator';
import { BookOpen, Award, TrendingUp } from 'lucide-react';

export const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'tests' | 'profile'>('overview');

  const mockStats = {
    totalTests: 42,
    approvedTests: 35,
    pendingTests: 7,
    totalScore: 3420,
    averageScore: 81.4,
    rank: 8,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <div className="text-5xl">{user?.avatar}</div>
            <div>
              <h1 className="text-3xl font-bold">{user?.username}</h1>
              <p className="text-blue-100">Talaba Paneli</p>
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
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              activeTab === 'overview'
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            📊 Ko'rikchisi
          </button>
          <button
            onClick={() => setActiveTab('tests')}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              activeTab === 'tests'
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            🧪 Testlar
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              activeTab === 'profile'
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            👤 Profil
          </button>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Jami Testlar</p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">
                      {mockStats.totalTests}
                    </p>
                    <p className="text-sm text-green-600 mt-1">
                      ✓ {mockStats.approvedTests} tasdiqlangan
                    </p>
                  </div>
                  <BookOpen size={40} className="text-blue-500" />
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">O'rtacha Ball</p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">
                      {mockStats.averageScore}%
                    </p>
                    <p className="text-sm text-green-600 mt-1">
                      Jami: {mockStats.totalScore} ball
                    </p>
                  </div>
                  <TrendingUp size={40} className="text-green-500" />
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Reyting</p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">
                      #{mockStats.rank}
                    </p>
                    <p className="text-sm text-purple-600 mt-1">Sinfdagi o'rni</p>
                  </div>
                  <Award size={40} className="text-purple-500" />
                </div>
              </div>
            </div>

            {/* Fan Statistikasi */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Fan bo'yicha Statistika</h3>
              <div className="space-y-3">
                {[
                  { name: 'Axborot xavfsizligi', tests: 25, score: 84 },
                  { name: 'Matematika', tests: 17, score: 78 },
                ].map((subject, idx) => (
                  <div key={idx} className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <p className="font-semibold text-gray-800">{subject.name}</p>
                      <p className="text-sm font-semibold text-blue-600">{subject.score}%</p>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all"
                        style={{ width: `${subject.score}%` }}
                      ></div>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">{subject.tests} ta test yaratgan</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Yaqinda yaratilgan testlar */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-bold text-gray-800 mb-4">🆕 Yaqinda yaratilgan</h3>
              <div className="space-y-2">
                {[
                  { subject: 'Axborot xavfsizligi', topic: 'Mavzu 5', time: '2 soat avval' },
                  { subject: 'Matematika', topic: 'Mavzu 12', time: '1 kun avval' },
                  { subject: 'Axborot xavfsizligi', topic: 'Mavzu 8', time: '3 kun avval' },
                ].map((test, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                    <div>
                      <p className="font-semibold text-gray-800">{test.subject}</p>
                      <p className="text-sm text-gray-600">{test.topic}</p>
                    </div>
                    <p className="text-sm text-gray-500">{test.time}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tests Tab */}
        {activeTab === 'tests' && <StudentTestCreator />}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="bg-white p-6 rounded-lg shadow-md max-w-2xl">
            <h3 className="text-lg font-bold text-gray-800 mb-6">Profil Axborati</h3>
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Foydalanuvchi nomi
                  </label>
                  <p className="text-gray-800 font-semibold">{user?.username}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Email
                  </label>
                  <p className="text-gray-800 font-semibold">{user?.email}</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Universitet
                </label>
                <p className="text-gray-800">{user?.university || 'Kiritilmagan'}</p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Fakultet
                  </label>
                  <p className="text-gray-800">{user?.faculty || 'Kiritilmagan'}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Yo'nalish
                  </label>
                  <p className="text-gray-800">{user?.direction || 'Kiritilmagan'}</p>
                </div>
              </div>

              <div className="pt-4 border-t">
                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-semibold transition">
                  Profilni o'zgartirish
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
