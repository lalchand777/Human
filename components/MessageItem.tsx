import React from 'react';
import { Message } from '../types';
import { Bot, User, Sparkles } from 'lucide-react';
import MarkdownRenderer from './MarkdownRenderer';

interface MessageItemProps {
  message: Message;
}

const MessageItem: React.FC<MessageItemProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-6`}>
      <div className={`flex gap-4 max-w-[85%] md:max-w-[75%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isUser ? 'bg-gray-800 text-white' : 'bg-gradient-to-tr from-blue-500 to-red-500 text-white'}`}>
          {isUser ? <User size={16} /> : <Sparkles size={16} />}
        </div>

        {/* Bubble */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          {/* Name Label */}
          <span className="text-xs text-gray-500 mb-1 px-1">
            {isUser ? 'You' : 'Universal AI'}
          </span>

          <div 
            className={`px-5 py-3.5 rounded-2xl shadow-sm text-sm ${
              isUser 
                ? 'bg-[#f0f4f9] text-gray-800 rounded-tr-sm' 
                : 'bg-white border border-gray-100 text-gray-800 rounded-tl-sm'
            }`}
          >
            {isUser ? (
              <div className="whitespace-pre-wrap leading-relaxed">{message.content}</div>
            ) : (
              <MarkdownRenderer content={message.content} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageItem;