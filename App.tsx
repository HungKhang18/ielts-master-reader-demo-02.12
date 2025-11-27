import React, { useState, useEffect } from 'react';
import { 
  Book, 
  Menu, 
  MessageCircle, 
  Volume2, 
  ChevronRight, 
  CheckCircle2, 
  X,
  Play,
  Clock,
  Users,
  Lightbulb,
  ArrowRight,
  BrainCircuit,
  Leaf,
  Smartphone,
  Activity,
  Edit3,
  Eye,
  EyeOff,
  Library,
  GraduationCap,
  Star,
  ArrowLeft,
  Settings,
  Plus,
  Trash2,
  Save,
  FileText,
  Layout,
  List,
  Image as ImageIcon,
  MoveUp,
  MoveDown,
  Type,
  Headphones,
  Table as TableIcon,
  Bold,
  Italic,
  HelpCircle,
  Puzzle,
  Check,
  Layers,
  BoxSelect,
  Ungroup,
  Group,
  Circle,
  CheckCircle,
  MoreVertical
} from 'lucide-react';
import { HOLIDAY_QUESTIONS, HOLIDAY_VOCAB, RELATIONSHIP_QUESTIONS, RELATIONSHIP_VOCAB, RELATIONSHIP_EXERCISE } from './data';
import { Vocabulary } from './types';
import AnnotationPanel from './components/Annotations.tsx';

// --- Types ---
interface BookData {
  id: string;
  title: string;
  description: string;
  level: string;
  topics: number;
  color: string;
  iconType: 'speaking' | 'writing' | 'listening' | 'vocab';
  isLocked?: boolean;
}

// Block Types
type BlockType = 'text' | 'vocab' | 'questions' | 'image' | 'exercise' | 'group';

interface BaseBlock {
  id: string;
  type: BlockType;
}

interface TextBlock extends BaseBlock {
  type: 'text';
  title: string;
  content: string; // HTML/Rich Text
}

interface VocabBlock extends BaseBlock {
  type: 'vocab';
  items: Vocabulary[];
}

interface QuestionItem {
  id: string;
  text: string;
  suggestion?: string;
}

interface QuestionBlock extends BaseBlock {
  type: 'questions';
  items: QuestionItem[];
}

interface ImageBlock extends BaseBlock {
  type: 'image';
  url: string;
  caption: string;
}

interface ExerciseQuestion {
  id: string; 
  text: string;
  answer: string;
  options?: string[]; // For Multiple Choice
}

interface ExerciseBlock extends BaseBlock {
  type: 'exercise';
  variant: 'fill_blank' | 'choice'; 
  instructions: string;
  wordBank?: string[]; 
  questions: ExerciseQuestion[];
}

interface GroupBlock extends BaseBlock {
  type: 'group';
  title: string;
  description: string; // HTML Context
  children: ContentBlock[];
}

type ContentBlock = TextBlock | VocabBlock | QuestionBlock | ImageBlock | ExerciseBlock | GroupBlock;

// Menu Structure Types
interface MenuItem {
  id: string;
  label: string;
  sectionId?: string; 
  children?: MenuItem[];
  isOpen?: boolean;
}

// ... [Existing Constants INITIAL_MENU_STRUCTURE, INITIAL_BOOKS, getBookIcon] ...
const INITIAL_MENU_STRUCTURE: MenuItem[] = [
  { id: 'm1', label: 'A- The Format', sectionId: 'format' },
  { 
    id: 'm2', 
    label: 'B- Sample questions', 
    isOpen: true,
    children: [
      {
        id: 'm2-1',
        label: 'PART 1: SOCIAL INTERACTIONS',
        sectionId: 'part1_intro',
        isOpen: true,
        children: [
          { id: 'm2-1-1', label: 'SAMPLE QUESTIONS', children: [
             { id: 'm2-1-1-1', label: '1. Holidays', sectionId: 'holidays' },
             { id: 'm2-1-1-2', label: '2. Relationships', sectionId: 'relationships' }
          ]}
        ]
      },
      {
        id: 'm2-2',
        label: 'PART 2: SOLUTION DISCUSSION',
        sectionId: 'part2_intro',
        children: [
          { id: 'm2-2-1', label: 'Useful Expressions', sectionId: 'part2_intro' },
          { id: 'm2-2-2', label: 'Sample Questions', sectionId: 'part2_sample' }
        ]
      },
      {
        id: 'm2-3',
        label: 'PART 3: TOPIC DEVELOPMENT',
        sectionId: 'part3_structure',
        children: [
          { id: 'm2-3-1', label: 'Structure & Template', sectionId: 'part3_structure' },
          { id: 'm2-3-2', label: 'Topic 1: Health', sectionId: 'part3_health' },
          { id: 'm2-3-3', label: 'Topic 2: Cell Phones', sectionId: 'part3_phones' },
          { id: 'm2-3-4', label: 'Topic 3: Environment', sectionId: 'part3_env' }
        ]
      }
    ]
  }
];

const INITIAL_BOOKS: BookData[] = [
  {
    id: 'ielts-speaking-master',
    title: 'IELTS Speaking Master',
    description: 'Comprehensive guide for Part 1, 2, and 3 with interactive mind maps, vocabulary, and AI practice.',
    level: 'Band 6.0 - 8.0+',
    topics: 12,
    color: 'bg-red-500',
    iconType: 'speaking'
  },
  {
    id: 'ielts-writing-task2',
    title: 'IELTS Writing Task 2',
    description: 'Master the essay structure, coherence, and cohesion. Includes sample essays and grading criteria.',
    level: 'Band 6.5+',
    topics: 8,
    color: 'bg-blue-500',
    iconType: 'writing',
    isLocked: true
  },
  {
    id: 'ielts-listening-pro',
    title: 'IELTS Listening Pro',
    description: 'Practice all 4 sections with interactive audio transcripts and smart keyword highlighting.',
    level: 'All Levels',
    topics: 20,
    color: 'bg-green-500',
    iconType: 'listening',
    isLocked: true
  },
  {
    id: 'vocab-booster',
    title: 'Vocabulary Booster',
    description: 'Topic-specific word lists with collocations, phrasal verbs, and idioms for high-scoring answers.',
    level: 'Band 7.0+',
    topics: 50,
    color: 'bg-purple-500',
    iconType: 'vocab',
    isLocked: true
  }
];

const getBookIcon = (type: string) => {
  switch (type) {
    case 'speaking': return <MessageCircle className="w-12 h-12 text-white" />;
    case 'writing': return <Edit3 className="w-12 h-12 text-white" />;
    case 'listening': return <Volume2 className="w-12 h-12 text-white" />;
    case 'vocab': return <Book className="w-12 h-12 text-white" />;
    default: return <Book className="w-12 h-12 text-white" />;
  }
};


