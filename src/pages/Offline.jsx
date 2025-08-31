export default function Offline() {
  return (
    <main className="min-h-screen grid place-items-center bg-zinc-900 text-white">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold">You are offline ⚠️</h1>
        <p className="text-zinc-400">
          It looks like your connection dropped. Don’t worry—you can still browse some cached content.
        </p>
      </div>
    </main>
  );
}
