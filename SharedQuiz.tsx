import { useMemo } from "react";
import { Link2Off, Share2 } from "lucide-react";
import { Alert, PageHeader } from "../components/ui";
import { QuizTaker } from "../components/QuizTaker";
import { parseShareData } from "../lib/share";

/** Student view for a shared quiz link (#/quiz?d=…). No login needed. */
export default function SharedQuiz({ data }: { data: string | null }) {
  const quiz = useMemo(() => (data ? parseShareData(data) : null), [data]);

  return (
    <div>
      <PageHeader icon={<Share2 className="h-7 w-7" />} title={quiz?.title ?? "Shared Quiz"} desc="Answer the questions below. You will see your score at the end — no login needed." />
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {quiz ? (
          <QuizTaker title={quiz.title} questions={quiz.questions} />
        ) : (
          <Alert kind="error">
            <div className="flex items-center gap-2"><Link2Off className="h-5 w-5" /> This quiz link is invalid or incomplete. Please ask your teacher to send it again.</div>
          </Alert>
        )}
      </div>
    </div>
  );
}
