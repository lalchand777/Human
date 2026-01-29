import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CODE_BLOCK_STYLE, INLINE_CODE_STYLE } from '../constants';

interface MarkdownRendererProps {
  content: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  return (
    <div className="prose prose-slate prose-sm max-w-none break-words leading-7">
      <ReactMarkdown 
        remarkPlugins={[remarkGfm]}
        components={{
          code({node, inline, className, children, ...props}: any) {
            return inline ? (
              <code className={INLINE_CODE_STYLE} {...props}>
                {children}
              </code>
            ) : (
              <div className={CODE_BLOCK_STYLE}>
                <code {...props}>
                  {children}
                </code>
              </div>
            )
          },
          pre({children}: any) {
            return <>{children}</>;
          },
          ul({children}: any) {
            return <ul className="list-disc pl-5 my-2 space-y-1">{children}</ul>;
          },
          ol({children}: any) {
            return <ol className="list-decimal pl-5 my-2 space-y-1">{children}</ol>;
          },
          a({children, href}: any) {
            return <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{children}</a>
          }
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;