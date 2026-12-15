import type { ReactNode } from "react";
import { FileText, Info, Lock, ScrollText } from "lucide-react";
import { Alert, PageHeader } from "../components/ui";

function Doc({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6"><div className="space-y-7 rounded-2xl border border-slate-200 bg-white p-6 leading-relaxed shadow-sm sm:p-10">{children}</div></div>;
}

function Sec({ n, title, children }: { n?: number; title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-lg font-bold text-navy">{n ? `${n}. ` : ""}{title}</h2>
      <div className="space-y-2 text-[15px]">{children}</div>
    </section>
  );
}

const Ul = ({ items }: { items: string[] }) => (
  <ul className="list-disc space-y-1 pl-6">{items.map((i) => <li key={i}>{i}</li>)}</ul>
);

/* ------------------------------ Terms ------------------------------ */

export function Terms() {
  return (
    <>
      <PageHeader icon={<ScrollText className="h-7 w-7" />} title="Terms & Conditions" desc="Please read these terms before using QuizNova AI." />
      <Doc>
        <Alert kind="info">QuizNova AI is an educational student project by M. Faizan &amp; M. Abdullah. It is not an official examination authority.</Alert>
        <Sec n={1} title="Acceptance of Terms">
          <p>By opening or using QuizNova AI you agree to these Terms &amp; Conditions and to the Privacy Policy. If you do not agree, please do not use the website.</p>
        </Sec>
        <Sec n={2} title="Who Can Use QuizNova AI?">
          <p>Anyone may use the website for educational purposes — students, teachers, academy instructors and independent learners. <b>No account, registration, e-mail or password is required.</b> Younger students should use the website with the guidance of a parent or teacher.</p>
        </Sec>
        <Sec n={3} title="Educational Purpose">
          <p>The tools are designed to support learning and exam preparation. They are not a replacement for textbooks, teachers or official syllabus documents.</p>
        </Sec>
        <Sec n={4} title="Responsible AI Usage">
          <Ul items={[
            "Use the tools to learn, practise and prepare — not to cheat or to misrepresent AI-generated work as entirely your own where that is not allowed.",
            "Follow the rules of your school, college, university or academy about the use of AI.",
            "Do not use the tools to create harmful, abusive, misleading or illegal content.",
          ]} />
        </Sec>
        <Sec n={5} title="Accuracy of AI-Generated Content">
          <p><b>AI-generated answers may contain errors.</b> Questions, answers, explanations, summaries and notes can be incomplete, outdated or wrong. Always verify important information with your textbook, syllabus or teacher.</p>
          <p>When the live AI service is unavailable, QuizNova uses a simple offline rule-based engine that only rearranges sentences from your own text. Results are labelled so you can see which one produced them. Neither is guaranteed to be correct.</p>
        </Sec>
        <Sec n={6} title="Uploaded Documents">
          <Ul items={[
            "You may upload PDF, DOCX or TXT files containing study material that you have the right to use.",
            "Do not upload passwords, bank details, identity documents, medical records or other sensitive personal information.",
            "Scanned PDFs (images of pages) cannot be read yet because OCR is not supported in this version.",
            "Files are read inside your browser; extracted text is only sent to the AI service when you press a Generate button.",
          ]} />
        </Sec>
        <Sec n={7} title="Privacy and Personal Information">
          <p>QuizNova AI does not ask for your name, e-mail or any account details. Please read the <a className="font-semibold text-brand underline" href="#/privacy">Privacy Policy</a> to see exactly how data is handled, including hosting and AI services. Do not type personal or confidential information into the tools.</p>
        </Sec>
        <Sec n={8} title="Copyright and Intellectual Property">
          <p>You must respect copyright. Only upload or paste material that you own, that is in the public domain, or that you are allowed to use for study. You are responsible for the material you provide. The QuizNova AI name, QN logo and interface design belong to the project authors.</p>
        </Sec>
        <Sec n={9} title="Examination Paper Downloads">
          <Ul items={[
            "Papers can be printed, saved as PDF, or downloaded as Word (.docx) and TXT files.",
            "Teachers must check every generated paper, answer key and mark scheme before distributing it to students.",
            "Generated papers are practice material and are not endorsed by any exam board or official authority.",
            "The total marks of the questions are calculated by the application to match the selected total, but the quality and difficulty of the questions should still be reviewed.",
          ]} />
        </Sec>
        <Sec n={10} title="Prohibited Activities">
          <Ul items={[
            "Uploading malware, attempting to hack, overload or disrupt the website or its AI service.",
            "Uploading illegal, abusive or copyright-infringing material.",
            "Uploading sensitive personal information about yourself or others.",
            "Using the platform to run real, confidential examinations without proper checks.",
            "Trying to extract API keys or abusing the service with automated requests.",
          ]} />
        </Sec>
        <Sec n={11} title="Website Availability">
          <p>The website is provided “as is” without any guarantee of availability. Features may change, pause or stop at any time. The AI service depends on a third-party provider and may be busy, limited or unavailable.</p>
        </Sec>
        <Sec n={12} title="Project Limitations">
          <p>QuizNova AI is a beginner-level university project. It does not yet support OCR for scanned PDFs, PowerPoint files, cloud-synchronised learning history or advanced analytics. The Knowledge Gap Detector only reflects the few questions you actually answer. To the extent allowed by law, the authors are not liable for any loss caused by using the website.</p>
        </Sec>
        <Sec n={13} title="Contact Information">
          <p>QuizNova AI was developed by <b>M. Faizan &amp; M. Abdullah</b> as a university project. No public contact details are published on this website. For questions, please contact the authors through your course instructor or the institution where the project is presented.</p>
        </Sec>
        <p className="border-t pt-4 text-sm text-slate-500">Last updated for the first project version.</p>
      </Doc>
    </>
  );
}

/* ------------------------------ Privacy ------------------------------ */

export function Privacy() {
  return (
    <>
      <PageHeader icon={<Lock className="h-7 w-7" />} title="Privacy Policy" desc="Exactly how QuizNova AI handles data — written in plain language." />
      <Doc>
        <Alert kind="warn"><b>Important:</b> we cannot promise that anything you type or upload is confidential. Never enter passwords or sensitive personal information.</Alert>
        <Sec title="No accounts">
          <p>There is no registration or login. We do not collect names, e-mail addresses or passwords.</p>
        </Sec>
        <Sec title="What stays in your browser">
          <Ul items={[
            "Study Dashboard activity (which tool you used, number of words, time) is stored in your browser’s local storage on this device only. It is not sent to us and is not synchronised between devices.",
            "Uploaded files are opened and read inside your browser. The file itself is not uploaded.",
            "Offline local-engine results are created entirely in your browser.",
          ]} />
        </Sec>
        <Sec title="What is sent to the AI service">
          <p>When live AI is connected and you press a Generate button, the following is sent to our server function (a Hono API running on Netlify): the task type, your options (subject, topic, difficulty…) and the study text you pasted or extracted. The server forwards it to <b>Google’s Gemini API</b> (possibly through Netlify’s AI Gateway) to create the result.</p>
          <p>That text is therefore processed by third-party services whose own terms and privacy policies apply (Google, and Netlify as hosting provider). We cannot control how they store or use data, and we do not guarantee that it stays confidential. API keys are stored only in server environment variables and are never exposed to the browser.</p>
        </Sec>
        <Sec title="Hosting and technical logs">
          <p>The website is hosted on Netlify. Like most hosts, Netlify may log technical information such as IP address, browser type and requested pages. The page fonts (Plus Jakarta Sans and JetBrains Mono) are loaded from Google Fonts, which may also receive your IP address.</p>
        </Sec>
        <Sec title="Shared quiz links">
          <p>When you press “Share quiz link”, the quiz questions are encoded inside the link itself. Anyone who has the link can read the quiz. If you paste the link into a messaging or social app, that app may store it. Student results are not collected — the student copies their own result text.</p>
        </Sec>
        <Sec title="Database">
          <p>The beginner version does not store your study text in a database. A database schema is prepared for future features (such as short share links and anonymous usage counters); if enabled later, this policy will be updated.</p>
        </Sec>
        <Sec title="Your choices">
          <p>You can clear dashboard data with the Clear button, or by clearing your browser’s site data. Do not paste anything you are not comfortable sending to an AI provider.</p>
        </Sec>
        <Sec title="Contact">
          <p>No contact details are published. Please reach the project authors, M. Faizan &amp; M. Abdullah, through your course instructor.</p>
        </Sec>
      </Doc>
    </>
  );
}

/* ------------------------------ About ------------------------------ */

export function About() {
  const stack = [
    ["Frontend", "React + Vite + Tailwind CSS, Lucide icons"],
    ["Backend", "Hono API on Netlify Functions (netlify/server)"],
    ["AI", "Google Gemini API (optionally via Netlify AI Gateway)"],
    ["Database", "Netlify Database + Drizzle ORM (prepared for future use)"],
    ["Documents", "pdf.js (PDF), mammoth (DOCX), docx (Word export)"],
  ];
  return (
    <>
      <PageHeader icon={<Info className="h-7 w-7" />} title="About the Project" desc="QuizNova AI — Learn Smarter. Prepare Better." />
      <Doc>
        <Sec title="What is QuizNova AI?">
          <p>QuizNova AI is a Smart Study &amp; Examination Platform built as a first-semester university project. It helps students understand subjects, practise for exams and helps teachers create balanced exam papers quickly — without any login.</p>
        </Sec>
        <Sec title="Project authors">
          <p className="font-semibold text-navy">Developed by M. Faizan &amp; M. Abdullah.</p>
        </Sec>
        <Sec title="Technology">
          <div className="overflow-hidden rounded-xl border border-slate-200">
            {stack.map(([k, v]) => (
              <div key={k} className="flex flex-col gap-1 border-b border-slate-200 px-4 py-2.5 last:border-0 sm:flex-row sm:gap-4">
                <span className="w-32 shrink-0 font-bold text-navy">{k}</span>
                <span className="font-mono text-sm">{v}</span>
              </div>
            ))}
          </div>
        </Sec>
        <Sec title="Honest note about AI">
          <p>The site uses real Gemini AI whenever the server has an API key configured. If it does not, tools fall back to a small offline rule-based engine and every result is clearly labelled “Offline local engine — not AI”. We never present rule-based output as AI.</p>
        </Sec>
        <Sec title="Future upgrades">
          <Ul items={["OCR for scanned PDFs", "PowerPoint uploads", "Full DOCX/PDF export styling", "Cloud-synchronised learning history", "Advanced knowledge-gap analytics", "More subjects, exam templates and languages", "More interactive learning games"]} />
        </Sec>
        <p className="flex items-center gap-2 text-sm text-slate-500"><FileText className="h-4 w-4" /> See also: <a className="font-semibold text-brand underline" href="#/terms">Terms</a> · <a className="font-semibold text-brand underline" href="#/privacy">Privacy</a></p>
      </Doc>
    </>
  );
}
