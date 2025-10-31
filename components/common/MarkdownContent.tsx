import React from 'react';

interface MarkdownContentProps {
  content: string;
}

const applyInlineFormatting = (text: string): string => {
  // Process **bold** text
  return text.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>');
};

export const MarkdownContent: React.FC<MarkdownContentProps> = ({ content }) => {
  const renderElements = () => {
    // FIX: Changed JSX.Element to React.ReactElement to resolve "Cannot find namespace 'JSX'" error.
    const elements: React.ReactElement[] = [];
    let currentList: string[] = [];

    const flushList = (key: string) => {
      if (currentList.length > 0) {
        elements.push(
          <ul key={key} className="list-disc list-inside space-y-1 my-3 pl-2">
            {currentList.map((item, index) => (
              <li key={index} dangerouslySetInnerHTML={{ __html: item }} />
            ))}
          </ul>
        );
        currentList = [];
      }
    };

    const lines = content.split('\n');

    lines.forEach((line, index) => {
      // Handle headings like ### Heading
      if (line.trim().startsWith('### ')) {
          flushList(`ul-${index}`);
          const headingContent = line.trim().substring(4);
          const formattedHeading = applyInlineFormatting(headingContent);
          elements.push(
            <h3 key={`h3-${index}`} className="text-lg font-semibold mt-4 mb-2" dangerouslySetInnerHTML={{ __html: formattedHeading }} />
          );
          return;
      }
        
      // Handle list items like * item or - item
      if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
        const itemContent = line.trim().substring(2);
        currentList.push(applyInlineFormatting(itemContent));
      } else {
        // Not a list item, so flush any existing list
        flushList(`ul-${index}`);

        // Handle paragraphs (non-empty lines)
        if (line.trim().length > 0) {
           const formattedLine = applyInlineFormatting(line);
           elements.push(
              <p key={`p-${index}`} dangerouslySetInnerHTML={{ __html: formattedLine }} />
           );
        }
      }
    });

    // Flush any remaining list items at the end
    flushList('ul-end');

    return elements;
  };

  return <div>{renderElements()}</div>;
};