// --- Sub-Components ---
const VocabItem: React.FC<{ item: Vocabulary, onPlay: (id: string) => void }> = ({ item, onPlay }) => {
  const handlePlayClick = () => {
    if (item.audioUrl) {
      const audio = new Audio(item.audioUrl);
      audio.play().catch(e => console.error("Error playing audio URL:", e));
    } else if (item.audioId) {
      onPlay(item.audioId);
    }
  };

  return (
    <div className="group relative pl-4 border-l-2 border-transparent hover:border-red-400 transition-all mb-6">
      <div className="flex items-baseline flex-wrap gap-2 mb-1">
        <span className="font-bold text-lg text-gray-900">{item.word}</span>
        <span className="font-mono text-sm text-gray-500 bg-gray-100 px-1 rounded">{item.phonetic}</span>
        {(item.audioId || item.audioUrl) && (
          <button 
            onClick={handlePlayClick}
            className="ml-2 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
            title="Play Audio"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        )}
      </div>
      <div className="flex gap-2 text-gray-700 mb-1">
          <span className="text-gray-400 select-none">def:</span>
          <p className="font-serif italic">{item.definition}</p>
      </div>
      <div className="flex gap-2 text-gray-800">
          <span className="text-gray-400 select-none">vn:</span>
          <p className="font-medium text-blue-900">{item.vietnamese}</p>
      </div>
    </div>
  );
};

