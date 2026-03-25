import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Button } from './components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './components/ui/table';
import closedChest from './assets/treasure_closed.png';
import treasureChest from './assets/treasure_opened.png';
import skeletonChest from './assets/treasure_opened_skeleton.png';
import keyIcon from './assets/key.png';
import chestOpenSound from './audios/chest_open.mp3';
import evilLaughSound from './audios/chest_open_with_evil_laugh.mp3';
import { useAuth } from './context/AuthContext';
import AuthModal from './components/AuthModal';

const API = 'http://localhost:3001';

interface Box {
  id: number;
  isOpen: boolean;
  hasTreasure: boolean;
}

interface ScoreRecord {
  id: number;
  score: number;
  treasure_found: number;
  played_at: string;
}

export default function App() {
  const { user, token, isGuest, signOut } = useAuth();
  const showModal = !user && !isGuest;

  const [boxes, setBoxes] = useState<Box[]>([]);
  const [score, setScore] = useState(0);
  const [gameEnded, setGameEnded] = useState(false);
  const [scoreHistory, setScoreHistory] = useState<ScoreRecord[]>([]);
  const [scoreSaved, setScoreSaved] = useState(false);

  const initializeGame = () => {
    const treasureBoxIndex = Math.floor(Math.random() * 3);
    const newBoxes: Box[] = Array.from({ length: 3 }, (_, index) => ({
      id: index,
      isOpen: false,
      hasTreasure: index === treasureBoxIndex,
    }));
    setBoxes(newBoxes);
    setScore(0);
    setGameEnded(false);
    setScoreHistory([]);
    setScoreSaved(false);
  };

  useEffect(() => {
    initializeGame();
  }, []);

  // When game ends, save score and fetch history (authenticated users only)
  useEffect(() => {
    if (!gameEnded || !user || !token || scoreSaved) return;

    const treasureFound = boxes.some((b) => b.isOpen && b.hasTreasure);

    // Save score (fire-and-forget)
    fetch(`${API}/api/scores`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ score, treasureFound }),
    })
      .then(() => setScoreSaved(true))
      .catch(console.error);

    // Fetch history
    fetch(`${API}/api/scores`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data: ScoreRecord[]) => setScoreHistory(data))
      .catch(console.error);
  }, [gameEnded]);

  const openBox = (boxId: number) => {
    if (gameEnded) return;

    const box = boxes.find((b) => b.id === boxId);
    if (box && !box.isOpen) {
      new Audio(box.hasTreasure ? chestOpenSound : evilLaughSound).play();
    }

    setBoxes((prevBoxes) => {
      const updatedBoxes = prevBoxes.map((box) => {
        if (box.id === boxId && !box.isOpen) {
          const newScore = box.hasTreasure ? score + 150 : score - 50;
          setScore(newScore);
          return { ...box, isOpen: true };
        }
        return box;
      });

      const treasureFound = updatedBoxes.some((box) => box.isOpen && box.hasTreasure);
      const allOpened = updatedBoxes.every((box) => box.isOpen);
      if (treasureFound || allOpened) {
        setGameEnded(true);
      }

      return updatedBoxes;
    });
  };

  const handleSignOut = async () => {
    await signOut();
    initializeGame();
  };

  return (
    <>
      <AuthModal open={showModal} />

      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex flex-col items-center justify-center p-8">
        {/* Top bar */}
        <div className="w-full max-w-2xl flex justify-between items-center mb-4">
          <div />
          {user ? (
            <div className="flex items-center gap-2">
              <span className="text-amber-800 bg-amber-200 px-3 py-1 rounded-full text-sm border border-amber-400">
                👤 {user.username}
              </span>
              <Button
                variant="outline"
                size="sm"
                className="border-amber-400 text-amber-800 hover:bg-amber-200"
                onClick={handleSignOut}
              >
                登出
              </Button>
            </div>
          ) : isGuest ? (
            <span className="text-amber-700 bg-amber-100 px-3 py-1 rounded-full text-sm border border-amber-300">
              🎭 訪客
            </span>
          ) : null}
        </div>

        <div className="text-center mb-8">
          <h1 className="text-4xl mb-4 text-amber-900">🏴‍☠️ 尋寶遊戲 🏴‍☠️</h1>
          <p className="text-amber-800 mb-4">
            點擊寶箱，探索裡面藏著什麼！
          </p>
          <p className="text-amber-700 text-sm">
            💰 寶藏：+$150 | 💀 骷髏：-$50
          </p>
        </div>

        <div className="mb-8 flex items-center gap-4">
          <div className="text-2xl text-center p-4 bg-amber-200/80 backdrop-blur-sm rounded-lg shadow-lg border-2 border-amber-400">
            <span className="text-amber-900">目前分數：</span>
            <span className={`${score >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ${score}
            </span>
          </div>
          <motion.div
            key={score}
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
            className={`text-xl font-bold px-5 py-3 rounded-full border-2 shadow-lg ${
              score > 0
                ? 'bg-green-100 text-green-700 border-green-400'
                : score === 0
                ? 'bg-yellow-100 text-yellow-700 border-yellow-400'
                : 'bg-red-100 text-red-700 border-red-400'
            }`}
          >
            {score > 0 ? '🏆 勝利' : score === 0 ? '🤝 平局' : '💀 失敗'}
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {boxes.map((box) => (
            <motion.div
              key={box.id}
              className="flex flex-col items-center"
              style={{ cursor: box.isOpen ? 'default' : `url(${keyIcon}) 16 16, pointer` }}
              whileHover={{ scale: box.isOpen ? 1 : 1.05 }}
              whileTap={{ scale: box.isOpen ? 1 : 0.95 }}
              onClick={() => openBox(box.id)}
            >
              <motion.div
                initial={{ rotateY: 0 }}
                animate={{
                  rotateY: box.isOpen ? 180 : 0,
                  scale: box.isOpen ? 1.1 : 1,
                }}
                transition={{
                  duration: 0.6,
                  ease: 'easeInOut',
                }}
                className="relative"
              >
                <img
                  src={
                    box.isOpen
                      ? box.hasTreasure
                        ? treasureChest
                        : skeletonChest
                      : closedChest
                  }
                  alt={
                    box.isOpen
                      ? box.hasTreasure
                        ? '寶藏！'
                        : '骷髏！'
                      : '寶箱'
                  }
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
                  <div className="text-amber-700 p-2">點擊開啟！</div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {gameEnded && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center w-full max-w-2xl"
          >
            <div className="mb-4 p-6 bg-amber-200/80 backdrop-blur-sm rounded-xl shadow-lg border-2 border-amber-400">
              <h2 className="text-2xl mb-2 text-amber-900">遊戲結束！</h2>
              <p className="text-lg text-amber-800">
                最終分數：{' '}
                <span className={`${score >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${score}
                </span>
              </p>
              <p className="text-sm text-amber-600 mt-2">
                {boxes.some((box) => box.isOpen && box.hasTreasure)
                  ? '找到寶藏了！幹得好，尋寶勇士！🎉'
                  : '這次沒找到寶藏！下次再接再厲！💀'}
              </p>
            </div>

            {/* Score history for authenticated users */}
            {user && scoreHistory.length > 0 && (
              <div className="mb-4 bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border-2 border-amber-300 p-4">
                <h3 className="text-lg font-semibold text-amber-900 mb-3">📜 歷史分數</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-amber-800">#</TableHead>
                      <TableHead className="text-amber-800">分數</TableHead>
                      <TableHead className="text-amber-800">結果</TableHead>
                      <TableHead className="text-amber-800">遊玩時間</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {scoreHistory.map((record, idx) => (
                      <TableRow key={record.id}>
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell>
                          <span className={record.score >= 0 ? 'text-green-600' : 'text-red-600'}>
                            ${record.score}
                          </span>
                        </TableCell>
                        <TableCell>
                          {record.treasure_found ? '💰 找到' : '💀 未找到'}
                        </TableCell>
                        <TableCell className="text-xs text-gray-500">
                          {new Date(record.played_at).toLocaleString('zh-TW')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            <Button
              onClick={initializeGame}
              className="text-lg px-8 py-4 bg-amber-600 hover:bg-amber-700 text-white"
            >
              再玩一次
            </Button>
          </motion.div>
        )}
      </div>
    </>
  );
}
