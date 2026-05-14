import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Users, TrendingUp, CheckCircle } from 'lucide-react';

const mockStudentScores = [
  { name: 'Ali', tests: 15, score: 82, approved: 14 },
  { name: 'Fatima', tests: 12, score: 88, approved: 12 },
  { name: 'Muhammad', tests: 18, score: 76, approved: 15 },
  { name: 'Xotun', tests: 10, score: 85, approved: 9 },
  { name: 'Bobur', tests: 20, score: 79, approved: 18 },
];

const mockChartData = [
  { date: '1-kun', avg: 65, approved: 3 },
  { date: '2-kun', avg: 72, approved: 5 },
  { date: '3-kun', avg: 78, approved: 8 },
  { date: '4-kun', avg: 75, approved: 12 },
  { date: '5-kun', avg: 82, approved: 15 },
  { date: '6-kun', avg: 85, approved: 18 },
  { date: '7-kun', avg: 84, approved: 22 },
];

export const TeacherDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'monitoring'>('overview');
  const [selectedSubject, setSelectedSubject] = useState('1');

  const subjects = user?.subjects || [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 to-red-600 text-white p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <div className="text-5xl">{user?.avatar}</div>
            <div>
              <h1 className="text-3xl font-bold">{user?.username}</h1>
              <p className="text-orange-100">O'qituvchi Paneli</p>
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
                ? 'bg-orange-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            📊 Ko'rikchisi
          </button>
          <button
            onClick={() => setActiveTab('students')}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              activeTab === 'students'
                ? 'bg-orange-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            👥 Talabalar
          </button>
          <button
            onClick={() => setActiveTab('monitoring')}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              activeTab === 'monitoring'
                ? 'bg-orange-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            📈 Monitoring
          </button>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Subject Selection */}
            <div className="bg-white p-4 rounded-lg shadow">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Fan tanlang
              </label>
              <div className="flex gap-2">
                {subjects.map((subject, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedSubject(idx.toString())}
                    className={`px-4 py-2 rounded-lg font-semibold transition ${
                      selectedSubject === idx.toString()
                        ? 'bg-orange-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {subject}
                  </button>
                ))}
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-orange-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Talabalar</p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">24</p>
                    <p className="text-sm text-orange-600 mt-1">5 guruhda</p>
                  </div>
                  <Users size={40} className="text-orange-500" />
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Jami Testlar</p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">487</p>
                    <p className="text-sm text-green-600 mt-1">Talabalar yaratgan</p>
                  </div>
                  <CheckCircle size={40} className="text-green-500" />
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Tasdiqlangan</p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">421</p>
                    <p className="text-sm text-blue-600 mt-1">86.4% tasdiqlanish</p>
                  </div>
                  <TrendingUp size={40} className="text-blue-500" />
                </div>
              </div>
            </div>

            {/* Recent Activities */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-bold text-gray-800 mb-4">🆕 Yaqinda talabalar yaratgan testlar</h3>
              <div className="space-y-3">
                {[
                  { student: 'Ali Qodiriy', subject: 'Axborot xavfsizligi', topic: 'Mavzu 5', time: '15 min avval', status: 'pending' },
                  { student: 'Fatima Maxmudjanova', subject: 'Matematika', topic: 'Mavzu 12', time: '45 min avval', status: 'approved' },
                  { student: 'Muhammad Salim', subject: 'Axborot xavfsizligi', topic: 'Mavzu 8', time: '2 soat avval', status: 'pending' },
                  { student: 'Xotun Rahimova', subject: 'Matematika', topic: 'Mavzu 3', time: '1 kun avval', status: 'approved' },
                ].map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded border-l-4 border-orange-400">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{item.student}</p>
                      <p className="text-sm text-gray-600">
                        {item.subject} - {item.topic}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-gray-500">{item.time}</span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          item.status === 'approved'
                            ? 'bg-green-200 text-green-800'
                            : 'bg-yellow-200 text-yellow-800'
                        }`}
                      >
                        {item.status === 'approved' ? '✓ Tasdiqlangan' : '⏳ Kutilmoqda'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Students Tab */}
        {activeTab === 'students' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-orange-100">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">#</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">Talaba nomi</th>
                  <th className="px-6 py-3 text-center text-sm font-semibold text-gray-800">Testlar</th>
                  <th className="px-6 py-3 text-center text-sm font-semibold text-gray-800">O'rtacha Ball</th>
                  <th className="px-6 py-3 text-center text-sm font-semibold text-gray-800">Tasdiqlangan</th>
                  <th className="px-6 py-3 text-center text-sm font-semibold text-gray-800">Harakat</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {mockStudentScores.map((student, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 text-gray-800 font-semibold">{idx + 1}</td>
                    <td className="px-6 py-4 text-gray-800 font-semibold">{student.name}</td>
                    <td className="px-6 py-4 text-center text-gray-700">{student.tests}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="font-semibold text-blue-600">{student.score}%</span>
                    </td>
                    <td className="px-6 py-4 text-center text-green-600 font-semibold">
                      {student.approved}/{student.tests}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button className="text-blue-600 hover:text-blue-800 font-semibold text-sm">
                        Ko'rish →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Monitoring Tab */}
        {activeTab === 'monitoring' && (
          <div className="space-y-6">
            {/* Line Chart */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-bold text-gray-800 mb-4">📈 Haftalik Dinamika</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={mockChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="avg"
                    stroke="#ff6b6b"
                    name="O'rtacha Ball"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="approved"
                    stroke="#4ade80"
                    name="Tasdiqlangan Testlar"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Bar Chart */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-bold text-gray-800 mb-4">👥 Talabalar Reytingi</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={mockStudentScores}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="score" fill="#ff8c42" name="O'rtacha Ball" />
                  <Bar dataKey="approved" fill="#4ade80" name="Tasdiqlangan Testlar" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
