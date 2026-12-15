import { BarChart3, BookOpenText, Brain, FileText, GraduationCap, Layers, ListChecks, NotebookPen, ScrollText, Target } from "lucide-react";
import type { ToolId } from "../data/tools";

/** One Lucide icon per tool. */
export function ToolIcon({ id, className }: { id: ToolId | string; className?: string }) {
  const props = { className, "aria-hidden": true } as const;
  switch (id) {
    case "mcq":
      return <ListChecks {...props} />;
    case "summary":
      return <FileText {...props} />;
    case "notes":
      return <NotebookPen {...props} />;
    case "paper":
      return <GraduationCap {...props} />;
    case "short":
      return <ScrollText {...props} />;
    case "long":
      return <BookOpenText {...props} />;
    case "flashcards":
      return <Layers {...props} />;
    case "gap":
      return <Target {...props} />;
    case "dashboard":
      return <BarChart3 {...props} />;
    default:
      return <Brain {...props} />;
  }
}
