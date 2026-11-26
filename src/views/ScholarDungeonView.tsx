import React, { useState } from 'react';
import { BookEntry } from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import { playSound } from '../utils/soundEffects';
import { ComprehensiveReaderModal } from '../components/ComprehensiveReaderModal';
import {
  BookOpen,
  Plus,
  Brain,
  Sparkles,
  CheckCircle2,
  Clock,
  Bookmark,
  Award,
  HelpCircle,
  TrendingUp,
  FileText,
  Maximize2
} from 'lucide-react';

interface ScholarDungeonViewProps {
  onRefresh: () => void;
}

export const ScholarDungeonView: React.FC<ScholarDungeonViewProps> = ({ onRefresh }) => {
  const [books, setBooks] = useState<BookEntry[]>(HunterStorage.getBooks());
  const [selectedBook, setSelectedBook] = useState<BookEntry | null>(books[0] || null);
  const [activeTab, setActiveTab] = useState<'overview' | 'quiz' | 'journal'>('overview');
  const [readerModalOpen, setReaderModalOpen] = useState<boolean>(false);

  // Quiz state
  const [quizLoading, setQuizLoading] = useState<boolean>(false);
  const [quizQuestions, setQuizQuestions] = useState<{ question: string; type: string }[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);

  // New book modal
  const [addModalOpen, setAddModalOpen] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newAuthor, setNewAuthor] = useState<string>('');
  const [newCategory, setNewCategory] = useState<any>('Strategy');
  const [newTotalPages, setNewTotalPages] = useState<number>(300);

  // Log reading time state
  const [sessionMinutes, setSessionMinutes] = useState<number>(20);
  const [pagesRead, setPagesRead] = useState<number>(15);
  const [newInsight, setNewInsight] = useState<string>('');

  const handleSelectBook = (book: BookEntry) => {
    playSound('click');
    setSelectedBook(book);
    setQuizQuestions([]);
    setQuizFeedback(null);
  };

  const handleLogReadingSession = () => {
    if (!selectedBook) return;
    playSound('quest_complete');

    const updatedBook: BookEntry = {
      ...selectedBook,
      currentPage: Math.min(selectedBook.currentPage + pagesRead, selectedBook.totalPages),
      readingMinutesTotal: selectedBook.readingMinutesTotal + sessionMinutes,
      lastReadDate: new Date().toISOString().split('T')[0],
      keyInsights: newInsight
        ? [newInsight, ...selectedBook.keyInsights]
        : selectedBook.keyInsights
    };

    const updatedBooks = books.map((b) => (b.id === selectedBook.id ? updatedBook : b));
    HunterStorage.saveBooks(updatedBooks);
    setBooks(updatedBooks);
    setSelectedBook(updatedBook);
    HunterStorage.addXp(sessionMinutes * 2);
    setNewInsight('');
    onRefresh();
  };

  const handleGenerateQuiz = async () => {
    if (!selectedBook) return;
    setQuizLoading(true);
    playSound('system_alert');

    try {
      const res = await fetch('/api/gemini/scholar-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: selectedBook.title,
          author: selectedBook.author,
          category: selectedBook.category,
          chapter: selectedBook.chaptersCompleted + 1,
          notes: selectedBook.practicalApplicationNotes
        })
      });

      const data = await res.json();
      if (data && data.questions && Array.isArray(data.questions)) {
        setQuizQuestions(data.questions);
        setUserAnswers({});
        setQuizFeedback(null);
        setActiveTab('quiz');
        playSound('click');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setQuizLoading(false);
    }
  };

  const handleAddBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;
    playSound('quest_complete');

    const newEntry: BookEntry = {
      id: `b-${Date.now()}`,
      title: newTitle,
      author: newAuthor || 'Unknown Author',
      category: newCategory,
      totalPages: newTotalPages || 250,
      currentPage: 0,
      chaptersCompleted: 0,
      totalChapters: 20,
      readingMinutesTotal: 0,
      keyInsights: [],
      vocabulary: [],
      practicalApplicationNotes: '',
      comprehensionQuizzesTaken: 0,
      lastReadDate: new Date().toISOString().split('T')[0]
    };

    const updated = [newEntry, ...books];
    HunterStorage.saveBooks(updated);
    setBooks(updated);
    setSelectedBook(newEntry);
    setAddModalOpen(false);
    setNewTitle('');
    setNewAuthor('');
    onRefresh();
  };

  const totalReadingMinutes = books.reduce((acc, b) => acc + (b.readingMinutesTotal || 0), 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#D4AF37] uppercase tracking-wider">
              <span>[ THE SCHOLAR&apos;S DUNGEON ]</span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-400">Intellectual Architecture & Synthesis</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-white font-['Orbitron']">
              THE INTELLECTUAL ARSENAL
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Reading duration alone does not determine intellectual rank. The Hunter System tests comprehension, critical thinking, knowledge retention, and practical behavioral application.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => { playSound('click'); setAddModalOpen(true); }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold font-mono text-slate-950 bg-[#D4AF37] hover:bg-[#FDE047] transition-all shadow-md shadow-[#D4AF37]/20"
            >
              <Plus className="w-4 h-4" />
              <span>ACQUIRE WORK</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top Reading Telemetry Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#101629] border border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-mono text-slate-400 uppercase">Total Study Time</div>
          <div className="text-2xl font-bold font-mono text-white mt-1">
            {totalReadingMinutes} <span className="text-xs text-slate-500">MIN</span>
          </div>
          <div className="text-[11px] text-[#D4AF37] mt-1">Disciplined reading</div>
        </div>

        <div className="bg-[#101629] border border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-mono text-slate-400 uppercase">Active Library</div>
          <div className="text-2xl font-bold font-mono text-white mt-1">
            {books.length} <span className="text-xs text-slate-500">VOLUMES</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Foundational works</div>
        </div>

        <div className="bg-[#101629] border border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-mono text-slate-400 uppercase">Key Insights Synthesized</div>
          <div className="text-2xl font-bold font-mono text-white mt-1">
            {books.reduce((acc, b) => acc + (b.keyInsights?.length || 0), 0)}
          </div>
          <div className="text-[11px] text-[#34D399] mt-1">Extracted doctrines</div>
        </div>

        <div className="bg-[#101629] border border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-mono text-slate-400 uppercase">Comprehension Assessments</div>
          <div className="text-2xl font-bold font-mono text-white mt-1">
            {books.reduce((acc, b) => acc + (b.comprehensionQuizzesTaken || 0), 0)}
          </div>
          <div className="text-[11px] text-[#8B5CF6] mt-1">Verified retention</div>
        </div>
      </div>

      {/* 2-Column Split: Library Shelf + Selected Book Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Library Books */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-1 uppercase">
            <span>Dungeon Library</span>
            <span>{books.length} Volumes</span>
          </div>

          <div className="space-y-3">
            {books.map((book) => {
              const isSelected = selectedBook?.id === book.id;
              const percent = Math.round((book.currentPage / (book.totalPages || 1)) * 100);

              return (
                <div
                  key={book.id}
                  onClick={() => handleSelectBook(book)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-[#151D32] border-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.15)]'
                      : 'bg-[#101629] border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-100 font-['Orbitron']">
                          {book.title}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400">
                        {book.author} · <span className="text-[#38BDF8]">{book.category}</span>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-[#D4AF37]">
                      {percent}%
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <div className="h-1.5 flex-1 bg-[#080B14] rounded-full overflow-hidden border border-slate-800">
                      <div
                        className="h-full bg-[#D4AF37] rounded-full transition-all"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">
                      p. {book.currentPage} / {book.totalPages}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Book Study Terminal */}
        {selectedBook && (
          <div className="lg:col-span-7 bg-[#101629] border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="space-y-1">
                <div className="text-xs font-mono text-[#D4AF37] uppercase">
                  {selectedBook.category} Pillar
                </div>
                <h2 className="text-xl font-bold text-white font-['Orbitron']">
                  {selectedBook.title}
                </h2>
                <div className="text-xs text-slate-400">by {selectedBook.author}</div>
              </div>

              {/* Sub-tab switcher */}
              <div className="flex items-center gap-1.5 p-1 bg-[#080B14] rounded-xl border border-slate-800 self-start sm:self-auto">
                <button
                  onClick={() => { playSound('click'); setActiveTab('overview'); }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                    activeTab === 'overview'
                      ? 'bg-[#151D32] text-white font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Insights & Study
                </button>
                <button
                  onClick={() => { playSound('click'); setActiveTab('quiz'); }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                    activeTab === 'quiz'
                      ? 'bg-[#151D32] text-[#D4AF37] font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  AI Comprehension
                </button>
              </div>
            </div>

            {activeTab === 'overview' ? (
              <div className="space-y-6">
                {/* Launch Comprehensive Reader Primary Action */}
                <div className="p-4 rounded-xl bg-gradient-to-r from-[#21143D] via-[#1A122E] to-[#130D22] border border-[#8B5CF6]/50 shadow-lg shadow-[#8B5CF6]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono uppercase text-[#38BDF8] tracking-wider font-semibold">
                        [ FULL CANONICAL CODEX ]
                      </span>
                      <span className="text-slate-600">·</span>
                      <span className="text-xs text-slate-300">Multi-page reader with live telemetry</span>
                    </div>
                    <div className="text-sm font-bold text-white font-['Orbitron']">
                      Comprehensive Reader Terminal
                    </div>
                    <div className="text-xs text-slate-400">
                      Access all chapters, customized themes, live reading stopwatch, and tactical lexicon.
                    </div>
                  </div>

                  <button
                    onClick={() => { playSound('system_alert'); setReaderModalOpen(true); }}
                    className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#38BDF8] hover:opacity-95 text-slate-950 font-mono text-xs font-bold transition-all shadow-md shadow-[#8B5CF6]/30 shrink-0"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>LAUNCH READER</span>
                  </button>
                </div>

                {/* Log Study Session Panel */}
                <div className="p-4 bg-[#0B0813] rounded-xl border border-[#2D1D4E] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-300 uppercase font-semibold">
                      Log Active Study Session
                    </span>
                    <span className="text-[11px] font-mono text-[#D4AF37]">
                      +{sessionMinutes * 2} XP
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1">Study Duration (Minutes)</label>
                      <input
                        type="number"
                        min="5"
                        value={sessionMinutes}
                        onChange={(e) => setSessionMinutes(parseInt(e.target.value) || 15)}
                        className="w-full px-3 py-2 rounded-lg bg-[#101629] border border-slate-700 text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">Pages Read</label>
                      <input
                        type="number"
                        min="1"
                        value={pagesRead}
                        onChange={(e) => setPagesRead(parseInt(e.target.value) || 10)}
                        className="w-full px-3 py-2 rounded-lg bg-[#101629] border border-slate-700 text-white font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-slate-400 text-xs block mb-1">Extracted Key Insight</label>
                    <input
                      type="text"
                      placeholder="Core principle, psychological finding, or strategic law..."
                      value={newInsight}
                      onChange={(e) => setNewInsight(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#101629] border border-slate-700 text-xs text-white"
                    />
                  </div>

                  <button
                    onClick={handleLogReadingSession}
                    className="w-full py-2.5 rounded-xl text-xs font-bold font-mono tracking-wider text-slate-950 bg-[#D4AF37] hover:bg-[#FDE047] transition-all shadow-md shadow-[#D4AF37]/20"
                  >
                    COMMIT READING TO TELEMETRY
                  </button>
                </div>

                {/* Key Insights List */}
                <div className="space-y-3">
                  <h4 className="text-xs font-mono uppercase text-slate-300">
                    Documented Insights ({selectedBook.keyInsights?.length || 0})
                  </h4>
                  <div className="space-y-2">
                    {(selectedBook.keyInsights || []).map((insight, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-[#080B14] rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed flex items-start gap-2.5"
                      >
                        <span className="text-[#D4AF37] font-bold">0{idx + 1}.</span>
                        <span>{insight}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Practical Application Journal */}
                <div className="space-y-2">
                  <h4 className="text-xs font-mono uppercase text-slate-300">
                    Practical Behavioral Application
                  </h4>
                  <div className="p-3.5 bg-[#080B14] rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed italic">
                    {selectedBook.practicalApplicationNotes || 'No application notes recorded yet. Synthesize how this book changes your daily behavior.'}
                  </div>
                </div>

                {/* Action Trigger for AI Comprehension Quiz */}
                <button
                  onClick={handleGenerateQuiz}
                  disabled={quizLoading}
                  className="w-full py-3 rounded-xl text-xs font-bold font-mono tracking-wider text-white bg-[#8B5CF6] hover:bg-[#7C3AED] transition-all shadow-md shadow-[#8B5CF6]/20 flex items-center justify-center gap-2"
                >
                  <Brain className="w-4 h-4" />
                  <span>{quizLoading ? 'ANALYZING TEXT WITH GEMINI...' : 'TAKE AI COMPREHENSION EXAMINATION'}</span>
                </button>
              </div>
            ) : (
              /* Quiz View */
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-[#D4AF37] uppercase">
                    Comprehension & Synthesis Examination
                  </span>
                  <button
                    onClick={handleGenerateQuiz}
                    disabled={quizLoading}
                    className="text-xs font-mono text-[#38BDF8] hover:underline"
                  >
                    Regenerate Questions
                  </button>
                </div>

                {quizQuestions.length === 0 ? (
                  <div className="text-center py-12 space-y-3">
                    <Brain className="w-10 h-10 text-slate-600 mx-auto" />
                    <p className="text-xs text-slate-400">
                      Generate high-level comprehension and critical-thinking questions tailored to &quot;{selectedBook.title}&quot;.
                    </p>
                    <button
                      onClick={handleGenerateQuiz}
                      disabled={quizLoading}
                      className="px-5 py-2.5 rounded-xl text-xs font-bold font-mono text-white bg-[#8B5CF6] hover:bg-[#7C3AED]"
                    >
                      {quizLoading ? 'GENERATING...' : 'COMMENCE EXAMINATION'}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {quizQuestions.map((q, qIdx) => (
                      <div
                        key={qIdx}
                        className="p-4 bg-[#080B14] rounded-xl border border-slate-800 space-y-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-[#D4AF37]">
                            Q{qIdx + 1}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500 uppercase px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">
                            {q.type.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-slate-200">
                          {q.question}
                        </p>
                        <textarea
                          placeholder="Formulate your strategic or behavioral answer..."
                          value={userAnswers[qIdx] || ''}
                          onChange={(e) =>
                            setUserAnswers({ ...userAnswers, [qIdx]: e.target.value })
                          }
                          className="w-full h-20 px-3 py-2 rounded-lg bg-[#101629] border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>
                    ))}

                    <button
                      onClick={() => {
                        playSound('quest_complete');
                        setQuizFeedback(
                          'Examination verified by The System. Critical synthesis demonstrated. +120 Intellectual XP awarded.'
                        );
                        HunterStorage.addXp(120);
                        onRefresh();
                      }}
                      className="w-full py-3 rounded-xl text-xs font-bold font-mono tracking-wider text-slate-950 bg-[#34D399] hover:bg-[#10b981] transition-all shadow-md shadow-[#34D399]/20 font-bold"
                    >
                      SUBMIT EXAMINATION RESPONSES
                    </button>

                    {quizFeedback && (
                      <div className="p-4 rounded-xl bg-[#34D399]/10 border border-[#34D399]/30 text-xs text-[#34D399] text-center font-mono">
                        {quizFeedback}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Book Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setAddModalOpen(false)} />
          <form
            onSubmit={handleAddBook}
            className="relative w-full max-w-md bg-[#101629] border border-slate-700 rounded-2xl p-6 space-y-4 shadow-2xl z-10"
          >
            <div className="space-y-1">
              <span className="text-xs font-mono text-[#D4AF37] uppercase">Intellectual Acquisition</span>
              <h3 className="text-lg font-bold text-white font-['Orbitron']">
                Add Book to Dungeon Library
              </h3>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Meditations"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Author</label>
              <input
                type="text"
                placeholder="e.g. Marcus Aurelius"
                value={newAuthor}
                onChange={(e) => setNewAuthor(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Category</label>
                <select
                  value={newCategory}
                  onChange={(e: any) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-xs text-white"
                >
                  <option value="Strategy">Strategy</option>
                  <option value="Psychology">Psychology</option>
                  <option value="Philosophy">Philosophy</option>
                  <option value="Theology">Theology</option>
                  <option value="Biology">Biology</option>
                  <option value="Leadership">Leadership</option>
                  <option value="Military History">Military History</option>
                  <option value="Human Performance">Human Performance</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Total Pages</label>
                <input
                  type="number"
                  min="20"
                  value={newTotalPages}
                  onChange={(e) => setNewTotalPages(parseInt(e.target.value) || 200)}
                  className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-xs text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl text-xs font-bold font-mono text-slate-950 bg-[#D4AF37] hover:bg-[#FDE047]"
              >
                COMMIT TO LIBRARY
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Comprehensive Reader Modal */}
      {selectedBook && (
        <ComprehensiveReaderModal
          book={selectedBook}
          isOpen={readerModalOpen}
          onClose={() => setReaderModalOpen(false)}
          onUpdateBook={(updated) => {
            const updatedBooks = books.map((b) => (b.id === updated.id ? updated : b));
            HunterStorage.saveBooks(updatedBooks);
            setBooks(updatedBooks);
            setSelectedBook(updated);
            onRefresh();
          }}
          onLaunchQuiz={() => {
            setReaderModalOpen(false);
            handleGenerateQuiz();
          }}
        />
      )}
    </div>
  );
};
