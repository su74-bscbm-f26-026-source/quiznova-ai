import { useEffect, useState } from "react";
import { Header, Footer } from "./components/Layout";
import { useRoute } from "./lib/hooks";
import { checkHealth } from "./lib/api";
import Home from "./pages/Home";
import PaperGenerator from "./pages/PaperGenerator";
import McqTool from "./pages/McqTool";
import FlashcardTool from "./pages/FlashcardTool";
import GapTool from "./pages/GapTool";
import Dashboard from "./pages/Dashboard";
import SharedQuiz from "./pages/SharedQuiz";
import { SummaryTool, NotesTool, ShortTool, LongTool } from "./pages/TextTools";
import { About, Privacy, Terms } from "./pages/Legal";
import { Alert } from "./components/ui";

/** QuizNova AI — page router (hash based: #/paper, #/tools/mcq …). */
export default function App() {
  const { path, query } = useRoute();
  const [aiLive, setAiLive] = useState<boolean | null>(null);

  // Ask the backend once if live AI (Gemini) is configured.
  useEffect(() => {
    checkHealth().then(setAiLive);
  }, []);

  let page;
  switch (path) {
    case "/":
      page = <Home aiLive={aiLive} />;
      break;
    case "/paper":
      page = <PaperGenerator sampleId={query.get("sample")} />;
      break;
    case "/tools/mcq":
      page = <McqTool />;
      break;
    case "/tools/summary":
      page = <SummaryTool />;
      break;
    case "/tools/notes":
      page = <NotesTool />;
      break;
    case "/tools/short":
      page = <ShortTool />;
      break;
    case "/tools/long":
      page = <LongTool />;
      break;
    case "/tools/flashcards":
      page = <FlashcardTool />;
      break;
    case "/tools/gap":
      page = <GapTool />;
      break;
    case "/dashboard":
      page = <Dashboard />;
      break;
    case "/quiz":
      page = <SharedQuiz data={query.get("d")} />;
      break;
    case "/terms":
      page = <Terms />;
      break;
    case "/privacy":
      page = <Privacy />;
      break;
    case "/about":
      page = <About />;
      break;
    default:
      page = (
        <div className="mx-auto max-w-xl px-4 py-20 text-center">
          <Alert kind="warn">Page not found. <a className="font-bold underline" href="#/">Go to the homepage</a>.</Alert>
        </div>
      );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <button
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2"
        onClick={() => document.getElementById("main")?.scrollIntoView()}
      >
        Skip to content
      </button>
      <Header path={path} aiLive={aiLive} />
      <main id="main" key={path} className="flex-1">
        {page}
      </main>
      <Footer />
    </div>
  );
}
