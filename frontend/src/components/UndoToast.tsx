import { useEffect, useState } from 'react';

interface UndoToastProps {
  message: string;
  onUndo: () => void;
  onExpire: () => void;
  duration?: number;
}

function UndoToast({ message, onUndo, onExpire, duration = 5000 }: UndoToastProps) {
  const [remaining, setRemaining] = useState(duration);

  useEffect(() => {
    const expireTimer = setTimeout(onExpire, duration);
    const tickTimer = setInterval(() => setRemaining((r) => r - 100), 100);
    return () => {
      clearTimeout(expireTimer);
      clearInterval(tickTimer);
    };
  }, []);

  const progress = (remaining / duration) * 100;

  return (
    <div className="undo-toast">
      <span>{message}</span>
      <button className="undo-toast-btn" onClick={onUndo}>Undo</button>
      <div className="undo-toast-bar" style={{ width: `${progress}%` }} />
    </div>
  );
}

export default UndoToast;

