import { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Repeat,
  Shuffle,
  Heart,
  HeartOff
} from 'lucide-react';

// 定义音乐轨道类型
interface Track {
  id: number;
  title: string;
  artist: string;
  album: string;
  cover: string;
  url: string;
  duration: number; // 以秒为单位
  isFavorite: boolean;
}

const MusicPlayer = () => {
  // 示例音乐数据
  const tracks: Track[] = [
    {
      id: 1,
      title: "Morning Light",
      artist: "Acoustic Sounds",
      album: "Nature's Playlist",
      cover: "https://picsum.photos/id/1/300/300",
      url: "/music/track1.mp3", // 实际项目中替换为真实音频路径
      duration: 214,
      isFavorite: false
    },
    {
      id: 2,
      title: "Ocean Waves",
      artist: "Ambient Sounds",
      album: "Nature's Playlist",
      cover: "https://picsum.photos/id/20/300/300",
      url: "/music/track2.mp3",
      duration: 187,
      isFavorite: true
    },
    {
      id: 3,
      title: "Forest Whispers",
      artist: "Nature Sounds",
      album: "Nature's Playlist",
      cover: "https://picsum.photos/id/15/300/300",
      url: "/music/track3.mp3",
      duration: 245,
      isFavorite: false
    }
  ];

  // 状态管理
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [showVolumeControls, setShowVolumeControls] = useState(false);
  const [repeatMode, setRepeatMode] = useState<'off' | 'all' | 'one'>('off');
  const [shuffle, setShuffle] = useState(false);
  
  // 音频元素引用
  const audioRef = useRef<HTMLAudioElement>(null);
  const progressInterval = useRef<NodeJS.Timeout | null>(null);

  // 当前播放的歌曲
  const currentTrack = tracks[currentTrackIndex];

  // 格式化时间（秒 -> mm:ss）
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' + secs : secs}`;
  };

  // 播放/暂停切换
  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
        startProgressInterval();
      }
      setIsPlaying(!isPlaying);
    }
  };

  // 开始进度更新定时器
  const startProgressInterval = () => {
    if (progressInterval.current) {
      clearInterval(progressInterval.current);
    }
    
    progressInterval.current = setInterval(() => {
      if (audioRef.current) {
        const currentProgress = (audioRef.current.currentTime / audioRef.current.duration) * 100;
        setProgress(currentProgress || 0);
      }
    }, 1000);
  };

  // 切换到上一首
  const prevTrack = () => {
    const newIndex = (currentTrackIndex - 1 + tracks.length) % tracks.length;
    setCurrentTrackIndex(newIndex);
    setIsPlaying(true);
  };

  // 切换到下一首
  const nextTrack = () => {
    let newIndex;
    
    if (shuffle) {
      // 随机选择下一首（不重复当前）
      do {
        newIndex = Math.floor(Math.random() * tracks.length);
      } while (newIndex === currentTrackIndex && tracks.length > 1);
    } else {
      newIndex = (currentTrackIndex + 1) % tracks.length;
    }
    
    setCurrentTrackIndex(newIndex);
    setIsPlaying(true);
  };

  // 处理进度条变更
  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newProgress = parseFloat(e.target.value);
    setProgress(newProgress);
    
    if (audioRef.current) {
      const newTime = (newProgress / 100) * audioRef.current.duration;
      audioRef.current.currentTime = newTime;
    }
  };

  // 处理音量变更
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    
    if (audioRef.current) {
      audioRef.current.volume = newVolume / 100;
      setIsMuted(newVolume === 0);
    }
  };

  // 切换静音
  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  // 切换重复模式
  const toggleRepeat = () => {
    setRepeatMode(prev => 
      prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'
    );
  };

  // 切换收藏状态
  const toggleFavorite = () => {
    // 在实际应用中，这里应该更新你的数据源
    console.log(`Toggle favorite for ${currentTrack.title}`);
  };

  // 处理音频结束事件
  const handleAudioEnded = () => {
    if (repeatMode === 'one') {
      // 单曲循环
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
    } else {
      // 检查是否是最后一首且不是全部循环
      if (currentTrackIndex === tracks.length - 1 && repeatMode === 'off') {
        setIsPlaying(false);
        setProgress(0);
      } else {
        nextTrack();
      }
    }
  };

  // 当音频加载元数据时设置初始进度
  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setProgress(0);
      if (isPlaying) {
        audioRef.current.play();
        startProgressInterval();
      }
    }
  };

  // 清理定时器
  useEffect(() => {
    return () => {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
    };
  }, []);

  // 当切换歌曲时重置进度
  useEffect(() => {
    setProgress(0);
  }, [currentTrackIndex]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 max-w-3xl mx-auto transition-all duration-300">
      {/* 音频元素（隐藏） */}
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onEnded={handleAudioEnded}
        onLoadedMetadata={handleLoadedMetadata}
        volume={volume / 100}
        className="hidden"
      />

      {/* 专辑封面 */}
      <div className="flex justify-center mb-6">
        <div className={`relative w-48 h-48 rounded-full overflow-hidden shadow-md transition-transform duration-300 ${
          isPlaying ? 'animate-spin' : ''
        }`}>
          <img 
            src={currentTrack.cover} 
            alt={`${currentTrack.album} cover`} 
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* 歌曲信息 */}
      <div className="text-center mb-4">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white truncate">{currentTrack.title}</h2>
        <p className="text-gray-600 dark:text-gray-300">{currentTrack.artist} • {currentTrack.album}</p>
      </div>

      {/* 进度条 */}
      <div className="mb-2 px-2">
        <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400 mb-1">
          <span>{audioRef.current ? formatTime(audioRef.current.currentTime) : "0:00"}</span>
          <span>{formatTime(currentTrack.duration)}</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={progress}
          onChange={handleProgressChange}
          className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full appearance-none cursor-pointer accent-indigo-500"
        />
      </div>

      {/* 控制按钮 */}
      <div className="flex items-center justify-center gap-6 my-6">
        <button 
          onClick={toggleRepeat}
          className={`p-2 rounded-full transition-colors ${
            repeatMode !== 'off' ? 'text-indigo-500' : 'text-gray-600 dark:text-gray-300 hover:text-indigo-500 dark:hover:text-indigo-400'
          }`}
          aria-label={repeatMode === 'off' ? 'Repeat all' : repeatMode === 'all' ? 'Repeat one' : 'Repeat off'}
        >
          <Repeat size={20} />
        </button>
        
        <button 
          onClick={prevTrack}
          className="p-3 rounded-full text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          aria-label="Previous track"
        >
          <SkipBack size={24} />
        </button>
        
        <button 
          onClick={togglePlay}
          className="p-5 rounded-full bg-indigo-500 text-white hover:bg-indigo-600 transition-all shadow-md hover:shadow-lg"
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? <Pause size={28} /> : <Play size={28} />}
        </button>
        
        <button 
          onClick={nextTrack}
          className="p-3 rounded-full text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          aria-label="Next track"
        >
          <SkipForward size={24} />
        </button>
        
        <button 
          onClick={() => setShuffle(!shuffle)}
          className={`p-2 rounded-full transition-colors ${
            shuffle ? 'text-indigo-500' : 'text-gray-600 dark:text-gray-300 hover:text-indigo-500 dark:hover:text-indigo-400'
          }`}
          aria-label={shuffle ? 'Turn off shuffle' : 'Turn on shuffle'}
        >
          <Shuffle size={20} />
        </button>
      </div>

      {/* 音量控制和收藏 */}
      <div className="flex items-center justify-between px-4">
        <div className="relative group">
          <button 
            onClick={toggleMute}
            className="text-gray-600 dark:text-gray-300 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors"
            aria-label={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
          
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-32 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
            <input
              type="range"
              min="0"
              max="100"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full appearance-none cursor-pointer accent-indigo-500 pointer-events-auto"
            />
          </div>
        </div>
        
        <button 
          onClick={toggleFavorite}
          className={`text-gray-600 dark:text-gray-300 transition-colors ${
            currentTrack.isFavorite ? 'text-red-500' : 'hover:text-red-500'
          }`}
          aria-label={currentTrack.isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          {currentTrack.isFavorite ? <Heart size={20} /> : <HeartOff size={20} />}
        </button>
      </div>
    </div>
  );
};

export default MusicPlayer;
