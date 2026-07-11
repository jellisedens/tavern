export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-2xl flex-col gap-6 px-8 py-24 text-center sm:text-left">
        <h1 className="text-4xl font-semibold tracking-tight text-black dark:text-zinc-50">
          Tavern
        </h1>
        <p className="text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          A Dungeons &amp; Dragons Dungeon Master assistant. A deterministic game
          engine — dice, HP, initiative, conditions — paired with an AI copilot
          that reads game state through tool calling.
        </p>
        <p className="text-sm text-zinc-500 dark:text-zinc-500">
          Edit <code className="font-mono">src/app/page.tsx</code> to get started.
          See <code className="font-mono">CLAUDE.md</code> for the project layout.
        </p>
      </main>
    </div>
  );
}
