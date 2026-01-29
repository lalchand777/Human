import React, { useState, useEffect, useRef } from 'react';
import { Menu, Send, StopCircle, Sparkles, ArrowUp } from 'lucide-react';
import Sidebar from './components/Sidebar';
import SettingsModal from './components/SettingsModal';
import MessageItem from './components/MessageItem';
import { sendMessageToOpenRouter } from './services/llm';
import { Message, ChatSession, AppSettings, UIState } from './types';
import { DEFAULT_MODEL, INITIAL_SETTINGS, STORAGE_KEYS } from './constants';
import { v4 as uuidv4 } from 'uuid';

const App: React.FC = () => {
  // --- State ---
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [settings, setSettings] = useState<AppSettings>(INITIAL_SETTINGS);
  
  const [input, setInput] = useState('');
  const [uiState, setUiState] = useState<UIState>(UIState.IDLE);
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  // --- Helpers ---
  const currentSession = sessions.find(s => s.id === currentSessionId);
  const currentMessages = currentSession?.messages || [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // --- Effects ---

  // Load data from local storage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    const savedHistory = localStorage.getItem(STORAGE_KEYS.HISTORY);
    const lastSessionId = localStorage.getItem(STORAGE_KEYS.CURRENT_SESSION_ID);

    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
    
    if (savedHistory) {
      const parsedHistory = JSON.parse(savedHistory);
      setSessions(parsedHistory);
      
      // Restore last session or create new one if history exists but no ID saved
      if (parsedHistory.length > 0) {
        if (lastSessionId && parsedHistory.some((s: ChatSession) => s.id === lastSessionId)) {
          setCurrentSessionId(lastSessionId);
        } else {
          setCurrentSessionId(parsedHistory[parsedHistory.length - 1].id);
        }
      } else {
        createNewSession();
      }
    } else {
      createNewSession();
    }
    
    // Check if API key is missing to prompt user
    if (!savedSettings || !JSON.parse(savedSettings).apiKey) {
      setIsSettingsOpen(true);
    }
  }, []);

  // Save to local storage whenever state changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    if (currentSessionId) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_SESSION_ID, currentSessionId);
    }
  }, [currentSessionId]);

  useEffect(() => {
    scrollToBottom();
  }, [currentMessages, uiState]);

  // Resize text area
  useEffect(() => {
    if (textAreaRef.current) {
      textAreaRef.current.style.height = 'auto';
      textAreaRef.current.style.height = `${Math.min(textAreaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  // --- Handlers ---

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: uuidv4(),
      title: 'New Chat',
      messages: [],
      createdAt: Date.now()
    };
    setSessions(prev => [...prev, newSession]);
    setCurrentSessionId(newSession.id);
    setUiState(UIState.IDLE);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
    
    // Focus input after creating new chat
    setTimeout(() => textAreaRef.current?.focus(), 100);
  };

  const deleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newSessions = sessions.filter(s => s.id !== id);
    setSessions(newSessions);
    
    if (currentSessionId === id) {
      if (newSessions.length > 0) {
        setCurrentSessionId(newSessions[newSessions.length - 1].id);
      } else {
        createNewSession();
      }
    }
  };

  const updateSessionTitle = (sessionId: string, firstMessage: string) => {
    setSessions(prev => prev.map(s => {
      if (s.id === sessionId && s.title === 'New Chat') {
        return {
          ...s,
          title: firstMessage.slice(0, 30) + (firstMessage.length > 30 ? '...' : '')
        };
      }
      return s;
    }));
  };

  const handleSendMessage = async () => {
    if (!input.trim() || !currentSessionId || uiState === UIState.LOADING) return;

    if (!settings.apiKey) {
      setIsSettingsOpen(true);
      return;
    }

    const userMessageText = input.trim();
    setInput('');
    if (textAreaRef.current) textAreaRef.current.style.height = 'auto';

    const userMessage: Message = {
      id: uuidv4(),
      role: 'user',
      content: userMessageText,
      timestamp: Date.now()
    };

    // Update state with user message
    setSessions(prev => prev.map(s => {
      if (s.id === currentSessionId) {
        return { ...s, messages: [...s.messages, userMessage] };
      }
      return s;
    }));

    // Generate title if it's the first message
    updateSessionTitle(currentSessionId, userMessageText);

    setUiState(UIState.LOADING);

    try {
      // Prepare context for API
      const sessionMessages = sessions.find(s => s.id === currentSessionId)?.messages || [];
      const contextMessages = [...sessionMessages, userMessage];

      const aiResponseText = await sendMessageToOpenRouter(
        contextMessages,
        settings.apiKey,
        settings.model
      );

      const aiMessage: Message = {
        id: uuidv4(),
        role: 'assistant',
        content: aiResponseText,
        timestamp: Date.now()
      };

      setSessions(prev => prev.map(s => {
        if (s.id === currentSessionId) {
          return { ...s, messages: [...s.messages, aiMessage] };
        }
        return s;
      }));
      setUiState(UIState.IDLE);
    } catch (error: any) {
      console.error(error);
      const errorMessage: Message = {
        id: uuidv4(),
        role: 'assistant',
        content: `**Error:** ${error.message || "Failed to connect to OpenRouter."}`,
        timestamp: Date.now()
      };
      setSessions(prev => prev.map(s => {
        if (s.id === currentSessionId) {
          return { ...s, messages: [...s.messages, errorMessage] };
        }
        return s;
      }));
      setUiState(UIState.ERROR);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      {/* Sidebar */}
      <Sidebar 
        isOpen={isSidebarOpen}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={(id) => {
          setCurrentSessionId(id);
          if (window.innerWidth < 768) setIsSidebarOpen(false);
        }}
        onNewChat={createNewSession}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onDeleteSession={deleteSession}
      />

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col relative w-full h-full max-w-full">
        {/* Mobile Header */}
        <header className="h-14 flex items-center px-4 md:hidden border-b border-gray-100 flex-shrink-0 bg-white z-10">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full"
          >
            <Menu size={24} />
          </button>
          <span className="ml-2 font-medium text-gray-700">Universal AI</span>
        </header>

        {/* Chat Scroll Area */}
        <div className="flex-1 overflow-y-auto w-full">
          <div className="max-w-3xl mx-auto w-full px-4 pt-6 pb-24 md:pt-10 md:pb-32">
            
            {/* Empty State / Welcome Screen */}
            {currentMessages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4 animate-fade-in">
                <div className="mb-6 p-4 bg-gradient-to-tr from-blue-100 to-indigo-100 rounded-full">
                   <Sparkles className="w-10 h-10 text-blue-600" />
                </div>
                <h1 className="text-3xl md:text-4xl font-medium text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 mb-3">
                  Hello, Human.
                </h1>
                <p className="text-gray-500 text-lg max-w-md">
                  I'm ready to help you with code, writing, analysis, and more. 
                  Just ensure your OpenRouter API key is set.
                </p>
                
                {!settings.apiKey && (
                  <button 
                    onClick={() => setIsSettingsOpen(true)}
                    className="mt-8 px-6 py-2.5 bg-gray-900 text-white rounded-full font-medium text-sm hover:bg-gray-800 transition-all shadow-lg hover:shadow-xl"
                  >
                    Set API Key
                  </button>
                )}
              </div>
            )}

            {/* Messages */}
            {currentMessages.map(msg => (
              <MessageItem key={msg.id} message={msg} />
            ))}

            {/* Loading Indicator */}
            {uiState === UIState.LOADING && (
              <div className="flex w-full justify-start mb-6">
                <div className="flex gap-4 max-w-[85%]">
                   <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-red-500 text-white flex items-center justify-center animate-pulse">
                      <Sparkles size={16} />
                   </div>
                   <div className="flex items-center">
                     <div className="flex space-x-1.5 p-2">
                       <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                       <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                       <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                     </div>
                     <span className="text-xs text-gray-400 font-medium ml-2 animate-pulse">Thinking...</span>
                   </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md px-4 py-4 md:py-6 border-t border-transparent md:border-none z-10">
          <div className="max-w-3xl mx-auto relative bg-[#f0f4f9] rounded-[24px] border border-transparent focus-within:bg-white focus-within:border-gray-200 focus-within:shadow-md transition-all duration-200">
            <textarea
              ref={textAreaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything..."
              rows={1}
              className="w-full bg-transparent px-6 py-4 pr-14 outline-none text-gray-800 resize-none max-h-[200px] overflow-y-auto rounded-[24px]"
              style={{ minHeight: '56px' }}
            />
            
            <div className="absolute right-2 bottom-2">
               {uiState === UIState.LOADING ? (
                 <button className="p-2 bg-gray-200 text-gray-400 rounded-full cursor-not-allowed">
                   <StopCircle size={20} />
                 </button>
               ) : (
                 <button 
                  onClick={handleSendMessage}
                  disabled={!input.trim()}
                  className={`p-2 rounded-full transition-all ${
                    input.trim() 
                    ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm' 
                    : 'bg-transparent text-gray-400 hover:bg-gray-200'
                  }`}
                >
                  {input.trim() ? <ArrowUp size={20} /> : <Send size={20} />}
                 </button>
               )}
            </div>
          </div>
          <div className="text-center mt-2">
            <p className="text-[10px] text-gray-400">
              Universal AI can make mistakes. Check important info.
            </p>
          </div>
        </div>
      </main>

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSave={(newSettings) => setSettings(newSettings)}
      />
    </div>
  );
};

export default App;