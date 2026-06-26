import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Button } from './components/ui/button';
import AuthScreen from './components/AuthScreen';
import ScoreHistory from './components/ScoreHistory';
import { saveScore, type AuthUser } from './api/client';
import closedChest from './assets/treasure_closed.png';
import treasureChest from './assets/treasure_opened.png';
import skeletonChest from './assets/treasure_opened_skeleton.png';
import keyImage from './assets/key.png';

interface Box {
  id: number;
  isOpen: boolean;
  hasTreasure: boolean;
}

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [score, setScore] = useState(0);
  const [gameEnded, setGameEnded] = useState(false);
  const [scoreSaved, setScoreSaved] = useState(false);
  const [scoreRefreshKey, setScoreRefreshKey] = useState(0);
  const scoreSavedRef = useRef(false);

  // Restore session from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    if (token && username) {
      setUser({ token, username });
    }
  }, []);

  // Initialize game when session starts
  useEffect(() => {
    if (user || isGuest) initializeGame();
  }, [user, isGuest]);

  // Auto-save score when game ends and user is logged in
  useEffect(() => {
    if (gameEnded && user && !scoreSavedRef.current) {
      scoreSavedRef.current = true;
      saveScore(score)
        .then(() => {
          setScoreSaved(true);
          setScoreRefreshKey(k => k + 1);
        })
        .catch(console.error);
    }
  }, [gameEnded, user, score]);

  const initializeGame = () => {
    const treasureIndex = Math.floor(Math.random() * 3);
    setBoxes(
      Array.from({ length: 3 }, (_, i) => ({
        id: i,
        isOpen: false,
        hasTreasure: i === treasureIndex,
      }))
    );
    setScore(0);
    setGameEnded(false);
    setScoreSaved(false);
    scoreSavedRef.current = false;
  };

  const openBox = (boxId: number) => {
    if (gameEnded) return;
    setBoxes(prevBoxes => {
      const updated = prevBoxes.map(box => {
        if (box.id === boxId && !box.isOpen) {
          const newScore = box.hasTreasure ? score + 150 : score - 50;
          setScore(newScore);
          return { ...box, isOpen: true };
        }
        return box;
      });
      const treasureFound = updated.some(b => b.isOpen && b.hasTreasure);
      const allOpened = updated.every(b => b.isOpen);
      if (treasureFound || allOpened) setGameEnded(true);
      return updated;
    });
  };

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setUser(null);
    setIsGuest(false);
    setBoxes([]);
    setScore(0);
    setGameEnded(false);
  };

  const handleLogin = (authUser: AuthUser) => setUser(authUser);
  const handleGuest = () => setIsGuest(true);

  const gameActive = user !== null || isGuest;

  // — Landing / Auth screen —
  if (!gameActive) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex flex-col items-center justify-center p-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl mb-2 text-amber-900">🏴‍☠️ Treasure Hunt Game 🏴‍☠️</h1>
          <p className="text-amber-700 text-sm">💰 Treasure: +$150 | 💀 Skeleton: -$50</p>
        </div>
        <AuthScreen onLogin={handleLogin} onGuest={handleGuest} />
      </div>
    );
  }

  // — Game screen —
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex flex-col items-center justify-center p-8">
      {/* Header */}
      <div className="w-full max-w-2xl flex items-center justify-between mb-6">
        <h1 className="text-3xl text-amber-900">🏴‍☠️ Treasure Hunt Game</h1>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="text-amber-700 text-sm">👤 {user.username}</span>
              <Button
                variant="outline"
                className="text-xs border-amber-400 text-amber-700 hover:bg-amber-100 py-1 px-3"
                onClick={handleSignOut}
              >
                Sign Out
              </Button>
            </>
          ) : (
            <span className="text-amber-600 text-sm italic">Playing as guest</span>
          )}
        </div>
      </div>

      <p className="text-amber-700 text-sm mb-2">Click on the treasure chests to discover what's inside!</p>
      <p className="text-amber-600 text-xs mb-6">💰 Treasure: +$150 | 💀 Skeleton: -$50</p>

      {/* Score display */}
      <div className="mb-8">
        <div className="text-2xl text-center p-4 bg-amber-200/80 backdrop-blur-sm rounded-lg shadow-lg border-2 border-amber-400">
          <span className="text-amber-900">Current Score: </span>
          <span className={score >= 0 ? 'text-green-600' : 'text-red-600'}>${score}</span>
          {gameEnded && (
            <motion.span
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className={`ml-3 font-bold ${score > 0 ? 'text-green-600' : score < 0 ? 'text-red-600' : 'text-amber-700'}`}
            >
              — {score > 0 ? 'WIN' : score < 0 ? 'LOSE' : 'TIE'}
            </motion.span>
          )}
        </div>
      </div>

      {/* Chests */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        {boxes.map(box => (
          <motion.div
            key={box.id}
            className="flex flex-col items-center"
            style={{ cursor: box.isOpen ? 'default' : `url(${keyImage}) 12 12, pointer` }}
            whileHover={{ scale: box.isOpen ? 1 : 1.05 }}
            whileTap={{ scale: box.isOpen ? 1 : 0.95 }}
            onClick={() => openBox(box.id)}
          >
            <motion.div
              initial={{ rotateY: 0 }}
              animate={{ rotateY: box.isOpen ? 180 : 0, scale: box.isOpen ? 1.1 : 1 }}
              transition={{ duration: 0.6, ease: 'easeInOut' }}
              className="relative"
            >
              <img
                src={box.isOpen ? (box.hasTreasure ? treasureChest : skeletonChest) : closedChest}
                alt={box.isOpen ? (box.hasTreasure ? 'Treasure!' : 'Skeleton!') : 'Treasure Chest'}
                className="w-48 h-48 object-contain drop-shadow-lg"
              />
              {box.isOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                  className="absolute -top-8 left-1/2 transform -translate-x-1/2"
                >
                  {box.hasTreasure ? (
                    <div className="text-2xl animate-bounce">✨💰✨</div>
                  ) : (
                    <div className="text-2xl animate-pulse">💀👻💀</div>
                  )}
                </motion.div>
              )}
            </motion.div>

            <div className="mt-4 text-center">
              {box.isOpen ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4, duration: 0.3 }}
                  className={`text-lg p-2 rounded-lg ${
                    box.hasTreasure
                      ? 'bg-green-100 text-green-800 border border-green-300'
                      : 'bg-red-100 text-red-800 border border-red-300'
                  }`}
                >
                  {box.hasTreasure ? '+$150' : '-$50'}
                </motion.div>
              ) : (
                <div className="text-amber-700 p-2">Click to open!</div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Game over panel */}
      {gameEnded && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <div className="mb-4 p-6 bg-amber-200/80 backdrop-blur-sm rounded-xl shadow-lg border-2 border-amber-400">
            <h2 className="text-2xl mb-2 text-amber-900">Game Over!</h2>
            <p className="text-lg text-amber-800">
              Final Score:{' '}
              <span className={score >= 0 ? 'text-green-600' : 'text-red-600'}>${score}</span>
            </p>
            <p className="text-sm text-amber-600 mt-2">
              {boxes.some(b => b.isOpen && b.hasTreasure)
                ? 'Treasure found! Well done, treasure hunter! 🎉'
                : 'No treasure found this time! Better luck next time! 💀'}
            </p>
            {user && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: scoreSaved ? 1 : 0 }}
                className="text-xs text-green-600 mt-2"
              >
                ✓ Score saved to your history
              </motion.p>
            )}
          </div>
          <Button
            onClick={initializeGame}
            className="text-lg px-8 py-4 bg-amber-600 hover:bg-amber-700 text-white"
          >
            Play Again
          </Button>
        </motion.div>
      )}

      {/* Score history — only for logged-in users */}
      {user && (
        <div className="w-full max-w-sm">
          <ScoreHistory refreshKey={scoreRefreshKey} />
        </div>
      )}
    </div>
  );
}