const PracticeExercise: React.FC<{ data: ExerciseBlock }> = ({ data }) => {
  const [showAnswers, setShowAnswers] = useState(false);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});

  const handleChoice = (questionId: string, choice: string) => {
    setUserAnswers(prev => ({ ...prev, [questionId]: choice }));
  };

  return (
    <div className="mt-8 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-blue-50 p-6 border-b border-blue-100">
        <h3 className="text-xl font-bold text-blue-900 flex items-center gap-2">
          <Edit3 className="w-6 h-6" />
          {data.variant === 'choice' ? 'Multiple Choice Exercise' : 'Practice Exercise'}
        </h3>
        <p className="mt-2 text-blue-800 font-medium">
          {data.instructions}
        </p>
      </div>

      <div className="p-6">
        {/* Word Bank for Fill in Blank */}
        {data.variant === 'fill_blank' && data.wordBank && data.wordBank.length > 0 && (
          <div className="mb-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h4 className="font-bold text-gray-700 mb-3 uppercase text-xs tracking-wider">Word Bank</h4>
            <div className="flex flex-wrap gap-2">
              {data.wordBank.map((word, idx) => (
                <span key={idx} className="bg-white px-3 py-1.5 rounded border border-gray-300 text-sm text-gray-800 shadow-sm">
                  {word}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Questions */}
        <div className="space-y-6">
          {data.questions.map((q) => {
            const isCorrect = userAnswers[q.id] === q.answer;
            
            if (data.variant === 'choice') {
               return (
                  <div key={q.id} className="pb-4 border-b border-gray-100 last:border-0">
                     <p className="text-gray-900 font-medium mb-3 flex gap-2">
                        <span className="text-blue-600 font-bold">{q.id}.</span> 
                        {q.text}
                     </p>
                     <div className="space-y-2 ml-6">
                        {q.options?.map((opt, idx) => (
                           <label key={idx} className={`flex items-center gap-3 p-2 rounded cursor-pointer transition-colors border ${userAnswers[q.id] === opt ? 'bg-blue-50 border-blue-200' : 'hover:bg-gray-50 border-transparent'}`}>
                              <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${userAnswers[q.id] === opt ? 'border-blue-500' : 'border-gray-300'}`}>
                                 {userAnswers[q.id] === opt && <div className="w-2.5 h-2.5 bg-blue-500 rounded-full" />}
                              </div>
                              <input 
                                 type="radio" 
                                 name={`q-${q.id}`} 
                                 className="hidden" 
                                 onChange={() => handleChoice(q.id, opt)}
                              />
                              <span className="text-gray-700 text-sm">{opt}</span>
                           </label>
                        ))}
                     </div>
                     {showAnswers && (
                        <div className={`ml-6 mt-2 text-sm font-bold flex items-center gap-2 ${isCorrect ? 'text-green-600' : 'text-red-500'}`}>
                           {isCorrect ? <CheckCircle className="w-4 h-4" /> : <X className="w-4 h-4" />}
                           Answer: {q.answer}
                        </div>
                     )}
                  </div>
               )
            }

            // Fill in the blank layout
            const parts = q.text.split('________');
            return (
              <div key={q.id} className="text-gray-800 leading-relaxed">
                <span className="font-bold text-gray-500 mr-2">{q.id}.</span>
                <span>{parts[0]}</span>
                <input 
                  type="text" 
                  className="mx-2 w-48 border-b-2 border-gray-300 focus:border-blue-500 outline-none px-1 py-0.5 text-blue-700 font-medium text-center bg-transparent transition-colors"
                  placeholder="type here..."
                />
                <span>{parts[1] || ''}</span>
                
                {showAnswers && (
                  <div className="ml-6 mt-1 text-sm font-bold text-green-600 animate-in fade-in slide-in-from-left-2">
                    Answer: {q.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Controls */}
        <div className="mt-8 pt-6 border-t border-gray-100 flex justify-center">
          <button 
            onClick={() => setShowAnswers(!showAnswers)}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-bold transition-all ${showAnswers ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md'}`}
          >
            {showAnswers ? (
              <>
                <EyeOff className="w-4 h-4" /> Hide Answers
              </>
            ) : (
              <>
                <Eye className="w-4 h-4" /> Check Answers
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};


// --- Menu Editor ---
const MenuEditor: React.FC<{ items: MenuItem[], onChange: (items: MenuItem[]) => void }> = ({ items, onChange }) => {
  const updateItem = (index: number, updates: Partial<MenuItem>) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], ...updates };
    onChange(newItems);
  };
  const deleteItem = (index: number) => {
    const newItems = items.filter((_, i) => i !== index);
    onChange(newItems);
  };
  const addItem = () => {
    const newItem: MenuItem = { id: `m-${Date.now()}`, label: 'New Item', sectionId: '' };
    onChange([...items, newItem]);
  };
  return (
    <div className="space-y-4 ml-4 border-l border-gray-200 pl-4">
      {items.map((item, index) => (
        <div key={item.id} className="bg-white border border-gray-200 rounded p-3 shadow-sm">
           <div className="flex gap-2 mb-2">
              <input className="flex-1 border border-gray-300 rounded p-1.5 text-sm text-gray-900" value={item.label} onChange={e => updateItem(index, { label: e.target.value })} placeholder="Menu Label" />
              <input className="w-1/3 border border-gray-300 rounded p-1.5 text-sm text-gray-900" value={item.sectionId || ''} onChange={e => updateItem(index, { sectionId: e.target.value })} placeholder="Link ID" />
              <button onClick={() => deleteItem(index)} className="p-1.5 text-red-500 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
           </div>
           <div className="mt-2">
             <div className="text-xs text-gray-500 font-bold uppercase mb-1">Sub-items</div>
             <MenuEditor items={item.children || []} onChange={(newChildren) => updateItem(index, { children: newChildren })} />
           </div>
        </div>
      ))}
      <button onClick={addItem} className="text-xs flex items-center gap-1 text-indigo-600 font-bold hover:underline"><Plus className="w-3 h-3" /> Add Item</button>
    </div>
  );
};

// --- Input Manager Component ---

const InputManager: React.FC<{ 
  books: BookData[], 
  menus: Record<string, MenuItem[]>,
  lessons: Record<string, ContentBlock[]>,
  onUpdateBooks: (books: BookData[]) => void,
  onUpdateMenus: (menus: Record<string, MenuItem[]>) => void,
  onUpdateLessons: (lessons: Record<string, ContentBlock[]>) => void,
  onExit: () => void 
}> = ({ books, menus, lessons, onUpdateBooks, onUpdateMenus, onUpdateLessons, onExit }) => {
  const [activeTab, setActiveTab] = useState<'books' | 'menu' | 'lessons'>('books');
  const [selectedBookId, setSelectedBookId] = useState<string>(books[0]?.id || '');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('format');
  const [bookForm, setBookForm] = useState<Partial<BookData>>({ title: '', description: '', level: '', topics: 0, color: 'bg-blue-500', iconType: 'speaking' });
  const [localMenu, setLocalMenu] = useState<MenuItem[]>([]);
  const [menuDirty, setMenuDirty] = useState(false);
  
  // Lesson Editing State
  const [localBlocks, setLocalBlocks] = useState<ContentBlock[]>([]);
  const [lessonDirty, setLessonDirty] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  // Grouping Mode State
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  // Fix: Initialize selectedBlockIds as a Set using useState
  const [selectedBlockIds, setSelectedBlockIds] = useState<Set<string>>(new Set<string>());

  // Init Effects
  useEffect(() => { setLocalMenu(menus[selectedBookId] || []); setMenuDirty(false); }, [selectedBookId, menus]);
  useEffect(() => { 
    if (selectedSectionId && lessons[selectedSectionId]) {
      setLocalBlocks(lessons[selectedSectionId]);
    } else {
      setLocalBlocks([]); 
    }
    setLessonDirty(false);
    setSavedMessage(null);
    setIsSelectionMode(false);
    // Reset selectedBlockIds when section changes
    setSelectedBlockIds(new Set()); // Create a new set to clear selections
  }, [selectedSectionId, lessons]); 

  const getSectionOptions = (items: MenuItem[]): {id: string, label: string}[] => {
    let options: {id: string, label: string}[] = [];
    items.forEach(item => {
      if (item.sectionId) options.push({ id: item.sectionId, label: item.label });
      if (item.children) options = [...options, ...getSectionOptions(item.children)];
    });
    return options;
  };

  const handleAddBook = () => {
    if (!bookForm.title) return;
    const newBook: BookData = { id: `book-${Date.now()}`, title: bookForm.title!, description: bookForm.description!, level: bookForm.level || 'All Levels', topics: bookForm.topics || 0, color: bookForm.color || 'bg-gray-500', iconType: bookForm.iconType as any || 'speaking', isLocked: false };
    onUpdateBooks([...books, newBook]);
    onUpdateMenus({ ...menus, [newBook.id]: [] });
    setBookForm({ title: '', description: '', level: '', topics: 0, color: 'bg-blue-500', iconType: 'speaking' });
  };
  const handleDeleteBook = (id: string) => onUpdateBooks(books.filter(b => b.id !== id));
  const handleMenuChange = (newMenuItems: MenuItem[]) => { setLocalMenu(newMenuItems); setMenuDirty(true); };
  const handleSaveMenu = () => { onUpdateMenus({ ...menus, [selectedBookId]: localMenu }); setMenuDirty(false); };
  const handleSaveLesson = () => { onUpdateLessons({ ...lessons, [selectedSectionId]: localBlocks }); setLessonDirty(false); setSavedMessage('Saved!'); setTimeout(() => setSavedMessage(null), 2000); };
  
  // Deep Update Helper
  const updateBlockDeep = (blocks: ContentBlock[], id: string, updates: Partial<ContentBlock>): ContentBlock[] => {
    return blocks.map(b => {
      if (b.id === id) return { ...b, ...updates } as ContentBlock;
      if (b.type === 'group' && b.children) {
        return { ...b, children: updateBlockDeep(b.children, id, updates) } as GroupBlock;
      }
      return b;
    });
  };

  const updateLocal = (newBlocks: ContentBlock[]) => { setLocalBlocks(newBlocks); setLessonDirty(true); setSavedMessage(null); };

  const handleUpdateBlock = (id: string, updates: Partial<ContentBlock>) => {
    const newBlocks = updateBlockDeep(localBlocks, id, updates);
    updateLocal(newBlocks);
  };

  // Grouping Logic
  const toggleSelection = (id: string) => {
    setSelectedBlockIds(prev => {
      const newSet = new Set(prev); // Create a new Set from previous state
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet; // Return the new Set to update state
    });
  };

  const handleGroupSelected = () => {
    if (selectedBlockIds.size === 0) return;
    
    const blocksToGroup: ContentBlock[] = [];
    let insertIndex = -1;

    // Preserve order of selected blocks and find first insertion point
    const newBlocksSorted = localBlocks.filter((b, idx) => {
      if (selectedBlockIds.has(b.id)) {
        blocksToGroup.push(b);
        if (insertIndex === -1) insertIndex = idx;
        return false; // Remove selected block from main list
      }
      return true; // Keep unselected block
    });

    const newGroup: GroupBlock = {
      id: `group-${Date.now()}`,
      type: 'group',
      title: 'New Group',
      description: '',
      children: blocksToGroup
    };

    // Insert new group into the filtered list
    newBlocksSorted.splice(insertIndex, 0, newGroup);
    
    updateLocal(newBlocksSorted);
    setSelectedBlockIds(new Set()); // Clear the set
    setIsSelectionMode(false);
  };

  const addBlock = (type: BlockType) => {
    const newId = `block-${Date.now()}`;
    let newBlock: ContentBlock;
    if (type === 'text') newBlock = { id: newId, type: 'text', title: 'New Section', content: '' };
    else if (type === 'vocab') newBlock = { id: newId, type: 'vocab', items: [{ word: 'New Word', phonetic: '', definition: '', vietnamese: '' }] };
    else if (type === 'questions') newBlock = { id: newId, type: 'questions', items: [{ id: 'q1', text: 'New Question?' }] };
    else if (type === 'image') newBlock = { id: newId, type: 'image', url: '', caption: '' };
    else if (type === 'exercise') newBlock = { id: newId, type: 'exercise', variant: 'fill_blank', instructions: 'Instructions...', wordBank: [], questions: [{ id: '1', text: '', answer: '' }] };
    else return;
    updateLocal([...localBlocks, newBlock]);
  };

  const handleAddChildToGroup = (groupId: string, type: 'text' | 'choice' | 'fill_blank') => {
      const newId = `block-${Date.now()}`;
      let newBlock: ContentBlock;
      
      if (type === 'text') {
        newBlock = { id: newId, type: 'text', title: 'New text section', content: '' };
      } else {
         newBlock = { 
            id: newId, 
            type: 'exercise', 
            variant: type, 
            instructions: type === 'choice' ? 'Choose the correct answer' : 'Fill in the blanks', 
            wordBank: [], 
            questions: [{ id: '1', text: '', answer: '' }] 
         };
      }

      const newBlocks = localBlocks.map(b => {
         if (b.id === groupId && b.type === 'group') {
            return { ...b, children: [...b.children, newBlock] };
         }
         return b;
      });
      updateLocal(newBlocks);
  };

  const deleteBlockDeep = (blocks: ContentBlock[], id: string): ContentBlock[] => {
    return blocks.filter(b => b.id !== id).map(b => {
      if (b.type === 'group') return { ...b, children: deleteBlockDeep(b.children, id) } as GroupBlock;
      return b;
    });
  };

  const handleDeleteBlock = (id: string) => {
    updateLocal(deleteBlockDeep(localBlocks, id));
  };

  const handleUngroup = (groupId: string) => {
    const groupBlock = localBlocks.find(b => b.id === groupId) as GroupBlock;
    if (!groupBlock || groupBlock.type !== 'group') return;
    
    const groupIndex = localBlocks.findIndex(b => b.id === groupId);
    const newBlocks = [...localBlocks];
    newBlocks.splice(groupIndex, 1, ...groupBlock.children); // Replace group with children
    updateLocal(newBlocks);
  };

  // Render Editor
  const renderBlockEditor = (block: ContentBlock, index: number, parentId: string | null = null) => {
    const isSelected = selectedBlockIds.has(block.id);

    return (
      <div key={block.id} className={`relative mb-4 ${parentId ? 'ml-6' : ''}`}>
        
        <div className={`bg-white border rounded-lg shadow-sm overflow-hidden group transition-all ${isSelected ? 'ring-2 ring-indigo-500 border-indigo-500' : 'border-gray-200'}`}>
          {/* Header */}
          {block.type !== 'group' && ( // Only show generic header for non-group blocks
            <div className={`px-4 py-2 border-b flex justify-between items-center ${isSelected ? 'bg-indigo-50 border-indigo-100' : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex items-center gap-3">
                 {/* Checkbox inside header for better visibility */}
                 {isSelectionMode && !parentId && (
                    <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
                       <input 
                          type="checkbox" 
                          checked={isSelected} 
                          onChange={() => toggleSelection(block.id)} 
                          className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                       />
                    </div>
                 )}
                {/* Fix: block.type cannot be 'group' here due to the outer conditional. */}
                <span className={`text-xs font-bold px-2 py-0.5 rounded uppercase bg-indigo-100 text-indigo-700`}>{block.type}</span>
                <span className="text-xs font-semibold text-gray-400">ID: {block.id.slice(-4)}</span>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => handleDeleteBlock(block.id)} className="p-1.5 hover:bg-red-50 rounded text-red-500" title="Delete"><Trash2 className="w-4 h-4"/></button>
              </div>
            </div>
          )}

          <div className="p-4 space-y-3">
             {/* Group Block Editor - Refactored for new UI */}
             {block.type === 'group' && (
                <div className="space-y-4">
                   {/* Group Title - Larger and more prominent */}
                   <div className="flex justify-between items-center pb-3">
                       <input 
                           className="flex-1 text-xl font-bold text-gray-900 bg-transparent outline-none border-none p-1" 
                           placeholder="Group Title (e.g., 2A. FAINTING)" 
                           value={block.title} 
                           onChange={e => handleUpdateBlock(block.id, { title: e.target.value })} 
                       />
                       <button onClick={() => handleDeleteBlock(block.id)} className="p-1.5 hover:bg-red-50 rounded text-red-500" title="Delete Group"><Trash2 className="w-4 h-4"/></button>
                   </div>

                   {/* Group Instruction */}
                   <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                      <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Group Instruction</label>
                      <div className="flex gap-2 border-b border-gray-200 pb-2 mb-2">
                           <button className="p-1 hover:bg-gray-100 rounded" onClick={() => handleUpdateBlock(block.id, { description: block.description + ' <b>bold</b>' })}><Bold className="w-4 h-4 text-gray-600"/></button>
                           <button className="p-1 hover:bg-gray-100 rounded" onClick={() => handleUpdateBlock(block.id, { description: block.description + ' <i>italic</i>' })}><Italic className="w-4 h-4 text-gray-600"/></button>
                      </div>
                      <textarea 
                          className="w-full p-2 border border-gray-300 rounded text-sm min-h-[100px] text-gray-900 bg-white font-mono text-xs" 
                          placeholder="Enter group-level instructions or reading passage here..." 
                          value={block.description} 
                          onChange={e => handleUpdateBlock(block.id, { description: e.target.value })} 
                      />
                   </div>
                   
                   {/* Content Area for Children */}
                   <div className="bg-white p-4 rounded-lg border border-gray-200 relative">
                      <div className="flex justify-between items-center mb-3 border-b border-gray-100 pb-3">
                        <p className="text-xs font-bold text-gray-500 uppercase">Content</p>
                        <div className="flex gap-2">
                           <button onClick={() => handleAddChildToGroup(block.id, 'choice')} className="text-xs bg-white border border-gray-300 px-2 py-1 rounded hover:bg-indigo-50 flex items-center gap-1 font-medium text-gray-700"><Plus className="w-3 h-3"/> Choice</button>
                           <button onClick={() => handleAddChildToGroup(block.id, 'fill_blank')} className="text-xs bg-white border border-gray-300 px-2 py-1 rounded hover:bg-indigo-50 flex items-center gap-1 font-medium text-gray-700"><Plus className="w-3 h-3"/> Fill Blank</button>
                           <button onClick={() => handleAddChildToGroup(block.id, 'text')} className="text-xs bg-white border border-gray-300 px-2 py-1 rounded hover:bg-indigo-50 flex items-center gap-1 font-medium text-gray-700"><Plus className="w-3 h-3"/> Text</button>
                        </div>
                      </div>
                      {block.children.length > 0 ? (
                        block.children.map((child, idx) => renderBlockEditor(child, idx, block.id))
                      ) : (
                        <p className="text-sm text-gray-400 italic text-center py-4">No content added yet. Use buttons above to add exercises or text.</p>
                      )}
                   </div>
                   
                   <button onClick={() => handleUngroup(block.id)} className="mt-2 text-xs text-red-500 hover:underline flex items-center gap-1 font-bold"><Ungroup className="w-3 h-3"/> Ungroup Items</button>
                </div>
             )}

             {/* Exercise Editor with Variants */}
             {block.type === 'exercise' && (
                <div className="space-y-4">
                   <div className="flex gap-4">
                      <div className="flex-1">
                         <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Exercise Type</label>
                         <select 
                           className="w-full border p-2 rounded text-gray-900 bg-white"
                           value={block.variant}
                           onChange={e => handleUpdateBlock(block.id, { variant: e.target.value as any })}
                         >
                            <option value="fill_blank">Fill in the Blank</option>
                            <option value="choice">Multiple Choice</option>
                         </select>
                      </div>
                   </div>

                   <div>
                     <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Instructions</label>
                     <input className="w-full border p-2 rounded text-gray-900 bg-white" value={block.instructions} onChange={e => handleUpdateBlock(block.id, { instructions: e.target.value })} />
                   </div>
                   
                   {block.variant === 'fill_blank' && (
                    <div className="bg-gray-50 p-3 rounded border border-gray-200">
                        <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Word Bank (Comma separated)</label>
                        <input className="w-full border p-2 rounded text-gray-900 bg-white" value={block.wordBank?.join(', ')} onChange={e => handleUpdateBlock(block.id, { wordBank: e.target.value.split(',').map(s => s.trim()) })} />
                    </div>
                   )}

                   <div>
                     <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Questions</label>
                     {block.questions.map((q, i) => (
                       <div key={q.id} className="bg-gray-50 p-3 rounded mb-2 border border-gray-200 relative">
                          <button className="absolute top-2 right-2 text-gray-400 hover:text-red-500" onClick={() => {
                            const newQs = block.questions.filter((_, idx) => idx !== i);
                            handleUpdateBlock(block.id, { questions: newQs });
                          }}><X className="w-4 h-4"/></button>
                          
                          <div className="mb-2">
                             <span className="text-xs font-bold text-gray-500 uppercase">Question {i+1}</span>
                             <input className="w-full border p-1.5 text-sm rounded text-gray-900 bg-white mt-1" placeholder="Question text" value={q.text} onChange={e => {
                                const newQs = [...block.questions]; newQs[i].text = e.target.value; handleUpdateBlock(block.id, { questions: newQs });
                             }} />
                          </div>

                          {block.variant === 'choice' && (
                             <div className="mb-2">
                                <label className="text-xs text-gray-500">Options (Comma separated)</label>
                                <input className="w-full border p-1.5 text-sm rounded text-gray-900 bg-white" placeholder="Option A, Option B, Option C..." value={q.options?.join(', ')} onChange={e => {
                                   const newQs = [...block.questions]; newQs[i].options = e.target.value.split(',').map(s => s.trim()); handleUpdateBlock(block.id, { questions: newQs });
                                }} />
                             </div>
                          )}
                          
                          <div>
                             <label className="text-xs text-gray-500">Correct Answer</label>
                             <input className="w-full border p-1.5 text-sm rounded text-gray-900 bg-white border-green-200" placeholder="Correct Answer (Exact Match)" value={q.answer} onChange={e => {
                                const newQs = [...block.questions]; newQs[i].answer = e.target.value; handleUpdateBlock(block.id, { questions: newQs });
                             }} />
                          </div>
                       </div>
                     ))}
                     <button className="text-xs text-indigo-600 font-bold flex items-center gap-1 mt-2" onClick={() => {
                       handleUpdateBlock(block.id, { questions: [...block.questions, { id: Date.now().toString(), text: '', answer: '', options: [] }] });
                     }}><Plus className="w-3 h-3"/> Add Question</button>
                   </div>
                </div>
             )}

             {/* Text Block */}
             {block.type === 'text' && (
                <>
                  <input className="w-full p-2 border border-gray-300 rounded text-sm font-bold text-gray-900 bg-white" placeholder="Title" value={block.title} onChange={e => handleUpdateBlock(block.id, { title: e.target.value })} />
                  <div className="flex gap-2 border-b border-gray-200 pb-2 mb-2">
                     <button className="p-1 hover:bg-gray-100 rounded" onClick={() => handleUpdateBlock(block.id, { content: block.content + ' <b>bold</b>' })}><Bold className="w-4 h-4"/></button>
                     <button className="p-1 hover:bg-gray-100 rounded" onClick={() => handleUpdateBlock(block.id, { content: block.content + ' <i>italic</i>' })}><Italic className="w-4 h-4"/></button>
                  </div>
                  <textarea className="w-full p-2 border border-gray-300 rounded text-sm min-h-[100px] text-gray-900 bg-white font-mono text-xs" value={block.content} onChange={e => handleUpdateBlock(block.id, { content: e.target.value })} />
                </>
             )}
          </div>
        </div>
      </div>
    );
  };

  const renderBlockPreview = (block: ContentBlock) => {
    if (block.type === 'group') {
      return (
         <div key={block.id} className="mb-8 border-l-4 border-purple-500 pl-4 bg-purple-50/50 p-4 rounded-r-lg">
            {block.title && <h3 className="text-xl font-bold text-purple-900 mb-2">{block.title}</h3>}
            {block.description && <div className="prose prose-sm max-w-none mb-6 text-gray-700" dangerouslySetInnerHTML={{__html: block.description}} />}
            <div className="space-y-8">
               {block.children.map(child => renderBlockPreview(child))}
            </div>
         </div>
      )
    }
    // ... Other preview renderers (exercise, text, etc) delegates
    if (block.type === 'exercise') return <PracticeExercise key={block.id} data={block} />;
    
    // Existing preview logic for text, vocab, etc.
    if (block.type === 'text') return (
      <div key={block.id} className="mb-8">
         {block.title && <h2 className="text-3xl font-serif font-bold text-gray-900 mb-6 border-b pb-4">{block.title}</h2>}
         <div className="prose text-gray-700 leading-relaxed whitespace-pre-wrap max-w-none" dangerouslySetInnerHTML={{ __html: block.content }} />
      </div>
    );
    if (block.type === 'vocab') return (
       <div key={block.id} className="mb-8 border-t border-gray-100 pt-8">
          <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-blue-500" /> Key Vocabulary</h3>
          <div className="grid grid-cols-1 gap-4">{block.items.map((vocab, i) => <VocabItem key={i} item={vocab} onPlay={() => {}} />)}</div>
       </div>
    );
    if (block.type === 'questions') return (
       <div key={block.id} className="mb-10">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2"><MessageCircle className="w-5 h-5 text-red-500" /> Sample Questions</h3>
          <div className="space-y-4">{block.items.map((q, i) => <div key={i} className="p-3 bg-gray-50 rounded"><p className="text-lg text-gray-800 font-serif">{q.text}</p></div>)}</div>
       </div>
    );
    return null;
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <nav className="bg-slate-900 border-b border-slate-700 px-6 py-4 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-500 text-white p-2 rounded-lg"><Settings className="w-6 h-6" /></div>
          <span className="text-xl font-bold text-white tracking-tight">Input Manager</span>
        </div>
        <button onClick={onExit} className="text-gray-300 hover:text-white flex items-center gap-2"><ArrowLeft className="w-4 h-4" /> Back to Dashboard</button>
      </nav>

      <main className="max-w-[1400px] mx-auto px-6 py-8">
        <div className="flex gap-4 mb-8 border-b border-gray-200 pb-1">
          <button onClick={() => setActiveTab('books')} className={`px-4 py-2 font-medium flex items-center gap-2 rounded-t-lg ${activeTab === 'books' ? 'bg-white text-indigo-600 border border-b-0 border-gray-200' : 'text-gray-500'}`}> <Layout className="w-4 h-4" /> Books</button>
          <button onClick={() => setActiveTab('menu')} className={`px-4 py-2 font-medium flex items-center gap-2 rounded-t-lg ${activeTab === 'menu' ? 'bg-white text-indigo-600 border border-b-0 border-gray-200' : 'text-gray-500'}`}> <List className="w-4 h-4" /> Menu</button>
          <button onClick={() => setActiveTab('lessons')} className={`px-4 py-2 font-medium flex items-center gap-2 rounded-t-lg ${activeTab === 'lessons' ? 'bg-white text-indigo-600 border border-b-0 border-gray-200' : 'text-gray-500'}`}> <FileText className="w-4 h-4" /> Page Builder</button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 min-h-[500px]">
          {activeTab === 'books' && (
             <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 bg-gray-50 p-6 rounded-xl border border-gray-200 h-fit">
                   <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><Plus className="w-5 h-5 text-indigo-600" /> Create New Book</h3>
                   <div className="space-y-4">
                      <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Title</label><input className="w-full p-2 border border-gray-300 rounded text-gray-900 bg-white" value={bookForm.title} onChange={e => setBookForm({...bookForm, title: e.target.value})} /></div>
                      <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Description</label><textarea className="w-full p-2 border border-gray-300 rounded text-gray-900 bg-white" rows={3} value={bookForm.description} onChange={e => setBookForm({...bookForm, description: e.target.value})} /></div>
                      <button onClick={handleAddBook} className="w-full py-2 bg-indigo-600 text-white rounded font-bold hover:bg-indigo-700 flex items-center justify-center gap-2"><Save className="w-4 h-4" /> Save Book</button>
                   </div>
                </div>
                <div className="lg:col-span-2 space-y-4">
                   <h3 className="font-bold text-gray-900">Existing Books</h3>
                   {books.map(book => (
                      <div key={book.id} className="flex items-center p-4 bg-white border border-gray-200 rounded-lg">
                         <div className={`w-10 h-10 ${book.color} rounded mr-4`}></div>
                         <div className="flex-1"><h4 className="font-bold text-gray-900">{book.title}</h4></div>
                         <button onClick={() => handleDeleteBook(book.id)} className="p-2 text-red-400 hover:bg-red-50 rounded"><Trash2 className="w-5 h-5" /></button>
                      </div>
                   ))}
                </div>
             </div>
          )}

          {activeTab === 'menu' && (
             <div className="max-w-3xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                   <h3 className="font-bold text-gray-900">Sidebar Menu</h3>
                   <select className="border border-gray-300 rounded p-2 bg-white text-gray-900" value={selectedBookId} onChange={e => setSelectedBookId(e.target.value)}>{books.map(b => <option key={b.id} value={b.id}>{b.title}</option>)}</select>
                </div>
                <div className="bg-gray-50 p-6 rounded-xl border border-gray-200"><MenuEditor items={localMenu} onChange={handleMenuChange} /></div>
                <div className="mt-4 flex justify-end"><button onClick={handleSaveMenu} disabled={!menuDirty} className={`px-6 py-2 rounded-lg font-bold ${menuDirty ? 'bg-indigo-600 text-white' : 'bg-gray-300 text-gray-500'}`}>Save Menu</button></div>
             </div>
          )}

          {activeTab === 'lessons' && (
             <div className="grid lg:grid-cols-2 gap-8 h-full">
                <div className="flex flex-col h-full relative">
                   <div className="bg-gray-100 p-4 rounded-xl mb-4 border border-gray-200 flex flex-col gap-3">
                      <div className="flex gap-4">
                         <div className="flex-1"><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Book</label><select className="w-full border border-gray-300 rounded p-1.5 bg-white text-gray-900 text-sm" value={selectedBookId} onChange={e => { setSelectedBookId(e.target.value); setSelectedSectionId(''); }}>{books.map(b => <option key={b.id} value={b.id}>{b.title}</option>)}</select></div>
                         <div className="flex-1"><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Section</label><select className="w-full border border-gray-300 rounded p-1.5 bg-white text-gray-900 text-sm" value={selectedSectionId} onChange={e => setSelectedSectionId(e.target.value)}><option value="">-- Choose Section --</option>{getSectionOptions(localMenu).map(opt => <option key={opt.id} value={opt.id}>{opt.label}</option>)}</select></div>
                      </div>
                   </div>

                   {selectedSectionId && (
                   <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6 sticky top-0 z-10">
                      <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-100">
                          <h4 className="font-bold text-gray-900">Page Builder</h4>
                          <div className="flex items-center gap-3">
                             <button onClick={() => setIsSelectionMode(!isSelectionMode)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold border ${isSelectionMode ? 'bg-indigo-100 border-indigo-500 text-indigo-700' : 'bg-white border-gray-300 text-gray-600'}`}>
                                <BoxSelect className="w-4 h-4"/> Select
                             </button>
                             <div className="h-6 w-px bg-gray-300 mx-2"></div>
                             {savedMessage && <span className="text-xs text-green-600 font-bold">{savedMessage}</span>}
                             <button onClick={handleSaveLesson} disabled={!lessonDirty} className={`text-xs px-3 py-1.5 rounded font-bold ${lessonDirty ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-400'}`}><Save className="w-3 h-3"/> Save</button>
                          </div>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                         <button onClick={() => addBlock('text')} className="flex items-center gap-1 px-2 py-1.5 text-xs font-bold bg-gray-50 border rounded"><Type className="w-3 h-3 text-blue-500"/> Text</button>
                         <button onClick={() => addBlock('vocab')} className="flex items-center gap-1 px-2 py-1.5 text-xs font-bold bg-gray-50 border rounded"><CheckCircle2 className="w-3 h-3 text-indigo-500"/> Vocab</button>
                         <button onClick={() => addBlock('questions')} className="flex items-center gap-1 px-2 py-1.5 text-xs font-bold bg-gray-50 border rounded"><HelpCircle className="w-3 h-3 text-red-500"/> Questions</button>
                         <button onClick={() => addBlock('exercise')} className="flex items-center gap-1 px-2 py-1.5 text-xs font-bold bg-gray-50 border rounded"><Puzzle className="w-3 h-3 text-green-500"/> Exercise</button>
                         <button onClick={() => addBlock('image')} className="flex items-center gap-1 px-2 py-1.5 text-xs font-bold bg-gray-50 border rounded"><ImageIcon className="w-3 h-3 text-amber-500"/> Image</button>
                      </div>
                   </div>
                   )}

                   {selectedSectionId && (
                   <div className="flex-1 space-y-4 overflow-y-auto pr-2 max-h-[calc(100vh-380px)] pb-20">
                      {localBlocks.map((block, index) => renderBlockEditor(block, index))}
                   </div>
                   )}
                   
                   {/* Floating Group Action Bar */}
                   {isSelectionMode && selectedBlockIds.size > 1 && (
                      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-4 animate-in slide-in-from-bottom-6 z-20">
                         <span className="font-bold text-sm">{selectedBlockIds.size} items selected</span>
                         <button onClick={handleGroupSelected} className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-1.5 rounded-full font-bold text-xs flex items-center gap-2">
                            <Group className="w-4 h-4" /> Create Group
                         </button>
                      </div>
                   )}
                </div>

                <div className="hidden lg:block">
                    <div className="sticky top-24 h-fit">
                       <h4 className="font-bold text-gray-500 text-xs uppercase tracking-wider mb-2">Live Preview</h4>
                       <div className="bg-white shadow-lg border border-gray-200 rounded-sm p-8 min-h-[600px] max-h-[calc(100vh-150px)] overflow-y-auto">
                          <div className="w-full h-2 bg-gradient-to-r from-red-500 via-orange-400 to-yellow-400 rounded-t-sm mb-8"></div>
                          {localBlocks.map(block => renderBlockPreview(block))}
                       </div>
                    </div>
                </div>
             </div>
          )}
        </div>
      </main>
    </div>
  );
};

const Dashboard: React.FC<{ books: BookData[], onSelectBook: (bookId: string) => void, onOpenAdmin: () => void }> = ({ books, onSelectBook, onOpenAdmin }) => {
  return (
    <div className="min-h-screen bg-neutral-50 font-sans">
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2"><div className="bg-blue-600 text-white p-2 rounded-lg"><Library className="w-6 h-6" /></div><span className="text-xl font-bold text-gray-900 tracking-tight">IELTS Master Library</span></div>
        <button onClick={onOpenAdmin} className="flex items-center gap-2 text-gray-600 hover:text-blue-600 font-medium px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"><Settings className="w-4 h-4" /><span className="hidden md:inline">Manage Input</span></button>
      </nav>
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {books.map((book) => (
            <div key={book.id} className={`group bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col ${book.isLocked ? 'opacity-75' : 'cursor-pointer hover:-translate-y-1'}`} onClick={() => !book.isLocked && onSelectBook(book.id)}>
              <div className={`h-48 ${book.color} relative p-6 flex flex-col justify-between overflow-hidden`}>
                 <div className="relative z-10 flex justify-between items-start"><div className="bg-white/20 backdrop-blur-md p-3 rounded-xl border border-white/30 shadow-lg">{getBookIcon(book.iconType)}</div>{book.isLocked && <div className="bg-black/30 backdrop-blur-md px-3 py-1 rounded-full text-white text-xs font-bold flex items-center gap-1">Locked</div>}</div>
                 <div className="relative z-10 text-white"><span className="inline-block px-2 py-1 bg-black/20 rounded text-xs font-medium backdrop-blur-sm mb-2">{book.level}</span></div>
              </div>
              <div className="p-6 flex-1 flex flex-col"><h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">{book.title}</h3><p className="text-gray-600 text-sm leading-relaxed mb-6 flex-1">{book.description}</p><div className="flex items-center justify-between pt-6 border-t border-gray-100 mt-auto"><div className="flex items-center gap-2 text-sm text-gray-500 font-medium"><Book className="w-4 h-4" />{book.topics} Topics</div>{!book.isLocked && <button className="flex items-center gap-2 text-blue-600 font-bold text-sm group-hover:gap-3 transition-all">Start Learning <ArrowRight className="w-4 h-4" /></button>}</div></div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

// ... [SidebarItem, Modal - Keep existing implementations, omitted for brevity] ...
// Re-inserting SidebarItem and Modal for completeness in output
const Modal: React.FC<{ isOpen: boolean; onClose: () => void; contentId: string | null; content?: string }> = ({ isOpen, onClose, contentId, content }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors z-10"><X className="w-5 h-5" /></button>
        <div className="p-6">
           {content ? (<div className="prose prose-sm"><h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2"><Lightbulb className="w-5 h-5 text-amber-500"/> Suggestion</h3><p>{content}</p></div>) : (<AnnotationPanel activeAnnotationId={contentId} />)}
        </div>
      </div>
    </div>
  );
};

const SidebarItem: React.FC<{ item: MenuItem, activeSection: string, onSelect: (id: string) => void }> = ({ item, activeSection, onSelect }) => {
  const [isOpen, setIsOpen] = useState(item.isOpen);
  const isActive = item.sectionId === activeSection;
  const isParent = item.children && item.children.length > 0;
  const hasActiveChild = item.children?.some(child => child.sectionId === activeSection || child.children?.some(grandChild => grandChild.sectionId === activeSection));
  React.useEffect(() => { if (hasActiveChild && !isOpen) setIsOpen(true); }, [hasActiveChild]);

  return (
    <div>
      <button onClick={() => { if (isParent) { setIsOpen(!isOpen); if (item.sectionId) onSelect(item.sectionId); } else { if (item.sectionId) onSelect(item.sectionId); } }} className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex justify-between items-center ${isActive ? 'bg-red-50 text-red-700 font-bold' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} ${isParent ? 'font-bold uppercase tracking-wider text-xs' : 'font-medium'}`}>
        <span>{item.label}</span>
        {isParent && <ChevronRight className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-90' : ''}`} />}
      </button>
      {isParent && isOpen && <div className="ml-2 border-l border-gray-100 pl-3 space-y-1 mt-1">{item.children?.map(child => <SidebarItem key={child.id} item={child} activeSection={activeSection} onSelect={onSelect} />)}</div>}
    </div>
  );
}

const App: React.FC = () => {
  const [view, setView] = useState<'dashboard' | 'reader' | 'admin'>('dashboard');
  const [books, setBooks] = useState<BookData[]>(INITIAL_BOOKS);
  const [menus, setMenus] = useState<Record<string, MenuItem[]>>({ 'ielts-speaking-master': INITIAL_MENU_STRUCTURE });
  const [lessons, setLessons] = useState<Record<string, ContentBlock[]>>({ 'format': [{ id: 'b1', type: 'text', title: 'A- The Format', content: 'The speaking paper consists of three parts.' }] });
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>('format');
  const [activeAnnotationId, setActiveAnnotationId] = useState<string | null>(null);
  const [modalContent, setModalContent] = useState<string | undefined>(undefined);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const currentReaderMenu = selectedBookId ? (menus[selectedBookId] || []) : [];
  
  const handleAnnotationClick = (id: string) => { setModalContent(undefined); setActiveAnnotationId(id); setIsModalOpen(true); };
  const closeModal = () => { setIsModalOpen(false); setActiveAnnotationId(null); setModalContent(undefined); };

  if (view === 'admin') return <InputManager books={books} menus={menus} lessons={lessons} onUpdateBooks={setBooks} onUpdateMenus={setMenus} onUpdateLessons={setLessons} onExit={() => setView('dashboard')} />;
  if (view === 'dashboard' || !selectedBookId) return <Dashboard books={books} onSelectBook={(id) => { setSelectedBookId(id); setView('reader'); }} onOpenAdmin={() => setView('admin')} />;

  return (
    <div className="min-h-screen bg-neutral-100 flex flex-col md:flex-row font-sans text-gray-900">
      <aside className="w-full md:w-72 bg-white border-r border-gray-200 flex-shrink-0 z-10 flex flex-col h-screen md:sticky md:top-0">
        <div className="p-4 border-b border-gray-100 flex-shrink-0 flex flex-col gap-4">
          <button onClick={() => { setSelectedBookId(null); setView('dashboard'); }} className="flex items-center gap-2 text-gray-500 hover:text-blue-600 text-sm font-semibold transition-colors self-start"><ArrowLeft className="w-4 h-4" /> Back to Library</button>
          <h1 className="text-xl font-serif font-bold text-gray-800 flex items-center gap-2 mt-2">SPEAKING SECTION</h1>
        </div>
        <nav className="flex-1 overflow-y-auto p-4 space-y-2">{currentReaderMenu.length > 0 ? (currentReaderMenu.map(item => <SidebarItem key={item.id} item={item} activeSection={activeSection} onSelect={(id) => setActiveSection(id)} />)) : (<div className="text-sm text-gray-400 italic p-2">No menu items found.</div>)}</nav>
      </aside>
      <main className="flex-1 flex overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-12 scroll-smooth">
          <div className="max-w-4xl mx-auto bg-white min-h-[1000px] shadow-sm border border-gray-200 p-8 md:p-12 rounded-sm relative">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 via-orange-400 to-yellow-400 rounded-t-sm"></div>
            {/* Hardcoded Sample Content if no Dynamic Content exists for key sections */}
            {(!lessons[activeSection] || lessons[activeSection].length === 0) && activeSection === 'holidays' ? (
                <div className="animate-in fade-in duration-500">
                  <div className="flex items-center gap-3 mb-8"><span className="px-3 py-1 bg-red-100 text-red-800 text-xs font-bold uppercase rounded-full">Part 1</span><h2 className="text-3xl font-serif font-bold text-gray-900">1. Holidays</h2></div>
                  <div className="mb-10"><h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2"><MessageCircle className="w-5 h-5 text-red-500" /> Sample Questions</h3><div className="space-y-6">{HOLIDAY_QUESTIONS.map((q) => (<div key={q.id} className="relative group p-3 hover:bg-gray-50 rounded-lg transition-colors border border-transparent hover:border-gray-100"><div className="flex items-start gap-3"><div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2.5 flex-shrink-0"></div><p className="text-lg text-gray-800 font-medium leading-relaxed font-serif">{q.text}{q.annotationIds?.map(id => (<button key={id} onClick={() => handleAnnotationClick(id)} className="ml-2 inline-flex items-center justify-center w-6 h-6 text-xs font-bold rounded-full shadow-sm align-middle transition-all transform hover:scale-110 bg-white border border-red-200 text-red-500 hover:bg-red-50" title="Click for ideas">?</button>))}</p></div></div>))}</div></div>
                  <div className="border-t border-gray-100 pt-8"><h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-blue-500" /> Useful Expressions</h3><div className="grid grid-cols-1 gap-4">{HOLIDAY_VOCAB.map((vocab, i) => (<VocabItem key={i} item={vocab} onPlay={(id) => handleAnnotationClick(id)} />))}</div></div>
                </div>
            ) : (
                // Dynamic Content Rendering
                <div>
                   {(lessons[activeSection] || []).map((block: ContentBlock) => {
                      if (block.type === 'group') {
                         return (
                            <div key={block.id} className="mb-8 border-l-4 border-indigo-500 pl-6 py-2">
                               {block.title && <h3 className="text-xl font-bold text-indigo-900 mb-4">{block.title}</h3>}
                               {block.description && <div className="prose prose-lg text-gray-700 mb-6" dangerouslySetInnerHTML={{__html: block.description}} />}
                               <div className="space-y-6">
                                  {block.children.map(child => {
                                      // Reuse preview render logic for children
                                      if (child.type === 'exercise') return <PracticeExercise key={child.id} data={child} />;
                                      // Basic render for simple text within group if needed
                                      if (child.type === 'text') return <div key={child.id} dangerouslySetInnerHTML={{__html: child.content}} />;
                                      return null; 
                                  })}
                               </div>
                            </div>
                         )
                      }
                      if (block.type === 'exercise') return <PracticeExercise key={block.id} data={block} />;
                      if (block.type === 'text') return <div key={block.id} className="mb-8"><div className="prose text-gray-800 max-w-none" dangerouslySetInnerHTML={{__html: block.content}} /></div>;
                      // Fallback for other types
                      return null;
                   })}
                   {!lessons[activeSection] && <div className="text-center py-20 text-gray-400">Select a section to view content.</div>}
                </div>
            )}
            <div className="absolute bottom-4 right-8 text-gray-400 font-serif italic text-sm">Page {activeSection === 'format' ? '04' : '...'}</div>
          </div>
        </div>
      </main>
      <Modal isOpen={isModalOpen} onClose={closeModal} contentId={activeAnnotationId} content={modalContent} />
    </div>
  );
};

export default App;