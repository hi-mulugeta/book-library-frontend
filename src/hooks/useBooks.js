// client/src/hooks/useBooks.js
import { useContext } from "react";
import { BookContext } from "../context/BookContext";

// Custom hook that components use to access book context
// Think of this as your library membership card
export const useBooks = () => {
  const context = useContext(BookContext);

  if (!context) {
    throw new Error("useBooks must be used within a BookProvider");
  }

  return context;
};
