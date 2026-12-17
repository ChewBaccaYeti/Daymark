import TodoBody from "./components/TodoBody/TodoBody";

function App() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-900">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-violet-200/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -right-32 h-[28rem] w-[28rem] rounded-full bg-sky-100 blur-3xl"
      />

      <div className="relative mx-auto flex min-h-screen w-full max-w-4xl flex-col px-5 pb-10 pt-7 sm:px-8 sm:pt-10">
        <header className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white shadow-lg shadow-violet-200">
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
            </svg>
          </div>
          <span className="text-sm font-bold tracking-[0.18em] text-slate-700">
            DAYMARK
          </span>
        </header>

        <section className="mb-8 mt-14 sm:mb-10 sm:mt-20">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-violet-600">
            A little progress adds up
          </p>
          <h1 className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-5xl">
            Make space for
            <br className="hidden sm:block" /> what matters.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-500 sm:text-lg">
            Keep your next steps in view, and enjoy the satisfaction of checking
            them off.
          </p>
        </section>

        <TodoBody />

        <footer className="mt-auto pt-10 text-center text-xs text-slate-400">
          One step at a time.
        </footer>
      </div>
    </main>
  );
}

export default App;
