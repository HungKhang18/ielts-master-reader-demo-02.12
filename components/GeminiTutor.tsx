import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Mic, Send, Sparkles, AlertCircle } from 'lucide-react';

interface GeminiTutorProps {
  question: string;
}

const GeminiTutor: React.FC<GeminiTutorProps> = ({ question }) => {
  const [response, setResponse] = useState('');
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePractice = async () => {
    if (!response.trim()) return;
    
    setLoading(true);
    setError('');
    
    try {
      const apiKey = process.env.API_KEY;
      if (!apiKey) {
        throw new Error("API Key not found");
      }

      const ai = new GoogleGenAI({ apiKey });
      
      const prompt = `
        Act as an IELTS Speaking Examiner. The student is answering the Part 1 question: "${question}".
        
        The student's answer is: "${response}"
        
        Please provide a concise critique (max 100 words) focusing on:
        1. Vocabulary usage (did they use advanced collocations?)
        2. Grammar accuracy.
        3. A suggested improved version of their answer that sounds more natural and higher-band.
        
        Format the output with Markdown.
      `;

      const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      setFeedback(result.text || "Could not generate feedback.");
    } catch (err: any) {
      console.error(err);
      setError("Failed to get AI feedback. Please check your API key.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-4 bg-blue-50 border border-blue-100 rounded-lg p-4">
      <div className="flex items-center gap-2 mb-2 text-blue-800 font-semibold">
        <Sparkles className="w-5 h-5" />
        <h3>AI Speaking Partner</h3>
      </div>
      <p className="text-sm text-blue-600 mb-3">
        Type your answer to: <strong>"{question}"</strong>
      </p>

      <textarea
        className="w-full p-3 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none mb-3"
        rows={3}
        placeholder="Type your answer here..."
        value={response}
        onChange={(e) => setResponse(e.target.value)}
      />

      <div className="flex justify-between items-center">
        <button className="p-2 text-gray-500 hover:text-gray-700 cursor-not-allowed" title="Voice input coming soon">
            <Mic className="w-5 h-5" />
        </button>
        <button 
          onClick={handlePractice}
          disabled={loading || !response.trim()}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-white text-sm font-medium transition-colors ${
            loading || !response.trim() ? 'bg-blue-300' : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          {loading ? 'Analyzing...' : 'Get Feedback'}
          <Send className="w-4 h-4" />
        </button>
      </div>

      {error && (
        <div className="mt-3 flex items-center gap-2 text-red-600 text-sm">
           <AlertCircle className="w-4 h-4" />
           {error}
        </div>
      )}

      {feedback && (
        <div className="mt-4 pt-4 border-t border-blue-200">
           <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Examiner Feedback</h4>
           <div className="prose prose-sm prose-blue max-w-none text-gray-800">
             {feedback.split('\n').map((line, i) => (
                <p key={i} className="mb-1">{line}</p>
             ))}
           </div>
        </div>
      )}
    </div>
  );
};

export default GeminiTutor;
