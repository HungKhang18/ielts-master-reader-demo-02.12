import React from 'react';
import { Annotation } from '../types';
import { ANNOTATIONS } from '../data';
import { Lightbulb, Info, Headphones, BookOpen, Volume2 } from 'lucide-react';

interface AnnotationPanelProps {
  activeAnnotationId: string | null;
}

const AnnotationPanel: React.FC<AnnotationPanelProps> = ({ activeAnnotationId }) => {
  const annotation = activeAnnotationId ? ANNOTATIONS[activeAnnotationId] : null;

  if (!annotation) {
    return null;
  }

  const getIcon = () => {
    switch (annotation.type) {
      case 'idea': return <Lightbulb className="w-6 h-6 text-amber-500" />;
      case 'tip': return <Info className="w-6 h-6 text-blue-500" />;
      case 'audio': return <Headphones className="w-6 h-6 text-purple-500" />;
      case 'structure': return <BookOpen className="w-6 h-6 text-green-500" />;
      case 'vocabulary': return <Volume2 className="w-6 h-6 text-indigo-500" />;
      default: return <Info className="w-6 h-6" />;
    }
  };

  const getBgColor = () => {
    switch (annotation.type) {
      case 'idea': return 'bg-amber-50 border-amber-200';
      case 'tip': return 'bg-blue-50 border-blue-200';
      case 'audio': return 'bg-purple-50 border-purple-200';
      case 'structure': return 'bg-green-50 border-green-200';
      case 'vocabulary': return 'bg-white border-indigo-100'; // White bg for vocab for cleanliness
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  // Special rendering for Vocabulary items
  if (annotation.type === 'vocabulary' && annotation.vocabData) {
     const { word, phonetic, definition, vietnamese } = annotation.vocabData;
     return (
        <div className={`p-6 rounded-xl border ${getBgColor()}`}>
           {/* Header */}
           <div className="flex items-center gap-2 mb-6 border-b border-indigo-50 pb-4">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <Volume2 className="w-5 h-5 text-indigo-600" />
              </div>
              <span className="text-sm font-bold uppercase tracking-wider text-indigo-900">Vocabulary Pronunciation</span>
           </div>

           {/* Rich Vocab Content */}
           <div className="mb-6">
              <div className="flex flex-col gap-2 mb-4">
                 <h2 className="text-3xl font-bold text-gray-900 leading-tight">{word}</h2>
                 <div className="self-start">
                    <span className="inline-block font-mono text-base text-indigo-700 bg-indigo-50 px-3 py-1 rounded-md border border-indigo-100">{phonetic}</span>
                 </div>
              </div>
              
              <div className="space-y-4 mt-6">
                <div className="flex gap-3 text-gray-700">
                    <span className="text-gray-400 italic font-serif text-lg select-none w-8 text-right">def:</span>
                    <p className="font-serif text-xl leading-relaxed italic">{definition}</p>
                </div>
                <div className="flex gap-3 text-blue-900">
                    <span className="text-gray-400 italic font-serif text-lg select-none w-8 text-right">vn:</span>
                    <p className="font-medium text-lg">{vietnamese}</p>
                </div>
              </div>
           </div>

           {/* Audio Player Controls */}
           <div className="mt-8 pt-6 border-t border-gray-100">
               <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <button className="w-12 h-12 flex items-center justify-center bg-indigo-600 rounded-full text-white hover:bg-indigo-700 hover:scale-105 transition-all shadow-md">
                      <svg className="w-6 h-6 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                  </button>
                  <div className="flex-1 flex flex-col gap-1">
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div className="h-full w-0 bg-indigo-500 rounded-full animate-pulse" style={{width: '30%'}}></div>
                      </div>
                      <div className="flex justify-between text-xs font-mono text-gray-500">
                          <span>0:00</span>
                          <span>0:02</span>
                      </div>
                  </div>
               </div>
           </div>
        </div>
     )
  }

  // Default rendering for other types (Idea, Tip, etc.)
  return (
    <div className={`p-4 rounded-xl border ${getBgColor()}`}>
      <div className="flex items-center gap-3 mb-4">
        {getIcon()}
        <span className="text-xs font-bold uppercase tracking-wider text-gray-500">{annotation.type}</span>
      </div>
      
      {annotation.title && (
        <h3 className="text-lg font-bold text-gray-900 mb-3 leading-tight">{annotation.title}</h3>
      )}

      <div className="prose prose-sm text-gray-700 max-w-none">
        {annotation.content.split('\n').map((line, idx) => {
          // Check if line looks like a header (e.g. "Idea 1: ...")
          const isHeader = line.trim().startsWith('Idea ') || line.trim().startsWith('Commented');
          return (
            <p key={idx} className={`mb-2 leading-relaxed ${isHeader ? 'font-bold text-gray-900 mt-4' : ''}`}>
              {line}
            </p>
          );
        })}
      </div>

      {annotation.type === 'audio' && (
         <div className="mt-4 flex items-center gap-2 bg-white p-2 rounded-lg border border-gray-200 shadow-sm">
            <button className="w-8 h-8 flex items-center justify-center bg-purple-600 rounded-full text-white hover:bg-purple-700">
                <svg className="w-4 h-4 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            </button>
            <div className="h-1 flex-1 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full w-1/3 bg-purple-500 rounded-full"></div>
            </div>
            <span className="text-xs font-mono text-gray-500">0:14</span>
         </div>
      )}
    </div>
  );
};

export default AnnotationPanel;