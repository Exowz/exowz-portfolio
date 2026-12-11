import { useEffect } from 'react';
import localFont from 'next/font/local';

interface PressStartProps {
  onStart: () => void;
}

const ArrayFont = localFont({
  src: '../../../public/fonts/Array-Bold.woff2',
});

const PressStart: React.FC<PressStartProps> = ({ onStart }) => {
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      // Esc skips the whole intro (handled by the start sequence), so it doesn't start it.
      if (event.key && event.key !== 'Escape') {
        onStart();
      }
    };

    window.addEventListener('keydown', handleKeyPress);

    return () => {
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [onStart]);

  return (
    <div className={`${ArrayFont.className} flex flex-col items-center justify-center min-h-screen bg-black text-white`}>
      <button
        type="button"
        className="text-2xl cursor-pointer blink"
        onClick={onStart}
      >
        Press Start to Continue
      </button>
    </div>
  );
};

export default PressStart;