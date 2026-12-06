"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { unescapeModelText } from "@/lib/text";

const components = {
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
};

export default function Markdown({ children, className = "" }) {
  return (
    <div className={`prose-notes ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {unescapeModelText(children)}
      </ReactMarkdown>
    </div>
  );
}
