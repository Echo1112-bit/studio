
'use client';

import { useState, useEffect } from 'react';

export const useTypewriter = (text: string, speed = 50, enabled = true) => {
  const [displayText, setDisplayText] = useState('');

  useEffect(() => {
    if (!enabled || !text) {
      setDisplayText(text || '');
      return;
    }

    setDisplayText(''); // Reset when text changes
    let i = 0;
    const typingInterval = setInterval(() => {
      if (i < text.length) {
        setDisplayText(prevText => prevText + text.charAt(i));
        i++;
      } else {
        clearInterval(typingInterval);
      }
    }, speed);

    return () => {
      clearInterval(typingInterval);
    };
  }, [text, speed, enabled]);

  return displayText;
};
