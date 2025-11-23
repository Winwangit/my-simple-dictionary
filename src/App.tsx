import { useState, useEffect } from "react";
import HistoryItem from "./HistoryItem";

interface Definition {
  definition: string;
  example?: string;
}

interface Meaning {
  partOfSpeech: string;
  definitions: Definition[];
}

interface ResultType {
  word: string;
  meanings: Meaning[];
}

export default function App() {
  const [word, setWord] = useState<string>("");
  const [result, setResult] = useState<ResultType | null>(null);
  const [error, setError] = useState<string>("");
  const [history, setHistory] = useState<string[]>([]);

  // Load saved history
  useEffect(() => {
    const saved = localStorage.getItem("dictionaryHistory");
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  }, []);

  // Save history
  useEffect(() => {
    localStorage.setItem("dictionaryHistory", JSON.stringify(history));
  }, [history]);

  async function searchWord(e?: React.FormEvent) {
    e?.preventDefault();

    if (!word.trim()) {
      setError("Please enter a word.");
      return;
    }

    setError("");
    setResult(null);

    try {
      const res = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`
      );

      if (!res.ok) {
        setError("Word not found. Try another word.");
        return;
      }

      const data: ResultType[] = await res.json();
      setResult(data[0]);

      if (!history.includes(word)) {
        setHistory([word, ...history]);
      }
    } catch {
      setError("Something went wrong.");
    }
  }

  function searchFromHistory(selectedWord: string) {
    setWord(selectedWord);
    searchWord();
  }

  return (
    <div className="container">
      <h1>My Simple Dictionary</h1>

      <form onSubmit={searchWord} className="search-form">
        <input
          type="text"
          placeholder="Enter a word..."
          value={word}
          onChange={(e) => setWord(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      {error && <p className="error">{error}</p>}

      {history.length > 0 && (
        <div className="history">
          <h3>Search History</h3>
          {history.map((item, idx) => (
            <HistoryItem
              key={idx}
              word={item}
              onSelect={searchFromHistory}
            />
          ))}
        </div>
      )}

      {result && (
        <div className="result">
          <h2>{result.word}</h2>

          {result.meanings.map((m, i) => (
            <div key={i}>
              <h3>{m.partOfSpeech}</h3>
              <ul>
                {m.definitions.map((d, j) => (
                  <li key={j}>
                    {d.definition}
                    {d.example && (
                      <div className="example">Example: {d.example}</div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
