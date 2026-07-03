import React from "react";

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  if (!content) return null;

  const lines = content.split("\n");
  const renderedElements: React.ReactNode[] = [];
  let listItems: React.ReactNode[] = [];
  let listKey = 0;

  const parseInline = (text: string) => {
    // Basic bold parsing (**text**)
    const parts = text.split("**");
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        return (
          <strong key={index} className="font-bold text-emerald-900 bg-emerald-50 px-1 rounded-sm">
            {part}
          </strong>
        );
      }
      return part;
    });
  };

  const flushList = () => {
    if (listItems.length > 0) {
      renderedElements.push(
        <ul key={`ul-${listKey++}`} className="space-y-1.5 my-3">
          {listItems}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    // Check for lists
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      const contentText = trimmed.substring(2);
      listItems.push(
        <li key={`li-${index}`} className="ml-5 list-disc text-gray-700 pl-1 marker:text-emerald-500 py-0.5">
          {parseInline(contentText)}
        </li>
      );
      return;
    }

    // Flush list if any other element is encountered
    flushList();

    if (trimmed === "") {
      return;
    }

    if (trimmed.startsWith("# ")) {
      renderedElements.push(
        <h1 key={`h1-${index}`} className="text-3xl font-extrabold text-green-700 mt-8 mb-4 border-b border-green-200 pb-3 leading-tight tracking-tight">
          {parseInline(trimmed.substring(2))}
        </h1>
      );
    } else if (trimmed.startsWith("## ")) {
      renderedElements.push(
        <h2 key={`h2-${index}`} className="text-xl font-bold text-emerald-800 mt-7 mb-3 flex items-center gap-2 border-l-4 border-emerald-500 pl-3">
          {parseInline(trimmed.substring(3))}
        </h2>
      );
    } else if (trimmed.startsWith("### ")) {
      renderedElements.push(
        <h3 key={`h3-${index}`} className="text-lg font-bold text-teal-800 mt-5 mb-2">
          {parseInline(trimmed.substring(4))}
        </h3>
      );
    } else if (/^\d+\.\s+\*\*(.+?)\*\*/.test(trimmed)) {
      // Highlight pedagogical steps like "1. **Gắn kết (Engage)**" or "1. **Xác định vấn đề**"
      renderedElements.push(
        <div key={`step-${index}`} className="my-5 p-5 bg-gradient-to-r from-emerald-50 to-teal-50/30 border border-emerald-100 rounded-2xl shadow-xs">
          <p className="text-gray-800 leading-relaxed font-medium">
            {parseInline(trimmed)}
          </p>
        </div>
      );
    } else if (/^\d+\.\s+/.test(trimmed)) {
      // General list/step items
      renderedElements.push(
        <div key={`num-${index}`} className="my-3 pl-4 border-l-2 border-emerald-200 py-1">
          <p className="text-gray-700 leading-relaxed">
            {parseInline(trimmed)}
          </p>
        </div>
      );
    } else if (trimmed.startsWith("---")) {
      renderedElements.push(
        <hr key={`hr-${index}`} className="my-6 border-gray-100" />
      );
    } else {
      renderedElements.push(
        <p key={`p-${index}`} className="text-gray-700 leading-relaxed mb-4 text-[15px]">
          {parseInline(trimmed)}
        </p>
      );
    }
  });

  // Flush any remaining list at the end of content
  flushList();

  return <div className="markdown-body text-gray-800">{renderedElements}</div>;
};
