
import React, { useState, useCallback, useRef } from 'react';
import { LESSONS, POKEMON_DB } from './constants';
import { SqlBlock } from './types';
import Block from './components/Block';
import DatabasePreview from './components/DatabasePreview';

const App: React.FC = () => {
  const [view, setView] = useState<'home' | 'lesson'>('home');
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [selectedBlocks, setSelectedBlocks] = useState<SqlBlock[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'hint' | null, message: string }>({ type: null, message: '' });
  const [isCompleted, setIsCompleted] = useState(false);
  const [draggedBlock, setDraggedBlock] = useState<{ block: SqlBlock, index?: number } | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [queryResults, setQueryResults] = useState<{ data: any[] | null, error: string | null }>({ data: null, error: null });

  const currentLesson = LESSONS[currentLessonIndex];
  const audioCtx = useRef<AudioContext | null>(null);

  const playClickSound = useCallback(() => {
    if (!audioCtx.current) {
      audioCtx.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioCtx.current;
    if (ctx.state === 'suspended') ctx.resume();
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(900, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.1);
    
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  }, []);

  const handleStartLesson = (index: number) => {
    setCurrentLessonIndex(index);
    setSelectedBlocks([]);
    setFeedback({ type: null, message: '' });
    setQueryResults({ data: null, error: null });
    setView('lesson');
    setIsCompleted(false);
    playClickSound();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddBlock = (block: SqlBlock) => {
    if (selectedBlocks.find(b => b.id === block.id)) return;
    setSelectedBlocks([...selectedBlocks, block]);
    setFeedback({ type: null, message: '' });
    setQueryResults({ data: null, error: null });
    playClickSound();
  };

  const handleRemoveBlock = (index: number) => {
    const newBlocks = [...selectedBlocks];
    newBlocks.splice(index, 1);
    setSelectedBlocks(newBlocks);
    setFeedback({ type: null, message: '' });
    setQueryResults({ data: null, error: null });
    playClickSound();
  };

  const runSqlSimulation = () => {
    const vals = selectedBlocks.map(b => b.value);
    
    if (vals.length === 0) return { data: null, error: "Empty query. Add some blocks!" };
    if (vals[0] !== 'SELECT') return { data: null, error: "Syntax Error: Queries must begin with SELECT." };
    
    const fromIdx = vals.indexOf('FROM');
    if (fromIdx === -1) return { data: null, error: "Syntax Error: Missing FROM keyword." };
    if (fromIdx === 1) return { data: null, error: "Syntax Error: Must specify columns or '*' after SELECT." };

    const tableIdx = fromIdx + 1;
    if (tableIdx >= vals.length || vals[tableIdx] !== 'pokemon') {
      return { data: null, error: `Database Error: Table "${vals[tableIdx] || '?'}" does not exist.` };
    }

    let data: any[] = [...POKEMON_DB];

    const whereIdx = vals.indexOf('WHERE');
    if (whereIdx !== -1) {
      if (whereIdx < tableIdx) return { data: null, error: "Syntax Error: WHERE must come after the table name." };
      
      const column = vals[whereIdx + 1];
      const operator = vals[whereIdx + 2];
      const value = vals[whereIdx + 3];

      if (!column || !operator || !value) {
        return { data: null, error: "Syntax Error: Incomplete WHERE clause. Expected [column] [operator] [value]." };
      }

      const cleanValue = value.replace(/'/g, "");
      data = data.filter(item => {
        const itemVal = String(item[column as keyof typeof item]);
        if (operator === '=') return itemVal.toLowerCase() === cleanValue.toLowerCase();
        return true;
      });
    }

    const columns = vals.slice(1, fromIdx);
    if (!columns.includes('*')) {
      data = data.map(item => {
        const filtered: any = {};
        columns.forEach(col => {
          if (Object.prototype.hasOwnProperty.call(item, col)) {
            filtered[col] = item[col as keyof typeof item];
          }
        });
        return filtered;
      });
    }

    return { data, error: null };
  };

  const checkQuery = () => {
    const result = runSqlSimulation();
    setQueryResults(result);

    const userValues = selectedBlocks.map(b => b.value);
    const isExactMatch = JSON.stringify(userValues) === JSON.stringify(currentLesson.expectedQuery);

    if (result.error) {
      setFeedback({ type: 'error', message: `Execution Error: ${result.error}` });
    } else if (isExactMatch) {
      setFeedback({ type: 'success', message: currentLesson.successMessage });
    } else {
      setFeedback({ type: 'error', message: "The query ran, but it doesn't match the lesson's specific requirements. Check your block order!" });
    }
    playClickSound();
  };

  const nextLesson = () => {
    if (currentLessonIndex < LESSONS.length - 1) {
      handleStartLesson(currentLessonIndex + 1);
    } else {
      setIsCompleted(true);
      playClickSound();
    }
  };

  const onDragStartInventory = (block: SqlBlock) => setDraggedBlock({ block });
  const onDragStartQuery = (index: number) => setDraggedBlock({ block: selectedBlocks[index], index });
  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDraggingOver(true); };
  const onDragLeave = () => setIsDraggingOver(false);

  const onDropInBuilder = (e: React.DragEvent, dropIndex?: number) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (!draggedBlock) return;

    let newBlocks = [...selectedBlocks];
    if (draggedBlock.index !== undefined) {
      const [moved] = newBlocks.splice(draggedBlock.index, 1);
      const targetIndex = dropIndex !== undefined ? dropIndex : newBlocks.length;
      newBlocks.splice(targetIndex, 0, moved);
    } else {
      if (!newBlocks.some(b => b.id === draggedBlock.block.id)) {
        const targetIndex = dropIndex !== undefined ? dropIndex : newBlocks.length;
        newBlocks.splice(targetIndex, 0, draggedBlock.block);
      }
    }

    setSelectedBlocks(newBlocks);
    setDraggedBlock(null);
    setFeedback({ type: null, message: '' });
    setQueryResults({ data: null, error: null });
    playClickSound();
  };

  if (view === 'home') {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12">
        <header className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white text-xl">⚡</div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">PokeSQL Academy</h1>
          </div>
          <p className="text-gray-500 text-lg max-w-xl">Learn SQL fundamentals by managing the world's most famous creature database.</p>
        </header>

        <div className="space-y-4">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Available Lessons</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {LESSONS.map((lesson, idx) => (
              <button
                key={lesson.id}
                onClick={() => handleStartLesson(idx)}
                className="group flex flex-col p-6 bg-white border border-gray-200 rounded-2xl text-left hover:border-blue-500 hover:shadow-lg transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">{lesson.topic}</span>
                  <span className="text-xs font-bold text-gray-300">0{idx + 1}</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">{lesson.title}</h3>
                <p className="text-gray-500 text-sm line-clamp-1">{lesson.description}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isCompleted) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500">
        <div className="w-20 h-20 bg-yellow-400 rounded-full flex items-center justify-center mb-6 shadow-lg">
          <span className="text-3xl">🏆</span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-3 tracking-tight">Great Work!</h1>
        <p className="text-gray-500 mb-10 max-w-sm">You have officially certified in basic SQL querying. Ready for more?</p>
        <div className="flex flex-col w-full max-w-xs gap-3">
          <button onClick={() => { setView('home'); playClickSound(); }} className="w-full py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all shadow-lg">Return to Lessons</button>
          <button onClick={() => { window.location.reload(); }} className="w-full py-4 bg-gray-50 text-gray-600 font-bold rounded-2xl hover:bg-gray-100 transition-all">Restart Entire Journey</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button onClick={() => { setView('home'); playClickSound(); }} className="p-2 -ml-2 text-gray-400 hover:text-gray-900 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
          </button>
          <div className="flex flex-col items-center">
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">{currentLesson.topic}</span>
            <div className="flex gap-1">
              {LESSONS.map((_, i) => (
                <div key={i} className={`h-1 rounded-full transition-all duration-300 ${i <= currentLessonIndex ? 'w-6 bg-blue-500' : 'w-2 bg-gray-100'}`} />
              ))}
            </div>
          </div>
          <div className="w-8"></div>
        </div>
      </nav>

      <main className="flex-grow max-w-6xl mx-auto w-full p-4 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
            <h1 className="text-2xl font-bold text-gray-900 mb-3 tracking-tight">{currentLesson.title}</h1>
            <p className="text-gray-500 text-sm leading-relaxed mb-6">{currentLesson.description}</p>
            <div className="bg-blue-50/50 rounded-2xl p-4 border border-blue-100">
              <h3 className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1 flex items-center gap-1.5">
                <span>🎯</span> Mission
              </h3>
              <p className="text-blue-900 font-semibold text-sm leading-snug">{currentLesson.instructions}</p>
            </div>
          </div>

          <div className="space-y-6">
            <DatabasePreview 
              title="Reference Database: pokemon" 
              data={currentLesson.databaseSnapshot} 
              highlightedCols={selectedBlocks.filter(b => b.type === 'COLUMN').map(b => b.value)}
            />

            {(queryResults.data || queryResults.error) && (
              <div className="animate-in slide-in-from-bottom-4 duration-300">
                {queryResults.error ? (
                  <div className="p-6 bg-red-50 border-2 border-red-100 rounded-2xl text-red-800">
                    <h4 className="text-[10px] font-bold uppercase tracking-widest mb-2 opacity-60">System Error</h4>
                    <p className="font-mono text-xs">{queryResults.error}</p>
                  </div>
                ) : (
                  <DatabasePreview 
                    title="Live Query Output" 
                    data={queryResults.data || []} 
                    isCompact
                  />
                )}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-gray-200 rounded-[32px] overflow-hidden flex flex-col shadow-xl shadow-gray-200/20 lg:sticky lg:top-24 max-h-[calc(100vh-140px)]">
          <div className="px-6 py-4 bg-gray-50/50 border-b border-gray-100 flex items-center justify-between">
            <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
              SQL Query Builder
            </h4>
            <button onClick={() => { setSelectedBlocks([]); setQueryResults({data:null, error:null}); playClickSound(); }} className="text-[10px] font-bold text-gray-400 hover:text-red-500 transition-colors uppercase tracking-widest">Clear</button>
          </div>

          <div className="p-6 flex flex-col flex-grow overflow-y-auto">
            <div 
              className={`flex-grow border-2 border-dashed rounded-2xl p-5 mb-8 flex flex-wrap content-start gap-2.5 min-h-[140px] transition-all
                ${isDraggingOver ? 'bg-blue-50 border-blue-400 scale-[1.01]' : 'bg-gray-50/30 border-gray-100 shadow-inner'}`}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={(e) => onDropInBuilder(e)}
            >
              {selectedBlocks.length === 0 ? (
                <div className="w-full flex flex-col items-center justify-center text-gray-300 py-8 pointer-events-none">
                  <div className="text-4xl mb-2 opacity-20">📝</div>
                  <p className="text-[11px] font-bold uppercase tracking-wider">Drag blocks here</p>
                </div>
              ) : (
                selectedBlocks.map((block, idx) => (
                  <div 
                    key={`${block.id}-${idx}`} 
                    className="relative animate-in zoom-in duration-200"
                    onDragOver={onDragOver}
                    onDrop={(e) => { e.stopPropagation(); onDropInBuilder(e, idx); }}
                  >
                    <Block 
                      block={block} 
                      onClick={() => handleRemoveBlock(idx)}
                      onDragStart={() => onDragStartQuery(idx)}
                    />
                  </div>
                ))
              )}
            </div>

            <div className="space-y-4">
              <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Available Blocks</h4>
              <div className="flex flex-wrap gap-2 pb-4">
                {currentLesson.availableBlocks.map((block) => (
                  <Block 
                    key={block.id} 
                    block={block} 
                    onClick={() => handleAddBlock(block)}
                    onDragStart={() => onDragStartInventory(block)}
                    isUsed={selectedBlocks.some(b => b.id === block.id)}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="px-6 py-6 bg-white border-t border-gray-100 space-y-4">
            {feedback.message && (
              <div className={`p-4 rounded-2xl text-xs font-medium animate-in slide-in-from-bottom-2 duration-300 border
                ${feedback.type === 'success' ? 'bg-green-50 text-green-800 border-green-200' : 
                  feedback.type === 'hint' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                  'bg-red-50 text-red-800 border-red-200'}`}>
                <div className="flex items-start gap-3">
                  <span className="text-xl leading-none">{feedback.type === 'success' ? '✨' : feedback.type === 'hint' ? '💡' : '🤔'}</span>
                  <div>
                    {feedback.type === 'hint' && <span className="block text-[8px] font-black uppercase tracking-widest mb-1 opacity-50">Trainer Tip</span>}
                    <p className="leading-relaxed">{feedback.message}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  playClickSound();
                  setFeedback({ type: 'hint', message: currentLesson.hint });
                }}
                className="py-3.5 px-4 bg-gray-50 text-gray-600 font-bold rounded-2xl hover:bg-gray-100 transition-all border-b-4 border-gray-200 active:border-b-0 active:translate-y-1 text-xs"
              >
                Get a Tip
              </button>
              
              {feedback.type === 'success' ? (
                <button onClick={nextLesson} className="py-3.5 px-4 bg-green-500 text-white font-bold rounded-2xl hover:bg-green-600 transition-all border-b-4 border-green-700 active:border-b-0 active:translate-y-1 text-xs">
                  {currentLessonIndex < LESSONS.length - 1 ? 'Next Level' : 'Finish Adventure'}
                </button>
              ) : (
                <button
                  onClick={checkQuery}
                  disabled={selectedBlocks.length === 0}
                  className="py-3.5 px-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all border-b-4 border-blue-800 active:border-b-0 active:translate-y-1 disabled:opacity-50 text-xs shadow-lg shadow-blue-500/20"
                >
                  Run Query
                </button>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-8 py-8 text-center text-[10px] font-bold text-gray-300 uppercase tracking-[0.2em] border-t border-gray-50">
        Master of Data • Trainer Academy
      </footer>
    </div>
  );
};

export default App;
