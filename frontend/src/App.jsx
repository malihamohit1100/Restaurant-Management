
function App() {
  return (
    <main className="min-h-screen bg-ivory px-6 py-16">
      <div className="mx-auto max-w-5xl">
        <div className="rounded-2xl bg-forest p-10 text-white shadow-xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-terracotta">
            Restaurant Management System
          </p>

          <h1 className="mb-4 text-4xl font-bold md:text-5xl">
            Frontend is ready.
          </h1>

          <p className="max-w-2xl leading-7 text-white/80">
            React, Vite, Tailwind CSS, Redux Toolkit and RTK Query
            have been configured successfully.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {[
              'React',
              'Vite',
              'Tailwind CSS',
              'Redux Toolkit',
              'RTK Query',
            ].map((technology) => (
              <span
                key={technology}
                className="rounded-full border border-white/20 px-4 py-2 text-sm"
              >
                {technology}
              </span>
            ))}
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-charcoal/60">
          Stage 4 — Frontend Foundation
        </p>
      </div>
    </main>
  );
}

export default App;
