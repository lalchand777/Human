import React from 'react';
import { ChatSession } from '../types';
import { MessageSquarePlus, MessageSquare, Settings, Menu, X, Trash2 } from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onOpenSettings: () => void;
  onDeleteSession: (id: string, e: React.MouseEvent) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  toggleSidebar,
  sessions,
  currentSessionId,
  onSelectSession,
  onNewChat,
  onOpenSettings,
  onDeleteSession
}) => {
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/30 z-20 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside 
        className={`fixed md:static inset-y-0 left-0 z-30 w-72 bg-[#f0f4f9] flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Header */}
        <div className="p-4 flex items-center justify-between">
          <button 
            onClick={toggleSidebar}
            className="md:hidden p-2 text-gray-500 hover:bg-gray-200 rounded-full"
          >
            <Menu size={20} />
          </button>
          <div className="hidden md:flex items-center gap-2 px-2 text-gray-600 font-semibold tracking-tight">
             <span className="text-xl">Universal AI</span>
          </div>
        </div>

        {/* New Chat Button */}
        <div className="px-4 mb-6">
          <button
            onClick={onNewChat}
            className="w-full flex items-center gap-3 bg-[#dfe4ea] hover:bg-[#d0d7de] text-gray-700 px-4 py-3 rounded-full transition-colors text-sm font-medium"
          >
            <MessageSquarePlus size={18} className="text-gray-600" />
            <span>New Chat</span>
          </button>
        </div>

        {/* Recent Section Title */}
        <div className="px-6 mb-2">
          <span className="text-xs font-medium text-gray-500">Recent</span>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto px-3 space-y-1">
          {sessions.length === 0 ? (
            <div className="text-center py-10 px-4">
              <p className="text-xs text-gray-400">No chat history yet.</p>
            </div>
          ) : (
            sessions.slice().reverse().map((session) => (
              <div 
                key={session.id}
                onClick={() => onSelectSession(session.id)}
                className={`group flex items-center justify-between w-full px-3 py-2 rounded-full cursor-pointer text-sm truncate transition-colors ${
                  currentSessionId === session.id 
                    ? 'bg-[#d3e3fd] text-[#001d35] font-medium' 
                    : 'text-gray-700 hover:bg-[#e2e7eb]'
                }`}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <MessageSquare size={16} className={`flex-shrink-0 ${currentSessionId === session.id ? 'text-blue-700' : 'text-gray-500'}`} />
                  <span className="truncate">{session.title}</span>
                </div>
                
                <button 
                  onClick={(e) => onDeleteSession(session.id, e)}
                  className={`p-1.5 rounded-full hover:bg-red-100 hover:text-red-600 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity ${currentSessionId === session.id ? 'opacity-100' : ''}`}
                  title="Delete chat"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer / Settings */}
        <div className="p-4 border-t border-gray-200/50">
          <button 
            onClick={onOpenSettings}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-700 hover:bg-[#e2e7eb] transition-colors text-sm"
          >
            <Settings size={18} />
            <span>Settings</span>
          </button>
          
          <div className="mt-2 px-3 text-[10px] text-gray-400 flex flex-col gap-1">
             <p>Powered by OpenRouter</p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;