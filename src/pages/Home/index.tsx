const features = [
  {
    icon: '\u26A1',
    title: 'Vite',
    desc: 'Lightning fast HMR and optimized builds',
  },
  {
    icon: '\uD83D\uDCE6',
    title: 'TypeScript',
    desc: 'Type-safe development out of the box',
  },
  {
    icon: '\uD83D\uDEE3\uFE0F',
    title: 'React Router',
    desc: 'File-based routing with lazy loading',
  },
  {
    icon: '\uD83C\uDFA8',
    title: 'Tailwind CSS',
    desc: 'Utility-first styling with design tokens',
  },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-[960px] px-6">
      <section className="flex flex-col items-center pb-12 pt-20 text-center">
        <div className="mb-6">
          <svg viewBox="0 0 100 100" className="h-20 w-20 drop-shadow-md animate-[float_3s_ease-in-out_infinite]">
            <defs>
              <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#646cff" />
                <stop offset="100%" stopColor="#535bf2" />
              </linearGradient>
            </defs>
            <rect x="10" y="10" width="80" height="80" rx="20" fill="url(#grad)" />
            <text
              x="50"
              y="62"
              textAnchor="middle"
              fill="white"
              fontSize="36"
              fontWeight="700"
              fontFamily="system-ui, sans-serif"
            >
              {'PPTAnalysis'.charAt(0).toUpperCase()}
            </text>
          </svg>
        </div>
        <h1 className="mb-3 text-4xl font-bold tracking-tight text-foreground">
          {'PPTAnalysis'}
        </h1>
        <p className="text-foreground-secondary">
          Edit <code className="rounded-sm bg-background-muted px-1.5 py-0.5 font-mono text-sm">src/pages/Home/index.tsx</code> to get started
        </p>
      </section>

      <section className="grid grid-cols-1 gap-4 pb-20 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((f) => (
          <div
            key={f.title}
            className="rounded-md border border-border bg-background p-6 transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="mb-3 block text-2xl">{f.icon}</span>
            <h3 className="mb-1.5 font-semibold text-foreground">{f.title}</h3>
            <p className="text-sm leading-relaxed text-foreground-secondary">{f.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
