import MusicPlayer from '@/components/MusicPlayer';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-center text-gray-800 dark:text-white mb-10">
          Next.js Music Player
        </h1>
        <MusicPlayer />
      </div>
    </main>
  );
}
