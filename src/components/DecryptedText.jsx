import React, { useState, useEffect } from "react";

/** @param {{text: string, speed?: number, delay?: number}} props */
const DecryptedText = ({ text, speed = 40, delay = 0 }) => {
  const [displayText, setDisplayText] = useState("");
  const chars = "!<>-_\\/[]{}-=+*^?#________";

  useEffect(() => {
    let iteration = 0;
    /** @type {number | undefined} */
    let interval;

    const startTimeout = setTimeout(() => {
      interval = window.setInterval(() => {
        setDisplayText(
          text
            .split("")
            .map((letter, index) => {
              if (index < iteration) return text[index];
              return chars[Math.floor(Math.random() * chars.length)];
            })
            .join("")
        );

        if (iteration >= text.length) clearInterval(interval);
        iteration += 0.5;
      }, speed);
    }, delay);

    return () => {
      clearTimeout(startTimeout);
      clearInterval(interval);
    };
  }, [text, speed, delay]);

  return <span>{displayText}</span>;
};

export default DecryptedText;
