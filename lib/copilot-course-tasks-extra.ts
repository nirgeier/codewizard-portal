import type { Task } from "./copilot-course";

// Two advanced tasks per lesson, keyed by lesson slug.
export const extraTasks: Record<string, { en: Task[]; he: Task[] }> = {
  "custom-instructions": {
    en: [
      {
        id: "ci-adv-1",
        title: "Measure what the instructions actually change",
        description:
          "Prove the value of each rule instead of trusting the file.",
        steps: [
          "Ask Copilot a repo-specific question (for example: where do API errors get mapped?) with .github/copilot-instructions.md temporarily renamed.",
          "Save the answer, restore the file and repeat the exact same prompt.",
          "Diff the two answers and delete every rule that changed nothing.",
        ],
        outcome:
          "A short list of rules that demonstrably changed behavior, and a slimmer instructions file.",
      },
      {
        id: "ci-adv-2",
        title: "Scope a rule to the files that need it",
        description:
          "Path-specific instructions fire only when matching files are in context - use that to stop polluting unrelated chats.",
        steps: [
          "Pick a recurring bug class in tests (for example shared mocks leaking between test files).",
          "Create .github/instructions/tests.instructions.md with applyTo: \"**/*.test.ts\" and one concrete rule for that bug class.",
          "Ask the same question about a test file and about a source file; confirm the rule appears only in the first answer.",
        ],
        outcome:
          "A scoped instruction file whose effect you verified on both matching and non-matching paths.",
      },
    ],
    he: [
      {
        id: "ci-adv-1",
        title: "למדוד מה ההוראות באמת משנות",
        description: "להוכיח את הערך של כל כלל במקום לסמוך על הקובץ.",
        steps: [
          "שאלו את Copilot שאלה ספציפית לריפו (למשל: איפה נמפים שגיאות API?) כשקובץ .github/copilot-instructions.md משונה זמנית.",
          "שמרו את התשובה, החזירו את הקובץ וחזרו על אותה שאלה בדיוק.",
          "השוו את שתי התשובות ומחקו כל כלל שלא שינה דבר.",
        ],
        outcome:
          "רשימה קצרה של כללים ששינו את ההתנהגות בפועל, וקובץ הוראות רזה יותר.",
      },
      {
        id: "ci-adv-2",
        title: "להגביל כלל לקבצים שבהם הוא נדרש",
        description:
          "הוראות ספציפיות לנתיב נטענות רק כשקבצים מתאימים נמצאים בהקשר - זה הכלי נגד זיהום שיחות לא קשורות.",
        steps: [
          "בחרו סוג באג חוזר בטסטים (למשל mocks משותפים שדולפים בין קבצי טסט).",
          "צרו את .github/instructions/tests.instructions.md עם applyTo: \"**/*.test.ts\" וכלל אחד קונקרטי לסוג הבאג הזה.",
          "שאלו את אותה שאלה על קובץ טסט ועל קובץ מקור; ודאו שהכלל מופיע רק בתשובה הראשונה.",
        ],
        outcome:
          "קובץ הוראות ממוקד שהשפעתו אומתה גם על נתיב מתאים וגם על נתיב שאינו מתאים.",
      },
    ],
  },
  "prompt-files": {
    en: [
      {
        id: "pf-adv-1",
        title: "Turn a prompt into a parameterized agent workflow",
        description:
          "Prompt files can take input variables and pin the mode and tools they run with.",
        steps: [
          "Create a prompt file with agent: agent, an explicit tools list and two ${input:...} variables (for example target and testCommand).",
          "Run it twice with different values and confirm the mode and tools stay fixed.",
          "Remove one tool from the frontmatter and observe what the agent can no longer do.",
        ],
        outcome:
          "A reusable prompt file whose behavior you can steer from inputs without editing the body.",
      },
      {
        id: "pf-adv-2",
        title: "A/B two prompt versions against a fixed task",
        description:
          "Treat prompts like code: version them and keep the winner backed by evidence.",
        steps: [
          "Keep prompt-v1 and prompt-v2 for the same task and run both on an identical input.",
          "Score each output on a small checklist (correctness, tests, scope discipline, clarity).",
          "Keep the winner and record the score table next to the file.",
        ],
        outcome:
          "A documented comparison that justifies which prompt version stays.",
      },
    ],
    he: [
      {
        id: "pf-adv-1",
        title: "להפוך פרומפט לתהליך סוכני עם פרמטרים",
        description:
          "קובצי פרומפט יכולים לקבל משתני קלט ולקבע את המצב ואת הכלים שבהם הם רצים.",
        steps: [
          "צרו קובץ פרומפט עם agent: agent, רשימת כלים מפורשת ושני משתני ${input:...} (למשל target ו-testCommand).",
          "הריצו אותו פעמיים עם ערכים שונים וודאו שהמצב והכלים נשארים קבועים.",
          "הסירו כלי אחד מה-frontmatter ובדקו מה הסוכן כבר לא יכול לעשות.",
        ],
        outcome:
          "קובץ פרומפט לשימוש חוזר שאפשר לכוון את התנהגותו מהקלט בלי לערוך את הגוף.",
      },
      {
        id: "pf-adv-2",
        title: "השוואה בין שתי גרסאות פרומפט על משימה קבועה",
        description:
          "להתייחס לפרומפטים כמו לקוד: לנהל גרסאות ולהשאיר את המנצח עם ראיות.",
        steps: [
          "שמרו prompt-v1 ו-prompt-v2 לאותה משימה והריצו את שניהם על קלט זהה.",
          "דרגו כל פלט לפי צ'קליסט קטן (נכונות, טסטים, משמעת בהיקף, בהירות).",
          "השאירו את המנצח ותעדו את טבלת הניקוד ליד הקובץ.",
        ],
        outcome: "השוואה מתועדת שמצדיקה איזו גרסת פרומפט נשארת.",
      },
    ],
  },
  "chat-modes": {
    en: [
      {
        id: "cm-adv-1",
        title: "Design a review-only chat mode",
        description:
          "Custom modes are personas plus tool budgets - a reviewer should read, never edit.",
        steps: [
          "Create a custom chat mode whose instructions force a severity-tagged review (blocker, major, minor) and forbid code edits.",
          "Remove every editing tool from the mode and run it on a real diff.",
          "Check that it never proposes an edit inline - only findings with file and line.",
        ],
        outcome:
          "A review mode that cannot touch the code and produces structured findings.",
      },
      {
        id: "cm-adv-2",
        title: "Same task in ask, edit, agent and plan - log the differences",
        description: "Each mode is a different contract: answer, patch, loop, or plan.",
        steps: [
          "Pick one non-trivial task (add validation to a function) and run it in all four modes.",
          "Record for each: what it changed, how many steps, whether it validated its own work.",
          "Write one line on when each mode is the right tool.",
        ],
        outcome: "A comparison table that tells you which mode to reach for next time.",
      },
    ],
    he: [
      {
        id: "cm-adv-1",
        title: "לתכנן מצב צ'אט לסקירה בלבד",
        description:
          "מצבים מותאמים הם פרסונה יחד עם תקציב כלים - סוקר צריך לקרוא, לא לערוך.",
        steps: [
          "צרו מצב צ'אט מותאם שהוראותיו מחייבות סקירה עם תגיות חומרה (חוסם, מהותי, משני) ואוסרות עריכת קוד.",
          "הסירו מהמצב כל כלי עריכה והריצו אותו על diff אמיתי.",
          "ודאו שאינו מציע עריכה בתוך התשובה - רק ממצאים עם קובץ ושורה.",
        ],
        outcome: "מצב סקירה שלא יכול לגעת בקוד ומפיק ממצאים מובנים.",
      },
      {
        id: "cm-adv-2",
        title: "אותה משימה ב-ask, edit, agent ו-plan - לתעד את ההבדלים",
        description: "כל מצב הוא חוזה אחר: תשובה, טלאי, לולאה או תכנון.",
        steps: [
          "בחרו משימה לא טריוויאלית (להוסיף ולידציה לפונקציה) והריצו אותה בארבעת המצבים.",
          "תעדו לכל מצב: מה השתנה, כמה צעדים, האם אימת את עבודתו.",
          "כתבו שורה אחת על מתי כל מצב הוא הכלי הנכון.",
        ],
        outcome: "טבלת השוואה שאומרת לאיזה מצב לפנות בפעם הבאה.",
      },
    ],
  },
  "agentic-workflows": {
    en: [
      {
        id: "aw-adv-1",
        title: "Red test first, then let the agent go green",
        description:
          "Give the agent a verifiable finish line before it writes a single line of implementation.",
        steps: [
          "Write a failing test that captures the bug, run it, and paste the failure into the prompt.",
          "Ask the agent to implement the fix without touching the test.",
          "Reject the result unless the test passes and no other test regressed.",
        ],
        outcome: "A fix validated by a test the agent was never allowed to edit.",
      },
      {
        id: "aw-adv-2",
        title: "Constrain the agent's blast radius",
        description:
          "An agent that edits everywhere is unreviewable - scope it before it runs.",
        steps: [
          "State the allowed directories in the prompt (for example only src/parser/) and forbid dependency changes.",
          "Review the diff file by file; revert anything outside the allowed scope.",
          "Re-run with a tighter instruction and compare the diff size.",
        ],
        outcome: "A minimal diff that touches only the files the task requires.",
      },
    ],
    he: [
      {
        id: "aw-adv-1",
        title: "טסט אדום קודם, ורק אז לתת לסוכן להפוך לירוק",
        description:
          "לתת לסוכן קו סיום שניתן לאימות לפני שכתב שורת מימוש אחת.",
        steps: [
          "כתבו טסט נכשל שמתאר את הבאג, הריצו אותו והדביקו את הכשל בפרומפט.",
          "בקשו מהסוכן לממש את התיקון בלי לגעת בטסט.",
          "דחו את התוצאה אלא אם הטסט עובר ואף טסט אחר לא נשבר.",
        ],
        outcome: "תיקון מאומת על ידי טסט שהסוכן לא הורשה לערוך.",
      },
      {
        id: "aw-adv-2",
        title: "להגביל את רדיוס הפעולה של הסוכן",
        description: "סוכן שעורך בכל מקום לא ניתן לסקירה - להגביל לפני שהוא רץ.",
        steps: [
          "ציינו בפרומפט את הספריות המותרות (למשל רק src/parser/) ואסרו שינויי תלויות.",
          "סקרו את ה-diff קובץ אחר קובץ; החזירו אחורה כל דבר מחוץ להיקף המותר.",
          "הריצו שוב עם הוראה הדוקה יותר והשוו את גודל ה-diff.",
        ],
        outcome: "diff מינימלי שנוגע רק בקבצים שהמשימה דורשת.",
      },
    ],
  },
  "copilot-coding-agent": {
    en: [
      {
        id: "ca-adv-1",
        title: "Issue with acceptance criteria → draft PR",
        description:
          "The coding agent amplifies whatever the issue contains - including ambiguity.",
        steps: [
          "Write an issue with a checklist of acceptance criteria and the exact test command.",
          "Assign it to Copilot and treat the draft PR body as a claim to verify, not proof.",
          "Tick each criterion against the diff and comment on the ones it missed.",
        ],
        outcome: "A draft PR whose body maps criterion by criterion to evidence.",
      },
      {
        id: "ca-adv-2",
        title: "Review a Copilot PR like a senior reviewer",
        description:
          "Copilot writes code fast; the review is where quality is actually decided.",
        steps: [
          "Leave line-level comments on the two weakest spots (not just a summary).",
          "Request changes and check whether the agent addresses each comment or only the easy ones.",
          "Reject any fix that adds code without a test.",
        ],
        outcome:
          "A review trail showing each comment resolved or explicitly rejected with a reason.",
      },
      {
        id: "ca-adv-3",
        title: "Wire an agent-to-agent handoff",
        description:
          "Make one agent invoke another and keep the delegation chain observable.",
        steps: [
          "Create two custom agents in .github/agents/: a planner and a test-writer, each with a narrow role.",
          "Delegate one issue whose instructions require invoking @planner first, then @test-writer before accepting any code.",
          "Open the session log and confirm both handoffs appear: what was asked, what came back.",
        ],
        outcome:
          "A session log where each agent invocation is visible as an explicit, reportable step.",
      },
      {
        id: "ca-adv-4",
        title: "Prove the outcome with evidence, not adjectives",
        description:
          "Turn 'it looks done' into a mapped evidence trail across the whole workflow.",
        steps: [
          "During a Copilot run, note from the agents view which session is active and its status.",
          "After the draft PR arrives, run gh pr checks and check out the branch to run the tests yourself.",
          "Map every acceptance criterion to a diff hunk, test name, or log line; comment on anything unmapped.",
        ],
        outcome:
          "An evidence map: criterion -> proof, with at least one criterion sent back for rework.",
      },
    ],
    he: [
      {
        id: "ca-adv-1",
        title: "issue עם קריטריוני קבלה → draft PR",
        description: "סוכן הקוד מגביר כל מה שה-issue מכיל - כולל עמימות.",
        steps: [
          "כתבו issue עם צ'קליסט של קריטריוני קבלה ואת פקודת הטסט המדויקת.",
          "הקצו אותו ל-Copilot והתייחסו לגוף ה-draft PR כהצהרה שצריך לאמת, לא כהוכחה.",
          "סמנו כל קריטריון מול ה-diff והגיבו על אלה שהוחמצו.",
        ],
        outcome: "draft PR שגופו ממפה קריטריון-קריטריון לראיות.",
      },
      {
        id: "ca-adv-2",
        title: "לסקור PR של Copilot כמו סוקר בכיר",
        description: "Copilot כותב קוד מהר; הסקירה היא המקום שבו האיכות באמת נקבעת.",
        steps: [
          "השאירו הערות ברמת שורה על שתי הנקודות החלשות (לא רק סיכום).",
          "בקשו שינויים ובדקו אם הסוכן מטפל בכל הערה או רק בקלות.",
          "דחו כל תיקון שמוסיף קוד בלי טסט.",
        ],
        outcome:
          "מסלול סקירה שבו כל הערה נסגרה או נדחתה מפורשות עם נימוק.",
      },
      {
        id: "ca-adv-3",
        title: "לחבר העברה בין סוכן לסוכן",
        description: "גרום לסוכן אחד לקרוא לשני ולשמור על שרשרת ההאצלות גלויה.",
        steps: [
          "צרו שני סוכנים מותאמים ב-‎.github/agents/: planner ו-test-writer, לכל אחד תפקיד צר.",
          "האצילו issue שהוראותיו מחייבות לקרוא קודם ל-@planner ורק אז ל-@test-writer לפני שמקבלים קוד.",
          "פתחו את לוג הסשן ואמתו שהעברות שתי הסוכנים מופיעות: מה ביקשו ומה חזר.",
        ],
        outcome:
          "לוג סשן שבו כל קריאה לסוכן מופיעה כשלב מפורש ומדווח.",
      },
      {
        id: "ca-adv-4",
        title: "להוכיח את התוצר בראיות, לא בתארים",
        description: "להפוך את 'זה נראה מוכן' למסלול ראיות ממופה על פני כל הזרימה.",
        steps: [
          "במהלך ריצת Copilot, רשמו מתצוגת הסוכנים איזה סשן פעיל ומה הסטטוס שלו.",
          "כשה-draft PR מגיע, הריצו gh pr checks וצ'ק-אאוטו את הענף כדי להריץ את הטסטים בעצמכם.",
          "מפו כל קריטריון קבלה ל-hunk ב-diff, לשם טסט או לשורת לוג; הגיבו על כל דבר לא ממופה.",
        ],
        outcome:
          "מפת ראיות: קריטריון -> הוכחה, עם לפחות קריטריון אחד שחזר לתיקון.",
      },
    ],
  },
  "code-review": {
    en: [
      {
        id: "cr-adv-1",
        title: "Calibrate the AI reviewer: catch a real bug, cut the noise",
        description:
          "A reviewer you never calibrate is either ignored or wastes the team's time.",
        steps: [
          "Introduce a deliberate bug (off-by-one, swallowed error) in a throwaway branch and see whether the review catches it.",
          "Add a short review instruction naming the bug classes you care about and repeat.",
          "Track which comments were useful versus noise across both runs.",
        ],
        outcome:
          "A precision/recall note and a review instruction that measurably improved signal.",
      },
      {
        id: "cr-adv-2",
        title: "Encode one team review rule you always repeat",
        description: "Every recurring review comment is a missing instruction.",
        steps: [
          "Find a comment you leave in most PRs (for example missing input validation at boundaries).",
          "Write it as one concrete rule in the instructions file, with a good and a bad example.",
          "Open a new PR and check whether the reviewer now applies it consistently.",
        ],
        outcome: "One fewer comment you have to write by hand.",
      },
    ],
    he: [
      {
        id: "cr-adv-1",
        title: "לכייל את סוקר ה-AI: לתפוס באג אמיתי ולהפחית רעש",
        description:
          "סוקר שלא מכיילים אותו פשוט מתעלמים ממנו או שהוא מבזבז זמן.",
        steps: [
          "הכניסו באג מכוון (off-by-one, שגיאה שנבלעת) בענף זרוק ובדקו אם הסקירה תופסת אותו.",
          "הוסיפו הוראת סקירה קצרה שממנה את סוגי הבאגים החשובים וחזרו על הבדיקה.",
          "תעדו אילו הערות היו שימושיות ואילו היו רעש בשני הסבבים.",
        ],
        outcome:
          "הערכת דיוק וכיסוי יחד עם הוראת סקירה ששיפרה את האות בפועל.",
      },
      {
        id: "cr-adv-2",
        title: "לתעד כלל סקירה אחד שאתם חוזרים עליו",
        description: "כל הערת סקירה חוזרת היא הוראה חסרה.",
        steps: [
          "מצאו הערה שאתם משאירים ברוב ה-PRים (למשל חסרה ולידציה בגבולות).",
          "נסחו אותה ככלל אחד קונקרטי בקובץ ההוראות, עם דוגמה טובה ודוגמה גרועה.",
          "פתחו PR חדש ובדקו אם הסוקר מיישם אותו בעקביות.",
        ],
        outcome: "הערה אחת פחות שאתם צריכים לכתוב ביד.",
      },
    ],
  },
  mcp: {
    en: [
      {
        id: "mcp-adv-1",
        title: "Design a read-only MCP tool with schema validation",
        description:
          "A tool the model can call is an API contract - validate everything the model sends.",
        steps: [
          "Define the input schema for a read-only tool (for example fetch deployment status) and reject unknown or malformed fields with a clear error.",
          "Return structured output (status, environment, timestamp) instead of a prose blob.",
          "Ask Copilot to call it with intentionally bad input and confirm it recovers.",
        ],
        outcome:
          "A tool that fails loudly on bad input and returns stable, parseable output.",
      },
      {
        id: "mcp-adv-2",
        title: "Gate a destructive tool",
        description:
          "The difference between a demo and a production tool is what happens before the destructive call.",
        steps: [
          "Add a confirmation step (dry-run first, apply only after explicit approval) to a tool that writes data.",
          "Log every invocation with arguments, caller and result.",
          "Attempt the destructive action without approval and verify it is refused.",
        ],
        outcome:
          "A destructive tool that cannot fire unattended and leaves an audit trail.",
      },
    ],
    he: [
      {
        id: "mcp-adv-1",
        title: "לתכנן כלי MCP לקריאה בלבד עם ולידציית סכימה",
        description:
          "כלי שהמודל יכול לקרוא לו הוא חוזה API - לאמת כל מה שהמודל שולח.",
        steps: [
          "הגדירו סכימת קלט לכלי לקריאה בלבד (למשל בדיקת סטטוס פריסה) ודחו שדות לא מוכרים או פגומים עם שגיאה ברורה.",
          "החזירו פלט מובנה (סטטוס, סביבה, חותמת זמן) במקום גוש טקסט חופשי.",
          "בקשו מ-Copilot לקרוא לו עם קלט שגוי בכוונה וודאו שהוא מתאושש.",
        ],
        outcome:
          "כלי שנכשל בקול רם על קלט שגוי ומחזיר פלט יציב שניתן לפענח.",
      },
      {
        id: "mcp-adv-2",
        title: "לגדר כלי הרסני",
        description:
          "ההבדל בין דמו לכלי ייצור הוא מה קורה לפני הקריאה ההרסנית.",
        steps: [
          "הוסיפו שלב אישור (dry-run קודם, החלה רק לאחר אישור מפורש) לכלי שכותב נתונים.",
          "תעדו כל הפעלה עם הארגומנטים, מי הפעיל ומה התוצאה.",
          "נסו את הפעולה ההרסנית בלי אישור וודאו שהיא נדחית.",
        ],
        outcome:
          "כלי הרסני שלא יכול לפעול ללא השגחה ומשאיר עקבות ביקורת.",
      },
    ],
  },
  extensions: {
    en: [
      {
        id: "ext-adv-1",
        title: "Least-privilege an extension",
        description: "Every extension you install sees what you grant it.",
        steps: [
          "List the permissions an installed extension actually needs for your use case versus what it requests.",
          "Remove or disable the extension where the extra permissions are not justified.",
          "Keep a short allow-list of extensions with the reason each one exists.",
        ],
        outcome: "A minimal extension set with a documented justification per entry.",
      },
      {
        id: "ext-adv-2",
        title: "Verify an extension's claims before trusting it",
        description: "Extension descriptions are marketing; behavior is evidence.",
        steps: [
          "Pick three capabilities the extension claims and test each with a concrete input.",
          "Record which claims held, which were partial and which were wrong.",
          "Report the wrong ones (or uninstall) instead of keeping dead weight.",
        ],
        outcome: "A factual capability table instead of a description you never checked.",
      },
    ],
    he: [
      {
        id: "ext-adv-1",
        title: "לצמצם הרשאות של extension",
        description: "כל extension שמותקן רואה את מה שאתם מעניקים לו.",
        steps: [
          "ערכו רשימה של ההרשאות ש-extension מותקן באמת צריך לשימוש שלכם לעומת מה שהוא מבקש.",
          "הסירו או השביתו את ה-extension במקום שבו ההרשאות הנוספות אינן מוצדקות.",
          "נהלו רשימת הרשאות מינימלית עם הסיבה לקיום כל extension.",
        ],
        outcome: "סט extensions מינימלי עם הצדקה מתועדת לכל פריט.",
      },
      {
        id: "ext-adv-2",
        title: "לאמת את ההבטחות של extension לפני שסומכים עליו",
        description: "תיאורי extensions הם שיווק; התנהגות היא ראיה.",
        steps: [
          "בחרו שלוש יכולות שה-extension מצהיר עליהן ובדקו כל אחת עם קלט קונקרטי.",
          "תעדו אילו הבטחות התקיימו, אילו חלקית ואילו שגויות.",
          "דווחו על השגויות (או הסירו את ה-extension) במקום להשאיר משקל מת.",
        ],
        outcome: "טבלת יכולות עובדתית במקום תיאור שמעולם לא בדקתם.",
      },
    ],
  },
  "spaces-knowledge": {
    en: [
      {
        id: "sk-adv-1",
        title: "Curate a Space: keep invariants, drop churn",
        description: "A knowledge Space full of stale facts is worse than no Space.",
        steps: [
          "List everything currently in the Space and tag each item as invariant (architecture, conventions) or churn (versions, temporary workarounds).",
          "Delete the churn and point it at the live source instead (file, dashboard).",
          "Ask a question whose answer changed recently and confirm the Space no longer answers it wrongly.",
        ],
        outcome:
          "A Space that answers slowly-changing questions and defers fast-changing ones.",
      },
      {
        id: "sk-adv-2",
        title: "Measure retrieval quality with known-answer questions",
        description:
          "If you cannot measure what the Space retrieves, you are guessing.",
        steps: [
          "Write five questions with answers you know, spanning on-topic and off-topic.",
          "Ask them against the Space and score each answer (correct, partially correct, hallucinated).",
          "Fix the worst one by adding or removing a document, then re-run the same five.",
        ],
        outcome:
          "A before/after score showing the Space actually retrieves what it should.",
      },
    ],
    he: [
      {
        id: "sk-adv-1",
        title: "לתחזק Space: להשאיר עקרונות קבועים ולהוריד דברים מתחלפים",
        description: "Space מלא בעובדות מיושנות גרוע מלא כלום.",
        steps: [
          "עברו על כל מה שנמצא ב-Space וסמנו כל פריט כקבוע (ארכיטקטורה, מוסכמות) או מתחלף (גרסאות, עקיפות זמניות).",
          "מחקו את המתחלף והפנו למקור החי במקומו (קובץ, דשבורד).",
          "שאלו שאלה שהתשובה שלה השתנתה לאחרונה וודאו ש-Space כבר לא עונה עליה שגוי.",
        ],
        outcome:
          "Space שעונה על שאלות איטיות ומפנה שאלות מהירות למקור.",
      },
      {
        id: "sk-adv-2",
        title: "למדוד איכות אחזור עם שאלות שתשובתן ידועה",
        description: "אם אין מדידה של מה ש-Space מאחזר, מנחשים.",
        steps: [
          "כתבו חמש שאלות עם תשובות ידועות, חלקן מהנושא וחלקן מחוץ לו.",
          "שאלו אותן מול ה-Space ודרגו כל תשובה (נכונה, חלקית, מומצאת).",
          "תקנו את הגרועה ביותר על ידי הוספת או הסרת מסמך, ואז חזרו על אותן חמש.",
        ],
        outcome:
          "ניקוד לפני ואחרי שמראה ש-Space באמת מאחזר את הנכון.",
      },
    ],
  },
  "copilot-cli": {
    en: [
      {
        id: "cli-adv-1",
        title: "Script the CLI inside a pipeline",
        description:
          "The CLI is only a tool when it composes; otherwise it is just a chat window in the terminal.",
        steps: [
          "Run a CLI task non-interactively with a fixed prompt file and verify exit codes on success and failure.",
          "Make the pipeline fail when the CLI fails instead of silently continuing.",
          "Capture stdout to a log artifact and assert one expected property.",
        ],
        outcome: "A pipeline step that fails the build on a bad CLI result.",
      },
      {
        id: "cli-adv-2",
        title: "Dry-run before destructive commands",
        description:
          "Approvals exist for a reason: know what will change before it changes.",
        steps: [
          "Prepare a task that would modify files and run it with the safest setting first (dry-run or read-only).",
          "Inspect the proposed actions and reject anything outside scope.",
          "Apply for real and diff the result against the dry run.",
        ],
        outcome:
          "A habit and a log showing the applied change matches what was approved.",
      },
    ],
    he: [
      {
        id: "cli-adv-1",
        title: "לשלב את ה-CLI בתוך פייפליין",
        description: "ה-CLI הוא כלי רק כשהוא מתרכב; אחרת הוא חלון צ'אט בטרמינל.",
        steps: [
          "הריצו משימת CLI בלי אינטראקטיביות עם קובץ פרומפט קבוע ובדקו קוד יציאה בהצלחה ובכשלון.",
          "גרמו לפייפליין להיכשל כשה-CLI נכשל במקום להמשיך בשקט.",
          "אספו את stdout לקובץ לוג ואמתו תכונה אחת מצופה.",
        ],
        outcome: "שלב בפייפליין שמפיל את הבנייה על תוצאת CLI רעה.",
      },
      {
        id: "cli-adv-2",
        title: "dry-run לפני פקודות הרסניות",
        description: "אישורים קיימים מסיבה: לדעת מה ישתנה לפני שזה משתנה.",
        steps: [
          "הכינו משימה שאמורה לשנות קבצים והריצו אותה קודם בהגדרה הבטוחה ביותר (dry-run או קריאה בלבד).",
          "סקרו את הפעולות המוצעות ודחו כל דבר מחוץ להיקף.",
          "החילו בפועל והשוו את התוצאה ל-dry run.",
        ],
        outcome: "הרגל וקובץ לוג שמראים שהשינוי שהוחל תואם למה שאושר.",
      },
    ],
  },
  "multi-ide-models": {
    en: [
      {
        id: "mi-adv-1",
        title: "Build a model scorecard on a real task",
        description: "Model choice should be evidence, not vibes.",
        steps: [
          "Pick three representative tasks (bug fix with tests, refactor, explanation) and run them on two or three models.",
          "Score correctness, speed and instruction adherence from 1 to 5 for each run.",
          "Pick a default per task type from the table, not one model for everything.",
        ],
        outcome: "A personal scorecard that tells you which model to use for what.",
      },
      {
        id: "mi-adv-2",
        title: "Same prompt, different IDE",
        description:
          "The model is only part of the answer - the editor's context assembly changes results.",
        steps: [
          "Run an identical prompt in two IDEs with the same repo open and the same attached files.",
          "Note differences in what context was included and how the answers diverged.",
          "Write down which IDE-specific habit (attaching, selection, workspace index) caused the gap.",
        ],
        outcome: "A note explaining the differences and how to compensate for them.",
      },
    ],
    he: [
      {
        id: "mi-adv-1",
        title: "לבנות טבלת ניקוד למודלים על משימה אמיתית",
        description: "בחירת מודל צריכה להישען על ראיות, לא על תחושה.",
        steps: [
          "בחרו שלוש משימות מייצגות (תיקון באג עם טסטים, רפקטור, הסבר) והריצו אותן על שניים-שלושה מודלים.",
          "דרגו נכונות, מהירות וציות להוראות מ-1 עד 5 בכל ריצה.",
          "בחרו ברירת מחדל לכל סוג משימה מתוך הטבלה, ולא מודל אחד להכול.",
        ],
        outcome: "טבלת ניקוד אישית שאומרת איזה מודל מתאים למה.",
      },
      {
        id: "mi-adv-2",
        title: "אותו פרומפט, IDE אחר",
        description:
          "המודל הוא רק חלק מהתשובה - הרכבת ההקשר של העורך משנה את התוצאות.",
        steps: [
          "הריצו פרומפט זהה בשני IDEים עם אותו ריפו פתוח ואותם קבצים מצורפים.",
          "שימו לב להבדלים בהקשר שנכלל ובאופן שבו התשובות התפצלו.",
          "כתבו איזה הרגל ספציפי ל-IDE (צירוף קבצים, בחירה, אינדקס סביבה) יצר את הפער.",
        ],
        outcome: "הערה שמסבירה את ההבדלים ואיך לפצות עליהם.",
      },
    ],
  },
  governance: {
    en: [
      {
        id: "gov-adv-1",
        title: "Map what Copilot may see versus what it may do",
        description:
          "Data exposure and action permissions are two different policies; most teams only discuss one.",
        steps: [
          "List data classes Copilot may see (code, issues, customer data) and actions it may take (open PR, run commands, call MCP tools).",
          "Compare that matrix with the actual configuration (exclusions, policies, enabled tools).",
          "Close one gap by changing a setting and noting the effect.",
        ],
        outcome: "A one-page see/do matrix that matches reality, plus one fixed gap.",
      },
      {
        id: "gov-adv-2",
        title: "Verify a content exclusion actually works",
        description: "A policy you never tested is a policy you do not have.",
        steps: [
          "Exclude a file from Copilot and ask about its content by name in chat and in completions.",
          "Check that it is not used as context and that the answer says it cannot access it.",
          "Repeat after any configuration change; policies drift silently.",
        ],
        outcome: "Evidence that the exclusion is enforced, not just configured.",
      },
    ],
    he: [
      {
        id: "gov-adv-1",
        title: "למפות מה Copilot רשאי לראות מול מה שהוא רשאי לעשות",
        description:
          "חשיפת מידע והרשאות פעולה הם שני כללים שונים; רוב הצוותים דנים רק באחד.",
        steps: [
          "ערכו רשימה של סוגי מידע ש-Copilot רשאי לראות (קוד, issues, נתוני לקוחות) ופעולות שהוא רשאי לבצע (לפתוח PR, להריץ פקודות, לקרוא לכלי MCP).",
          "השוו את המטריצה הזו לתצורה בפועל (החרגות, מדיניות, כלים מופעלים).",
          "סגרו פער אחד על ידי שינוי הגדרה ותעדו את ההשפעה.",
        ],
        outcome: "מטריצת רואה/עושה של עמוד אחד שמתאימה למציאות ועוד פער סגור.",
      },
      {
        id: "gov-adv-2",
        title: "לאמת שהחרגת תוכן באמת עובדת",
        description: "מדיניות שלא נבדקה היא מדיניות שאינה קיימת.",
        steps: [
          "החריגו קובץ מ-Copilot ושאלו על תוכנו בשמו בצ'אט ובהשלמות.",
          "בדקו שהוא לא משמש כהקשר ושהתשובה אומרת שאין לו גישה אליו.",
          "חזרו על הבדיקה אחרי כל שינוי תצורה; מדיניות נשחקת בשקט.",
        ],
        outcome: "ראיה שההחרגה נאכפת בפועל, לא רק מוגדרת.",
      },
    ],
  },
  "final-project": {
    en: [
      {
        id: "fp-adv-1",
        title: "Ship one PR end-to-end",
        description:
          "One complete loop from issue to merge, using every capability you practiced.",
        steps: [
          "Take a real issue and write the plan (context, files, tests) before any code.",
          "Implement with the agent, keep the red test first, and review your own diff.",
          "Open the PR with a description that links the issue, the test command and the evidence.",
        ],
        outcome: "A merged PR with a review trail you can defend.",
      },
      {
        id: "fp-adv-2",
        title: "Write the retro: which context mattered",
        description: "The last skill of the course is knowing what to change next time.",
        steps: [
          "List every context source you used (instructions, prompt file, skill, chat mode, MCP tool) and rate its contribution.",
          "Find one that added noise and delete or tighten it.",
          "Write three sentences: what worked, what wasted time, what you will do differently.",
        ],
        outcome:
          "A retro that changes your setup for the next project, not just a summary.",
      },
    ],
    he: [
      {
        id: "fp-adv-1",
        title: "להעביר PR אחד מקצה לקצה",
        description: "לולאה שלמה מ-issue ועד מיזוג, עם כל יכולת שתרגלתם.",
        steps: [
          "קחו issue אמיתי וכתבו את התכנון (הקשר, קבצים, טסטים) לפני כל קוד.",
          "ממשו עם הסוכן, שמרו על טסט אדום קודם, וסקרו את ה-diff שלכם.",
          "פתחו את ה-PR עם תיאור שמקשר ל-issue, לפקודת הטסט ולראיות.",
        ],
        outcome: "PR ממוזג עם מסלול סקירה שאתם יכולים להצדיק.",
      },
      {
        id: "fp-adv-2",
        title: "לכתוב רטרו: איזה הקשר באמת השפיע",
        description: "היכולת האחרונה בקורס היא לדעת מה לשנות בפעם הבאה.",
        steps: [
          "רשמו כל מקור הקשר שהשתמשתם בו (הוראות, קובץ פרומפט, skill, מצב צ'אט, כלי MCP) ודרגו את תרומתו.",
          "מצאו אחד שהוסיף רעש ומחקו או הדקו אותו.",
          "כתבו שלושה משפטים: מה עבד, מה בזבז זמן, מה תעשו אחרת.",
        ],
        outcome: "רטרו שמשנה את הסביבה שלכם לפרויקט הבא, לא רק סיכום.",
      },
    ],
  },
  "agent-skills": {
    en: [
      {
        id: "skl-adv-1",
        title: "Package a skill with a decision tree",
        description:
          "A skill is a procedure the agent can consult - it must decide when to apply each step.",
        steps: [
          "Write a SKILL.md whose body starts with when to use it, when not to, and a branch per situation.",
          "Include one small script the skill calls instead of long inline code.",
          "Trigger it with a task that matches and one that does not; the second should be ignored.",
        ],
        outcome: "A skill that fires on the right tasks and stays out of the way otherwise.",
      },
      {
        id: "skl-adv-2",
        title: "Progressive disclosure: keep SKILL.md short",
        description:
          "The skill loads into context - every line costs tokens on every use.",
        steps: [
          "Move detailed reference material into a separate file the skill points to.",
          "Cut the SKILL.md down to the decision logic and the pointer.",
          "Measure: compare the tokens loaded before and after with the same task.",
        ],
        outcome: "The same results with a fraction of the context.",
      },
      {
        id: "skl-adv-3",
        title: "Two skills, one task",
        description:
          "Prove that more than one skill can be active in the same task - and that descriptions decide the mix.",
        steps: [
          "Write two small skills with clearly different triggers (for example review and test).",
          "Give them overlapping descriptions on purpose and run a task that matches both; note which loaded.",
          "Sharpen each description until only the intended skill fires, then run a task that genuinely needs both.",
        ],
        outcome: "Two skills that coexist without stepping on each other.",
      },
      {
        id: "skl-adv-4",
        title: "A skill that points to another skill",
        description:
          "Compose skills the way the spec allows: through the agent, not through a call.",
        steps: [
          "Write a skill whose procedure says to load a second skill by name when a condition is met.",
          "Run a task that meets the condition and check whether the second skill actually loaded.",
          "Compare with a prompt file that names both skills explicitly - the guaranteed version.",
        ],
        outcome: "A composition you can trust, and evidence of which form is reliable.",
      },
      {
        id: "skl-adv-5",
        title: "Replace a copied include with a reference",
        description:
          "There is no include directive in SKILL.md - the file reference is the mechanism.",
        steps: [
          "Take a skill that repeats a shared block of text inline.",
          "Move the block to references/<name>.md and replace it with a relative reference one level deep.",
          "Run the skill and verify the agent reads the file only when the procedure needs it.",
        ],
        outcome: "One source of truth instead of a drifting copy.",
      },
    ],
    he: [
      {
        id: "skl-adv-1",
        title: "לארוז skill עם עץ החלטות",
        description:
          "skill הוא נוהל שהסוכן מתייעץ בו - הוא צריך להחליט מתי ליישם כל צעד.",
        steps: [
          "כתבו SKILL.md שגופו מתחיל במתי להשתמש בו, מתי לא, וענף לכל מצב.",
          "כללו סקריפט קטן שה-skill קורא לו במקום קוד ארוך בתוך הגוף.",
          "הפעילו אותו עם משימה שמתאימה ועם משימה שלא; השנייה צריכה להיות מותעלמת.",
        ],
        outcome: "skill שנורה על המשימות הנכונות ולא מפריע לאחרות.",
      },
      {
        id: "skl-adv-2",
        title: "חשיפה הדרגתית: להשאיר את SKILL.md קצר",
        description: "ה-skill נטען להקשר - כל שורה עולה טוקנים בכל שימוש.",
        steps: [
          "העבירו חומר עיון מפורט לקובץ נפרד שה-skill מפנה אליו.",
          "צמצמו את SKILL.md להיגיון ההחלטה ולהפניה.",
          "מדדו: השוו את הטוקנים שנטענו לפני ואחרי על אותה משימה.",
        ],
        outcome: "אותן תוצאות עם חלק קטן מההקשר.",
      },
      {
        id: "skl-adv-3",
        title: "שני skills, משימה אחת",
        description:
          "הוכיחו שיותר מ-skill אחד יכול להיות פעיל באותה משימה - ושהתיאורים קובעים את התמהיל.",
        steps: [
          "כתבו שני skills קטנים עם טריגרים שונים בבירור (למשל review ו-test).",
          "תנו להם תיאורים חופפים בכוונה והריצו משימה שמתאימה לשניהם; רשמו מה נטען.",
          "חדדו כל תיאור עד שרק ה-skill הרצוי נורה, ואז הריצו משימה שבאמת צריכה את שניהם.",
        ],
        outcome: "שני skills שחיים יחד בלי להתנגש.",
      },
      {
        id: "skl-adv-4",
        title: "skill שמפנה ל-skill אחר",
        description: "הרכיבו skills בדרך שהמפרט מאפשר: דרך הסוכן, לא דרך קריאה.",
        steps: [
          "כתבו skill שהנוהל שלו אומר לטעון skill שני לפי שם כשמתקיים תנאי.",
          "הריצו משימה שעומדת בתנאי ובדקו אם ה-skill השני באמת נטען.",
          "השוו לקובץ פרומפט ששם את שני ה-skills במפורש - הגרסה המובטחת.",
        ],
        outcome: "הרכב שאפשר לסמוך עליו, וראיה איזו צורה אמינה.",
      },
      {
        id: "skl-adv-5",
        title: "להחליף include משוכפל בהפניה",
        description: "אין include ב-SKILL.md - ההפניה לקובץ היא המנגנון.",
        steps: [
          "קחו skill שמעתיק גוש טקסט משותף לתוך הגוף.",
          "העבירו את הגוש ל-references/<name>.md והחליפו אותו בהפניה יחסית בעומק אחד.",
          "הריצו את ה-skill ואמתו שהסוכן קורא את הקובץ רק כשהנוהל צריך אותו.",
        ],
        outcome: "מקור אמת אחד במקום עותק שמתפצל.",
      },
    ],
  },
  "custom-agents-subagents": {
    en: [
      {
        id: "cas-adv-1",
        title: "Define a reviewer subagent with a minimal toolset",
        description:
          "A subagent is a bounded worker: its value is the scope you give it.",
        steps: [
          "Create an agent file whose instructions are review-only and whose tools exclude editing.",
          "Give it one job (security review of a diff) and a required output format (finding, severity, file:line).",
          "Run it on a PR and check that it never edits, only reports.",
        ],
        outcome: "A reusable reviewer that cannot accidentally change the code.",
      },
      {
        id: "cas-adv-2",
        title: "Orchestrate explore → implement with a written contract",
        description:
          "Delegation works when the handoff is explicit, not when agents guess.",
        steps: [
          "Have an explorer subagent produce a short map (files, entry points, risks) into a handoff file.",
          "Give the map to an implementer subagent with the constraint to touch only the listed files.",
          "Compare the final diff with the map: every file should be explained.",
        ],
        outcome:
          "A two-agent workflow where the second agent's diff is traceable to the first agent's map.",
      },
    ],
    he: [
      {
        id: "cas-adv-1",
        title: "להגדיר subagent לסוקר עם סט כלים מינימלי",
        description: "subagent הוא עובד תחום: הערך שלו הוא ההיקף שנותנים לו.",
        steps: [
          "צרו קובץ סוכן שהוראותיו לסקירה בלבד וכליו אינם כוללים עריכה.",
          "הטילו עליו תפקיד אחד (סקירת אבטחה של diff) ופורמט פלט מחייב (ממצא, חומרה, קובץ:שורה).",
          "הריצו אותו על PR וודאו שלעולם אינו עורך, רק מדווח.",
        ],
        outcome: "סוקר לשימוש חוזר שאינו יכול לשנות את הקוד בטעות.",
      },
      {
        id: "cas-adv-2",
        title: "לתזמר explore → implement עם חוזה כתוב",
        description:
          "האצלה עובדת כשהמסירה מפורשת, לא כשהסוכנים מנחשים.",
        steps: [
          "תנו ל-subagent חוקר להפיק מפה קצרה (קבצים, נקודות כניסה, סיכונים) לקובץ מסירה.",
          "תנו את המפה ל-subagent מבצע עם אילוץ לגעת רק בקבצים שברשימה.",
          "השוו את ה-diff הסופי למפה: כל קובץ צריך להיות מוסבר.",
        ],
        outcome:
          "תהליך של שני סוכנים שבו ה-diff של השני ניתן לגזירה מהמפה של הראשון.",
      },
    ],
  },
  "hooks-guardrails": {
    en: [
      {
        id: "hg-adv-1",
        title: "Block writes outside src/ with a pre-tool hook",
        description:
          "A hook is the difference between trusting the agent and bounding it.",
        steps: [
          "Write a pre-tool hook that inspects the target path and exits non-zero for anything outside src/.",
          "Attempt an edit outside src/ and confirm the hook blocks it with a clear message.",
          "Allow one intentional exception (for example tests/) and verify only that path passes.",
        ],
        outcome: "An enforced boundary with a visible refusal message.",
      },
      {
        id: "hg-adv-2",
        title: "Post-edit hook: format and lint, fail closed",
        description:
          "Guardrails must fail closed - a broken hook should stop the action, not pass it.",
        steps: [
          "Write a post-edit hook that runs the formatter and linter on changed files.",
          "Introduce a lint error and confirm the hook reports it and the task stops.",
          "Break the hook itself (bad command) and confirm the failure blocks rather than passes.",
        ],
        outcome:
          "A hook that catches bad edits and never silently lets a broken state through.",
      },
    ],
    he: [
      {
        id: "hg-adv-1",
        title: "לחסום כתיבה מחוץ ל-src/ עם pre-tool hook",
        description: "hook הוא ההבדל בין לסמוך על הסוכן לבין לתחום אותו.",
        steps: [
          "כתבו pre-tool hook שבודק את נתיב היעד ויוצא בקוד שאינו אפס לכל דבר מחוץ ל-src/.",
          "נסו עריכה מחוץ ל-src/ וודאו שה-hook חוסם עם הודעה ברורה.",
          "אשרו חריגה אחת מכוונת (למשל tests/) ובדקו שרק הנתיב הזה עובר.",
        ],
        outcome: "גבול נאכף עם הודעת סירוב גלויה.",
      },
      {
        id: "hg-adv-2",
        title: "post-edit hook: פורמט ולינט, להיכשל סגור",
        description:
          "מעקות בטיחות חייבים להיכשל סגור - hook שבור צריך לעצור את הפעולה, לא לאשר אותה.",
        steps: [
          "כתבו post-edit hook שמריץ פורמטר ולינטר על קבצים שהשתנו.",
          "הכניסו שגיאת לינט וודאו שה-hook מדווח עליה והמשימה נעצרת.",
          "שברו את ה-hook עצמו (פקודה שגויה) וודאו שהכשל חוסם ולא מאשר.",
        ],
        outcome:
          "hook שתופס עריכות רעות ולעולם לא מניח למצב שבור לעבור בשקט.",
      },
    ],
  },
};
