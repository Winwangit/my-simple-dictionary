interface HistoryItemProps {
    word: string;
    onSelect: (word: string) =>void;
}

export default function HistoryItem({word, onSelect}: HistoryItemProps){
    return(
        <button className="history-item" onClick={() => onSelect(word)}>
            {word}
        </button>
    );
}