import { useEffect, useState } from "react";

export function useTypingEffect(
  words = [],
  { typingSpeed = 85, deletingSpeed = 45, pauseMs = 1500 } = {}
) {
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const safeWords = words.length > 0 ? words : ["Python Developer"];

  useEffect(() => {
    const currentWord = safeWords[wordIndex % safeWords.length];
    let timeoutId;

    if (!isDeleting && text === currentWord) {
      timeoutId = setTimeout(() => setIsDeleting(true), pauseMs);
    } else if (isDeleting && text === "") {
      setIsDeleting(false);
      setWordIndex((prev) => (prev + 1) % safeWords.length);
    } else {
      const nextText = isDeleting
        ? currentWord.slice(0, text.length - 1)
        : currentWord.slice(0, text.length + 1);
      timeoutId = setTimeout(
        () => setText(nextText),
        isDeleting ? deletingSpeed : typingSpeed
      );
    }

    return () => clearTimeout(timeoutId);
  }, [text, isDeleting, wordIndex, safeWords, typingSpeed, deletingSpeed, pauseMs]);

  return text;
}
