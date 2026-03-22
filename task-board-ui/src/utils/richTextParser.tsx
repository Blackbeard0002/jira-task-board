import React from "react";
import styles from "./richText.module.css";

// Helper to process small chunks of text for markdown
// Note: Figuring out the regex capturing groups for this took a lot of trial and error.
// The /(\*\*.*?\*\*...)/g pattern keeps the delimiters in the array so we can check them below.
const processTextSegments = (rawString: string, lineIndex: number) => {
  const pattern = /(\*\*.*?\*\*|\*.*?\*|`.*?`|\[.*?\]\(.*?\)|\B@\w+)/g;
  
  const parts = rawString.split(pattern);

  return parts.map((segment, i) => {
    const uniqueKey = `${lineIndex}-${i}`;

    if (segment.startsWith("**") && segment.endsWith("**")) {
      const innerText = segment.slice(2, -2);
      return <strong key={uniqueKey}>{innerText}</strong>;
    }
    
    if (segment.startsWith("*") && segment.endsWith("*")) {
      const innerText = segment.slice(1, -1);
      return <em key={uniqueKey}>{innerText}</em>;
    }
    
    if (segment.startsWith("`") && segment.endsWith("`")) {
      const codeText = segment.slice(1, -1);
      return <code key={uniqueKey} className={styles.inlineCode}>{codeText}</code>;
    }
    
    if (segment.startsWith("[") && segment.endsWith(")")) {
      const linkData = segment.match(/\[(.*?)\]\((.*?)\)/);
      if (linkData) {
        const title = linkData[1];
        const url = linkData[2];
        return (
          <a key={uniqueKey} href={url} target="_blank" rel="noopener noreferrer" className={styles.link}>
            {title}
          </a>
        );
      }
    }

    if (segment.startsWith("@")) {
      return <span key={uniqueKey} className={styles.mention}>{segment}</span>;
    }

    return <React.Fragment key={uniqueKey}>{segment}</React.Fragment>;
  });
};

export const formatCommentText = (fullText: string) => {
  const lines = fullText.split('\n');
  
  return (
    <div className={styles.richTextContainer}>
      {lines.map((line, idx) => {
        if (line.trim().startsWith("- ")) {
          const listContent = line.substring(2).trim();
          return (
            <li key={idx} className={styles.listItem}>
              {processTextSegments(listContent, idx)}
            </li>
          );
        }

        if (line.trim() === "") {
          return <br key={idx} />;
        }

        return (
          <p key={idx} className={styles.paragraph}>
            {processTextSegments(line, idx)}
          </p>
        );
      })}
    </div>
  );
};