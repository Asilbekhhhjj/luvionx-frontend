import React, { useState } from 'react';
import { Plus, Trash2, Save, AlertCircle, CheckCircle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface TestOption {
  id: string;
  text: string;
}

interface StudentTest {
  id: string;
  subjectId: string;
  topicNumber: number;
  question: string;
  options: TestOption[];
  correctAnswer: string;
  status: 'draft' | 'pending' | 'approved';
  createdAt: Date;
}

const SUBJECTS = [
  { id: '1', name: 'Axborot xavfsizligi' },
  { id: '2', name: 'Matematika' },
  { id: '3', name: 'Ingliz tili' },
  { id: '4', name: 'Fizika' },
  { id: '5', name: 'Kimyo' },
];

const TOPICS_PER_SUBJECT = 20;
const QUESTIONS_PER_TOPIC = 10;

export const StudentTestCreator: React.FC = () => {
  const [selectedSubject, setSelectedSubject] = useState<string>('1');
  const [selectedTopic, setSelectedTopic] = useState<number>(1);
  const [tests, setTests] = useState<StudentTest[]>([]);
  const [showForm, setShowForm] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    question: '',
    options: [
      { id: uuidv4(), text: '' },
      { id: uuidv4(), text: '' },
      { id: uuidv4(), text: '' },
      { id: uuidv4(), text: '' },
    ],
    correctAnswer: '',
  });

  const handleAddOption = () => {
    setFormData((prev) => ({
      ...prev,
      options: [...prev.options, { id: uuidv4(), text: '' }],
    }));
  };

  const handleRemoveOption = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      options: prev.options.filter((opt) => opt.id !== id),
    }));
  };

  const handleOptionChange = (id: string, text: string) => {
    setFormData((prev) => ({
      ...prev,
      options: prev.options.map((opt) => (opt.id === id ? { ...opt, text } : opt)),
    }));
  };

  const handleSaveTest = () => {
    if (!formData.question.trim()) {
      alert('Savol matni kiriting');
      return;
    }

    if (formData.options.some((opt) => !opt.text.trim())) {
      alert('Barcha variantlarni to\'ldiring');
      return;
    }

    if (!formData.correctAnswer) {
      alert('To\'g\'ri javobni tanlang');
      return;
    }

    const newTest: StudentTest = {
      id: uuidv4(),
      subjectId: selectedSubject,
      topicNumber: selectedTopic,
      question: formData.question,
      options: formData.options,
      correctAnswer: formData.correctAnswer,
      status: 'draft',
      createdAt: new Date(),
    };

    setTests((prev) => [newTest, ...prev]);
    setFormData({
      question: '',
      options: [
        { id: uuidv4(), text: '' },
        { id: uuidv4(), text: '' },
        { id: uuidv4(), text: '' },
        { id: uuidv4(), text: '' },
      ],
      correctAnswer: '',
    });
    setShowForm(false);
  };

  const handleDeleteTest = (id: string) => {
    setTests((prev) => prev.filter((test) => test.id !== id));
  };

  const subjectName =
    SUBJECTS.find((s) => s.id === selectedSubject)?.name || 'Fani tanlang';

  const topicTests = tests.filter(
    (test) => test.subjectId === selectedSubject && test.topicNumber === selectedTopic
  );

  const totalTests = topicTests.length;
  const approvedTests = topicTests.filter((t) => t.status === 'approved').length;
  const draftTests = topicTests.filter((t) => t.status === 'draft').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-6 rounded-xl shadow-lg">
        <h2 className="text-3xl font-bold mb-2">🧪 Test Yaratuvchi</h2>
        <p className="text-green-100">
          O'zingiz savollar va javob variantlarini yarating va o'qituvchi tasdiqini kutib turing
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {/* Subject Selection */}
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Fan tanlang
          </label>
          <select
            value={selectedSubject}
            onChange={(e) => {
              setSelectedSubject(e.target.value);
              setSelectedTopic(1);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            {SUBJECTS.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </div>

        {/* Topic Selection */}
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Mavzu ({TOPICS_PER_SUBJECT} ta)
          </label>
          <select
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(Number(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            {Array.from({ length: TOPICS_PER_SUBJECT }).map((_, i) => (
              <option key={i + 1} value={i + 1}>
                Mavzu {i + 1}
              </option>
            ))}
          </select>
        </div>

        {/* Stats */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-lg border border-green-200">
          <p className="text-sm text-gray-600 mb-2">
            <strong>Statistika:</strong>
          </p>
          <div className="space-y-1 text-sm">
            <p>
              ✅ Jami: <strong>{totalTests}</strong>/{QUESTIONS_PER_TOPIC}
            </p>
            <p className="text-green-600">📝 Qayta ko'rilishi: {draftTests}</p>
            <p className="text-blue-600">✔️ Tasdiqlangan: {approvedTests}</p>
          </div>
        </div>
      </div>

      {/* Create Test Button */}
      {!showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition"
        >
          <Plus size={20} />
          Yangi Test Qo'shish
        </button>
      )}

      {/* Test Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-xl border-2 border-green-300 shadow-lg">
          <h3 className="text-lg font-bold text-gray-800 mb-4">
            {subjectName} - Mavzu {selectedTopic}
          </h3>

          {/* Question Input */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Savol ✏️
            </label>
            <textarea
              value={formData.question}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, question: e.target.value }))
              }
              placeholder="Savolni yozing..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
              rows={3}
            />
          </div>

          {/* Options */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Javob Variantlari 📋
            </label>
            <div className="space-y-2">
              {formData.options.map((option, index) => (
                <div key={option.id} className="flex gap-2 items-end">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={option.text}
                      onChange={(e) => handleOptionChange(option.id, e.target.value)}
                      placeholder={`Variant ${String.fromCharCode(65 + index)}`}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <select
                    value={formData.correctAnswer === option.id ? 'correct' : 'wrong'}
                    onChange={(e) => {
                      if (e.target.value === 'correct') {
                        setFormData((prev) => ({ ...prev, correctAnswer: option.id }));
                      } else if (formData.correctAnswer === option.id) {
                        setFormData((prev) => ({ ...prev, correctAnswer: '' }));
                      }
                    }}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                  >
                    <option value="wrong">Noto'g'ri</option>
                    <option value="correct">✓ To'g'ri</option>
                  </select>
                  {formData.options.length > 2 && (
                    <button
                      onClick={() => handleRemoveOption(option.id)}
                      className="text-red-600 hover:text-red-800 p-2"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              onClick={handleAddOption}
              className="mt-3 text-sm text-green-600 hover:text-green-800 font-semibold flex items-center gap-1"
            >
              <Plus size={16} />
              Variant qo'shish
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <button
              onClick={handleSaveTest}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-semibold flex items-center justify-center gap-2 transition"
            >
              <Save size={18} />
              Saqlash
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-lg font-semibold transition"
            >
              Bekor qilish
            </button>
          </div>
        </div>
      )}

      {/* Tests List */}
      <div>
        <h3 className="text-lg font-bold text-gray-800 mb-4">
          {subjectName} - Mavzu {selectedTopic} ({topicTests.length})
        </h3>
        {topicTests.length === 0 ? (
          <div className="bg-blue-50 p-6 rounded-lg border border-blue-200 text-center">
            <AlertCircle className="mx-auto mb-2 text-blue-600" size={32} />
            <p className="text-gray-700">Hali test qo'shilmagan. Boshlang!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {topicTests.map((test, index) => (
              <div
                key={test.id}
                className={`p-4 rounded-lg border-l-4 ${
                  test.status === 'approved'
                    ? 'bg-green-50 border-l-green-500'
                    : test.status === 'pending'
                      ? 'bg-yellow-50 border-l-yellow-500'
                      : 'bg-gray-50 border-l-gray-500'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">
                      {index + 1}. {test.question}
                    </p>
                    <div className="mt-2 space-y-1 text-sm">
                      {test.options.map((opt) => (
                        <p
                          key={opt.id}
                          className={
                            opt.id === test.correctAnswer
                              ? 'text-green-700 font-semibold'
                              : 'text-gray-600'
                          }
                        >
                          {opt.id === test.correctAnswer ? '✓ ' : '○ '}
                          {opt.text}
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${
                        test.status === 'approved'
                          ? 'bg-green-200 text-green-800'
                          : test.status === 'pending'
                            ? 'bg-yellow-200 text-yellow-800'
                            : 'bg-gray-200 text-gray-800'
                      }`}
                    >
                      {test.status === 'approved' && <CheckCircle size={14} />}
                      {test.status === 'approved'
                        ? 'Tasdiqlangan'
                        : test.status === 'pending'
                          ? 'Kutilmoqda'
                          : 'Qayta ko\'rilish'}
                    </span>
                    <button
                      onClick={() => handleDeleteTest(test.id)}
                      className="text-red-600 hover:text-red-800 p-2"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
