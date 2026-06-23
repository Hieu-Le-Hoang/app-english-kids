import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, Star, Trophy, ArrowLeft, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Animal {
  id: string;
  name: string;
  emoji: string;
  sound: string;
}

const ANIMALS: Animal[] = [
  { id: '1', name: 'Lion', emoji: '🦁', sound: 'Roar!' },
  { id: '2', name: 'Elephant', emoji: '🐘', sound: 'Trumpet!' },
  { id: '3', name: 'Monkey', emoji: '🐒', sound: 'Oo-oo-aa-aa!' },
  { id: '4', name: 'Giraffe', emoji: '🦒', sound: 'Munch!' },
  { id: '5', name: 'Zebra', emoji: '🦓', sound: 'Neigh!' },
  { id: '6', name: 'Tiger', emoji: '🐯', sound: 'Grrr!' },
];

export default function AnimalGame() {
  const [pairs, setPairs] = useState<{ words: string[], emojis: string[] }>([]);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [selectedEmoji, setSelectedEmoji] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<'playing' | 'won'>('playing');

  useEffect(() => {
    initGame();
  }, []);

  const initGame = () => {
    const shuffledAnimals = [...ANIMALS].sort(() => Math.random() - 0.5).slice(0, 4);
    setPairs({
      words: shuffledAnimals.map(a => a.name).sort(() => Math.random() - 0.5),
      emojis: shuffledAnimals.map(a => a.emoji).sort(() => Math.random() - 0.5)
    });
    setMatched([]);
    setSelectedWord(null);
    setSelectedEmoji(null);
    setScore(0);
    setGameState('playing');
  };

  const handleWordClick = (word: string) => {
    if (matched.includes(word)) return;
    setSelectedWord(word);
    speak(word);
  };

  const handleEmojiClick = (emoji: string) => {
    if (matched.some(m => ANIMALS.find(a => a.emoji === emoji)?.name === m)) return;
    setSelectedEmoji(emoji);
  };

  useEffect(() => {
    if (selectedWord && selectedEmoji) {
      const correctAnimal = ANIMALS.find(a => a.name === selectedWord && a.emoji === selectedEmoji);
      if (correctAnimal) {
        setMatched(prev => [...prev, selectedWord]);
        setScore(prev => prev + 10);
        setSelectedWord(null);
        setSelectedEmoji(null);
        
        if (matched.length + 1 === 4) {
          setGameState('won');
          confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
        }
      } else {
        setTimeout(() => {
          setSelectedWord(null);
          setSelectedEmoji(null);
        }, 500);
      }
    }
  }, [selectedWord, selectedEmoji]);

  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.8;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="min-h-screen bg-yellow-100 p-4 font-comic flex flex-col items-center">
      <header className="w-full max-w-md flex justify-between items-center mb-8 bg-white p-4 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2">
          <Star className="text-yellow-500 fill-yellow-500" />
          <span className="text-xl font-bold text-orange-600">{score}</span>
        </div>
        <h1 className="text-2xl font-black text-orange-500 uppercase tracking-wide">Animal Match!</h1>
        <button onClick={initGame} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <RotateCcw className="text-gray-500" />
        </button>
      </header>

      <div className="w-full max-w-md grid grid-cols-2 gap-4">
        <div className="space-y-4">
          {pairs.words.map(word => (
            <motion.button
              key={word}
              whileTap={{ scale: 0.9 }}
              onClick={() => handleWordClick(word)}
              className={`w-full p-6 rounded-2xl text-2xl font-bold shadow-md transition-all ${
                matched.includes(word) 
                  ? 'bg-green-400 text-white opacity-50' 
                  : selectedWord === word ? 'bg-blue-400 text-white scale-105' : 'bg-white text-orange-600 hover:bg-orange-50'
              }`}
            >
              {word}
            </motion.button>
          ))}
        </div>
        <div className="space-y-4">
          {pairs.emojis.map(emoji => (
            <motion.button
              key={emoji}
              whileTap={{ scale: 0.9 }}
              onClick={() => handleEmojiClick(emoji)}
              className={`w-full p-6 rounded-2xl text-5xl shadow-md transition-all ${
                matched.some(m => ANIMALS.find(a => a.emoji === emoji)?.name === m)
                  ? 'bg-green-400 opacity-50' 
                  : selectedEmoji === emoji ? 'bg-blue-400 scale-105' : 'bg-white hover:bg-orange-50'
              }`}
            >
              {emoji}
            </motion.button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {gameState === 'won' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed inset-0 bg-white/90 flex flex-col items-center justify-center p-6 z-50"
          >
            <Trophy className="w-24 h-24 text-yellow-500 mb-4 animate-bounce" />
            <h2 className="text-4xl font-black text-orange-600 mb-2">AMAZING!</h2>
            <p className="text-xl text-gray-600 mb-8 text-center">You found all the animals!</p>
            <button 
              onClick={initGame}
              className="px-8 py-4 bg-orange-500 text-white rounded-full text-2xl font-bold shadow-lg hover:bg-orange-600 transition-transform hover:scale-110 active:scale-95"
            >
              Play Again!
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
