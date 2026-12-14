const Footer = () => {
  return (
    <footer className="border-t border-slate-200/80 bg-white/60 px-6 py-10 text-slate-500 dark:border-white/8 dark:bg-[#07080F] dark:text-slate-400 lg:px-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
            HireProof <span className="text-indigo-600 dark:text-indigo-400">AI</span>
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Multi-industry talent intelligence &amp; candidate verification platform.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium">
          <a href="#features" className="transition hover:text-indigo-600 dark:hover:text-white">
            Features
          </a>
          <a href="#how-it-works" className="transition hover:text-indigo-600 dark:hover:text-white">
            How It Works
          </a>
          <a href="#ai-screening" className="transition hover:text-indigo-600 dark:hover:text-white">
            AI Verification
          </a>
          <a href="#about" className="transition hover:text-indigo-600 dark:hover:text-white">
            About
          </a>
        </div>

        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} HireProof AI. Built by Shivam Prasad.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
