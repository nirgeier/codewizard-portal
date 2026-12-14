import type { ContentBlock, Lesson } from "./copilot-course";

/* Enriched sections from the C++ workshop curriculum, adapted to be
   language-agnostic. Merged into lessons by course.enriched.ts. */

export const extraSections: Record<string, { en: { title: string; blocks: ContentBlock[] }[]; he: { title: string; blocks: ContentBlock[] }[] }> = {
  "custom-instructions": {
    en: [
      {
        title: "The engineer-AI feedback loop",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
    T["Task in one sentence"] --> E["Evidence: files, failing test, compiler output"]
    E --> D["Inspect the diff line by line"]
    D --> C["Run build, tests, sanitizers"]
    C --> Q{"Matches the intent?"}
    Q -->|no| E
    Q -->|yes| R["Refine the prompt with what actually happened"]`,
          },
          {
            type: "text",
            text: "Custom instructions work inside a loop, not in isolation. The loop has five steps: define the task in one sentence; provide evidence - the exact files, the failing test, the compiler output; inspect the diff line by line; run the checks - build, tests, and sanitizers where available; and refine the prompt with what actually happened. Instructions are the layer that makes every iteration of this loop start from your standards instead of the model's defaults.",
          },
          {
            type: "text",
            text: "A scoped instruction file earns its keep by being short, specific, and falsifiable. Every rule should describe behavior a reviewer could check: a validation envelope the endpoints return, a naming convention the linter can match, a library that must be used instead of a hand-rolled helper. Rules written as aspirations - 'write clean code', 'be careful with edge cases' - are invisible to both the reviewer and the model's next output. Aim for fewer than ninety lines across all instruction files, because instructions compete with real context for the window, and a four-hundred-line file silently evicts the code it was supposed to help with. The moment an instruction file grows beyond a page, the right move is to split it by scope with narrower applyTo globs rather than to trim wording: scope is the tool that keeps instructions cheap.",
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Grounding beats length. A short prompt that names the failing test file and the assertion is more useful than a long description of the repository. Instructions should reinforce this: tell Copilot which evidence sources matter and which validation gates every change must pass.",
          },
        ],
      },
      {
        title: "Layering instructions: who reads what",
        blocks: [
          {
            type: "table",
            headers: ["Layer", "Location", "Scope", "Frontmatter key"],
            rows: [
              ["Repository instructions", ".github/copilot-instructions.md", "Every interaction here", "None"],
              ["Path instructions", ".github/instructions/*.instructions.md", "applyTo globs", "applyTo"],
              ["Agent-facing rules", "AGENTS.md", "All coding agents", "None"],
              ["Prompt file", ".github/prompts/*.prompt.md", "Invoked task", "description, agent, optional model and tools"],
              ["Space", "Copilot Chat", "Curated shared sources", "Not a file"],
            ],
          },
          {
            type: "text",
            text: "The layers combine, and only the repository files are reviewable in a pull request. Keep applyTo globs narrow - a broad glob makes a rule apply everywhere and quietly drains your context window. Put durable project facts in AGENTS.md rather than tool-specific syntax, because that file is shared across tools, not just Copilot. Personal and organization instructions combine with repository files too, but repository rules are the ones your team can actually review and version.",
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "In long sessions Copilot can lose track of earlier constraints - this is context drift. Restate the acceptance criteria and the validation gates before each new task, and keep enough of the rules in the instruction files that a drift-prone session still obeys them.",
          },
        ],
      },
      {
        title: "applyTo and globs, decoded",
        blocks: [
          {
            type: "text",
            text: "applyTo is the frontmatter key that decides which files a path instruction file applies to. Its value is a glob - a path pattern with wildcards - matched against the file's path relative to the repository root. The pattern language is the one used by .gitignore-style matchers, and five operators cover almost everything you will write.",
          },
          {
            type: "table",
            headers: ["Pattern", "Matches", "Example"],
            rows: [
              ["*", "Any characters within one path segment", "src/*.ts matches src/api.ts but not src/api/client.ts"],
              ["**", "Any number of segments, including none", "**/*.ts matches every TypeScript file at any depth"],
              ["?", "Exactly one character", "src/?.ts matches src/a.ts but not src/ab.ts"],
              ["{a,b}", "One of the alternatives", "**/*.{ts,tsx} matches both extensions"],
              ["[abc]", "One character from the set", "src/[abc].ts matches src/a.ts, src/b.ts and src/c.ts"],
            ],
          },
          {
            type: "text",
            text: "Matching is anchored at the repository root, so write the pattern from the root, not from the instructions file's folder. src/api/** covers every file under src/api; **/*.test.ts covers test files anywhere. A pattern with no wildcard (src/api/index.ts) matches exactly one file. Test a glob the way you test a rule: create two files, one inside the pattern and one outside it, and ask Copilot in each - the rule should appear only in the first.",
          },
        ],
      },
      {
        title: "Verify against the official documentation",
        blocks: [
          {
            type: "text",
            text: "Copilot documentation changes often, so treat every claim in a lesson as a point in time. Before teaching a feature as current, reopen the linked official article and note the access date. The workshop keeps a documentation map that ties each lab to its official pages - the customization cheat sheet for where each customization file lives, the custom agents configuration reference for supported frontmatter properties, and the feature matrix for which client and version supports a feature. When a claim moves, change only the claim that moved; do not rewrite the whole lesson.",
          },
          {
            type: "table",
            headers: ["Topic", "Official documentation"],
            rows: [
              ["What Copilot is and where it runs", "docs.github.com: get started - what is GitHub Copilot, features, best practices"],
              ["Custom instructions and context", "docs.github.com: concepts - prompting and context, custom instructions"],
              ["Prompt files", "docs.github.com: concepts - prompt files"],
              ["Agent skills", "docs.github.com: concepts - agent skills; how-tos for CLI and cloud agent"],
              ["Custom agents", "docs.github.com: concepts - custom agents; reference - custom agents configuration"],
              ["Hooks", "docs.github.com: concepts - hooks; reference - hooks reference"],
              ["Agent mode and plan mode", "docs.github.com: how-tos - use agent mode, use plan mode, use subagents"],
              ["Models and pricing", "docs.github.com: reference - supported models, models and pricing; concepts - auto model selection"],
              ["MCP", "docs.github.com: concepts - MCP; how-tos - extend chat with MCP, configure repository MCP"],
              ["Spaces and memory", "docs.github.com: concepts - spaces, Copilot memory"],
              ["Copilot CLI", "docs.github.com: how-tos - CLI overview, CLI best practices; reference - CLI command reference"],
              ["Usage and metrics", "docs.github.com: concepts - usage metrics; reference - metrics data"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Worth bookmarking: the feature matrix (which client and version supports a feature), the customization cheat sheet (where each customization file lives), the GitHub trust center (data handling and security posture), and the VS Code chat debug view docs (prompt, context, and tokens sent to the model).",
          },
        ],
      },
    ],
    he: [
      {
        title: "לולאת המהנדס וה-Copilot: איפה ההוראות יושבות",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
    T["משימה במשפט אחד"] --> E["ראיות: קבצים, טסט נכשל, פלט מהדר"]
    E --> D["לעבור על ה-diff שורה-אחר-שורה"]
    D --> C["להריץ build, טסטים ו-sanitizers"]
    C --> Q{"מתאים לכוונה?"}
    Q -->|לא| E
    Q -->|כן| R["לשפר את ה-prompt עם מה שבאמת קרה"]`,
          },
          {
            type: "text",
            text: "הוראות מותאמות עובדות בתוך לולאה, לא בנפרד. לולאת המהנדס-ו-AI כוללת חמישה שלבים: להגדיר את המשימה במשפט אחד; לספק ראיות - הקבצים המדויקים, הטסט הנכשל, פלט המהדר; לבדוק את ה-diff שורה-אחר-שורה; להריץ את הבדיקות - build, טסטים ו-sanitizers כאשר זמין; ולשפר את ה-prompt עם מה שבאמת קרה. ההוראות הן השכבה שמבטיחה שכל איטרציה של הלולאה מתחילה מהסטנדרטים שלכם ולא מברירת המחדל של המודל.",
          },
          {
            type: "text",
            text: "קובץ הוראות מסומן-נתיב מצדיק את עצמו כשהוא קצר, מוגדר וניתן להפרכה. כל כלל צריך לתאר התנהגות שסוקר יכול לבדוק: מעטפת ולידציה שה-endpoints מחזירים, מוסכמת שמות שה-linter יכול לתפוס, ספרייה שחובה להשתמש בה במקום עזר בכתב-יד. כללים שכתובים כשאיפות - 'כתוב קוד נקי', 'היה זהיר עם מקרי קצה' - בלתי-נראים גם לסוקר וגם לפלט הבא של המודל. שאפו לקצר מתשעים שורות בכל קבצי ההוראות, כי הוראות מתחרות על חלון ההקשר, וקובץ של ארבע מאות שורות מפנה בשקט את הקוד שאמור היה לעזור לו. ברגע שקובץ הוראות גדל מעבר לעמוד, הצעד הנכון הוא לפצל לפי היקף עם globs צרים יותר של applyTo במקום לקצץ ניסוחים: ההיקף הוא הכלי ששומר על הוראות זולות.",
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "עוגנים מנצחים, אורך מפסיד. prompt קצר שמציין את קובץ הטסט הנכשל ואת האסרציה שימושי יותר מתיאור ארוך של הריפו. ההוראות צריכות לחזק זאת: לומר ל-Copilot אילו מקורות ראיות חשובים ואילו שערי אימות כל שינוי חייב לעבור.",
          },
        ],
      },
      {
        title: "שכבות הוראות: מי קורא מה",
        blocks: [
          {
            type: "callout",
            calloutKind: "warn",
            text: "בסשנים ארוכים Copilot עלול לאבד עקבות של אילוצים מוקדמים - זהו סחף הקשר. חזרו על קריטריוני הקבלה ושערי האימות לפני כל משימה חדשה, ושמרו מספיק מהכללים בקבצי ההוראות כדי שסשן נוטה לסחף עדיין יישמע להם.",
          },
          {
            type: "table",
            headers: ["שכבה", "מיקום", "היקף", "מפתח frontmatter"],
            rows: [
              ["הוראות ריפו", ".github/copilot-instructions.md", "כל אינטראקציה כאן", "ללא"],
              ["הוראות נתיב", ".github/instructions/*.instructions.md", "globs של applyTo", "applyTo"],
              ["כללי הסוכן", "AGENTS.md", "כל סוכני הקוד", "ללא"],
              ["Prompt file", ".github/prompts/*.prompt.md", "משימה שמופעלת", "description, agent, מודל וכלים אופציונליים"],
              ["Space", "Copilot Chat", "משאבים משותפים מיוחדים", "לא קובץ"],
            ],
          },
          {
            type: "text",
            text: "השכבות מתמזגות, ורק קבצי הריפו ניתנים לסקירה ב-pull request. שמרו על globs צרים של applyTo - glob רחב הופך כלל לכלל שחל על הכול ומצמצם בשקט את חלון ההקשר. שימו עובדות פרויקט עמידות ב-AGENTS.md ולא בתחביר ספציפי-כלי, כי הקובץ משותף בין כלים ולא רק בין Copilot. הוראות אישיות וארגוניות מתמזגות גם כן עם קבצי הריפו, אבל כללי הריפו הם היחידים שהצוות שלכם יכול באמת לסקור ולתחזק בגרסאות.",
          },
        ],
      },
      {
        title: "applyTo ו-globs: פענוח",
        blocks: [
          {
            type: "text",
            text: "applyTo הוא מפתח ה-frontmatter שקובע לאילו קבצים קובץ הוראות נתיב חל. הערך שלו הוא glob - תבנית נתיב עם תווים כלליים - שמותאמת מול נתיב הקובץ יחסית לשורש הריפו. שפת התבניות היא זו שמשמשת תואמי .gitignore, וחמישה אופרטורים מכסים כמעט כל מה שתכתבו.",
          },
          {
            type: "table",
            headers: ["תבנית", "מה מתאים", "דוגמה"],
            rows: [
              ["*", "כל תווים בתוך מקטע נתיב אחד", "src/*.ts מתאים ל-src/api.ts אך לא ל-src/api/client.ts"],
              ["**", "כל מספר מקטעים, כולל אפס", "**/*.ts מתאים לכל קובץ TypeScript בכל עומק"],
              ["?", "תו אחד בדיוק", "src/?.ts מתאים ל-src/a.ts אך לא ל-src/ab.ts"],
              ["{a,b}", "אחת החלופות", "**/*.{ts,tsx} מתאים לשתי הסיומות"],
              ["[abc]", "תו אחד מהקבוצה", "src/[abc].ts מתאים ל-src/a.ts, src/b.ts ו-src/c.ts"],
            ],
          },
          {
            type: "text",
            text: "ההתאמה מעוגנת לשורש הריפו, אז כתבו את התבנית מהשורש ולא מתיקיית קובץ ההוראות. src/api/** מכסה כל קובץ תחת src/api; **/*.test.ts מכסה קבצי טסט בכל מקום. תבנית בלי תו כללי (src/api/index.ts) מתאימה לקובץ אחד בדיוק. בדקו glob כמו שאתם בודקים כלל: צרו שני קבצים, אחד בתוך התבנית ואחד מחוץ לה, ושאלו את Copilot בכל אחד - הכלל אמור להופיע רק בראשון.",
          },
        ],
      },
      {
        title: "אימות מול התיעוד הרשמי",
        blocks: [
          {
            type: "text",
            text: "התיעוד של Copilot משתנה לעיתים קרובות, כך שיש להתייחס לכל טענה בשיעור כנקודה בזמן. לפני שלמדים פיצ'ר כעדכני, פתחו מחדש את המאמר הרשמי המקושר ורשמו את תאריך הגישה. הסדנה שומרת מפת תיעוד שמקשרת כל מעבדה לעמודיה הרשמיים - צ'יט שיה ההתאמה האישית להיקפה של כל קובץ התאמה אישית, רפרנס קונפיגורציית הסוכנים המותאמים למפתחות ה-frontmatter הנתמכים, ומטרת היכולות לאיזה לקוח וגרסה תומך פיצ'ר. כאשר טענה זזה, שינו רק את הטענה שזזה; אל תכתבו מחדש את כל השיעור.",
          },
          {
            type: "table",
            headers: ["נושא", "תיעוד רשמי"],
            rows: [
              ["מה Copilot הוא ואיפה הוא רץ", "docs.github.com: היכרות - מה זה GitHub Copilot, יכולות, שיטות מומלצות"],
              ["הוראות מותאמות והקשר", "docs.github.com: קונספטים - הנחייה והקשר, הוראות מותאמות"],
              ["Prompt files", "docs.github.com: קונספטים - prompt files"],
              ["Agent skills", "docs.github.com: קונספטים - agent skills; הוראות הרצה ל-CLI ולסוכן הענן"],
              ["סוכנים מותאמים", "docs.github.com: קונספטים - custom agents; רפרנס - custom agents configuration"],
              ["Hooks", "docs.github.com: קונספטים - hooks; רפרנס - hooks reference"],
              ["מצבי Agent ו-Plan", "docs.github.com: הוראות הרצה - use agent mode, use plan mode, use subagents"],
              ["מודלים ותמחור", "docs.github.com: רפרנס - supported models, models and pricing; קונספטים - auto model selection"],
              ["MCP", "docs.github.com: קונספטים - MCP; הוראות הרצה - extend chat with MCP, configure repository MCP"],
              ["Spaces ומימורי", "docs.github.com: קונספטים - spaces, Copilot memory"],
              ["Copilot CLI", "docs.github.com: הוראות הרצה - סקירת CLI, שיטות מומלצות ל-CLI; רפרנס - CLI command reference"],
              ["שימוש ומדדים", "docs.github.com: קונספטים - usage metrics; רפרנס - metrics data"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "שווה סימנייה: מטרת היכולות (איזה לקוח וגרסה תומכים בפיצ'ר), צ'יט שיה ההתאמה האישית (היכן כל קובץ התאמה אישית חי), מרכז האמון של GitHub (טיפול בנתונים וניסוח ביטחוני), והתיעוד של תצוגת Chat Debug ב-VS Code (prompt, הקשר וטוקנים שנשלחים למודל).",
          },
        ],
      },
      {
        title: "הערות תרגול",
        blocks: [
          {
            type: "text",
            text: "הוראות טובות הן קצרות, מוגדרות וניתנות לבדיקה: 'השתמש ב-zod לוולידציה ב-/api/**' עדיף על 'כתוב קוד טוב'. כל כלל צריך לתאר התנהגות שאדם יכול לבדוק - מעטפת ולידציה שמחזירה ה-endpoints, מוסכמת שמות שה-lint יכול לתפוס, או ספרייה שחובה להשתמש בה במקום עזר בעצמי. כללים שכתובים כשאיפות - 'כתוב קוד נקי', 'היה זהיר עם מקרי קצה' - בלתי-נראים גם לסקרן וגם לפלט הבא של המודל.",
          },
          {
            type: "text",
            text: "השכבות מתמזגות, ורק קבצי הריפו ניתנים לסקירה ב-pull request. הוראות אישיות והוראות ארגוניות מתמזגות גם הן עם קבצי הריפו, אבל כללי הריפו הם היחידים שהצוות יכול באמת לסקור ולתחזק בגרסאות. שמרו על globs צרים של applyTo - glob רחב הופך כלל לכלל שחל על הכול ומצמצם בשקט את חלון ההקשר. שימו עובדות פרויקט עמידות ב-AGENTS.md ולא בתחביר ספציפי-כלי, כי הקובץ משותף בין כלים ולא רק בין Copilot.",
          },
          {
            type: "text",
            text: "היוזמה הנכונה כאשר קובץ הוראות גדול מעמוד: לפצל לפי היקף עם globs צרים של applyTo במקום לקצץ ניסוחים. ההיקף הוא הכלי ששומר על הוראות זולות. כמו כן, רעננו את ההוראות אחרי כל שינוי שהצוות באמת מקפיד עליו - רשימת כללים שמתהדרת בקובץ אבל לא בשיחה הוא סימן שמישהו שכבדכן אותה.",
          },
        ],
      }
    ],
  },
  "prompt-files": {
    en: [
      {
        title: "Where prompt files fit: the customization stack",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
    I["Instructions: standing rules, always loaded"] --> P["Prompt file: a task you invoke"]
    P --> S["Skill: a packaged procedure, loaded on match"]
    S --> A["Custom agent: a role with its own tools"]
    A --> H["Hook: deterministic enforcement"]
    H --> R["Result: work that starts grounded and ends verified"]`,
          },
          {
            type: "text",
            text: "Prompt files are one layer of a larger customization stack, and understanding the stack tells you when a prompt file is the right tool. Instructions are standing rules that are always loaded into context; they apply without being asked. A prompt file is a task you invoke deliberately - it turns an issue into a grounded plan, reviews the current diff against your checklist, or adds focused tests. A skill is a packaged procedure with scripts and assets that Copilot loads automatically when the task matches. A custom agent is a role definition with its own instructions and tool scope. A hook is deterministic code that runs at a lifecycle point and can deny what an instruction can only request. Each layer answers a different question, and using the wrong one is the most common customization mistake.",
          },
          {
            type: "table",
            headers: ["Need", "Use", "Why"],
            rows: [
              ["A standing rule that always applies in a scope", "Repository instructions", "Always loaded into context, no code to run"],
              ["A workflow a human starts deliberately", "Prompt file", "Invoked by name, output is a prompt"],
              ["A packaged procedure with scripts and assets", "Agent skill", "Loaded only when the task matches"],
              ["A role with its own tools and limits", "Custom agent", "Controls persona and tool scope"],
              ["A rule that must be enforced, logged, or denied", "Hook", "Runs code at a lifecycle point"],
            ],
          },
          {
            type: "text",
            text: "Write prompt files the way the workshop writes them: one purpose per file, an explicit procedure the model must follow step by step, named evidence sources (the exact files, the failing test, the build commands), and a definition of done the agent can actually verify. A good prompt file never says 'improve the code' - it says what to read first, what not to touch, which checks must pass, and what to return. Treat every prompt file like production code: review it in a pull request, keep it versioned, and retire it when the task it encoded stops existing.",
          },
          {
            type: "text",
            text: "The workshop composes multi-phase work as separate prompt files that chain by hand: a plan prompt that turns an issue into a grounded plan, an implement prompt that executes one scoped increment of that plan, and a test prompt that adds focused cases for the changed behavior. Each phase reads the previous phase's artifact rather than the chat history, which keeps the chain auditable - you can open three files and see exactly what the workflow does. When a chain works, the individual files rarely need to change; when it breaks, the fix is almost always a missing named input: a file, a command, or an acceptance criterion that one phase assumed and the previous one never produced.",
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "A prompt that asks for at most three hypotheses, each with file and line evidence and one disproof command, produces dramatically better results than 'fix this'. Encode that discipline into your prompt files so the whole team inherits it.",
          },
        ],
      },
      {
        title: "Prompt file frontmatter and failure modes",
        blocks: [
          {
            type: "table",
            headers: ["Field", "Required", "Values", "Effect"],
            rows: [
              ["`description`", "Yes", "Short task description", "Selects the prompt file"],
              ["`agent`", "No", "Agent name", "Runs the prompt in a specialist role"],
              ["`model`", "No", "Model identifier", "Preferred model for this workflow"],
              ["`tools`", "No", "Tool names", "Tools available to the prompt"],
            ],
          },
          {
            type: "list",
            items: [
              "A prompt file runs only when invoked; an instruction applies automatically in its scope.",
              "Put standing rules in .github/copilot-instructions.md or a path-scoped .instructions.md.",
              "Keep one task per prompt file, name the evidence to read, and require an output contract.",
              "Input variables such as ${input:test_name} and frontmatter keys differ between IDEs and the CLI - check the documentation for your surface before relying on them.",
            ],
          },
          {
            type: "table",
            headers: ["Failure", "Cause", "Fix"],
            rows: [
              ["Rule ignored", "Buried in a long file or contradicts another layer", "Shorten and place near the task"],
              ["Rule applied everywhere", "Path glob too broad", "Narrow applyTo"],
              ["Prompt file never invoked", "No clear description", "Write an action-oriented description"],
              ["Generic answer", "No evidence sources named", "Attach exact files and commands"],
            ],
          },
          {
            type: "text",
            text: "The customization primitives compose: a prompt file can declare an agent, so invoking a prompt selects a role; instructions stay in context while a prompt file, skill, or agent runs; and a hook can check the result of any of them. Choose the smallest primitive that solves the problem - an always-on rule belongs in instructions, a workflow a human starts belongs in a prompt file, a role with limited rights belongs in a custom agent, a packaged procedure belongs in a skill, and a rule that must be blocked belongs in a hook.",
          },
        ],
      },
    ],
    he: [
      {
        title: "ערימת ההתאמה האישית: מתי בוחרים מה",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
    I["הוראות: כללים קבועים, תמיד נטענים"] --> P["Prompt file: משימה שאתם מפעילים"]
    P --> S["Skill: נוהל ארוז, נטען בהתאמה"]
    S --> A["Custom agent: תפקיד עם כלים משלו"]
    A --> H["Hook: אכיפה דטרמיניסטית"]
    H --> R["תוצאה: עבודה שמתחילה מעוגנת ומסתיימת מאומתת"]`,
          },
          {
            type: "table",
            headers: ["צורך", "מה להשתמש", "למה"],
            rows: [
              ["כלל קבוע שחל תמיד בהיקף מסוים", "הוראות ריפו", "נטענות תמיד להקשר, אין קוד להריץ"],
              ["תהליך שאדם מפעיל בכוונה", "Prompt file", "מופעל לפי שם, הפלט הוא prompt"],
              ["נוהל ארוז עם סקריפטים ונכסים", "Agent skill", "נטען רק כשהמשימה מתאימה"],
              ["תפקיד עם כלים ומגבלות משלו", "Custom agent", "שולט בפרסונה ובהיקף הכלים"],
              ["כלל שחייב להיאכף, להירשם או להידחות", "Hook", "מריץ קוד בנקודת מחזור חיים"],
            ],
          },
          {
            type: "text",
            text: "Prompt files הם שכבה אחת בערימת התאמה אישית גדולה יותר, והבנה של הערימה אומרת מתי prompt file הוא הכלי הנכון. הוראות הן כללים קבועים שנטענים תמיד להקשר; הם חלים בלי שדורשים זאת. Prompt file הוא משימה שאתם מפעילים במודע - הוא הופך issue לתכנון מעוגן, סוקר את ה-diff הנוכחי מול הצ'קליסט שלכם, או מוסיף טסטים ממוקדים. Skill הוא נוהל ארוז עם סקריפטים ומשאבים ש-Copilot טוען אוטומטית כשהמשימה מתאימה. סוכן מותאם הוא הגדרת תפקיד עם הוראות משלו וטווח כלים מוגבל. Hook הוא קוד דטרמיניסטי שרץ בנקודת מחזור חיים ויכול לדחות את מה שהוראה רק יכולה לבקש. כל שכבה עונה על שאלה אחרת, ושימוש בשכבה הלא נכונה הוא הטעות הנפוצה ביותר בהתאמה אישית.",
          },
          {
            type: "text",
            text: "כתבו prompt files בדרך של הסדנה: מטרה אחת לקובץ, נוהל מפורש שהמודל חייב לעקוב אחריו שלב-אחר-שלב, מקורות ראיות שמורים (הקבצים המדויקים, הטסט הנכשל, פקודות ה-build), והגדרת סיום שהסוכן יכול באמת לאמת. prompt file טוב אף פעם לא אומר 'שפר את הקוד' - הוא אומר מה לקרוא קודם, מה לא לגעת, אילו בדיקות חייבות לעבור ומה להחזיר. התייחסו לכל prompt file כמו לקוד פרודקשן: סקרו אותו ב-pull request, שמרו עליו בגרסאות, והסירו אותו כשהמשימה שקודדה בו מפסיקה להתקיים.",
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "prompt שמבקש שלוש השערות לכל היותר, כל אחת עם ראיה של קובץ ושורה ופקודת הפרכה אחת, מייצר תוצאות טובות בהרבה מ-'תקן את זה'. הטמיעו את המשמעת הזו ב-prompt files שלכם כך שהצוות כולו יירש אותה.",
          },
        ],
      },
      {
        title: "Frontmatter של prompt file ומודל כשל",
        blocks: [
          {
            type: "table",
            headers: ["שדה", "חובה", "ערכים", "אפקט"],
            rows: [
              ["`description`", "כן", "תיאור משימה קצר", "בוחר את קובץ ה-prompt"],
              ["`agent`", "לא", "שם סוכן", "מריץ את ה-prompt בתפקיד מומחה"],
              ["`model`", "לא", "מזהה מודל", "מודל מועדף לזרימה זו"],
              ["`tools`", "לא", "שמות כלים", "הכלים הזמינים ל-prompt"],
            ],
          },
          {
            type: "list",
            items: [
              "prompt file רץ רק כשמפעילים אותו; הוראה חלה אוטומטית בהיקף שלה.",
              "שימו כללים קבועים ב-.github/copilot-instructions.md או ב-.instructions.md מוגבל-נתיב.",
              "החזיקו משימה אחת לכל קובץ prompt, שמו את מקורות הראיות לקריאה ודרשו חוזה פלט.",
              "משתני קלט כמו ${input:test_name} ומפתחות frontmatter משתנים בין IDEs ל-CLI - בדקו את התיעוד של המשטח שלכם לפני שאתם מסתמכים עליהם.",
            ],
          },
          {
            type: "table",
            headers: ["כשל", "סיבה", "תיקון"],
            rows: [
              ["הכלל מתעלמים ממנו", "קבור בקובץ ארוך או סותר שכבה אחרת", "קצרו ושלמו ליד המשימה"],
              ["הכלל חל על הכול", "glob נתיב רחב מדי", "מצמו את applyTo"],
              ["prompt file אף פעם לא מופעל", "אין תיאור ברור", "כתבו תיאור מונע-פעולה"],
              ["תשובה גנרית", "אין מקורות ראיות שמורים", "צרפו קבצים ופקודות מדויקים"],
            ],
          },
          {
            type: "text",
            text: "אבני הבניין של ההתאמה האישית משתלבות זו בזו: prompt file יכול להצהיר על סוכן, כך שהפעלת prompt בוחרת תפקיד; הוראות נשארות בהקשר בזמן ש-prompt file, skill או סוכן רצים; ו-hook יכול לבדוק את התוצאה של כל אחד מהם. בחרו את אבן הבניין הקטנה ביותר שפותרת את הבעיה - כלל קבוע שייך להוראות, זרימה שמישהו מפעיל שייכת ל-prompt file, תפקיד עם זכויות מוגבלות שייך לסוכן מותאם, נוהל ארוז שייך ל-skill, וכלל שחייב לחסום שייך ל-hook.",
          },
        ],
      },
      {
        title: "הערות תרגול",
        blocks: [
          {
            type: "text",
            text: "Prompt files הם שכבה אחת בערימת התאמה אישית גדולה יותר, והבנה של הערימה אומרת מתי prompt file הוא הכלי הנכון. הוראות הן כללים קבועים שנטענים תמיד להקשר; הם חלים בלי שדורשים זאת. Prompt file הוא משימה שאתם מפעילים במודע - הוא הופך issue לתכנון מעוגן, סוקר את ה-diff הנוכחי מול הצ'קליסט שלכם, או מוסיף טסטים ממוקדים. Skill הוא נוהל ארוז עם סקריפטים ומשאבים ש-Copilot טוען אוטומטית כשהמשימה מתאימה. סוכן מותאם הוא הגדרת תפקיד עם הוראות משלו וטווח כלים מוגבל. Hook הוא קוד דטרמיניסטי שרץ בנקודת מחזור חיים ויכול לדחות את מה שהוראה רק יכולה לבקש. כל שכבה עונה על שאלה אחרת, ושימוש בשכבה הלא נכונה הוא הטעות הנפוצה ביותר בהתאמה אישית.",
          },
          {
            type: "text",
            text: "כתבו prompt files בדרך של הסדנה: מטרה אחת לקובץ, נוהל מפורש שהמודל חייב לעקוב אחריו שלב-אחר-שלב, מקורות ראיות שמורים - הקבצים המדויקים, הטסט הנכשל, פקודות ה-build - והגדרת סיום שהסוכן יכול באמת לאמת. prompt file טוב אף פעם לא אומר 'שפר את הקוד'; הוא אומר מה לקרוא קודם, מה לא לגעת, אילו בדיקות חייבות לעבור ומה להחזיר. התייחסו לכל prompt file כמו לקוד פרודקשן: סקרו אותו ב-pull request, שמרו עליו בגרסאות, והסירו אותו כשהמשימה שקודדה בו מפסיקה להתקיים.",
          },
          {
            type: "text",
            text: "הסדנה מרכיבה עבודה רב-שלבית כקבצי prompt נפרדים שמושרשרים ידנית: prompt תכנון שהופך issue לתכנון מעוגן, prompt מימוש שרץ הצעה מוגבלת אחת מהתכנון, ו-prompt בדיקות שמוסיף מקרי קצה התנהגות שהשתנתה. כל שלב קורא את תוצר השלב הקודם ולא את היסטוריית השיחה, מה שהופך את השרשרת לניתנת לביקורת - אפשר לפתוח שלושה קבצים ולראות בדיוק מה הזרימה עושה. כאשר השרשרת נשברת, התיקון הוא כמעט תמיד קלט מוגדר שחסר: קובץ, פקודה או קריטריון קבלה שהשלב הבא הניח והקודם מעולם לא ייצר.",
          },
        ],
      },
      {
        title: "סיכום שיעור",
        blocks: [
          {
            type: "text",
            text: "כאשר השרשרת עובדת, קבצי ה-prompt עצמם נדירים לשינוי; כאשר היא נשברת, התיקון הוא כמעט תמיד קלט מוגדר שחסר - קובץ, פקודה או קריטריון קבלה שהשלב הבא הניח והקודם מעולם לא ייצר. בדיוק כמו בקוד, כדאי להתייחס לכל שינוי ב-prompt file כאל שינוי מכוון: מה השתנה, למה, ואיזו בדיקה תוכיח שהשינוי עבד.",
          },
        ],
      },
    ],
  },
  "chat-modes": {
    en: [
      {
        title: "Sessions: what they are and what they are not",
        blocks: [
          {
            type: "text",
            text: "A session groups the workspace, conversation, tool calls, and context for one task. A chat is a conversation inside a session. Understanding this distinction matters because sessions are your unit of continuity: in VS Code every agent response is a checkpoint, and Restore Checkpoint rolls back workspace files and the conversation to that point. Checkpoints do not undo terminal commands, network calls, or changes to external services - for those you need Git and the external system itself. Use /fork in a chat to explore an alternative while keeping the original conversation, and remember that session history sync is experimental and policy controlled: turning sync off does not stop model requests.",
          },
          {
            type: "table",
            headers: ["Surface", "Find a previous session", "Continue or recover"],
            rows: [
              ["VS Code Chat", "Sessions list at the top of the Chat view", "Select a session, including Archived ones, then send a follow up"],
              ["VS Code Agents window", "Session list in the left sidebar", "Select a session marked Done, then restore it"],
              ["Copilot CLI", "Sessions tab for full history", "copilot --continue, copilot --resume, or /resume in session"],
              ["github.com coding agent", "Agent session list for the repository", "Open the session log and the pull request it produced"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "A session is not a branch. Separate chats in one workspace can edit the same files. Copilot Memory and Spaces hold context across sessions - a session holds the evidence for one task.",
          },
        ],
      },
      {
        title: "Supplying context deliberately",
        blocks: [
          {
            type: "text",
            text: "Copilot sees the files you open, the symbols you mention, the build commands in your configuration, and the compiler output you paste into chat. The same prompt can produce different answers with different context, which makes context supply the engineer's main lever. Grounding an answer in a specific file with #file mentions beats a whole-repository search for a focused question; #codebase is for whole-repository questions and should be used sparingly because it burns context. For debugging, the single most valuable context is the real terminal block: a failing assertion with file, line, and expected versus actual values produces a grounded answer, while a paraphrase produces guesses. Images and screenshots are for UI questions, not code logic.",
          },
          {
            type: "list",
            items: [
              "#file and #folder mentions - grounding an answer in a specific file or directory",
              "#codebase - whole-repository questions, used sparingly",
              "Symbol selection - asking about one function or class",
              "Compiler output - fixing the real error, not an imagined one",
              "Test output and terminal logs - evidence-driven debugging",
              "Slash commands - common actions: explain, fix, tests, docs, commit message, PR description",
            ],
          },
        ],
      },
      {
        title: "What Copilot is today, and where it runs",
        blocks: [
          {
            type: "text",
            text: "Copilot started as code completion and is now an agentic engineering platform: it assists across the lifecycle - understanding, planning, implementation, testing, debugging, and optimization. It runs in VS Code and Visual Studio, JetBrains CLion and Eclipse, github.com and GitHub Mobile, and the terminal with Copilot CLI. Capabilities differ by surface and plan, and Business and Enterprise differ in policy controls and premium requests.",
          },
          {
            type: "table",
            headers: ["Capability", "What it looks like"],
            rows: [
              ["Completion", "Finishing a build target or a test case as you type"],
              ["Chat", "Explaining an unfamiliar function or macro"],
              ["Edit", "Renaming a symbol across a header and its source"],
              ["Agent", "Closing a defect with build and test validation"],
              ["Plan", "Producing an implementation plan before any edits"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Responsible use: code referencing and public-code matching filters apply, follow local rules for source-code context and sensitive data, and remember that Copilot output is a proposal - a human decides what ships.",
          },
        ],
      },
      {
        title: "Three ways to work: Ask, Plan, Agent",
        blocks: [
          {
            type: "table",
            headers: ["Mode", "Copilot does", "You do"],
            rows: [
              ["Ask", "Answers and explains", "Read and decide"],
              ["Plan", "Researches with read-only tools and drafts a plan", "Review and approve the plan"],
              ["Agent", "Chooses files, edits, and runs commands", "Approve commands, review each edit"],
            ],
          },
          {
            type: "list",
            items: [
              "Start in Plan when the task is ambiguous or spans several files: the plan agent uses read-only tools and does not change code until you approve the plan.",
              "In VS Code and JetBrains you can then choose Start Implementation or Open in Editor to save the plan as Markdown.",
              "Plan mode is available in VS Code, JetBrains IDEs, Xcode, and Eclipse; Agent mode also in Visual Studio 17.14 and later.",
              "Reject a plan that guesses, omits the failing test, or omits validation commands.",
              "Edit is deprecated: it applies edits directly without the agent loop, so use Agent when a change spans files or needs commands.",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "A good plan prompt: 'Plan a fix for issue #1. Use read-only tools. Name the files to change, the failing test case, and the validation commands. State open questions. Do not edit anything.'",
          },
        ],
      },
      {
        title: "Two surfaces, two jobs: inline completions and chat",
        blocks: [
          {
            type: "table",
            headers: ["Surface", "Best for", "Weak for"],
            rows: [
              ["Inline completions", "Local, patterned code as you type", "Decisions that need repository-wide context"],
              ["Chat", "Explanation, cross-file questions, planning", "Typing every line yourself"],
            ],
          },
          {
            type: "list",
            items: [
              "Changing the chat model does not change the completion model - they are configured separately, and the available models depend on the plan and client.",
              "Name the smallest sufficient evidence: a short prompt naming the source file, its header, and the failing assertion beats a long description of the repository.",
              "A completion can compile and still violate ownership, bounds, signedness, or exception-safety rules - apply your review checklist to every accepted block.",
            ],
          },
        ],
      },
    ],
    he: [
      {
        title: "סשנים: מה הם ומה הם לא",
        blocks: [
          {
            type: "table",
            headers: ["משטח", "איפה מוצאים סשן קודם", "איך ממשיכים או משחזרים"],
            rows: [
              ["VS Code Chat", "רשימת הסשנים בראש תצוגת הצ'אט", "בוחרים סשן, כולל כאלה בארכיון, ושולחים המשך"],
              ["חלון ה-Agents ב-VS Code", "רשימת הסשנים בסרגל הצד", "בוחרים סשן שמסומן Done ומשחזרים אותו"],
              ["Copilot CLI", "לשונית Sessions להיסטוריה מלאה", "copilot --continue, copilot --resume, או /resume בסשן"],
              ["סוכן הקוד ב-github.com", "רשימת סשני הסוכן של הריפו", "פותחים את יומן הסשן ואת ה-pull request שנוצר"],
            ],
          },
          {
            type: "text",
            text: "סשן מאגד את סביבת העבודה, השיחה, קריאות הכלי וההקשר עבור משימה אחת. צ'אט הוא שיחה בתוך סשן. ההבחנה הזו חשובה כי סשנים הם יחידת הרציפות שלכם: ב-VS Code כל תגובת סוכן היא checkpoint, ו-Restore Checkpoint מחזיר את קבצי סביבת העבודה ואת השיחה לנקודה ההיא. Checkpoints אינם מבטלים פקודות טרמינל, קריאות רשת או שינויים בשירותים חיצוניים - לאלה אתם צריכים את Git ואת המערכת החיצונית עצמה. השתמשו ב-/fork בצ'אט כדי לחקור חלופה תוך שמירה על השיחה המקורית, וזכרו שסנכרון היסטוריית סשנים הוא ניסיוני ונתון למדיניות: כיבוי סנכרון אינו עוצר בקשות למודל.",
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "סשן אינו ענף. צ'אטים נפרדים באותה סביבת עבודה יכולים לערוך את אותם קבצים. Copilot Memory ו-Spaces מחזיקים הקשר מעבר לסשנים - סשן מחזיק את הראיות למשימה אחת.",
          },
        ],
      },
      {
        title: "אספקת הקשר במודעות",
        blocks: [
          {
            type: "list",
            items: [
              "אזכורי #file ו-#folder - עיגון תשובה בקובץ או בתיקייה מסוימים",
              "#codebase - שאלות על כל הריפו, בשימוש מדוד",
              "בחירת סימבול - שאלה על פונקציה או מחלקה אחת",
              "פלט המהדר - לתקן את השגיאה האמיתית, לא מדומיינת",
              "פלט טסטים ויומני טרמינל - דיבוג מבוסס ראיות",
              "פקודות Slash - פעולות נפוצות: explain, fix, tests, docs, commit message, PR description",
            ],
          },
          {
            type: "text",
            text: "Copilot רואה את הקבצים שאתם פותחים, הסמלים שאתם מזכירים, פקודות ה-build בקונפיגורציה שלכם, ופלט המהדר שאתם מדביקים לצ'אט. אותו prompt יכול לייצר תשובות שונות עם הקשר שונה, מה שהופך אספקת ההקשר למנוף המרכזי של המהנדס. עיגון בתוך קובץ ספציפי עם אזכורי #file עדיף על חיפוש כל-הריפו לשאלה ממוקדת; #codebase מיועד לשאלות כל-הריפו וצריך שימוש מדיד כי הוא צורך הקשר. לדיבוג, ההקשר הכי שווה הוא בלוק הטרמינל האמיתי: אסרציה נכשלת עם קובץ, שורה וערכים צפויים לעומת הערכים בפועל מייצרת תשובה מעוגנת, בעוד פרפרזה מייצרת ניחושים. תמונות וצילומים מיועדים לשאלות ממשק, לא ללוגיקת קוד.",
          },
        ],
      },
      {
        title: "מה Copilot הוא היום, ואיפה הוא רץ",
        blocks: [
          {
            type: "text",
            text: "Copilot החל ככלי השלמת קוד והיום הוא פלטפורמת הנדסה סוכנית: הוא מסייע לאורך כל מחזור החיים - הבנה, תכנון, מימוש, בדיקה, דיבוג ואופטימיזציה. הוא רץ ב-VS Code וב-Visual Studio, ב-JetBrains CLion וב-Eclipse, ב-github.com וב-GitHub Mobile, ובטרמינל עם Copilot CLI. היכולות משתנות לפי משטח ומנוי, ו-Business ו-Enterprise שונים בשליטה על מדיניות ובבקשות פרימיום.",
          },
          {
            type: "table",
            headers: ["יכולת", "איך זה נראה"],
            rows: [
              ["השלמה", "סיום יעד build או מקרה בדיקה תוך כדי הקלדה"],
              ["צ'אט", "הסבר על פונקציה או macro לא מוכרת"],
              ["עריכה", "שינוי שם סימבול בין header למקור שלו"],
              ["סוכן", "סגירת פגם עם ולידציית build וטסטים"],
              ["תכנון", "פלטת תכנית מימוש לפני כל עריכה"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "שימוש אחראי: פילטרים של הפניה לקוד והתאמת קוד ציבורי חלים, עקבו אחרי הכללים המקומיים להקשר קוד ונתונים רגישים, וזכרו שתוצר Copilot הוא הצעה - אדם מחליט מה יוצא לפועל.",
          },
        ],
      },
      {
        title: "שלוש דרכים לעבוד: Ask, Plan, Agent",
        blocks: [
          {
            type: "table",
            headers: ["מצב", "מה Copilot עושה", "מה אתם עושים"],
            rows: [
              ["Ask", "עונה ומסביר", "קורא ומחליט"],
              ["Plan", "חוקר עם כלים לקריאה בלבד ומנסח תכנית", "סוקר ומאשר את התכנית"],
              ["Agent", "בוחר קבצים, עורך ומריץ פקודות", "מאשר פקודות, סוקר כל עריכה"],
            ],
          },
          {
            type: "list",
            items: [
              "התחילו ב-Plan כאשר המשימה עמומה או משתרעת על כמה קבצים: סוכן התכנון משתמש בכלים לקריאה בלבד ולא משנה קוד עד שאתם מאשרים את התכנית.",
              "ב-VS Code וב-JetBrains אפשר אז לבחור Start Implementation או Open in Editor כדי לשמור את התכנית כ-Markdown.",
              "מצב Plan זמין ב-VS Code, ב-JetBrains IDEs, ב-Xcode וב-Eclipse; מצב Agent גם ב-Visual Studio 17.14 ומעלה.",
              "דחו תכנית שרוששת, משמיטה את מקרה הבדיקה הנכשל או משמיטה פקודות אימות.",
              "Edit מיושן: הוא מחיל עריכות ישירות בלי לולאת הסוכן, לכן השתמשו ב-Agent כשהשינוי משתרע על כמה קבצים או דורש פקודות.",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "בקשת תכנון טובה: 'תכנן תיקון ל-issue #1. השתמש בכלים לקריאה בלבד. ציין את הקבצים לשינוי, מקרה הבדיקה הנכשל ופקודות האימות. ציין שאלות פתוחות. אל תערוך כלום.'",
          },
        ],
      },
      {
        title: "שני משטחים, שני תפקידים: השלמות שורתיות וצ'אט",
        blocks: [
          {
            type: "table",
            headers: ["משטח", "למה זה טוב", "למה זה חלש"],
            rows: [
              ["השלמות שורתיות", "קוד מקומי ודפוס תוך כדי הקלדה", "החלטות שדורשות הקשר של כל הריפו"],
              ["צ'אט", "הסברים, שאלות חוצות-קבצים ותכנון", "הקלדה של כל שורה בעצמך"],
            ],
          },
          {
            type: "list",
            items: [
              "שינוי מודל הצ'אט אינו משנה את מודל ההשלמות - הם מוגדרים בנפרד, והמודלים הזמינים תלויים במנוי ובלקוח.",
              "שמו את הראיה המספקת המינימלית: prompt קצר שמציין את קובץ המקור, את ה-header שלו ואת האסרציה הנכשלת עדיף מתיאור ארוך של הריפו.",
              "השלמה יכולה לעבור הידור ועדיין להפר כללי בעלות, גבולות, signedness או בטיחות חריגים - החילו את צ'קליסט הסקירה שלכם על כל בלוק שאתם מקבלים.",
            ],
          },
        ],
      },
      {
        title: "הערות תרגול",
        blocks: [
          {
            type: "text",
            text: "בחרו את המצב לפי האופי של העבודה: Ask (לשעבר Chat) לשיתוף שלב-אחר-שלב שבו אתם מנוטים וסוקרים כל צעד; Plan לחקירה וטיוב תכנון לפני כל עריכה - התכנון מציין קבצים, קריטריוני קבלה ופקודות אימות, ולחיצת Start Implementation מעבירה אותו לביצוע; Agent לעריכות והרצת פקודות עם אישורים; ו-Autopilot לעבודה אוטונומית בתוך ההרשאות עד שהמשימה נחשבת גמורה. Autopilot הוא מצב, לא רמת הרשאה נוספת - והוא לא משנה את רמת ההרשאות שלכם.",
          },
          {
            type: "text",
            text: "רמות ההרשאה הן הצד השני של אותו בורר: Manual (ברירת המחדל) סוקרת פעולות שלא אושרו מראש; Assisted מפקידה את ההחלטה על מודל נוסף שעלול לטעות; ו-Allow all מדלגת על אישורים שגרתיים - כולל הרסניים - אבל לא עוקפת מדיניות ארגון או מגבלות sandbox. בחרו את שילוב המצב וההרשאה במודעות: Manual עם Interactive הוא בסיס המעבדות, Plan שייך לעבודה רחבה, ו-Autopilot עם Allow all דורש החלטה מפורשת ובדיקה אנושית.",
          },
        ],
      },
      {
        title: "סיכום שיעור",
        blocks: [
          {
            type: "text",
            text: "פקודות ה-slash הן הקיצור היומי של אותו עולם: /explain מסביר קוד נבחר, /fix מציע תיקון לבחירה או לשגיאה, /tests מייצר בדיקות, /optimize מציע שיפורי ביצועים ו-/doc כותב תיעוד. השתמשו בהם בשגרה - לא כחליפין לחשיבה, אכימולטטורים ליצירת שלד עבודה מהיר. inline chat, שמופעל עם Ctrl/Cmd+I, מביא את אותן יכולות לתוך העורך בלי לעזוב את הקובץ - מושלם לשינויים קטנים ומקומיים שדורשים עיגון מיידי בקוד.",
          },
        ],
      }
    ],
  },
  "agentic-workflows": {
    en: [
      {
        title: "The agent loop in practice",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
    I["Agree on a plan"] --> A["Agent edits one scoped increment"]
    A --> C["Keep or undo each change"]
    C --> B["Run build and tests"]
    B --> F{"Real failure?"}
    F -->|yes| P["Paste the exact output back to the agent"]
    P --> A
    F -->|no| D["Review the final diff"]`,
          },
          {
            type: "text",
            text: "Use the Plan agent to agree on an approach before any code changes. The plan should name files, acceptance criteria, and validation gates - and you should reject assumptions that are not supported by the repository. Then the agent edits one scoped increment at a time, you keep or undo each change, and the build and test commands run after every increment. When something fails, paste the exact output back to the agent rather than describing it: the compiler diagnostic, the test failure including file and line. Ask the agent to fix the failing check, not to silence it.",
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Never weaken a test. Changing assertions or deleting a test to get a green run is a failed task, not a passed one. Reject any fix that deletes an assertion or changes an expected value without a contract change.",
          },
          {
            type: "text",
            text: "The debug loop has six disciplined steps: reproduce the failure with the exact command; paste the full error or assertion, not a paraphrase; attach the relevant files; ask for at most three hypotheses, each with file-and-line evidence; pick one hypothesis, make the smallest change, and rerun the same command so the before and after outputs are comparable; and if the result contradicts the hypothesis, discard it and refresh context. This loop is what turns an agent from a suggestion machine into a debugging partner - every step forces evidence into the conversation and verification out of it. A second opinion is part of the loop too: once a fix passes, a subagent or a reviewer persona can be asked to argue against it, because a passing test is not approval of ownership, interface contracts, or policy.",
          },
        ],
      },
      {
        title: "Debugging with evidence, not adjectives",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
    R["Reproduce with the exact command"] --> P["Paste the full assertion and attach files"]
    P --> H["Ask for at most three hypotheses with evidence"]
    H --> X["Name one disproof command per hypothesis"]
    X --> F["Apply the smallest fix and rerun the same command"]
    F --> Q{"Result matches the hypothesis?"}
    Q -->|no| H
    Q -->|yes| V["Close with tests, checklist, sanitizers"]`,
          },
          {
            type: "table",
            headers: ["Anti-pattern", "Why it fails"],
            rows: [
              ["Describing the error in your own words", "Introduces assumptions Copilot then follows"],
              ["Asking 'fix it' with no scope", "Invites broad edits and weakened tests"],
              ["Accepting the first plausible patch", "Plausible is not proven"],
              ["Long session without restating constraints", "Context drift drops the validation gates"],
              ["Treating a passing test as approval", "Tests do not cover ownership, contracts, or policy"],
            ],
          },
          {
            type: "text",
            text: "The debug loop has six disciplined steps: reproduce the failure with the exact command; paste the full error or assertion, not a paraphrase; attach the relevant files; ask for at most three hypotheses with evidence for each; pick one hypothesis, make the smallest change, and rerun the same command so the before and after outputs are comparable; and if the result contradicts the hypothesis, discard it and refresh context. This loop is what turns the agent from a suggestion machine into a debugging partner - every step forces evidence into the conversation and forces verification out of it.",
          },
        ],
      },
    ],
    he: [
      {
        title: "לולאת הסוכן במעשה",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
    I["מסכימים על תוכנית"] --> A["הסוכן עורך תוספת ממוסגרת אחת"]
    A --> C["שומרים או מבטלים כל שינוי"]
    C --> B["מריצים build וטסטים"]
    B --> F{"כשל אמיתי?"}
    F -->|כן| P["מדביקים את הפלט המדויק חזרה לסוכן"]
    P --> A
    F -->|לא| D["סוקרים את ה-diff הסופי"]`,
          },
          {
            type: "text",
            text: "השתמשו בסוכן התכנון כדי להסכים על גישה לפני כל שינוי בקוד. התכנון צריך להזכיר קבצים, קריטריוני קבלה ושערי אימות - ולדחות השערות שאינן נתמכות על ידי הריפו. ואז הסוכן עורך הצעה מוגבלת אחת בכל פעם, אתם שומרים או מבטלים כל שינוי, ופקודות ה-build והבדיקות רצות אחרי כל הצעה. כאשר משהו נכשל, הדביקו חזרה לסוכן את הפלט המדויק ולא תיאור שלכם: הדיאגנוסטיקה של המהדר, כשל הטסט כולל קובץ ושורה. בקשו מהסוכן לתקן את הבדיקה הנכשלת, לא להשתיק אותה.",
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "לעולם אל תחלישו טסט. שינוי אסרציות או מחיקת טסט כדי לקבל ריצה ירוקה היא משימה כושלת, לא עוברת. דחו כל תיקון שמוחק אסרציה או משנה ערך צפוי ללא שינוי בחוזה.",
          },
        ],
      },
      {
        title: "דיבוג עם ראיות, לא עם תארים",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
    R["משחזרים עם הפקודה המדויקת"] --> P["מדביקים את האסרציה המלאה ומצרפים קבצים"]
    P --> H["מבקשים לכל היותר שלוש השערות עם ראיות"]
    H --> X["מציינים פקודת הפרכה אחת לכל השערה"]
    X --> F["מיישמים את התיקון הקטן ביותר ומריצים שוב את אותה פקודה"]
    F --> Q{"התוצאה תואמת את ההשערה?"}
    Q -->|לא| H
    Q -->|כן| V["סוגרים עם טסטים, צ'קליסט, sanitizers"]`,
          },
          {
            type: "table",
            headers: ["אנטי-תבנית", "למה זה נכשל"],
            rows: [
              ["לתאר את השגיאה במילים שלכם", "מכניס הנחות שה-Copilot אחר כך הולך אחריהן"],
              ["לבקש 'תתקן את זה' בלי היקף", "מזמין עריכות רחבות וטסטים מרופפים"],
              ["לקבל את התיקון הסביר הראשון", "סביר אינו מוכח"],
              ["סשן ארוך בלי לחזור על המגבלות", "סחף הקשר מפיל את שערי האימות"],
              ["להתייחס לטסט שעובר כאישור", "טסטים לא מכסים בעלות, חוזים או מדיניות"],
            ],
          },
          {
            type: "text",
            text: "לולאת הדיבוג כוללת שישה שלבים ממושמעים: לשחזר את הכשל עם הפקודה המדויקת; להדביק את השגיאה או האסרציה המלאה, לא פרפרזה; לקשר את הקבצים הרלוונטיים; לבקש שלוש השערות לכל היותר עם ראיה לכל אחת; לבחור השערה אחת, לבצע את השינוי הקטן ביותר ולהריץ שוב את אותה פקודה כך שהפלט של לפני ואחרי ניתן להשוואה; ואם התוצאה סותרת את ההשערה, לפשט אותה ולרענן את ההקשר. הלולאה הזו היא מה שהופך את הסוכן ממכונת הצעות לשותף דיבוג - כל שלב מכריח ראיות להיכנס לשיחה ואימות לצאת ממנה.",
          },
        ],
      },
      {
        title: "הערות תרגול",
        blocks: [
          {
            type: "text",
            text: "לולאת הדיבוג כוללת שישה שלבים ממושמעים: לשחזר את הכשל עם הפקודה המדויקת; להדביק את השגיאה או האסרציה המלאה ולא פרפרזה; לקשר את הקבצים הרלוונטיים עם אזכורים; לבקש שלוש השערות לכל היותר, כל אחת עם ראיה של קובץ ושורה; לבחור השערה אחת, לבצע את השינוי הקטן ביותר ולהריץ שוב את אותה פקודה כך שהפלט של לפני ואחרי ניתן להשוואה; ואם התוצאה סותרת את ההשערה, לפשט אותה ולרענן את ההקשר. הלולאה הזו היא מה שהופך את הסוכן ממכונת הצעות לשותף דיבוג - כל שלב מכריח ראיות להיכנס לשיחה ואימות לצאת ממנה.",
          },
          {
            type: "text",
            text: "נקודת מבט שנייה היא חלק מהלולאה: אחרי שתיקון עובר, אפשר לבקש מסוכן ביקורת או מומחה ונדור לווכח נגד התיקון, כי טסט עובר הוא לא אישור לבעלות, לחוזים או למדיניות. אנטי-דפוסים שכדאי להכיר: תיאור השגיאה במילים שלכם מחדיר הנחות שהמודל אחר כך עוקב אחריהן; בקשת 'תקן את זה' בלי היקף מזמינה עריכות רחבות וטסטים מוחלשים; קבלת הטלאה הסבירה הראשונה מניחה שסבירות היא הוכחה; וסשן ארוך בלי רענון אילוצים מאבד את שערי האימות בדרך.",
          },
        ],
      },
      {
        title: "סיכום שיעור",
        blocks: [
          {
            type: "text",
            text: "הבדל חשוב בין סוכן למכונת השלמות הוא היכולת לרוץ, לצפות ולתקן. שלב ה'הרצה' הוא מה שמייצר את ההבדל הזה - ולכן תמיד ספקו לסוכן דרך לאמת את עצמו: טסט נכשל, פקודת build או כלל lint. התחילו במצב Plan כאשר המשימה עמומה או חוצה כמה קבצים, ודחו תכנון שנוחש, השמט את הטסט הנכשל או השמט פקודות אימות. ואז עדכנו את התכנון עד שהוא מציע מסלול שאתם מוכנים לאשר.",
          },
        ],
      },
      {
        title: "תרגול נוסף",
        blocks: [
          {
            type: "text",
            text: "הטמיעו את לולאת האימות בהוראות וב-prompt files כך שהצוות כולו יירש אותה: כל תיקון מתחיל בשחזור עם פקודה מדויקת, כל הנחה מקבלת ראיה, וכל שינוי מסתיים בהרצה מחדש של אותה פקודה. הכשירו את הסוכן מראש - פקודות ה-build והבדיקות ב-AGENTS.md - כך שלכל סשן תהיה אותה רמת עוגן. ולמחרת, כשתסתכלו אחורה, תראו שההבדל בין תיקון מהיר לתיקון בטוח הוא לא המודל - אילו ראיות ביקשתם ואיזה אימות דרשתם.",
          },
          {
            type: "text",
            text: "מתי לעצור את הסוכן ולקחת פיקוד: כאשר הוא מתחיל להחליש או למחוק את הטסט שכתבתם עבורו; כאשר הוא מציע לשנות ערך צפוי במקום לשנות קוד; או כאשר הוא כבר שלוש איטרציות באותו כיוון נכשל. עצירה מוקדמת עם הצהרת בעיה - 'השערה X נסתיימה, הנה הראיה' - שווה יותר מלחץ בלולאה. דעו מתי לנצח ולמתי לזרוק, ואתם הנהגים של הזרימה.",
          },
        ],
      }
    ],
  },
  "copilot-coding-agent": {
    en: [
      {
        title: "What makes a delegatable issue",
        blocks: [
          {
            type: "text",
            text: "Before you assign an issue to the coding agent, rewrite it the way you would brief a contractor. The workshop rule of thumb: the issue must name the files to change, the acceptance criteria as a checklist the agent can run, the validation commands it must pass, and the open questions it should escalate rather than answer. An issue that only describes a symptom produces a fix that silences the symptom. An issue that names the failing test, the expected result, and the build command produces a change your CI can vouch for. Give the agent an executable definition of done - the literal commands - so 'green' has one meaning. Before you delegate, also ask whether a junior engineer could complete the issue with only the information you gave them; the same test applies to the coding agent, and the answer reveals every assumption you left unstated.",
          },
          {
            type: "text",
            text: "AGENTS.md is the contract between your repository and every coding agent: the build commands, the test commands, the intentional patterns, and the rule that agent output is a proposal a human approves. Keep it current - a stale AGENTS.md is worse than none, because the agent trusts it. Reviewing the delegation is a skill of its own: open the agent's session log and read which commands it actually ran, compare them to the ones you documented, and fix the documentation when they diverge. Over time the team learns which kinds of issues the agent handles well - typically small, well-scoped defects with a clear expected result - and which it should not be given, because the delegation habits you build now decide what the agent is trusted with later.",
          },
          {
            type: "list",
            items: [
              "Name the exact files or modules in scope, and what is out of scope",
              "State acceptance criteria as a checklist the agent can run",
              "Include the failing test and expected result when delegating a defect",
              "List the validation commands: build, tests, and linters",
              "List open questions the agent should escalate, not answer",
            ],
          },
          {
            type: "list",
            items: [
              "Name the exact files or modules in scope, and what is out of scope",
              "Acceptance criteria as a checklist with one testable line each",
              "The literal build, test, and (where available) sanitizer commands",
              "A statement of what the agent must NOT touch (generated code, lockfiles)",
              "Open questions listed explicitly, with an instruction to escalate, not guess",
            ],
          },
        ],
      },
      {
        title: "Controls that keep delegation safe",
        blocks: [
          {
            type: "table",
            headers: ["Control", "Why it matters"],
            rows: [
              ["Tool approval", "Prevents unreviewed terminal commands or edits"],
              ["Auto-approval rules", "Reduce friction for known safe commands only"],
              ["Request limits", "Bound cost and run time"],
              ["Todo lists", "Make multi-step work visible"],
              ["Keep or undo", "Lets you reject an edit after inspection"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "AGENTS.md is the contract between your repository and any coding agent: build commands, test commands, intentional patterns, and the rule that agent output is a proposal a human approves. Keep it current - a stale AGENTS.md is worse than none, because the agent trusts it.",
          },
        ],
      },
      {
        title: "Local, background, and cloud agents",
        blocks: [
          {
            type: "table",
            headers: ["Placement", "How it starts", "Inspect via", "Approval"],
            rows: [
              ["Local", "IDE or CLI prompt", "Session log and diff", "Human at each step"],
              ["Background", "Detached session in the IDE", "Session log after completion", "Human before merge"],
              ["Cloud", "Issue assigned to the coding agent", "Pull request and agent session log", "Human review and required approvals"],
            ],
          },
          {
            type: "list",
            items: [
              "Local agents are interactive and easiest to inspect; background agents run while you work on something else; the cloud coding agent works in an Actions-based environment and returns a pull request.",
              "Prepare the cloud agent's environment: compiler, build system, headers, and any approved caches.",
              "Iterate through pull request review comments and read the session log before merging.",
              "Never let an agent approve its own output - a human always approves.",
            ],
          },
        ],
      },
      {
        title: "Agents that invoke other agents",
        blocks: [
          {
            type: "text",
            text: "Modern Copilot setups compose agents rather than treating one agent as a monolith. Custom agents (.github/agents/*.agent.md) give each specialist a narrow role, and an orchestrating agent can invoke them in sequence: plan, implement, test, then have a reviewer audit the diff before you ever see it. The same composition happens on the GitHub side: when the coding agent opens its draft PR, Copilot code review can run against it, and the coding agent then iterates on the review comments - two agents working the same pull request, with you as the final approver.",
          },
          {
            type: "mermaid",
            code: `flowchart LR
  U[You: precise issue / prompt] --> O[Orchestrator agent]
  O -->|delegates plan| P[planner agent]
  O -->|delegates code| I[implementer agent]
  I -->|delegates tests| T[test-writer agent]
  I -->|delegates audit| R[reviewer agent]
  R -->|diff + evidence| O
  O -->|draft PR| GH[Copilot code review agent]
  GH -->|review comments| O
  O -->|proposal| H((Human approves))`,
          },
          {
            type: "code",
            lang: "markdown",
            code: `---
name: test-writer
description: Writes failing tests first, then leaves the implementation to others. Invoke after a plan exists and before code is accepted.
tools: ["codebase", "search", "editFiles"]
model: Claude Sonnet 4
---
You are a test specialist.
- Never modify production code; only tests.
- Every new behavior gets a failing test BEFORE any implementation.
- Name tests after the acceptance criterion they verify.
- Output a checklist mapping criterion -> test name.`,
          },
          {
            type: "code",
            lang: "markdown",
            code: `# Delegation rules (AGENTS.md or an orchestrator agent file)
1. First invoke @planner and produce a written plan. Stop and wait for approval.
2. Then implement the plan yourself, file by file.
3. Invoke @test-writer to add a failing test for each acceptance criterion.
4. Invoke @reviewer to audit the diff against AGENTS.md.
5. Never approve your own diff - a human approves. Report after each handoff
   what was delegated, to whom, and what came back.`,
          },
          {
            type: "table",
            headers: ["Delegation pattern", "Who invokes whom", "Where it runs"],
            rows: [
              [
                "Orchestrator + specialists",
                "One agent invokes custom agents (planner, test-writer, reviewer)",
                "IDE agent sessions / Copilot CLI",
              ],
              [
                "Coding agent + code review",
                "Coding agent opens a draft PR; Copilot code review agent reviews it; the coding agent iterates",
                "GitHub cloud (sandboxed session)",
              ],
              [
                "Agent files follow-up work",
                "An agent (or you) opens a new issue and assigns it to Copilot, chaining delegations",
                "GitHub issues + coding agent",
              ],
              [
                "Agent invokes tools-as-agents",
                "An agent calls an MCP server or script that itself runs a model (e.g. a triage pipeline)",
                "Sandbox or local terminal",
              ],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Every handoff multiplies assumptions. Instruct orchestrating agents to state, after each delegation, what they asked for, what came back, and how they verified it - otherwise you are debugging a chain of silent guesses.",
          },
        ],
      },
      {
        title: "Which agent is running, and when",
        blocks: [
          {
            type: "text",
            text: "Before you can manage agents you must be able to see them: which one is active, what it is doing right now, and when each step started and finished. Each placement has its own observation surface, and the rule of thumb is that the session log is the single source of truth for what actually ran.",
          },
          {
            type: "table",
            headers: [
              "Surface",
              "What it shows",
              "When to use it",
            ],
            rows: [
              [
                "IDE Chat view (agent mode)",
                "Current mode (Plan/Ask/Agent), the live todo list, each tool call as it happens, and running vs. finished status",
                "While a local or background agent works in front of you",
              ],
              [
                "Agents view on github.com (github.com/copilot)",
                "All cloud coding-agent sessions across your repos, with queued / in progress / completed status and timestamps",
                "To see which delegated issues are being worked on right now",
              ],
              [
                "Draft PR body and its session-log link",
                "The agent's task checklist ticking off live, plus a link to the full session log of the sandboxed run",
                "To follow one coding-agent run from issue to PR",
              ],
              [
                "Session log inside the PR",
                "The exact commands executed, files edited, tests run, and the reasoning between steps",
                "To verify the agent did what you asked, in the order you asked",
              ],
              [
                "Commit and comment timeline on the PR",
                "When copilot pushed commits, when it responded to review comments, when it marked the PR ready",
                "To reconstruct the timeline after the fact",
              ],
            ],
          },
          {
            type: "ordered",
            items: [
              "Open the agents view to see every active session and its status before you assign new work.",
              "Open the session log of a running session and check the last executed command - that is what the agent is doing 'now'.",
              "Compare the log's commands against the ones documented in AGENTS.md; divergence means drift, not progress.",
              "Check the task checklist in the draft PR body: each ticked criterion is a claimed result, each empty box is pending work.",
              "After completion, read the timeline of commits and comments to see when each phase started and ended.",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "An agent that cannot show you what it is doing is an agent you cannot manage. If a run looks stalled, open its session log first and read the last few commands - before stopping and re-delegating.",
          },
        ],
      },
      {
        title: "Seeing the results and checking the outcome",
        blocks: [
          {
            type: "text",
            text: "An agent's output is a set of claims until evidence proves them. The result you 'see' is the draft PR; the outcome you 'check' is the chain of evidence behind it: the session log showing the right commands ran, the diff touching only in-scope files, the tests passing on the agent's branch, and every acceptance criterion mapped to something you can point at.",
          },
          {
            type: "code",
            lang: "bash",
            code: `# See what the agent claims and what checks say
gh pr view 42 --comments        # PR body + bot comments + session-log link
gh pr checks 42                 # CI / test status on the agent's branch
gh pr diff 42                   # the full diff to read

# Reproduce the result locally before approving
gh pr checkout 42
npm ci && npm run build && npm test

# Trace when the agent worked
gh pr view 42 --json commits,comments,state`,
          },
          {
            type: "table",
            headers: [
              "Claim in the PR",
              "Evidence that checks the outcome",
            ],
            rows: [
              ["'Tests pass'", "Run the suite yourself on the checked-out branch; read the session log for the exact test command"],
              ["'All acceptance criteria met'", "Map each checklist item to a diff hunk or test name; comment on anything unmapped"],
              ["'No unrelated changes'", "gh pr diff -- name-only against the in-scope file list from the issue"],
              ["'Followed project conventions'", "Compare executed commands and style to AGENTS.md; fix the doc if it drifted"],
              ["'Session completed normally'", "Read the session log end-to-end: no skipped validation, no weakened tests"],
            ],
          },
          {
            type: "ordered",
            items: [
              "Read the session log first - it tells you what actually ran, before you read a single line of diff.",
              "Check the diff for scope: anything outside the issue's file list is a change request.",
              "Check out the branch and run build and tests on your machine; a passing suite the agent never let you re-run is not your green.",
              "Verify each acceptance criterion against concrete evidence and leave line-level comments on weak spots.",
              "Approve, merge, or reject - and write down which kind of delegation worked, so the next issue is scoped better.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "The worst outcome is a plausible diff with no evidence trail. If the session log is missing steps or the checks are red, the correct move is to reject or re-delegate - not to run the tests 'later'.",
          },
        ],
      },
      {
        title: "The full agentic workflow, end to end",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
  A[1. Write issue: scope, criteria, validation commands] --> B[2. Prepare AGENTS.md + custom agents]
  B --> C[3. Assign issue to Copilot]
  C --> D[4. Sandboxed session: plan, implement, test]
  D --> E{5. Observe: agents view + session log}
  E -->|drift or stall| F[Steer: comment on the PR / stop and re-scope]
  F --> D
  E -->|on track| G[6. Draft PR with task checklist + session-log link]
  G --> H[7. Copilot code review agent audits]
  H --> I[8. You verify: log, diff, checkout, run tests]
  I -->|evidence missing| F
  I -->|evidence complete| J[9. Approve and merge]
  J --> K[10. Retro: what delegated well, update AGENTS.md]
  K -.->|next delegation| A`,
          },
          {
            type: "ordered",
            items: [
              "Frame: write the issue with scope, acceptance-criteria checklist, and the literal validation commands.",
              "Equip: keep AGENTS.md and custom agents current so every session starts from the same contract.",
              "Delegate: assign the issue to Copilot; the agent clones, installs, and works in a sandboxed cloud session.",
              "Observe: watch the agents view and session log; the task checklist in the draft PR shows claimed progress live.",
              "Steer: answer review comments and push back on drift through the PR thread - the agent iterates on the same branch.",
              "Audit: let Copilot code review run against the draft PR; its comments become the next round of the loop.",
              "Verify: check out the branch, run build and tests yourself, map every criterion to evidence.",
              "Decide: approve and merge, or reject with a specific reason; never let an agent approve its own work.",
              "Learn: record which issue shapes produced good PRs and fold the lessons back into AGENTS.md.",
            ],
          },
          {
            type: "callout",
            calloutKind: "success",
            text: "The loop is the product: frame, equip, delegate, observe, steer, audit, verify, decide, learn. Each pass through it makes the next delegation cheaper and safer - the agent gets more trust only in proportion to the evidence you demanded.",
          },
        ],
      },
    ],
    he: [
      {
        title: "מה הופך issue להלצת-האצלה",
        blocks: [
          {
            type: "list",
            items: [
              "מנו את הקבצים או המודולים המדויקים בהיקף, ומה מחוץ להיקף",
              "נסחו קריטריוני קבלה כצ'קליסט שהסוכן יכול להריץ",
              "כשמאצילים תקלה - כללו את הטסט הנכשל ואת התוצאה המצופה",
              "פרטו את פקודות האימות: build, טסטים ו-linters",
              "פרטו שאלות פתוחות שהסוכן צריך להסלים במקום לענות",
            ],
          },
          {
            type: "list",
            items: [
              "קריטריוני קבלה כצ'קליסט, שורה אחת ניתנת לבדיקה לכל פריט",
              "פקודות ה-build, הטסטים וה-sanitizers (היכן שזמין) המילוליות",
              "הצהרה מה הסוכן אסור לגעת בו (קוד מיוצר, lockfiles)",
              "שאלות פתוחות מפורשות, עם הוראה להסלים ולא לנחש",
            ],
          },
          {
            type: "text",
            text: "לפני שאתם מקצים issue לסוכן הקוד, כתבו אותו מחדש כמו שאתם מגייסים עובד בחוזה. כלל האצבע של הסדנה: ה-issue חייב לציין את הקבצים לשינוי, את קריטריוני הקבלה כ-checklist שהסוכן יכול להריץ, את פקודות האימות שהוא חייב לעבור, ואת השאלות הפתוחות שהוא צריך להעביר הלאה ולא לענות עליהן. issue שמתאר רק סימפטום מייצר תיקון שמשתק את הסימפטום. issue שמציין את הטסט הנכשל, את התוצאה הצפויה ואת פקודת ה-build מייצר שינוי שה-CI שלכם יכול להעיד עליו. תנו לסוכן הגדרת סיום ברת-הרצה - הפקודות המילוליות - כך של'ירוק' יש משמעות אחת.",
          },
        ],
      },
      {
        title: "בקרים שמשאירים האצלה בטוחה",
        blocks: [
          {
            type: "table",
            headers: ["בקר", "למה זה חשוב"],
            rows: [
              ["אישור כלים", "מונע פקודות טרמינל או עריכות בלי סקירה"],
              ["כללי אישור אוטומטי", "מצמצמים חיכוך רק לפקודות מוכרות ובטוחות"],
              ["מגבלות בקשות", "תוחמות עלות וזמן ריצה"],
              ["רשימות משימות", "הופכות עבודה רב-שלבית לגלויה"],
              ["שמירה או ביטול", "מאפשר לדחות עריכה אחרי בדיקה"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "AGENTS.md הוא החוזה בין הריפו שלכם לכל סוכן קוד: פקודות build, פקודות טסטים, דפוסים מכוונים, והכלל שפלט הסוכן הוא הצעה שאדם מאשר. שמרו אותו מעודכן - AGENTS.md מיושן גרוע מהיעדרו, כי הסוכן בוטח בו.",
          },
          {
            type: "text",
            text: "AGENTS.md הוא החוזה בין הריפו שלכם לכל סוכן קוד: פקודות build, פקודות בדיקות, דפוסים מוסכמים, והכלל שתוצרת הסוכן היא הצעה שאדם מאשר. שמרו על עדכניות - AGENTS.md מיושן גרוע מ-AGENTS.md שאין, כי הסוכן סומך עליו.",
          },
        ],
      },
      {
        title: "סוכנים מקומיים, רקע וענן",
        blocks: [
          {
            type: "table",
            headers: ["מיקום", "איך זה מתחיל", "איך בודקים", "אישור"],
            rows: [
              ["מקומי", "פקודה ב-IDE או ב-CLI", "לוג הסשן וה-diff", "אדם בכל שלב"],
              ["רקע", "סשן מנותק ב-IDE", "לוג הסשן אחרי השלמה", "אדם לפני מיזוג"],
              ["ענן", "issue שהוקצה לסוכן הקוד", "pull request ולוג הסשן של הסוכן", "סקירה אנושית ואישורים נדרשים"],
            ],
          },
          {
            type: "list",
            items: [
              "סוכנים מקומיים אינטראקטיביים וקלים לבדיקה; סוכני רקע רצים בזמן שאתם עובדים על משהו אחר; סוכן הקוד בענן עובד בסביבת Actions ומחזיר pull request.",
              "הכינו את סביבת הענן של הסוכן: מהדר, מערכת build, headers וכל מטמון מאושר.",
              "עברו על הערות הסקירה של ה-pull request וקראו את לוג הסשן לפני המיזוג.",
              "לעולם אל תנו לסוכן לאשר את התוצר של עצמו - אדם תמיד מאשר.",
            ],
          },
        ],
      },
      {
        title: "הערות תרגול",
        blocks: [
          {
            type: "text",
            text: "AGENTS.md הוא החוזה בין הריפו שלכם לכל סוכן קוד: פקודות build, פקודות בדיקות, דפוסים מוסכמים, והכלל שתוצרת הסוכן היא הצעה שאדם מאשר. שמרו על עדכניות - AGENTS.md מיושן גרוע מ-AGENTS.md שאין, כי הסוכן סומך עליו. סקירת האצלה היא מיומנות בפני עצמה: פתחו את לוג הסשן של הסוכן וקראו אילו פקודות הוא באמת הריץ, השוו אותן לאלה שמתועדות, ותקנו את התיעוד כשהן חורגות.",
          },
          {
            type: "text",
            text: "עם הזמן הצוות לומד איזה סוג issues הסוכן מטפל בהם טוב - בדרך כלל פגמים קטנים מוגדרים היטב עם תוצאה צפויה ברורה - ואילו issues לא כדאי לתת לו. הרגלי ההאצלה שאתם בונים עכשיו מחליטים מה הסוכן זוכה באמון בהמשך. ואזכרו: הסוכן רץ בענן, משכפל את הריפו, מממש בסביבת sandbox ומפתח draft pull request - התפקיד שלכם עובר מכתיבת קוד לכתיבת משימות מדויקות ולסגירת טבעות סביב תוצאות.",
          },
        ],
      },
      {
        title: "סיכום שיעור",
        blocks: [
          {
            type: "text",
            text: "issue שמייצרים PRים טובים כוללים: היקף ברור, שלבי שחזור או דוגמאות, וקריטריוני קבלה ניתנים לבדיקה. issue עמום מייצר PR גרוע - וזה לא כשל של הסוכן, אלא של ההכנה. לפני כל האצלה בדקו שיש לכם הגדרת סיום ברת-הרצה: פקודות ה-build והבדיקות המילוליות, התוצאה הצפויה, ורשימת מה שנחשב מחוץ להיקף. רק אז כדאי ללחוץ על האצלה.",
          },
        ],
      },
      {
        title: "תרגול נוסף",
        blocks: [
          {
            type: "text",
            text: "סקרו את ה-pull request של הסוכן כמו שסוקרים קוד של מתחיל בתחילת הדרך: הריצו את הקוד, קראו את ה-diff שורה-שורה, זהו מה משתנה ומה נשאר, וחשבו אם הייתם כותבים את זה. אם ה-diff מכיל שינויים שלא ביקשתם - בקשו להסיר אותם. אם הוא נותק מאמצע - בקשו השלמה. והבינו שהייחוס ל-Copilot ב-pull request הוא לא כתם, הוא ראיה: הוא אומר לעתיד מה נעשה ע\"י מי ואיזה אדם אימת את זה.",
          },
          {
            type: "text",
            text: "בנו על הזמן: רשמו לכל האצלה כמה זמן לקח מה-issue ועד draft PR מוסקר, ומה היה הצורך בתיקון ידני. שלושה עד חמישה ממצאים כאלה יגידו לכם במדויק אילו סוגי משימות הסוכן שלכם מסוגל להן - והמידע הזה שווה זהב לכל צוות שמחליט אם לחפש האצלה נוספת או לוותר עליה.",
          },
        ],
      },
      {
        title: "סיכום ומסירה",
        blocks: [
          {
            type: "text",
            text: "צירוף העולם: השתמשו ב-Copilot coding agent כשכבת עומס, לא כקסם. ה-issue הטוב ביותר שלכם הוא זה שהייתם ממנים למהנדס חדש עם גישה מלאה - היקף, ראיות, בדיקות וגבולות. וזכרו שה-agent רץ בענן על עותק של הריפו: מה שקורה ב-sandbox נשאר שם עד שאתם מאשררים merge. זה מה שמאפשר לכם לנסות האצלה בהרגעה - הכישלון המקומי ביותר הוא draft PR שדוחים.",
          },
          {
            type: "text",
            text: "עקבו אחרי כל האצלה: פתחו את לוג הסשן של הסוכן, קראו אילו פקודות הוא הריץ, השוו ל-AGENTS.md שלכם, ותקנו את מה שסטה. לוג הוא הראיה שלכם - בלעדיו אתם מנהלים סוכן כקופסה שחורה.",
          },
        ],
      },
      {
        title: "סוכנים שקוראים סוכנים אחרים",
        blocks: [
          {
            type: "text",
            text: "מערכות Copilot מודרניות מרכיבות סוכנים במקום לטפל בסוכן אחד כמונולית. סוכנים מותאמים (‎.github/agents/*.agent.md) נותנים לכל מומחה תפקיד צר, וסוכן מתזמר יכול לקרוא להם בסדר: תכנן, ממש, בדוק - ואז סוקר מבקר את ה-diff לפני שאתם רואים אותו. אותו שילוב קורה גם בצד GitHub: כשסוכן הקוד פותח את ה-draft PR, סוכן סקירת הקוד יכול לרוץ עליו, וסוכן הקוד אז עובר על הערות הסקירה - שני סוכנים על אותו pull request, עם האדם כאיש האישור הסופי.",
          },
          {
            type: "mermaid",
            code: `flowchart LR
  U[אתם: issue/פרומפט מדויק] --> O[סוכן מתזמר]
  O -->|מאציל תכנון| P[סוכן planner]
  O -->|מאציל קוד| I[סוכן implementer]
  I -->|מאציל טסטים| T[סוכן test-writer]
  I -->|מאציל ביקורת| R[סוכן reviewer]
  R -->|diff וראיות| O
  O -->|draft PR| GH[סוכן Copilot code review]
  GH -->|הערות סקירה| O
  O -->|הצעה| H((אדם מאשר))`,
          },
          {
            type: "code",
            lang: "markdown",
            code: `---
name: test-writer
description: Writes failing tests first, then leaves the implementation to others. Invoke after a plan exists and before code is accepted.
tools: ["codebase", "search", "editFiles"]
model: Claude Sonnet 4
---
You are a test specialist.
- Never modify production code; only tests.
- Every new behavior gets a failing test BEFORE any implementation.
- Name tests after the acceptance criterion they verify.
- Output a checklist mapping criterion -> test name.`,
          },
          {
            type: "code",
            lang: "markdown",
            code: `# Delegation rules (AGENTS.md or an orchestrator agent file)
1. First invoke @planner and produce a written plan. Stop and wait for approval.
2. Then implement the plan yourself, file by file.
3. Invoke @test-writer to add a failing test for each acceptance criterion.
4. Invoke @reviewer to audit the diff against AGENTS.md.
5. Never approve your own diff - a human approves. Report after each handoff
   what was delegated, to whom, and what came back.`,
          },
          {
            type: "table",
            headers: ["דפוס האצלה", "מי קורא למי", "איפה זה רץ"],
            rows: [
              [
                "מתזמר + מומחים",
                "סוכן אחד קורא לסוכנים מותאמים (planner, test-writer, reviewer)",
                "סשני הסוכן ב-IDE / Copilot CLI",
              ],
              [
                "סוכן קוד + סקירת קוד",
                "סוכן הקוד פותח draft PR; סוכן Copilot code review סוקר; סוכן הקוד עובר על ההערות",
                "ענן GitHub (סשן מבודד)",
              ],
              [
                "סוכן מקצה עבודה המשך",
                "סוכן (או אתם) פותח issue חדש ומקצה אותו ל-Copilot - שרשרת האצלות",
                "issues של GitHub + סוכן הקוד",
              ],
              [
                "סוכן קורא לכלים-כסוכנים",
                "סוכן קורא ל-MCP server או סקריפט שמריץ בעצמו מודל (למשל צנרת triage)",
                "sandbox או טרמינל מקומי",
              ],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "כל העכבה מכפילה הנחות. הורו לסוכנים מתזמרים להצהיר, אחרי כל האצלה, מה ביקשו, מה חזר ואיך אימתו - אחרת אתם מתקנים שרשרת של ניחושים שקטים.",
          },
        ],
      },
      {
        title: "איזה סוכן רץ, ומתי",
        blocks: [
          {
            type: "text",
            text: "לפני שאתם יכולים לנהל סוכנים, אתם צריכים לראות אותם: מי פעיל, מה הוא עושה עכשיו, ומתי כל שלב התחיל והסתיים. לכל מיקום יש משטח תצפית משלו, וכלל האצבע: לוג הסשן הוא מקור האמת היחיד למה שבאמת רץ.",
          },
          {
            type: "table",
            headers: ["משטח", "מה הוא מראה", "מתי להשתמש"],
            rows: [
              [
                "תצוגת הצ'אט ב-IDE (מצב סוכן)",
                "המצב הנוכחי (Plan/Ask/Agent), רשימת המשימות החיה, כל קריאת כלי בזמן אמת, וסטטוס רץ מול הושלם",
                " בזמן שסוכן מקומי או רקע עובד מולכם",
              ],
              [
                "תצוגת הסוכנים ב-github.com (github.com/copilot)",
                "כל הסשנים של סוכן הקוד בענן בכל הריפואים, עם סטטוס בתור / בריצה / הושלם וחתימות זמן",
                "לראות אילו issues מוקצים נמצאים בעבודה ברגע זה",
              ],
              [
                "גוף ה-draft PR וקישור לוג הסשן שלו",
                "צ'קליסט המשימות של הסוכן מתקתק חי, וקישור ללוג הסשן המלא של הריצה המבודדת",
                "לעקוב אחרי ריצת סוכן קוד אחת מ-issue עד PR",
              ],
              [
                "לוג הסשן בתוך ה-PR",
                "הפקודות המדויקות שרוצו, קבצים שנערכו, טסטים שהורצו וההיגיון בין השלבים",
                "לאמת שהסוכן עשה מה שביקשתם, בסדר שביקשתם",
              ],
              [
                "ציר הזמן של commits והערות ב-PR",
                "מתי copilot דחף commits, מתי הגיב להערות סקירה, ומתי סימן את ה-PR כמוכן",
                "לשחזר את ציר הזמן אחרי העובדות",
              ],
            ],
          },
          {
            type: "ordered",
            items: [
              "פתחו את תצוגת הסוכנים לראות כל סשן פעיל והסטטוס שלו לפני שאתם מקצים עבודה חדשה.",
              "פתחו את לוג הסשן של סשן רץ ובדקו את הפקודה האחרונה שרצה - זה מה שהסוכן עושה 'עכשיו'.",
              "השוו את הפקודות בלוג לאלה המתועדות ב-AGENTS.md; סטייה היא סחיפה, לא התקדמות.",
              "בדקו את צ'קליסט המשימות בגוף ה-draft PR: כל סימון הוא תוצאה נטענת, כל ריבוע ריק הוא עבודה ממתינה.",
              "אחרי ההשלמה, קראו את ציר הזמן של commits והערות כדי לראות מתי כל שלב החל והסתיים.",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "סוכן שלא יכול להראות לכם מה הוא עושה הוא סוכן שאי אפשר לנהל. אם ריצה נראית תקועה, קודם פתחו את לוג הסשן וקראו את הפקודות האחרונות - לפני שעוצרים ומאצילים מחדש.",
          },
        ],
      },
      {
        title: "איך רואים תוצאות ואיך בודקים את התוצר",
        blocks: [
          {
            type: "text",
            text: "התוצר של סוכן הוא אוסף טענות עד שראיות מוכיחות אותן. התוצאה שאתם 'רואים' הוא ה-draft PR; התוצר שאתם 'בודקים' הוא שרשרת הראיות מאחוריו: לוג הסשן שמראה שהפקודות הנכונות רצו, ה-diff שנוגע רק בקבצים בהיקף, הטסטים שעוברים על ענף הסוכן, וכל קריטריון קבלה שמפוס למשהו שאתם יכולים להצביע עליו.",
          },
          {
            type: "code",
            lang: "bash",
            code: `# See what the agent claims and what checks say
gh pr view 42 --comments        # PR body + bot comments + session-log link
gh pr checks 42                 # CI / test status on the agent's branch
gh pr diff 42                   # the full diff to read

# Reproduce the result locally before approving
gh pr checkout 42
npm ci && npm run build && npm test

# Trace when the agent worked
gh pr view 42 --json commits,comments,state`,
          },
          {
            type: "table",
            headers: ["הטענה ב-PR", "הראיה שבודקת את התוצר"],
            rows: [
              ["'הטסטים עוברים'", "לרוץ את הסוויטה בעצמכם על הענף השחזור; לקרוא בלוג הסשן את פקודת הטסט המדויקת"],
              ["'כל קריטריוני הקבלה fulfilled'", "למפות כל פריט בצ'קליסט ל-hunk ב-diff או לשם טסט; להגיב על כל דבר לא ממופה"],
              ["'אין שינויים לא קשורים'", "gh pr diff --name-only מול רשימת הקבצים מה-issue"],
              ["'הועדפו מוסכמות הפרויקט'", "להשווה פקודות שרוצו וסטייל ל-AGENTS.md; לתקן את התיעוד אם סטה"],
              ["'הסשן הסתיים תקין'", "לקרוא את לוג הסשן מקצה לקצה: בלי אימותים דולגים ובלי טסטים מוחלשים"],
            ],
          },
          {
            type: "ordered",
            items: [
              "קודם קראו את לוג הסשן - הוא מספר מה באמת רץ, לפני שוקראת שורת diff אחת.",
              "בדקו את ה-diff להיקף: כל דבר מחוץ לרשימת הקבצים של ה-issue הוא בקשת שינוי.",
              "צ'ק-אאוט את הענף והריצו build וטסטים על המכונה שלכם; סוויטה שעוברת שהסוכן אף פעם לא נתן לכם להריץ מחדש היא לא הירוק שלכם.",
              "אמתו כל קריטריון קבלה מול ראיה קונקרטית והשאירו הערות ברמת שורה על נקודות חלשות.",
              "אשרו, מזגו או דחו - ורשמו איזו האצלה עבדה, כדי שה-issue הבא יוגדר טוב יותר.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "התוצר הגרוע ביותר הוא diff סביר בלי מסלול ראיות. אם בלוג הסשן חסרים שלבים או שהבדיקות אדומות - הפעולה הנכונה היא לדחות או להאציל מחדש, לא להריץ טסטים 'אחר כך'.",
          },
        ],
      },
      {
        title: "זרימת הסוכנות המלאה, מקצה לקצה",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
  A[1. לכתוב issue: היקף, קריטריונים, פקודות אימות] --> B[2. להכין AGENTS.md + סוכנים מותאמים]
  B --> C[3. להקצות את ה-issue ל-Copilot]
  C --> D[4. סשן מבודד: תכנון, מימוש, בדיקה]
  D --> E{5. תצפית: תצוגת הסוכנים + לוג הסשן}
  E -->|סחיפה או נתק| F[6. לכוון: הערה על ה-PR / לעצור ולהגדיר מחדש]
  F --> D
  E -->|במסלול| G[7. draft PR עם צ'קליסט משימות + קישור לוג]
  G --> H[8. סוכן Copilot code review מבקר]
  H --> I[9. אתם מאמתים: לוג, diff, checkout, טסטים]
  I -->|ראיות חסרות| F
  I -->|ראיות מלאות| J[10. לאשר ולמזג]
  J --> K[11. רטרו: מה האציל טוב, לעדכן ב-AGENTS.md]
  K -.->|האצלה הבאה| A`,
          },
          {
            type: "ordered",
            items: [
              "מסגור: לכתוב את ה-issue עם היקף, צ'קליסט קריטריוני קבלה ופקודות האימות המילוליות.",
              "הצטיידות: לשמור את AGENTS.md והסוכנים המותאמים עדכניים כך שכל סשן מתחיל מאותו חוזה.",
              "האצלה: להקצות את ה-issue ל-Copilot; הסוכן משכפל, מתקין ועובד בסשן ענן מבודד.",
              "תצפית: לעקוב אחרי תצוגת הסוכנים ולוג הסשן; צ'קליסט המשימות ב-draft PR מראה התקדמות נטענת בזמן אמת.",
              "הכוונה: לענות על הערות סקירה ולהתנגד לסחיפה דרך שרשור ה-PR - הסוכן עובר עליו באותו ענף.",
              "ביקורת: לתת ל-Copilot code review לרוץ על ה-draft PR; הערותיו הופכות לסבב הבא של הלולאה.",
              "אימות: לצ'ק-אאוט את הענף, להריץ build וטסטים בעצמכם, ולמפות כל קריטריון לראיה.",
              "החלטה: לאשר ולמזג, או לדחות עם סיבה מפורשת; לעולם לא לתת לסוכן לאשר את עבודתו של עצמו.",
              "למידה: לרשום איזה צורות issue הפיקו PRים טובים ולשלב את הלקחים חזרה ל-AGENTS.md.",
            ],
          },
          {
            type: "callout",
            calloutKind: "success",
            text: "הלולאה הוא המוצר: מסגור, הצטיידות, האצלה, תצפית, הכוונה, ביקורת, אימות, החלטה, למידה. כל מעבר דרכה הופך את ההאצלה הבאה לזולה ובטוחה יותר - הסוכן זוכה באמון רק ביחס לראיות שדרשתם.",
          },
        ],
      }
    ],
  },
  "code-review": {
    en: [
      {
        title: "Where review happens and what shapes it",
        blocks: [
          {
            type: "text",
            text: "Copilot code review is available on github.com, GitHub Mobile, GitHub CLI, VS Code, Visual Studio, Xcode, JetBrains IDEs, and Azure DevOps. If Copilot comes from an organization, the organization must enable the code review policy; on Business and Enterprise plans, members without a Copilot license can be granted review access through two explicitly enabled policies that are off by default. The review itself is shaped by four input sources: repository instructions for repo-wide criteria, AGENTS.md for intentional patterns, path-specific instruction files for language rules, and the human checklist that stays authoritative. Copilot also reads CLAUDE.md, GEMINI.md, and REVIEW.md if present, and agent skills and repository MCP servers can extend a review - but code review only uses MCP tools that declare a read-only hint.",
          },
          {
            type: "text",
            text: "Effort levels change what the reviewer looks for and what it costs. Lite targets glaring bugs, security issues, and style, and is cost-efficient. Balanced - the default - looks deeper into logic, security-sensitive code, and cross-service changes. Max runs multiple high-reasoning models for the most critical changes, and Adaptive lets Copilot choose within a configured maximum. Higher effort consumes more credits, so the engineering decision is which changes deserve it. The failure mode to avoid is treating the review as approval: a passed review is not a sign-off on contracts, ownership, or policy, and a human reviewer remains accountable for accepting or rejecting every comment. Tune the review the way you tune any tool - measure the signal-to-noise ratio on real pull requests, add ignore rules for every noisy pattern, and update the instruction file until the comments are ones you would actually act on.",
          },
          {
            type: "table",
            headers: ["Effort level", "Intended use"],
            rows: [
              ["Lite", "Cost efficient; glaring bugs, security issues, style"],
              ["Balanced (default)", "Deeper logic, security sensitive code, cross service changes"],
              ["Max", "Multiple high reasoning models for the most critical changes"],
              ["Adaptive", "Copilot chooses, bounded by the configured maximum"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Higher effort consumes more credits, and a review that passes is not approval. Never treat a Copilot approval comment, or a green test run, as a substitute for a human decision on contracts, ownership, or policy.",
          },
          {
            type: "text",
            text: "Tune the review the way you tune any tool. Open a real pull request, let the reviewer comment, and classify every comment into three buckets: actionable, stylistic noise, and wrong. Every noisy pattern you see is a candidate ignore rule in the instruction file; every wrong comment is a candidate clarification. Keep doing this until the comments are ones you would actually act on, and record the ratio so improvement is measurable rather than felt. A review pipeline that nobody argues with has stopped working the same way a checklist that nobody disputes has stopped being read: silence from reviewers is not evidence of quality, it is evidence that the signal has drowned.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "A concrete way to run the lesson: pick one real pull request, enable the review at Balanced effort, and read every comment against the instruction file that shaped it. For each comment ask three questions - is it actionable, is it stylistic noise, is it simply wrong. Actionable comments go into the fix; noise becomes an ignore rule; wrong comments become clarifications in the instruction file. Commit the instruction file change in the same pull request so the tuning travels with the code. Over a week the signal-to-noise ratio becomes a number you can watch improve, and the review starts reading like the checklist you actually maintain instead of a generic code-quality sermon.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "A concrete way to run the lesson: pick one real pull request, enable the review at Balanced effort, and read every comment against the instruction file that shaped it. For each comment ask three questions - is it actionable, is it stylistic noise, is it simply wrong. Actionable comments go into the fix; noise becomes an ignore rule; wrong comments become clarifications in the instruction file. Commit the instruction file change in the same pull request so the tuning travels with the code. Over a week the signal-to-noise ratio becomes a number you can watch improve, and the review starts reading like the checklist you actually maintain instead of a generic code-quality sermon.",
          },
        ],
      }
    ],
    he: [
      {
        title: "איפה הסקירה מתרחשת ומה מעצב אותה",
        blocks: [
          {
            type: "table",
            headers: ["רמת מאמץ", "למה להשתמש"],
            rows: [
              ["Lite", "חסכוני; פגמים בולטים, בעיות אבטחה וסגנון"],
              ["Balanced (ברירת מחדל)", "לוגיקה עמוקה יותר, קוד רגיש לאבטחה, שינויים חוצי-שירותים"],
              ["Max", "כמה מודלי חשיבה חזקים לשינויים הקריטיים ביותר"],
              ["Adaptive", "Copilot בוחר, בתוך המקסימום המוגדר"],
            ],
          },
          {
            type: "text",
            text: "סקירת קוד של Copilot זמינה ב-github.com, GitHub Mobile, GitHub CLI, VS Code, Visual Studio, Xcode, סביבות JetBrains ו-Azure DevOps. כאשר Copilot מגיע מארגון, הארגון חייב להפעיל את מדיניות הסקירה; בתוכניות Business ו-Enterprise חברים ללא רישיון Copilot יכולים לקבל גישה לסקירה באמצעות שתי מדיניות שמופעלות במפורש וכבויות כברירת מחדל. הסקירה עצמה מעוצבת על ידי ארבעה מקורות קלט: הוראות הריפו לקריטריונים כלליים, AGENTS.md לדפוסים מוסכמים, קבצי הוראות ספציפיים לנתיב לכללי שפה, והצ'קליסט האנושי שנשאר סמכותי. Copilot קורא גם CLAUDE.md, GEMINI.md ו-REVIEW.md אם קיימים, ו-agent skills ושרתי MCP של הריפו יכולים להרחיב סקירה - אך סקירת קוד משתמשת רק בכלי MCP שמכריזים על רמז לקריאה בלבד.",
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "מאמץ גבוה יותר צורך יותר קרדיטים, וסקירה שעברה אינה אישור. לעולם אל תתייחסו להערת אישור של Copilot, או לריצת טסטים ירוקה, כתחליף להחלטה אנושית על חוזים, בעלות או מדיניות.",
          },
        ],
      },
      {
        title: "הערות תרגול",
        blocks: [
          {
            type: "text",
            text: "דרכו של הסדנה לכוון את הסקירה: מדדו את יחס הסיגנל לרעש על pull requests אמיתיים, הוסיפו כללי התעלמות לכל דפוס רועש, ועדכנו את קובץ ההוראות עד שההערות הן כאלה שבאמת הייתם פועלים לפיהן. סקירה שאף אחד לא מתווכח עליה הפסיקה לעבוד - כמו צ'קליסט שאיש לא קורא. שתיקה של סוקרים היא לא עדות לאיכות, היא עדות שהסיגנל טבע.",
          },
          {
            type: "text",
            text: "רמות המאמץ משנות את מה שהסוקר מחפש ומה שזה עולה: Lite ממקד פגמים בולטים ובעיות אבטחה וצורך פחות; Balanced - ברירת המחדל - מסתכל עמוק יותר על לוגיקה, קוד רגיש לאבטחה ושינויים בין-שרתיים; Max מריץ מודלים מרובי-חשיבה לשינויים הקריטיים ביותר; ו-Adaptive בוחר Copilot בתוך תקרה מוגדרת. ההחלטה הנדסית היא אילו שינויים ראויים לכך - והיימנעו מהתייחסות לסקירה כאישור.",
          },
        ],
      },
      {
        title: "סיכום שיעור",
        blocks: [
          {
            type: "text",
            text: "דפוס הכוונה של הסדנה: פתחו PR אחד שמפר בכוונה שניים מהכללים שכתבתם, ואמתו שהסקירה מסמנת את שתי ההפרות. אם היא מפספסת - ההוראות חסרות או רחקות מדי; אם היא מציינת הכל - אולי יש יותר מדי רעש. חזרו על הבדיקה עד שהיחס בין הערות שימושיות להערות רועש מדיד. ובנו על זה: כל דפוס רעש שרואים הופך לכלל התעלמות בקובץ ההוראות, וכל הערות שגויות הופכות להבהרה.",
          },
        ],
      },
      {
        title: "תרגול נוסף",
        blocks: [
          {
            type: "text",
            text: "הדגימו את הכלי על מקרים אמיתיים לפני שאתם משאירים אותו לרוץ על הצוות: בחרו שלושה pull requests שונים - תיקון קטן, פיצ'ר בינוני ושינוי רחב - והריצו סקירה על כל אחד ברמת Balanced. קראו כל הערה וסווגו: פעולה, רעש, או שגוי. ממצאים אלה הופכים לנקודת הייחוס שלכם - הם מלמדים מה הסקירה טובה בו ואיפה היא נכשלת, והם הופכים כל שינוי בהוראות למדיד.",
          },
          {
            type: "text",
            text: "וכאשר הסקירה מתייצבת, שתפו אותה בצוות: כללים שאתם מוסיפים לקובץ ההוראות צריכים להיות כאלה שכל אחד יכול להסביר. סקירת קוד של AI עובדת הכי טוב כאשר היא קוראת הוראות שאנשים כותבים - לא הוראות של מישהו אחד. השאירו את הצ'קליסט האנושי סמכותי, והניחו שההוראות משמשות אותו.",
          },
        ],
      },
      {
        title: "סיכום ומסירה",
        blocks: [
          {
            type: "text",
            text: "המשיכו למדוד אחרי שהכול מיושב: אחת לרבעון, בחרו עשר הערות סקירה אקראיות מסווגו אותן מחדש - פעולה, רעש, שגוי - והשוו לרבעון הקודם. היחס אמור לזוז לטובה; אם הוא נשאר, משהו בהוראות לא עבד. ושמרו את הידע - הערות שגויות שחזרו על עצמן הופכות לכלל התעלמות או להבהרה, וזה מה שהופך את הסקירה לכלי של הצוות שלכם ולא לכלי גנרי.",
          },
          {
            type: "text",
            text: "ולבסוף, חנכו את הצוות ללשון: 'הערות שנויות לפעולה' מול 'הערות סגנוניות'. כשכולם מדברים אותו שפה, הכיוון של הסקירה נעשה משותף - והיא מפסיקה להיות תוצאה של כלים ומתחילה להיות מוסכמה של ארגון.",
          },
        ],
      },
      {
        title: "דקות אחרונות",
        blocks: [
          {
            type: "text",
            text: "ולבסוף, הזמינו את הסקירה לזרימה: פתחו PR אמיתי, המתינו לביקורת, סווגו כל הערה - פעולה, רעש, שגוי - והוסיפו התעלמות או הבהרה לכל דפוס רועש. שלשם כך קובץ ההוראות נמצא שם - כדי שהפעם הבאה תהיה שקטה יותר.",
          },
        ],
      },
      {
        title: "לזכרון",
        blocks: [
          {
            type: "text",
            text: "ולבסוף: סקירה היא כלי צוות - והיא משתפרת רק כאשר מישהו כותב את הממצאים. בלי רישום, כל טעות חוזרת; עם רישום, היא הופכת לכלל.",
          },
        ],
      }
    ],
  },
  mcp: {
    en: [
      {
        title: "MCP governance: five rules for the labs and for production",
        blocks: [
          {
            type: "table",
            headers: ["MCP concern", "Rule"],
            rows: [
              ["Registries", "Use only approved servers"],
              ["Allowlists", "Follow the organization list"],
              ["Credentials", "Least privilege, never in prompts or files"],
              ["Toolsets", "Give each agent only what it needs"],
              ["Outputs", "Treat tool output as untrusted data"],
            ],
          },
          {
            type: "text",
            text: "MCP exposes tools, resources, and prompts to Copilot, and servers are configured in VS Code, the Copilot CLI, and the coding agent. The GitHub MCP server is the canonical example: it lets an agent read issues and pull requests as grounded context. But every server you add is an attack surface and a capability grant. The governance rules above are not bureaucracy - they are the minimum controls that let you say yes to MCP in a real organization. Treat tool output as untrusted data: a tool that returns text is a vector for injection, and the model reading it will sometimes act on what the text claims.",
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Code review only uses MCP tools that declare annotations.readOnlyHint: true. When you wire MCP into a review pipeline, that annotation is the boundary between read and write - make sure your servers declare it honestly.",
          },
          {
            type: "text",
            text: "Consume MCP before you write it. Start with a read-only server - a local database or a filesystem - and ask Copilot a question only the tool can answer, so you can see real data flow into the conversation rather than model memory. Once consumption is comfortable, build your own: a minimal server exposing a single tool, with a narrow input contract and a JSON output, registered in the same configuration file. The smallest server that is useful is the best teacher, because every governance decision - which tools exist, which credentials they hold, what their output can trigger - becomes concrete. Resist the urge to expose many tools at once; toolsets should grow the way permissions do, one proven need at a time.",
          },
        ],
      },
      {
        title: "Connectors and custom servers",
        blocks: [
          {
            type: "text",
            text: "A connector is a GitHub-verified MCP server: configure it once and use it across supported surfaces, including cloud sandboxes, with configuration and authentication handled by GitHub. A personal MCP server is for your own workflow across repositories; in cloud sandboxes it supports key-based authentication only, with secrets prefixed COPILOT_MCP_. A repository-level server is shared by collaborators with write access - use a service account, not personal credentials. An agent profile can define MCP servers for one custom agent in the cloud agent; that property is not used by agents running directly in IDEs.",
          },
          {
            type: "table",
            headers: ["Server kind", "Configuration location", "Authentication", "Scope"],
            rows: [
              ["Connector", "GitHub account or organization settings", "Handled by GitHub", "Across supported surfaces"],
              ["Personal MCP server", "User configuration", "Keys prefixed COPILOT_MCP_ in cloud sandboxes", "Your work across repositories"],
              ["Repository-level server", "Repository settings", "Service account", "Collaborators with write access"],
              ["Agent profile server", "Custom agent profile", "Surface specific", "One cloud agent role"],
            ],
          },
          {
            type: "list",
            items: [
              "Precedence for cloud agent: defaults, then custom agent profiles, then repository settings. Repository settings win over a personal server with the same name.",
              "GitHub documents a limit of 50 MCP servers across personal and repository configuration.",
              "The cloud agent starts with the GitHub server and the Playwright server; the GitHub server uses a scoped, read-only token for the current repository by default.",
              "Code review supports MCP tools only - not resources or prompts - and excludes tools that do not declare annotations.readOnlyHint: true.",
              "When you delegate by @copilot mention or by assigning an issue, Copilot uses configured MCP tools without asking for approval before each call - review every server and allow only the tools the task needs.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Trust boundary: tool output is untrusted input. An issue body or comment can try to steer the agent. Keep write tools out of review paths and keep a human approval step for mutations.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "The minimal server is worth writing by hand at least once. Expose one function - a deployment status, a ticket lookup, a schema summary - with a single input parameter and a JSON result. Register it, restart the IDE, and watch the tool call appear in the conversation with the exact arguments the model chose. That moment teaches more than any documentation: you see how the model reads the tool description, how it fills parameters, and how its output is then treated as evidence. Only after that exercise should you add a second tool, and a third, and only behind the governance table above - registries, allowlists, credentials, toolsets, and untrusted outputs.",
          },
        ],
      },
      {
        title: "Closing notes",
        blocks: [
          {
            type: "text",
            text: "One more governance habit pays off later: write down which server provides which capability and who owns it. When a tool misbehaves at 2 AM, the incident owner should be able to answer in one step which registry entry the server came from, which credentials it holds, and which allowlist admits it. The servers that survive an audit are the ones with a name, an owner, and a reason attached - not the ones someone added 'just to try' and forgot.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "Keep one closing rule in mind while you experiment: a tool you cannot describe is a tool you should not expose. Before registering any server, write its one-line purpose and its trust boundary in the repository's MCP documentation, and let that sentence decide whether the server stays. If the purpose needs a paragraph, the toolset is too broad and should be split before it ships to anyone's IDE.",
          },
        ],
      }
    ],
    he: [
      {
        title: "ממשל MCP: חמישה כללים למעבדות ולפרודקשן",
        blocks: [
          {
            type: "table",
            headers: ["נושא MCP", "כלל"],
            rows: [
              ["Registries", "רק שרתים מאושרים"],
              ["Allowlists", "לעקוב אחרי רשימת הארגון"],
              ["Credentials", "הרשאה מינימלית, אף פעם לא ב-prompts או בקבצים"],
              ["Toolsets", "לתת לכל סוכן רק את מה שהוא צריך"],
              ["Outputs", "להתייחס לפלט הכלי כנתונים לא מהימנים"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "סקירת קוד משתמשת רק בכלי MCP שמצהירים annotations.readOnlyHint: true. כשמחברים MCP לזרימת סקירה, ההצהרה הזו היא הגבול בין קריאה לכתיבה - ודאו שהשרתים שלכם מצהירים עליה ביושר.",
          },
          {
            type: "text",
            text: "MCP חושף כלים, משאבים ו-prompts ל-Copilot, ושרתים מוגדרים ב-VS Code, ב-Copilot CLI ובסוכן הקוד. שרת ה-GitHub MCP הוא הדוגמה הקלאסית: הוא מאפשר לסוכן לקרוא issues ו-pull requests כהקשר מעוגן. אך כל שרת שאתם מוסיפים הוא משטח תקיפה והענקת יכולת. כללי הממשל שלמעלה אינם בירוקרטיה - הם ההגנה המינימלית שמאפשרת לומר כן ל-MCP בארגון אמיתי. התייחסו לפלט כלים כאל נתונים בלתי-מהימנים: כלי שמחזיר טקסט הוא וקטור להזרקת פרומפט (prompt injection), ולפעמים המודל שקורא אותו יפעל לפי מה שהטקסט טוען.",
          },
        ],
      },
      {
        title: "Connectors לעומת שרתים מותאמים",
        blocks: [
          {
            type: "text",
            text: "Connector הוא שרת MCP מאומת של GitHub: מגדירים אותו פעם אחת ומשתמשים בו בכל המשטחים הנתמכים, כולל cloud sandboxes, כאשר התצורה והאימות מטופלים על ידי GitHub. Personal MCP server מיועד לזרימת העבודה שלכם בין ריפולים; ב-cloud sandboxes הוא תומך באימות מבוסס מפתחות בלבד, עם סודות שמקודדים COPILOT_MCP_. שרת ברמת הריפו משותף עם שיתופי פעולה עם גישת כתיבה - השתמשו בחשבון שירות ולא בפרטי credentials אישיים. פרופיל סוכן יכול להגדיר שרתי MCP עבור סוכן מותאם אחד בסוכן הענן; התכונה הזו אינה בשימוש על ידי סוכנים שרצים ישירות ב-IDEs.",
          },
          {
            type: "table",
            headers: ["סוג שרת", "מיקום תצורה", "אימות", "היקף"],
            rows: [
              ["Connector", "הגדרות חשבון GitHub או ארגון", "מטופל על ידי GitHub", "בכל המשטחים הנתמכים"],
              ["Personal MCP server", "תצורת המשתמש", "מפתחות שמקודדים COPILOT_MCP_ ב-cloud sandboxes", "העבודה שלכם בין ריפולים"],
              ["שרת ברמת הריפו", "הגדרות הריפו", "חשבון שירות", "שיתופי פעולה עם גישת כתיבה"],
              ["שרת של פרופיל סוכן", "פרופיל הסוכן המותאם", "תלוי משטח", "תפקיד אחד של סוכן ענן"],
            ],
          },
          {
            type: "list",
            items: [
              "עדיפות עבור סוכן ענן: ברירות המחדל, ואז פרופילים של סוכנים מותאמים, ואז הגדרות הריפו. הגדרות הריפו גוברות על שרת personal בעל אותו שם.",
              "GitHub מתעד מגבלה של 50 שרתי MCP בין תצורת personal להגדרות ריפו.",
              "סוכן הענן מתחיל עם שרת ה-GitHub ושרת ה-Playwright; שרת ה-GitHub משתמש כברירת מחדל ב-token מוגבל ומקריאה בלבד לריפו הנוכחי.",
              "סקירת קוד תומכת בכלי MCP בלבד - לא משאבים או prompts - ומתעלמת מכלים שאינם מכריזים annotations.readOnlyHint: true.",
              "כשאתם מאצילים עם אזכור @copilot או בהקצאת issue, Copilot משתמש בכלי MCP שהוגדרו בלי לבקש אישור לפני כל קריאה - סקרו כל שרת והרשו רק את הכלים שהמשימה צריכה.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "גבול האמון: פלט של כלי הוא קלט בלתי-מהימן. גוף issue או תגובה יכולים לנסות להפנות את הסוכן. החזיקו כלי כתיבה מחוץ למסלולי סקירה ושמרו על צעד אישור אנושי למוטציות.",
          },
        ],
      },
      {
        title: "הערות תרגול",
        blocks: [
          {
            type: "text",
            text: "צרכו לפני שאתם כותבים: התחילו משרת לקריאה בלבד - מסד נתונים מקומי או filesystem - ושאלו את Copilot שאלה שרק הכלי יכול לענות עליה, כדי לראות נתונים אמיתיים נכנסים לשיחה ולא זיכרון המודל. אחרי שהצריכה מוכרת, בנו את שלו: שרת מינימלי שחושף כלי יחיד עם חוזה קלט צר ותוצאת JSON. השרת הקטן והשימושי הוא המורה הטוב ביותר, כי כל החלטת ממשל - אילו כלים קיימים, אילו סמכים הם מחזיקים, מה הפלט שלהם יכול לעורר - הופכת לקונקרטית. התאפקו מלחשוף כלים רבים בבת אחת; ערכות הכלים גדלות כמו הרשאות - צורך מוכח אחד.",
          },
          {
            type: "text",
            text: "את השרת המינימלי כדאי לכתוב ידנית לפחות פעם אחת: חשפו פונקציה אחת - סטטוס פריסה, חיפוש ticket או סיכום סכמה - עם פרמטר קלט אחד ותוצאת JSON. רשמו את השרת, הפעילו מחדש את ה-IDE וצפו בקריאת הכלי מופיעה בשיחה עם הפרמטרים המדויקים שהמודל בחר. הרגע הזה מלמד יותר מכל תיעוד: אתם רואים איך המודל קורא את תיאור הכלי, איך הוא ממלא פרמטרים ואיך הפלט שלו מטופל כראיה. רק אחרי התרגול הזה כדאי להוסיף כלי שני - ושלישי - ולעשות זאת מאחורי טבלת הממשל שלמעלה.",
          },
        ],
      },
      {
        title: "סיכום שיעור",
        blocks: [
          {
            type: "text",
            text: "התקינו רק שרתי MCP מהימנים והעדפו כלים לקריאה בלבד בהתחלה. כל כלי הוא יכולת שהמודל יכול להפעיל בשמכם - ויכולת כזו היא משטח תקיפה. לפני שאתם מוסיפים שרת, כתבו במסמך ה-MCP של הריפו את המשפט אחד של המטרה ואת גבול האמון שלו, ותנו למשפט הזה להחליט אם השרת נשאר. אם המטרה דורשת פסקה, סט הכלים רחב מדי וצריך לפצל אותו לפני שהוא נשלח ל-IDE של מישהו.",
          },
        ],
      },
      {
        title: "תרגול נוסף",
        blocks: [
          {
            type: "text",
            text: "תפעילו את השרת שלכם כמו כל קוד אחר: גרסו אותו, בדקו אותו עם קריאה אחת ידנית לפני שחיברים אותו ל-Copilot, ותעדו את פורמט הפלט. אם הפלט משתנה - התעדכנו. אם הכלי נכשל - הודיעו. והקשיבו לתשובות של Copilot אחרי חיבור שרת: אם התשובות נעשו מוגזמות או בטוחות מדי, ייתכן שהשרת מחזיק מידע שהמודל לוקח יותר מדי ברצינות.",
          },
          {
            type: "text",
            text: "ודעו מתי לא להשתמש ב-MCP: אם המידע כבר נמצא בריפו, השתמשו בהקשר רגיל - קריאת קובץ עם #file זולה ומהירה יותר משליפת שרת. MCP מוצדק כאשר המידע חי מחוץ לריפו: מסדי נתונים, מערכות פנימיות, ניהול גרסאות של משאבים. כל שרת מיותר הוא עלות תחזוקה ומשטח תקיפה - וההשוואה הזו עושה את החלטתכם.",
          },
        ],
      },
      {
        title: "סיכום ומסירה",
        blocks: [
          {
            type: "text",
            text: "סכמו את השיעור בהחלטת כיוון אחת: אילו יכולות הארגון שלכם צריכות לחיות ב-MCP ואילו צריכות להישאר בקוד. כל יכולת שמוסיפה מידע חי מבחוץ - נתונים, משאבים, מערכות - מועמדת לשרת; כל יכולת שקובעת התנהגות - כללים, תפקידים, נהלים - מועמדת להוראות, לסוכן או ל-skill. ההחלטה הזו, פעם אחת, מונעת מהערימה שלכם לנפח.",
          },
          {
            type: "text",
            text: "ובדקו את עצמכם: אם אתם לא יכולים להסביר במשפט אחד מה השרת עושה ולמה הוא מותר - הוא עוד לא מוכן. המשפט הזה הוא התנאי שלכם להפעלה, והוא לוקח דקה לכתוב.",
          },
        ],
      },
      {
        title: "דקות אחרונות",
        blocks: [
          {
            type: "text",
            text: "ודאו לעצמכם דרך אחת לפני שאתם ממשיכים: שאלו את Copilot שאלה שהשרת עונה עליה, ודאגו שהתשובה מגיעה מהכלי בפועל - לא מהזיכרון של המודל. אם לא ראיתם את זה, השאלה עליה דיברתם עדיין לא נענתה.",
          },
        ],
      }
    ],
  },
  extensions: {
    en: [
      {
        title: "The customization stack, one level up",
        blocks: [
          {
            type: "text",
            text: "Extensions, skills, custom agents, and MCP servers are all answers to the same question: how do I give Copilot capabilities it does not have out of the box? Skills package a procedure - a folder with a SKILL.md, scripts, and assets that loads when the task matches. Custom agents package a role - a Markdown profile with its own instructions and a restricted tool set. MCP servers package external systems - tools, resources, and prompts that reach beyond the repository. Extensions package vendor services - curated skills wired into Copilot Chat. The workshop's guidance for choosing: use a custom agent for a reusable role, a skill for a packaged procedure, an MCP server for an external system, and an extension when a vendor already ships one. Mixing them carelessly is how a setup becomes unmaintainable; naming each piece by what it packages keeps the stack legible.",
          },
          {
            type: "text",
            text: "There is also an ordering question worth settling before you adopt all four. Start with instructions, because they cost nothing and shape everything. Add prompt files when a procedure is invoked often enough to type out. Reach for a skill when the procedure grows scripts, assets, or a name you want to invoke directly. Add a custom agent when you keep repeating the same role description. Introduce MCP last, only for systems that genuinely live outside the repository, because every server widens the trust surface. Each step down this ladder should be motivated by a concrete repetition you have observed, not by ambition - the most dangerous Copilot setups are the ones assembled before anyone has earned them.",
          },
          {
            type: "text",
            text: "In practice, invoking an extension is the cheapest experiment on this ladder: enable two extensions in your IDE, ask a question that genuinely needs both, and keep the transcript as evidence of what each one contributed. If a vendor extension covers your need, do not rebuild it as an MCP server; if an MCP server already exists for your internal system, do not wrap it as an extension. The two mechanisms overlap in what they add to chat but differ in who operates them - extensions are curated by GitHub or a vendor, MCP servers are configured by you - and that difference decides who is accountable when behavior is wrong.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "In practice, invoking an extension is the cheapest experiment on this ladder: enable two extensions in your IDE, ask a question that genuinely needs both, and keep the transcript as evidence of what each one contributed. If a vendor extension covers your need, do not rebuild it as an MCP server; if an MCP server already exists for your internal system, do not wrap it as an extension. The two mechanisms overlap in what they add to chat but differ in who operates them - extensions are curated by GitHub or a vendor, MCP servers are configured by you - and that difference decides who is accountable when behavior is wrong. Name the owner of every capability in your stack before it ships to the team.",
          },
        ],
      },
      {
        title: "Closing notes",
        blocks: [
          {
            type: "text",
            text: "A closing discipline for extensions: whenever you enable one, write a line in the repository's documentation about what it adds and who operates it. Six months later, when an @-mention behaves oddly in someone else's session, that line is the difference between a two-minute diagnosis and an afternoon of archaeology. Capabilities you cannot explain are capabilities you cannot defend.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "Extend the experiment one step further: after the transcript exercise, disable the extension you did not actually use and keep the one that earned its place. Extensions are cheap to try and expensive to forget - every enabled capability is a dependency on a vendor's roadmap - so the habit of pruning after each experiment is what keeps the chat surface honest. An extension that nobody can name a use case for is not a capability; it is clutter with an @-mention.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "And one practical reminder as you wrap up: extensions and MCP servers both show up as capabilities in chat, but only one of them is configured by your organization. When you adopt either, record which mechanism it uses and who maintains it, because the answer decides where to look when the capability changes behavior after an upgrade. Capabilities without a named maintainer are the ones that break silently, and silent breakage in a chat tool is how teams quietly stop trusting it.",
          },
        ],
      }
    ],
    he: [
      {
        title: "ערימת ההתאמה האישית, שכבה אחת מעלה",
        blocks: [
          {
            type: "text",
            text: "Extensions, skills, סוכנים מותאמים ושרתי MCP הם כולם תשובות לאותה שאלה: איך נותנים ל-Copilot יכולות שאין לו מלכתחילה? Skills אורזות נוהל - תיקייה עם SKILL.md, סקריפטים ומשאבים שנטענת כשהמשימה מתאימה. סוכנים מותאמים אורזים תפקיד - פרופיל Markdown עם הוראות משלו וסט כלים מוגבל. שרתי MCP אורזים מערכות חיצוניות - כלים, משאבים ו-prompts שחוצים את הריפו. Extensions אורזים שירותי ספק - skills מובנים בתוך Copilot Chat. הנחיית הבחירה של הסדנה: השתמשו בסוכן מותאם לתפקיד בר-שימוש, ב-skill לנוהל ארוז, בשרת MCP למערכת חיצונית, וב-extension כאשר ספק כבר מספק אחד. ערבוב מוגזם שלהם הוא מה שהופך הגדרה לבלתי-שמישה; שם לכל חלק לפי מה שהוא אורז הופך את הערימה לקריאה.",
          },
        ],
      },
      {
        title: "הערות תרגול",
        blocks: [
          {
            type: "text",
            text: "בפועל, הפעלת extension היא הניסוי הזול ביותר בערימה: הפעילו שני extensions ב-IDE, שאלו שאלה שבאמת דורשת את שניהם, ושמרו את התמליל כראיה למה כל אחד תרם. אם extension של ספק כבר מכסה את הצורך שלכם - אל תבנו אותו מחדש כשרת MCP; ואם שרת MCP כבר קיים למערכת הפנימית שלכם - אל תעטפו אותו כ-extension. שני המנגנונים חופפים במה שהם מוסיפים לצ'אט אבל נבדלים במי מפעיל אותם - extensions מנוהלים ע\"י GitHub או ספק, שרתי MCP מוגדרים ע\"יכם - וההבדל הזה מחליט מי אחראי כשההתנהגות שגויה.",
          },
          {
            type: "text",
            text: "בוחרים לפי מה שכל חלק אורז: סוכן מותאם לתפקיד בר-שימוש, skill לנוהל ארוז, שרת MCP למערכת חיצונית, ו-extension כאשר ספק כבר מספק אחד. ערבוב מוגזם שלהם הוא מה שהופך הגדרה לבלתי-שמישה; שם לכל חלק לפי מה שהוא אורז הופך את הערימה לקריאה. ולבסוף - רישמו בכל תיעוד הריפו מה כל יכולת מוסיפה ומי מפעיל אותה; שישה חודשים אחרי, השורה הזו היא ההבדל בין אבחון של שתי דקות לבין אחר הצהרימים של ארכאולוגיה.",
          },
        ],
      },
      {
        title: "סיכום שיעור",
        blocks: [
          {
            type: "text",
            text: "זיכרו שהיכולות שאתם מפעילים הן תלויות בדרך-הקרקע של הספקים: כל שדרוג של ספק יכול לשנות התנהגות של extension בלי לדעתכם. לכן רישמו מה כל יכולת מוסיפה, באיזה מנגנון היא מגיעה, ומי ה Maintainer שלה - לפני שהיא נשלחת לצוות. יכולות בלי אחראי שמור הם יכולות שנשברות בשקט, ושברירות בשקט בכלי צ'אט הם הדרך שבה צוותים מפסיקים לסמוך עליו בלי לומר אף אחד.",
          },
        ],
      },
      {
        title: "תרגול נוסף",
        blocks: [
          {
            type: "text",
            text: "השלימו את השיעור בהשוואה כנה: קחו שאלה אחת של הצוות שלכם והריצו אותה שלוש פעמים - בלי יכולת נוספת, עם extension של ספק, ועם שרת MCP שאתם הגדרתם. השוו את התשובות, הזמן והאחריות. ממצאים אלה ילמדו אתכם more מכל טבלה: מתי יכולת מובנית מספיקה, מתי שירות חיצוני שווה תלות, ומי צריך לחתום על כל אחת מהאפשרויות.",
          },
          {
            type: "text",
            text: "ובדקו את השפעתם על הצוות: extensions הם זולים לנסות אבל יקרים לשכוח - כל יכולת מופעלת היא תלות בדרך-הקרקע של הספק. הרגל התחזוקה - רישום מה נוסף ומי מפעיל - הוא ההבדל בין ערימה שגדלה לצוות אחד לבין ערימה שהצוות מפסיק לסמוך עליה.",
          },
        ],
      },
      {
        title: "סיכום ומסירה",
        blocks: [
          {
            type: "text",
            text: "השלימו את התרגול בהשוואה פנימית: קחו את היכולות שהפעלתם בשיעור - שני extensions, skill, סוכן מותאם, שרת MCP - ורשמו לכל אחד את השורה שלו בתיעוד הריפו: מה מוסיף, באיזה מנגנון, ומי Maintainer. יכולת שלא מצליחה לכתוב את השורה הזו היא יכולת שלא מובנת - ויכולת שלא מובנת לא נשלחת לצוות.",
          },
          {
            type: "text",
            text: "וזכרו את הסדר בעת אימוץ: הוראות, prompt files, skills, סוכנים, ואז MCP - כל צעד מונע על ידי חזרות שראיתם, לא על ידי thamח. הכי מסוכנות ההגדרות של Copilot הן אלה שנאספות לפני שאף אחד הרוויח אותן.",
          },
        ],
      },
      {
        title: "דקות אחרונות",
        blocks: [
          {
            type: "text",
            text: "ובעצמכם: כל extension שמפעילים - רשמו שורה בתיעוד. מה מוסיף, באיזה מנגנון, ומי Maintainer. שורה אחת היא ההבדל בין אבחון בשתי דקות לבין אחר הצהריים של ארכאולוגיה.",
          },
        ],
      },
      {
        title: "לזכרון",
        blocks: [
          {
            type: "text",
            text: "ודעו זאת לעצמכם: שירות שאתם לא יכולים לתאר במשפט אחד - אתם לא יכולים להפעיל בביטחון. שורה אחת בתיעוד היא התנאי שלכם.",
          },
        ],
      },
      {
        title: "לזכרון",
        blocks: [
          {
            type: "text",
            text: "ודעו זאת לעצמכם: extensions מוסיפים יכולות, לא אחריות. האחריות נשארת שלכם - ולכן כל אחד שמפעילים חייב שם, תיאור ומיטמנטר. בלי זה - זהו עומס עתידי.",
          },
        ],
      },
      {
        title: "לזכרון",
        blocks: [
          {
            type: "text",
            text: "ודעו זאת: כל יכולת שאתם מפעילים - הכניסו אותה לתיעוד הצוות. תיעוד מוקדם של יכולת הוא ההגנה היחידה שלכם מפני הפתעות מאוחרות.",
          },
        ],
      }
    ],
  },
  "spaces-knowledge": {
    en: [
      {
        title: "Where context belongs: the context-home map",
        blocks: [
          {
            type: "table",
            headers: ["Destination", "Put here", "Version controlled", "Shared"],
            rows: [
              ["Repository instructions", "Durable project and build rules", "Yes", "Whole team"],
              ["Agent profile", "A role and its tool scope", "Yes", "Whole team"],
              ["Skill", "A packaged repeatable procedure", "Yes", "Whole team"],
              ["Space", "Curated sources for onboarding and reuse", "No", "Chosen viewers"],
              ["Copilot Memory", "Personal preferences and local agent facts", "No", "One user or one surface"],
            ],
          },
          {
            type: "text",
            text: "Spaces and Memory hold context beyond a single chat. ==A Space is a curated collection of context for Copilot Chat: it can include repositories, code, pull requests, issues, free text notes, transcripts, images, and file uploads, and GitHub-sourced content stays in sync as the project changes.== Anyone with a Copilot license, including Free, can create and use Spaces. Memory has two broad types: repository-level facts such as conventions and build commands, and user-level preferences such as review style. Memories are created from corrections and confirmations in a session, and they are reinforced or retired over time. The rule that keeps this sane: version control is the source of truth.",
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "A memory is not reviewable in a pull request and is not visible to the whole team. Durable project rules belong in AGENTS.md and copilot-instructions.md. Use Memory for personal preferences or facts that are genuinely local to an agent - never for rules the team depends on.",
          },
          {
            type: "text",
            text: "The context-home map decides where every piece of shared knowledge lives. Durable build and language rules belong in repository instructions, versioned and reviewable. A role with a tool scope belongs in an agent profile. A packaged, repeatable procedure belongs in a skill. Curated sources for onboarding and reuse belong in a Space, where GitHub-sourced content stays in sync and viewers only see what they already had access to. Personal preferences and genuinely local facts belong in Memory. When a piece of context has no home, teams improvise: rules end up in chat transcripts, roles in README files, and procedures in someone's head - all of which drift, none of which sync.",
          },
        ],
      },
      {
        title: "Create a Copilot Space, step by step",
        blocks: [
          {
            type: "ordered",
            items: [
              "Open the Spaces page on github.com and select New space. Any plan with a Copilot license, including Free, can create and use Spaces.",
              "Give the Space a name and a description that state its scope - for example 'Edge Inference Onboarding' - so teammates know what questions it answers.",
              "Add resources: repositories, specific code files, pull requests, issues, pasted notes, uploaded files, or a knowledge base of your team's documentation.",
              "Add Space instructions: standing guidance for this Space only, such as 'Answer using only the resources in this Space and cite which one supports each claim'.",
              "Choose who can access it: private to you, or shared with selected viewers. Viewers see only the sources they already have access to.",
              "Save the Space and ask it one test question whose answer must come from the curated context.",
            ],
          },
          {
            type: "table",
            headers: ["Resource type", "Use it for", "Stays in sync?"],
            rows: [
              ["Repository", "The code, issues, and pull requests of one project", "Yes"],
              ["Code file", "One specific file that answers keep pointing at", "Yes"],
              ["Pull request or issue", "The decisions and discussions behind the code", "Yes"],
              ["Pasted text or uploaded file", "Design notes, checklists, and transcripts", "No - you maintain it"],
              ["Knowledge base", "Your team's documentation with citations", "Yes"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Never add a secret or a customer-specific source to a Space. Questions asked in a Space count as chat requests and consume credits by model and token count, and mixing private and organization data in one Space can affect cloud chat use.",
          },
        ],
      },
      {
        title: "Use the Space where you work",
        blocks: [
          {
            type: "text",
            text: "Spaces work in Copilot Chat on github.com and in an IDE through the GitHub MCP server. In Copilot Chat, open the Space from the chat's context picker before you ask, so every answer is grounded in the curated sources instead of the open internet. In the IDE, connect the GitHub MCP server so the chat can reach the same curated context. Then ask one question the Space was built to answer - the workshop uses 'Which validation gates apply to issue #1, and where is each one defined?' - and check that the answer names the right files, commands, and documents with their sources.",
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Treat the test question as part of the Space: when the sources change, rerun it. A Space whose answers drift is a Space whose resources went stale.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "The context-home map decides where every piece of shared knowledge lives. Durable build and language rules belong in repository instructions, versioned and reviewable. A role with a tool scope belongs in an agent profile. A packaged, repeatable procedure belongs in a skill. Curated sources for onboarding and reuse belong in a Space, where GitHub-sourced content stays in sync and viewers only see what they already had access to. Personal preferences and genuinely local facts belong in Memory. When a piece of context has no home, teams improvise: rules end up in chat transcripts, roles in README files, and procedures in someone's head - all of which drift, none of which sync.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "Onboarding is the case where Spaces earn their keep. A new engineer joins a repository and asks Copilot about it in a Space that already contains the repository, the architecture issues, the review checklist, and a transcript of the decisions that shaped the code. The answers arrive grounded, the sources stay in sync, and the new engineer never has to ask 'where do we document this'. The same trick works for an on-call rotation, a migration project, or a vendor integration - anywhere a group of questions keeps repeating and the answers must come from curated sources rather than from the open internet or from memory.",
          },
        ],
      }
    ],
    he: [
      {
        title: "יצירת Copilot Space, שלב-אחר-שלב",
        blocks: [
          {
            type: "ordered",
            items: [
              "פתחו את דף ה-Spaces ב-github.com ולחצו על New space. כל תוכנית עם רישיון Copilot, כולל Free, יכולה ליצור ולהשתמש ב-Spaces.",
              "תנו ל-Space שם ותיאור שמציינים את ההיקף שלו - למשל 'Edge Inference Onboarding' - כך שחברים בצוות ידעו אילו שאלות הוא עונה עליהן.",
              "הוסיפו משאבים: ריפואים, קבצי קוד ספציפיים, pull requests, issues, טקסט שהדבקתם, קבצים שהעליתם, או בסיס ידע של תיעוד הצוות.",
              "הוסיפו הוראות Space: הנחיה קבועה שחלה רק על ה-Space הזה, למשל 'ענה באמצעות המשאבים שב-Space הזה בלבד וציין מי מהם תומך בכל טענה'.",
              "בחרו מי יכול לגשת אליו: פרטי רק לכם, או משותף עם צופים נבחרים. צופים רואים רק את המקורות שכבר יש להם גישה אליהם.",
              "שמרו את ה-Space ושאלו אותו שאלת בדיקה אחת שתשובתה חייבת להגיע מההקשר המגוזה.",
            ],
          },
          {
            type: "table",
            headers: ["סוג משאב", "למה להשתמש בו", "נשאר מסונכרן?"],
            rows: [
              ["ריפו", "הקוד, ה-issues וה-pull requests של פרויקט אחד", "כן"],
              ["קובץ קוד", "קובץ ספציפי אחד שאליו התשובות מצביעות שוב ושוב", "כן"],
              ["Pull request או issue", "ההחלטות והדיונים שעמדו מאחורי הקוד", "כן"],
              ["טקסט מודבק או קובץ שהועלה", "הערות עיצוב, צ'קליסטים ותמלילים", "לא - אתם מתחזקים אותו"],
              ["בסיס ידע", "התיעוד של הצוות שלכם עם הפניות", "כן"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "לעולם אל תוסיפו סוד או מקור הקשור ללקוח ספציפי ל-Space. שאלות שנשאלות ב-Space נספרות כבקשות צ'אט וצורכות קרדיטים לפי מודל וגודל טוקנים, ומערבוב נתונים פרטיים ושל ארגון ב-Space אחד עלול להשפיע על שימוש בצ'אט בענן.",
          },
        ],
      },
      {
        title: "להשתמש ב-Space במקום שבו אתם עובדים",
        blocks: [
          {
            type: "text",
            text: "Spaces עובדים ב-Copilot Chat על github.com וב-IDE דרך שרת ה-GitHub MCP. ב-Copilot Chat פתחו את ה-Space מממבחר ההקשר של הצ'אט לפני שאתם שואלים, כך שכל תשובה תהיה מעוגנת במקורות המגוזים ולא באינטרנט הפתוח. ב-IDE חברו את שרת ה-GitHub MCP כדי שהצ'אט יוכל להגיע לאותו הקשר מגוזה. ואז שאלו שאלה אחת שה-Space נבנה לענות עליה - הסדנה משתמשת ב'אילו שערי אימות חלים על issue #1, ואיפה כל אחד מוגדר' - ודאו שהתשובה מזכירה את הקבצים, הפקודות והמסמכים הנכונים עם המקורות שלהם.",
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "התייחסו לשאלת הבדיקה כחלק מה-Space: כשהמקורות משתנים, הריצו אותה שוב. Space שתשובותיו סוטות הוא Space whose המקורות התיישנו.",
          },
        ],
      },
      {
        title: "לאן שייך הקשר: מפת בתי-הקשר",
        blocks: [
          {
            type: "table",
            headers: ["יעד", "מה שמים שם", "בגרסאות?", "משותף?"],
            rows: [
              ["הוראות ריפו", "כללי פרויקט ו-build עמידים", "כן", "כל הצוות"],
              ["פרופיל סוכן", "תפקיד והיקף הכלים שלו", "כן", "כל הצוות"],
              ["Skill", "נוהל ארוז וניתן לחזרה", "כן", "כל הצוות"],
              ["Space", "מקורות מסודרים לאונבורדינג ושימוש חוזר", "לא", "צופים נבחרים"],
              ["Copilot Memory", "העדפות אישיות ועובדות סוכן מקומיות", "לא", "משתמש אחד או משטח אחד"],
            ],
          },
          {
            type: "text",
            text: "Spaces ו-Memory מחזיקים הקשר מעבר לצ'אט בודד. ==Space היא אוסף מיוחד של הקשר עבור Copilot Chat: הוא יכול לכלול ריפואים, קוד, pull requests, issues, פתקים וחומר טקסט חופשי, תמלילים, תמונות והעלאות קבצים, ותוכן שמקורו ב-GitHub נשאר מסונכרן כשהפרויקט משתנה.== כל אחד עם רישיון Copilot, לרבות Free, יכול ליצור ולהשתמש ב-Spaces. ל-Memory שני סוגים רחבים: עובדות ברמת הריפו כמו מוסכמות ופקודות build, והעדפות ברמת המשתמש כמו סגנון סקירה. זיכרונות נוצרים מתיקונים ואישורים בתוך סשן, והם מתחזקים או מוסרים עם הזמן. הכלל שמשאיר את זה סביר: בקרת הגרסאות היא מקור האמת.",
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "זיכרון אינו ניתן לסקירה ב-pull request ואינו גלוי לכל הצוות. כללי פרויקט עמידים שייכים ל-AGENTS.md ול-copilot-instructions.md. השתמשו ב-Memory להעדפות אישיות או לעובדות שבאמת מקומיות לסוכן - אף פעם לא לכללים שהצוות תלוי בהם.",
          },
        ],
      },
      {
        title: "הערות תרגול",
        blocks: [
          {
            type: "text",
            text: "מפת בתי-הקשר מחליטה איפה נמצא כל חלק של ידע משותף: כללי build ושפה עמידה שייכים להוראות הריפו, בגרסאות ובסקירה; תפקיד עם טווח כלים שייך לפרופיל סוכן; נוהל חוזר ארוך שייך ל-skill; מקורות מיוחדים ל-onboarding ולשימוש חוזר שייכים ל-Space, שבה תוכן שמקורו ב-GitHub נשאר מסונכרן וצופים רואים רק את מה שכבר היה להם גישה; והעדפות אישיות ועובדות מקומיות שייכות ל-Memory.",
          },
          {
            type: "text",
            text: "כאשר לחלק מההקשר אין בית, הצוותים מיישרים: כללים מסתיימים בתמלילי צ'אט, תפקידים בקבצי README, ונהלים בראש של מישהו - כולם סוטים, אף אחד לא מסונכרן. Onboarding הוא המקרה שבו Spaces מצדיקים את עצמם: מהנדס חדש מצטרף לריפו ושואל עליו ב-Space שכבר מכיל את הריפו, את issues הארכיטקטורה, את צ'קליסט הסקירה ותמליל ההחלטות שעיצבו את הקוד. התשובות מגיעות מעוגנות, המקורות נשארים מסונכרנים, והמהנדס החדש לעולם לא צריך לשאול 'איפה מתועד זה'.",
          },
        ],
      },
      {
        title: "סיכום שיעור",
        blocks: [
          {
            type: "text",
            text: "הטריק של Spaces עובד לכל צוות שאלות שחוזרות על עצמו: משמרת on-call, פרויקט הגירה, או שילוב עם ספק חיצוני. במקום שהאנשים ישאלו את אותן שאלות שוב ושוב, בונים Space אחד עם המקורות המדויקים - הריפו, ה-issue הארכיטקטוני, הצ'קליסט - והתשובות מגיעות מעוגנות ועדכניות. והכלל נשאר: תוכן שמקורו ב-GitHub נשאר מסונכרן, וצופים רואים רק מקורות שהייתה להם גישה אליהם קודם.",
          },
        ],
      },
      {
        title: "תרגול נוסף",
        blocks: [
          {
            type: "text",
            text: "עברו על בתי-הקשר הקיימים שלכם היום: פתחו את הצ'אטים הישנים וראו איפה כלל נמצא עכשיו. כמעט תמיד תמצאו הכללים בתמלילים, התפקידים ב-README, והנהלים בראש של מישהו אחד - שלושתם נטים לסטות. העבירו כל ממצא לבית שלו: הוראות לריפו, סוכן מותאם, skill או Space. המסירה שלכם היא רשימת בתי-הקשר שניתנת להצבעה - וכל בית בלי תוכן הוא מועמד לסגירה.",
          },
          {
            type: "text",
            text: "וכאשר אתם בונים Space חדש, שאלו מי הקהל: on-call, מהנדסים חדשים, או שותפים חיצוניים. הקהל מחליט אילו מקורות לכלול ואיך לשתף - ארגון עם אפשרויות admin, editor או viewer, או פרטי עם צפייה בלבד. Space טוב הוא Space שכל אחד מבין מתי לפתוח בו.",
          },
        ],
      },
      {
        title: "סיכום ומסירה",
        blocks: [
          {
            type: "text",
            text: "סכמו את השיעור במפת החלטות אחת: הקשר עמיד של הכול - להוראות הריפו; תפקיד עם טווח כלים - לפרופיל סוכן; נוהל חוזר - ל-skill; מקורות מיוחדים - ל-Space; העדפות אישיות - ל-Memory. כל הקשר שיש לכם היום משויך לאחד מחמישתן, והשאר הוא זמן תמלילים שדורש בית.",
          },
          {
            type: "text",
            text: "ודעו למה כל בית טוב: קבצי הריפו ניתנים לסקירה בגרסאות; Space מסונכרן ומשותף לרואים מובחרים; Memory אישי ולא גלוי. בחירת הבית היא בחירת אחריות - ומי בוחר אחריות בוחר מי מתקן כשהקשר מתיישן.",
          },
        ],
      },
      {
        title: "דקות אחרונות",
        blocks: [
          {
            type: "text",
            text: "ודעו למי זה שייך: הוראות לכולם, Skill לכולם, Space לרואים המובחרים, ו-Memory רק לכם. כל הקשר שצריך לשרוד אתכם - שייך לבית שניתן לסקור.",
          },
        ],
      },
      {
        title: "לזכרון",
        blocks: [
          {
            type: "text",
            text: "ודעו מה זמני: תמלילי צ'אט הם ראיות, לא בתי קבע. כל ממצא שחשוב - העבירו הביתה, לריפו או ל-Space.",
          },
        ],
      }
    ],
  },
  "copilot-cli": {
    en: [
      {
        title: "Sessions, approvals, and evidence in the CLI",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
    N["copilot"] --> T["Trust the folder for this session"]
    T --> W["Work: @ files, plan mode, /review"]
    W --> X["Exit the session"]
    X --> R["copilot --continue or copilot --resume"]
    R --> W
    W --> L["/session, /context, /usage, /diagnose"]`,
          },
          {
            type: "table",
            headers: ["Action", "How"],
            rows: [
              ["Stop a running operation", "Press Esc twice quickly"],
              ["Toggle plan mode", "Shift+Tab"],
              ["Add a file to context", "Type @ and the relative path, then Tab"],
              ["Request a review", "/review with optional path or prompt"],
              ["Use a built-in agent", "Name it in the prompt, such as rubber-duck"],
              ["Resume the most recent session", "copilot --continue"],
              ["See session ID, log path, duration", "/session"],
              ["Why did the agent do that?", "/diagnose analyzes the current session log"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Saved approvals have consequences: saving an approval for a command such as rm allows future deletion in that directory without another prompt. Prefer session-scoped approvals. And remember that session history stores prompts, tool output, and file paths - it can contain secrets. Review it before sharing, and never commit logs without approval.",
          },
          {
            type: "text",
            text: "Inspect tokens and debug logs when an answer missed context or consumed more credits than expected. /context shows how much of the context window is used; /usage reports per-model token totals and credits; /session prints the session ID, log path, and duration; /diagnose analyzes the current session log; and --log-level debug enables verbose logging before you reproduce a problem, because capture is not retroactive. /compact summarizes history to reduce context use - after compacting, restate the acceptance criteria, because summarization is exactly where constraints get lost. Debug logs and collected archives contain prompts, source snippets, paths, and tool output: review them locally and never commit or upload them without approval.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "A practical CLI routine: start a session with copilot in the repository folder, trust the folder for the session only, and work with @ references for files and Shift+Tab to toggle plan mode. When the agent proposes a command, read it before approving - Yes allows one use, a saved approval persists for that directory, and No lets you steer with inline feedback. Finish with /review on the uncommitted changes, then exit. The next day copilot --continue restores the full conversation, so you can verify earlier messages are present and pick up where you stopped. Treat every session as evidence: it stores prompts, tool output, and paths, so review it before sharing.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "A practical CLI routine: start a session with copilot in the repository folder, trust the folder for the session only, and work with @ references for files and Shift+Tab to toggle plan mode. When the agent proposes a command, read it before approving - Yes allows one use, a saved approval persists for that directory, and No lets you steer with inline feedback. Finish with /review on the uncommitted changes, then exit. The next day copilot --continue restores the full conversation, so you can verify earlier messages are present and pick up where you stopped. Treat every session as evidence: it stores prompts, tool output, and paths, so review it before sharing.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "Finish the CLI lesson by connecting it to governance: run /usage at the end of a real work session and compare the credit total with the task you actually completed. The gap between what you expected the session to cost and what it cost is the number that makes model choice and context discipline click for a team. Keep a few of those comparisons and you will have a private, honest cost model for when to reach for the CLI, when for the IDE, and when to just open a file yourself.",
          },
        ],
      },
      {
        title: "Resuming sessions and customizing the CLI",
        blocks: [
          {
            type: "table",
            headers: ["Goal", "CLI action"],
            rows: [
              ["Resume the most recent session", "copilot --continue"],
              ["Pick a recent session from a list", "copilot --resume"],
              ["Resume a known session", "copilot --resume SESSION-ID or copilot --resume=\"session name\""],
              ["Switch sessions inside a session", "/resume or /resume SESSION-ID"],
              ["See the session ID, log path, and duration", "/session"],
              ["Name a session so it is easy to find", "/rename NEW_NAME in session, --name \"name\" at startup"],
              ["Browse all local and cloud sessions", "Sessions tab with Tab, or /session"],
            ],
          },
          {
            type: "table",
            headers: ["Customization", "Typical location"],
            rows: [
              ["Custom instructions", "CLI specific configuration"],
              ["Agent skills", ".github/skills, ~/.copilot/skills"],
              ["Custom agents", "Repository or personal profiles"],
              ["Hooks", ".github/hooks/*.json, ~/.copilot/hooks/*.json"],
              ["MCP servers", "CLI configuration, GitHub server built in"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Customization is not shared: IDE and cloud configurations are separate from the CLI. Check the setup guide for the surface before assuming a profile or hook applies. The session picker sorts by relevance to the current directory by default, and the Sessions tab searches the full store including cloud and remote sessions.",
          },
        ],
      }
    ],
    he: [
      {
        title: "סשנים, אישורים וראיות ב-CLI",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
    N["copilot"] --> T["נותנים אמון בתיקייה לסשן הזה"]
    T --> W["עבודה: @ קבצים, plan mode, /review"]
    W --> X["יוצאים מהסשן"]
    X --> R["copilot --continue או copilot --resume"]
    R --> W
    W --> L["/session, /context, /usage, /diagnose"]`,
          },
          {
            type: "table",
            headers: ["פעולה", "איך"],
            rows: [
              ["לעצור פעולה שרצה", "Esc פעמיים מהר"],
              ["להחליף plan mode", "Shift+Tab"],
              ["להוסיף קובץ להקשר", "מקלידים @ ואת הנתיב היחסי, ואז Tab"],
              ["לבקש סקירה", "/review עם נתיב או prompt אופציונלי"],
              ["להשתמש בסוכן מובנה", "מציינים אותו ב-prompt, כמו rubber-duck"],
              ["לחזור לסשן האחרון", "copilot --continue"],
              ["לראות מזהה סשן, נתיב לוג, משך", "/session"],
              ["למה הסוכן עשה את זה?", "/diagnose מנתח את יומן הסשן הנוכחי"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "לאישורים שמורים יש השלכות: אישור שמור לפקודה כמו rm מאפשר מחיקה עתידית באותה תיקייה בלי לשאול שוב. עדיפו אישורים לסשן בלבד. וזכרו שהיסטוריית סשנים שומרת prompts, פלט כלים ונתיבי קבצים - היא יכולה להכיל סודות. עברו עליה לפני שיתוף, ואל תעלו לוגים ל-git בלי אישור.",
          },
          {
            type: "text",
            text: "השתמשו בטבלת הפקודות היומיומית: Esc פעמיים מהר לעצור פעולה רצה; Shift+Tab להחלפת מצב תכנון; @ ואז נתיב יחסי ואז Tab להוספת קובץ להקשר; /review לבקשת סקירה; הזכירו בשם את הסוכן המובנה rubber-duck כשתיקון מרגיש סביר אך לא מוכח; copilot --continue או --resume לחזרה לסשן. השתמשו ב-/session כדי לראות מזהה סשן, נתיב לוג ומשך, ב-/context כדי לראות כמה מהחלון נצרך, ב-/usage למודלים ולקרדיטים, וב-/diagnose כדי להבין למה הסוכן עשה את זה.",
          },
        ],
      },
      {
        title: "הערות תרגול",
        blocks: [
          {
            type: "text",
            text: "רוטין מעשי ב-CLI: הפעילו סשן עם copilot בתיקיית הריפו, סמכו על התיקייה רק לסשן, ועבדו עם אזכורי @ לקבצים ו-Shift+Tab להחלפת מצב תכנון. כאשר הסוכן מציע פקודה - קראו אותה לפני אישור: Yes מאפשר שימוש אחד, אישור שמור נשמר לתיקייה ההיא, ו-No מאפשר לכוון עם משוב מילולי. סיימו ב-/review על השינויים הלא-מחויבים. למחרת copilot --continue משחזר את כל השיחה, כך שאפשר לאמת שההודעות הקודמות נמצאות ולהמשיך מאיפה שעצרתם.",
          },
          {
            type: "text",
            text: "בדקו טוקנים ולוגי debug כאשר תשובה החמיצה הקשר או צרכה יותר קרדיטים מהצפוי: /context מראה כמה מהחלון נצרך; /usage מדווח טוקנים וקרדיטים לכל מודל; /session מדפיס מזהה סשן, נתיב לוג ומשך; /diagnose מנתח את לוג הסשן הנוכחי; ו--log-level debug מפעיל לוגים מפורטים לפני שמחזרים בעיה - למידה אינה רטרואקטיבית. /compact מסכם היסטוריה להקטנת צריכת הקשר - אחרי סיכום, הגדירו מחדש את קריטריוני הקבלה, כי סיכום הוא בדיוק איפה אילוצים הולכים לאיבוד.",
          },
        ],
      },
      {
        title: "סיכום שיעור",
        blocks: [
          {
            type: "text",
            text: "סשנים ב-CLI נשמרים מקומית ויכולים לסנכרן לחשבון GitHub שלכם. copilot --continue מחזיר את הסשן האחרון; copilot --resume בוחר סשן מרשימה; /resume מחליף סשן מתוך סשן; /rename מקנה שם כדי שיהיה קל למצוא; ו-Sessions tab חפש בכל מאגר הסשנים, כולל ענן ומרוחקים. סשן אינו מחליף ענף או commit - תשמרו ראיות מעבדה בקבצים שאתם סוקרים.",
          },
        ],
      },
      {
        title: "תרגול נוסף",
        blocks: [
          {
            type: "text",
            text: "תרגלו את מחזור הסשן המלא: התחילו סשן חדש עם copilot בתיקיית הריפו, עבדו משימה אמיתית אחת עם אזכורי @, שמרו אישורים ברמת סשן, סיימו ב-/review, והריצו copilot --continue למחרת. רשמו את מזהה הסשן ש-/session מדפיס, מצאו אותו שוב עם --resume, ודאו שההודעות אכן שם. שלוש הדקות האלה הופכות את ה-CLI מכלי מרגש לכלי שגרתי.",
          },
          {
            type: "text",
            text: "ודעו מה המגבלות: לוגים מכילים prompts, פלט כלים ונתיבים - ולעולם אל תדחפו אותם לריפו בלי אישור. היסטוריית סשנים אינה מחליפה branch או commit. ושמרו על משמעת אישורים: Esc פעמיים מהר תמיד עוצר פעולה רצה, וגם כאשר אתם סומכים על הזרימה - קראו פקודה לפני שאתם מאשרים אותה.",
          },
        ],
      },
      {
        title: "סיכום ומסירה",
        blocks: [
          {
            type: "text",
            text: "סכמו את הכלי בשיגרה שלכם: copilot בריפו, סמך תיקייה לסשן, עבודה עם @ ו-Shift+Tab, אישור פקודות בקריאה, /review בסוף, ו--continue למחרת. הוסיפו לזה את הפקודות של בדיקה - /session, /context, /usage, /diagnose - והקבלתם מכלי טרמינל לניטור עצמי. הכלי הזה שווה את דקות התרגול שלו כי הוא מביא את אותו סוכן למקום שבו אתם באמת חיים - ה-shell.",
          },
          {
            type: "text",
            text: "ודעו שה-CLI הוא גם מקור ראיות: לוגים, טוקנים וקרדיטים. השתמשו בהם - לפני כל החלטה על שינוי כלים, וודאו שהשינוי מוצדק מבחינת עלות ותועלת.",
          },
        ],
      },
      {
        title: "חזרה לסשנים והתאמה אישית של ה-CLI",
        blocks: [
          {
            type: "table",
            headers: ["מטרה", "פעולת CLI"],
            rows: [
              ["לחזור לסשן האחרון", "copilot --continue"],
              ["לבחור סשן אחרון מרשימה", "copilot --resume"],
              ["לחזור לסשן ידוע", "copilot --resume SESSION-ID או copilot --resume=\"session name\""],
              ["להחליף סשנים מתוך סשן", "/resume או /resume SESSION-ID"],
              ["לראות מזהה סשן, נתיב לוג ומשך", "/session"],
              ["ליתן שם לסשן כדי שיהיה קל למצוא", "/rename NEW_NAME בסשן, או --name \"name\" בהפעלה"],
              ["לעיין בכל הסשנים המקומיים והענן", "Sessions tab עם Tab, או /session"],
            ],
          },
          {
            type: "table",
            headers: ["התאמה אישית", "מיקום טיפוסי"],
            rows: [
              ["הוראות מותאמות", "קונפיגורציה ייעודית ל-CLI"],
              ["Agent skills", ".github/skills, ~/.copilot/skills"],
              ["סוכנים מותאמים", "פרופילים של הריפו או אישיים"],
              ["Hooks", ".github/hooks/*.json, ~/.copilot/hooks/*.json"],
              ["שרתי MCP", "קונפיגורציית ה-CLI, שרת ה-GitHub מובנה"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "התאמה אישית אינה משותפת: קונפיגורציות ה-IDE והענן נפרדות מה-CLI. בדקו את מדריך ההקמה של המשטח לפני שאתם מניחים שפרופיל או hook חל גם כאן. בורר הסשנים ממוין כברירת מחדל לפי רלוונטיות לתיקייה הנוכחית, והSessions tab חפש במאגר המלא כולל סשנים בענן ובמרוחק.",
          },
        ],
      },
      {
        title: "דקות אחרונות",
        blocks: [
          {
            type: "text",
            text: "ותרגלו את הסשן: התחילו, /session, צאו, --continue - ודאגו שההיסטוריה חזרה. זהו תרגול החוזר על עצמו של כלי הזה, והוא מה שהופך אותו מפתח ליומיומי.",
          },
        ],
      },
      {
        title: "לזכרון",
        blocks: [
          {
            type: "text",
            text: "ודעו זאת: הלוגים רגישים. סקרו לפני שיתוף, ולעולם אל תדחפו לוגים לריפו בלי אישור - הם מכילים prompts ונתיבים.",
          },
        ],
      },
      {
        title: "לזכרון",
        blocks: [
          {
            type: "text",
            text: "ודעו זאת: הסשנים שלכם הם ראיות - הם כוללים prompts, פלט כלים ונתיבים. סקרו לפני שיתוף, ולעולם אל תדחפו לוגים לריפו בלי אישור.",
          },
        ],
      },
      {
        title: "לזכרון",
        blocks: [
          {
            type: "text",
            text: "ודעו זאת: סשן שאתם לא יודעים להסביר - שלפו אותו. /session, /context ו-/usage הם הכלי האמיתיים שלכם, לא קישוטים.",
          },
        ],
      }
    ],
  },
  "multi-ide-models": {
    en: [
      {
        title: "Match task to capability",
        blocks: [
          {
            type: "table",
            headers: ["Task", "Starting choice", "Why"],
            rows: [
              ["Map the dependency graph of a module", "Fast model or Auto Efficiency", "Retrieval and summarization, low ambiguity"],
              ["Generate a test case", "Fast model", "Local, patterned change with a clear spec"],
              ["Rewrite a public interface", "Reasoning model or Auto Intelligence", "ABI and ownership consequences"],
              ["Diagnose a sanitizer finding", "Reasoning model", "Multi-step causal reasoning"],
              ["Draft documentation", "Fast model", "Low risk, human reviewed"],
            ],
          },
          {
            type: "text",
            text: "Model choice is an engineering decision with a cost and a governance consequence. Auto - or Copilot Fusion where available - routes each task to a model; tiers bias the routing (Efficiency favors cost, Balance weighs cost, quality, and latency, Intelligence favors quality); manual selection pins a model for a chat session, a prompt file, or an agent profile; and bring-your-own-key adds a provider model subject to policy approval. Auto never chooses models outside your plan, models blocked by administrator policy, or evaluation models you have disabled. One subtlety worth internalizing: in the IDE, changing the Copilot Chat model does not change the model used for inline suggestions - completions and chat are separate decisions.",
          },
          {
            type: "text",
            text: "The same task-to-capability logic decides where each surface fits. VS Code is the fullest surface - agent mode, MCP, prompt files, and the chat view with sessions and checkpoints. Visual Studio integrates Copilot deeply into .NET workflows and the organization around them. JetBrains, Xcode, and Eclipse bring Copilot into the JVM, Swift, and Java worlds with mode and permission pickers. The CLI and github.com carry the agent to the terminal and the browser, where sessions resume with --continue and cloud sessions appear in the Sessions tab. Pick surfaces by where your work actually happens, then make sure the same instructions and prompt files travel with the repository so behavior stays consistent across all of them.",
          },
        ],
      },
      {
        title: "Where a model can be pinned, and what it costs",
        blocks: [
          {
            type: "table",
            headers: ["Mechanism", "Where it is set", "Limit"],
            rows: [
              ["Auto", "Model picker", "Routes within plan, policy, and residency limits"],
              ["Tier bias", "Model picker", "Efficiency, Balance, Intelligence"],
              ["Manual pin", "Picker, prompt file, agent profile", "One session, one workflow, or one role"],
              ["Bring your own key", "Organization configuration", "Needs policy approval"],
            ],
          },
          {
            type: "table",
            headers: ["Location", "Effect"],
            rows: [
              ["Model picker in chat", "Current session or client default"],
              [".prompt.md frontmatter", "One repeatable workflow"],
              [".agent.md frontmatter", "One specialist role"],
              ["Organization policy", "Allowlist and default models for the org"],
            ],
          },
          {
            type: "list",
            items: [
              "Pin a model only when the team agrees it is right for the task - a pinned model can become stale as models change.",
              "Some models consume premium requests at a higher multiplier; plan usage across a workshop day so the team does not exhaust seats.",
              "AI credit consumption is shown per model on the individual AI usage page; organizations and enterprises see shared credit consumption and budgets.",
              "Bring your own model changes data-handling and governance obligations - get approval before enabling it, and never paste keys into prompts or repository files.",
            ],
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "The same task-to-capability logic decides where each surface fits. VS Code is the fullest surface - agent mode, MCP, prompt files, and the chat view with sessions and checkpoints. Visual Studio integrates Copilot deeply into .NET workflows and the organization around them. JetBrains, Xcode, and Eclipse bring Copilot into the JVM, Swift, and Java worlds with mode and permission pickers. The CLI and github.com carry the agent to the terminal and the browser, where sessions resume with --continue and cloud sessions appear in the Sessions tab. Pick surfaces by where your work actually happens, then make sure the same instructions and prompt files travel with the repository so behavior stays consistent across all of them.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "The same task-to-capability logic decides where each surface fits. VS Code is the fullest surface - agent mode, MCP, prompt files, and the chat view with sessions and checkpoints. Visual Studio integrates Copilot deeply into .NET workflows and the organization around them. JetBrains, Xcode, and Eclipse bring Copilot into the JVM, Swift, and Java worlds with mode and permission pickers. The CLI and github.com carry the agent to the terminal and the browser, where sessions resume with --continue and cloud sessions appear in the Sessions tab. Pick surfaces by where your work actually happens, then make sure the same instructions and prompt files travel with the repository so behavior stays consistent across all of them.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "A final exercise that ties the surfaces together: take one real task and run it in two different places - say VS Code with a pinned reasoning model and the CLI with Auto - then compare the diffs, the time, and the credit usage side by side. The comparison turns every abstract claim about surfaces and routing into something you can hold in your hands, and it is the fastest way to form your own opinion about where each kind of work belongs in your week.",
          },
        ],
      },
      {
        title: "Latest Copilot changes worth knowing",
        blocks: [
          {
            type: "list",
            items: [
              "Eight more connectors: GitHub-verified MCP servers (Box, Buildkite, Calendly, ClickUp, Mixpanel, Supabase, Webflow, Wix) join more than 25 existing services. They are in public preview; Business and Enterprise need the Editor preview features policy enabled.",
              "New models join the picker over time - reasoning models for cross-cutting work and fast models for patterned work. New models are enabled automatically under default model enablement unless an administrator disabled them; granular per-model control is in preview.",
              "Copilot Fusion updates: Fusion is the system that chooses and coordinates models for a task; you pick it in the model picker and set an effort level (Standard, High, Max). Quote benchmark numbers with their article and date.",
              "Code review updates: Adaptive effort (Copilot picks Lite, Balanced, or Max within a configured maximum), cross-repository context in public preview, secret detection in review comments, repository insights, and Azure Repos review in general availability.",
              "Activity monitoring: enterprises can stream Copilot audit activity into Microsoft Agent 365 - requires GitHub Enterprise Cloud with Enterprise Managed Users.",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Treat a public preview item as subject to change and an item with a date as a point in time, not a promise about your tenant. Check the linked changelog articles before teaching a feature as current.",
          },
        ],
      }
    ],
    he: [
      {
        title: "התאמת משימה ליכולת",
        blocks: [
          {
            type: "table",
            headers: ["משימה", "בחירה התחלתית", "למה"],
            rows: [
              ["למפות את גרף התלויות של מודול", "מודל מהיר או Auto Efficiency", "שליפה וסיכום, עמימות נמוכה"],
              ["ליצור מקרה טסט", "מודל מהיר", "שינוי מקומי ודפוסי עם מפרט ברור"],
              ["לשכתב ממשק ציבורי", "מודל חשיבה או Auto Intelligence", "השלכות ABI ובעלות"],
              ["לאבחן ממצא sanitizer", "מודל חשיבה", "נימוק סיבתי רב-שלבי"],
              ["לנסח תיעוד", "מודל מהיר", "סיכון נמוך, נסקר בידי אדם"],
            ],
          },
          {
            type: "text",
            text: "בחירת מודל היא החלטה הנדסית עם עלות והשלכות ממשל. Auto - או Copilot Fusion כאשר זמין - מנתבת כל משימה למודל; רמות (tiers) נוטות את הניתוב (Efficiency מעדיף עלות, Balance שוקל עלות, איכות ו-latency, Intelligence מעדיף איכות); בחירה ידנית מקבעת מודל לסשן צ'אט, ל-prompt file או לפרופיל סוכן; ו-Bring-your-own-key מוסיף מודל מספק בכפוף לאישור מדיניות. Auto אף פעם לא בוחר מודלים מחוץ לתוכנית שלכם, מודלים חסומים ע\"י מדיניות מנהל, או מודלים להערכה שבחרתם. ניואנס שכדאי להפנים: ב-IDE, שינוי מודל ה-Copilot Chat אינו משנה את המודל המשמש להשלמות שורתיות - השלמות וצ'אט הם החלטות נפרדות.",
          },
        ],
      },
      {
        title: "איפה נועלים מודל, וכמה זה עולה",
        blocks: [
          {
            type: "table",
            headers: ["מנגנון", "איפה מגדירים", "מגבלה"],
            rows: [
              ["Auto", "בורר המודלים", "מנתב בתוך מגבלות תוכנית, מדיניות וריזידנטסיות"],
              ["הטיית רמה (Tier)", "בורר המודלים", "Efficiency, Balance, Intelligence"],
              ["נעיצה ידנית", "בורר, prompt file, פרופיל סוכן", "סשן אחד, זרימה אחת או תפקיד אחד"],
              ["Bring your own key", "קונפיגורציית הארגון", "דורש אישור מדיניות"],
            ],
          },
          {
            type: "table",
            headers: ["מיקום", "אפקט"],
            rows: [
              ["בורר המודלים בצ'אט", "הסשן הנוכחי או ברירת המחדל של הלקוח"],
              ["Frontmatter של .prompt.md", "זרימה אחת ניתנת לחזרה"],
              ["Frontmatter של .agent.md", "תפקיד מומחה אחד"],
              ["מדיניות הארגון", "רשימת מודלים מותרת וברירות מחדל לארגון"],
            ],
          },
          {
            type: "list",
            items: [
              "נועלו מודל רק כאשר הצוות מסכים שהוא הנכון למשימה - מודל נעוץ עלול להיות מיושן כשהמודלים משתנים.",
              "חלק מהמודלים צורכים בקשות פרימיום במקדם גבוה יותר; תכננו שימוש לאורך יום סדנה כך שהצוות לא מתיש את המושבים.",
              "צריכת AI credits מוצגת לכל מודל בעמוד השימוש האישי; ארגונים ואנטרפרייזים רואים צריכת credits משותפת ותקציבים.",
              "מודל עצמאי משנה התחייבויות טיפול בנתונים וממשל - קבלו אישור לפני שמפעילים, ואל תדביקו מפתחות ב-prompts או בקבצי הריפו לעולם.",
            ],
          },
        ],
      },
      {
        title: "הערות תרגול",
        blocks: [
          {
            type: "text",
            text: "אותה לוגיקה של התאמת משימה ליכולת מחליטה איפה כל משטח משתלב: VS Code הוא המשטח המלא - מצב סוכן, MCP, prompt files ו-chat view עם סשנים ו-checkpoints. Visual Studio משלב את Copilot עמוק בזרימות .NET ובארגון שמסביבן. JetBrains, Xcode ו-Eclipse מביאים את Copilot לעולמות ה-JVM, ה-Swift וה-Java עם בוררי מצב והרשאות. ה-CLI ו-github.com נושאים את הסוכן לטרמינל ולדפדפן, שם סשנים חוזרים עם --continue וסשני ענן מופיעים ב-Sessions tab.",
          },
          {
            type: "text",
            text: "בחרו משטחים לפי איפה העבודה שלכם באמת קורית, ואז ודאו שההוראות ו-prompt files עצמם נוסעים עם הריפו כך שההתנהגות תישאר עקבית בכל המקומות. תרגול סוגר את הזווית: קחו משימה אמיתית אחת והריצו אותה בשני מקומות שונים - למשל VS Code עם מודל חשיבה מקובע וה-CLI עם Auto - ואז השוו את ה-diffs, הזמן והקרדיטים זה לצד זה. ההשוואה הופכת כל טענה מופשטת על משטחים וניתוב למשהו שאפשר להחזיק ביד.",
          },
        ],
      },
      {
        title: "סיכום שיעור",
        blocks: [
          {
            type: "text",
            text: "תחשבו על בחירת מודל כמו על בחירת סביבת עבודה: אין מודל אחד נכון לכל דבר. מודל מהיר להשלמות ולמשימות דפוס; מודל חשיבה לרפקטורים קשים, לניתוח ממצאי sanitizers ולהחלטות שעולות ABI ובעלות. ככל שהמשימה מעורפלת יותר ורחבת ההשפעה יותר, כך שווה יותר מודל חשיבה - וההיפך נכון. קבעו ניקוד פנימי: נכונות, מהירות וצייתות להוראות, ותנרמלו בחירה לפי סוג משימה.",
          },
        ],
      },
      {
        title: "תרגול נוסף",
        blocks: [
          {
            type: "text",
            text: "רשמו יומן קצר של יום אחד עם next edit suggestions: מתי NES הציע הצעה שנכונה וחסכה זמן, ומתי הוא שכפל את ההפרעה. שני המצבים שהכי הופתעו אתכם - לטוב ולרע - הם המקרה שלכם, ותיעודם הוא הממצא של השיעור. אותה שיטה עובדת על בחירת מודלים: יומן של שבוע עם שני מודלים שונים יגיד לכם יותר מכל השוואה בלשון.",
          },
          {
            type: "text",
            text: "ולבסוף, עדכנו את התצורה לפי הממצאים: קבעו מודל ברירת מחדל ל-chat, קבעו מודלים ל-prompt files ולסוכנים שלכם, ותארו את הבחירות ב-AGENTS.md. בחירות מודל שהן לא מתועדות הן בחירות שהצוות עושה מחדש כל בוקר - ותיעודם הוא מה שהופך אותן להחלטות של הארגון.",
          },
        ],
      },
      {
        title: "סיכום ומסירה",
        blocks: [
          {
            type: "text",
            text: "סכמו את השיעור בהרגל אחד: כל בחירה של מודל או משטח - רשמו אותה אי שם. ב-AGENTS.md עבור ברירת המחדל של הצוות, ב-prompt files עבור מודלים מקובעים, וביומן אישי עבור מה שניסיתם ודחתם. בחירות שלא מתועדות הן בחירות שכולם עושים מחדש ו אף אחד לא בודק - ותיעודן הוא מה שהופך אותן להחלטות של הארגון.",
          },
          {
            type: "text",
            text: "ותזכרו שהמשטחים משתנים: מה שזמין ב-VS Code לא בהכרח ב-Visual Studio, ו-Plan mode לא זמין בכל המשטחים בזמן כתיבת השורה הזו. בדקו זמינות לפני שאתם מבטיחים משהו לצוות - והזהירו שהבדל משטח הוא לא באג אלא רשימת יכולות.",
          },
        ],
      },
      {
        title: "דקות אחרונות",
        blocks: [
          {
            type: "text",
            text: "ודעו ש-nes ו-chat הם החלטות נפרדות: שינוי מודל הצ'אט לא משנה השלמות, ולהפך. שתיהן חשובות, ולשתיה יש מחיר - תדעו לאיזו אתם נוגעים.",
          },
        ],
      },
      {
        title: "לזכרון",
        blocks: [
          {
            type: "text",
            text: "ודעו זאת: תיעוד בחירות משתנה עם הזמן - עדכנו אותו כל פעם שאתם מחליפים מודל או משטח. תיעוד מיושן גרוע מתיעוד שאין.",
          },
        ],
      },
      {
        title: "שינויי Copilot האחרונים שכדאי להכיר",
        blocks: [
          {
            type: "list",
            items: [
              "שמונה connectors נוספים: שרתי MCP מאומתים של GitHub (Box, Buildkite, Calendly, ClickUp, Mixpanel, Supabase, Webflow, Wix) מצטרפים ליותר מ-25 שירותים קיימים. הם בתצוגה ציבורית; ב-Business ו-Enterprise צריך להפעיל את מדיניות Editor preview features.",
              "מודלים חדשים מצטרפים לבורר עם הזמן - מודלי חשיבה לעבודה חוצת-קבצים ומודלים מהירים לעבודה דפוסית. מודלים חדשים מופעלים אוטומטית תחת מדיניות ברירת מחדל אלא אם מנהל השבית אותם; שליטה גרנולרית לכל מודל בתצוגה מוקדמת.",
              "עדכוני Copilot Fusion: Fusion הוא המערכת בוחרת ומתאמת מודלים למשימה; בוחרים בו בבורר המודלים ו מגדירים רמת מאמץ (Standard, High, Max). צטו מספרי benchmark עם המאמר והתאריך שלהם.",
              "עדכוני סקירת קוד: מאמץ Adaptive (Copilot בוחר Lite, Balanced או Max בתוך מקסימום מוגדר), הקשר בין-ריפולים בתצוגה מוקדמת, זיהוי סודות בהערות סקירה, תובנות ריפו, וסקירת Azure Repos זמינה באופן כללי.",
              "ניטור פעילות: אנטרפרייזים יכולים לזרום את פעילות יומן הביקורת של Copilot אל Microsoft Agent 365 - דורש GitHub Enterprise Cloud עם Enterprise Managed Users.",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "התייחסו לפריט בתצוגה ציבורית ככזה שמוצא לשינוי ולפריט עם תאריך כנקודה בזמן ולא כהבטחה על הTenant שלכם. בדקו את מאמרי ה-changelog המקושרים לפני שאתם מלמדים פיצ'ר כעדכני.",
          },
        ],
      }
    ],
  },
  governance: {
    en: [
      {
        title: "Reviewing Copilot usage internally",
        blocks: [
          {
            type: "text",
            text: "Before you roll Copilot out to a team, decide what 'good usage' looks like in writing. The workshop frames an internal review around four questions: what did Copilot produce, who verified it, what did it cost, and what did it change about the delivery process. Each question maps to an artifact: pull requests with agent attribution, review records that show a human signed off, credit and seat usage from the metrics dashboards, and a process delta you can point to. The governance levers - policies, content exclusion, audit logs, and metrics - are how you answer those questions continuously rather than once. An organization that can answer them has Copilot as a tool; an organization that cannot has Copilot as a rumor.",
          },
          {
            type: "list",
            items: [
              "Write the usage policy first: which surfaces are allowed, for which tasks",
              "Enable audit logging before the first prompt, not after the first incident",
              "Define the review record: every AI-assisted change names its verifier",
              "Track the cost levers: effort levels, model tiers, and request limits",
            ],
          },
        ],
      },
      {
        title: "Four different views, and what each one cannot tell you",
        blocks: [
          {
            type: "table",
            headers: ["View", "Question it answers", "Owner"],
            rows: [
              ["Individual AI usage page", "What did I consume and on which models", "Each developer"],
              ["Organization activity report", "Who last used Copilot and how seats are assigned", "Org owner"],
              ["Copilot usage metrics dashboards", "How teams adopt Copilot and how it relates to PR flow", "Admin or decision maker"],
              ["Audit log", "Who changed a policy or content exclusion", "Admin"],
            ],
          },
          {
            type: "list",
            items: [
              "The AI usage page shows credits and cost by model - it generally does not trace a credit to a specific prompt, session, or feature. Do not present it as a per-task cost report.",
              "The activity report downloads as CSV; last_activity_at can lag - wait 24 hours and check telemetry settings before escalating.",
              "Usage metrics dashboards cover adoption and engagement, code generation, impact against PR output, and repository insights. Data for a day is available within two full UTC days; organization totals can overlap and must not be added into an enterprise total.",
              "Dashboard comparisons show associations, not proof that Copilot caused a change in delivery - combine trends with developer feedback.",
            ],
          },
          {
            type: "table",
            headers: ["Surface", "View or command", "What it shows"],
            rows: [
              ["VS Code Chat", "Chat Debug view", "System prompt, user prompt, resolved context, response, tool responses"],
              ["VS Code Agents", "Agent Debug Logs panel (preview)", "Tool calls, token usage, errors, duration"],
              ["Copilot CLI", "/context", "Context window token usage"],
              ["Copilot CLI", "/usage", "Per-model token totals and credits where billed"],
              ["Copilot CLI", "--log-level debug plus /session", "Verbose events and the session log path"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Debug output is sensitive: debug views and logs can contain prompts, source code, file paths, and tool output. Keep them local, do not commit them, and never paste them into a public issue. Check that custom instructions and the attached files actually reach the model - if they do not, the problem is context, not the model.",
          },
        ],
      },
      {
        title: "Failure modes, agent risks, and what remains human",
        blocks: [
          {
            type: "table",
            headers: ["Failure mode", "What it looks like"],
            rows: [
              ["Fabricated API", "Calling a function or matcher that does not exist"],
              ["Stale library usage", "Using an API call removed in later versions"],
              ["Missing edge cases", "Forgetting the constant-input or boundary case"],
              ["Silent behavior change", "Changing behavior without updating the contract"],
              ["Undefined behavior", "Off-by-one indexing or unsafe casts"],
            ],
          },
          {
            type: "list",
            items: [
              "Prompt injection through issue text, comments, or tool output.",
              "Tool poisoning through untrusted MCP servers.",
              "Over-broad permissions and auto-approval rules.",
              "Secrets exposure in prompts, logs, or committed files.",
            ],
          },
          {
            type: "table",
            headers: ["Risk", "Safeguard", "Owner"],
            rows: [
              ["Fabricated API", "Header first, compile with strict warnings", "Implementer"],
              ["Missing edge case", "Boundary test in a test suite", "Test author"],
              ["Silent behavior change", "Contract review in the human checklist", "Reviewer"],
              ["Prompt injection", "Treat issue and tool output as untrusted data", "Orchestrator"],
              ["Tool poisoning", "Approved registries and narrow toolsets", "Administrator"],
              ["Secret exposure", "Secret scanning and no tokens in prompts", "Everyone"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Architecture, safety, performance targets, and release readiness stay with people. A passing build and test run is evidence, not approval. Measure impact with acceptance rate, review rework, build and test failures, and premium requests - and treat every Copilot output as a proposal until a human accepts it with evidence.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "Governance is easiest to adopt when it is framed as delivery honesty rather than control. Sensitive repositories are marked for content exclusion so Copilot never sees the code; policy changes and content exclusions are first tested on one repository before they apply org-wide; and every decision - which surfaces are allowed, which chat capabilities are on, which models are blocked - is written down with a one-line justification. The metrics dashboards close the loop: acceptance rates, credit usage, and AI user activity per team. An organization that can point at each of these artifacts has Copilot as a measured instrument; an organization that cannot has Copilot as a rumor it cannot budget for.",
          },
        ],
      },
      {
        title: "Closing notes",
        blocks: [
          {
            type: "text",
            text: "The metrics dashboard deserves the same skepticism as the review. Acceptance rates measure adoption, not value; credit usage measures activity, not impact; and AI user activity measures presence, not quality. The point of the four-question review is to connect those numbers to artifacts - the pull request, the verifier, the cost, and the process change - so that the dashboard becomes evidence rather than decoration. Report the connected story quarterly, and the governance conversation stops being about whether to use Copilot and becomes about how well you use it.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "Adopt the four levers in the order they protect you. Policies first, because they define what is allowed at all. Content exclusion second, because it protects the code you cannot afford to expose. Audit logs third, because they let you answer what already happened. Metrics last, because they only become meaningful once the other three are in place and producing data. Reversing that order - buying dashboards before writing a policy - is how organizations end up measuring usage they never approved.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "To make the review repeatable, schedule it. A quarterly internal review of Copilot usage - the four questions, the artifacts, the cost figures, and the process delta - takes less than an hour once the levers are in place, and it is the meeting that keeps the rollout honest. Invite the engineers who use Copilot most and the ones who refuse it; the disagreement between them is where the policy document needs rewriting. An organization that reviews quarterly treats Copilot like any other production tool: owned, measured, and improved on a schedule rather than argued about in passing.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "One closing note on tone: the governance lesson is not about saying no to Copilot, it is about saying yes in a way the organization can afford, audit, and improve. Every lever in this lesson exists to turn an enthusiastic adoption into a durable practice - and the teams that thrive with Copilot are the ones that did this work before the first surprise, not after it.",
          },
        ],
      }
    ],
    he: [
      {
        title: "סקירת שימוש ב-Copilot בתוך הארגון",
        blocks: [
          {
            type: "list",
            items: [
              "לכתוב את מדיניות השימוש קודם: אילו משטחים מותרים, לאילו משימות",
              "להפעיל audit logging לפני ה-prompt הראשון, לא אחרי התקרית הראשונה",
              "להגדיר את רשומת הסקירה: כל שינוי בסיוע AI מציין את המאמת שלו",
              "לעקוב אחרי מנופי העלות: רמות מאמץ, דרגות מודל ומגבלות בקשות",
            ],
          },
          {
            type: "text",
            text: "לפני שאתם פורסים Copilot על צוות, החליטו בכתב איך נראית 'שימוש טוב'. הסדנה פורסת סקירה פנימית סביב ארבע שאלות: מה Copilot יצר, מי אימת את זה, מה העלות, ומה השתנה בתהליך המסירה. כל שאלה מופה למוצר: pull requests עם ייחוס לסוכן, רשומות סקירה שמראות שאדם חתם, שימוש בקרדיטים ובמושבים מלוחות המדדים, ושינוי תהליכי שאתם יכולים להצביע עליו. מנופי הממשל - מדיניות, חסימת תוכן, יומני ביקורת ומדדים - הם איך עונים על השאלות האלה באופן רציף ולא פעם אחת. ארגון שיכול לענות עליהם יש לו Copilot ככלי; לארגון שאינו יכול יש Copilot כשמועה.",
          },
          {
            type: "text",
            text: "היושרה של המסירה היא מה שהופך את המדיניות לאמינה. ריפואים רגישים מסומנים לחסימת תוכן כך שה-Copilot לא רואה את התוכם; שינויי מדיניות ו-content exclusion נבדקים תחילה על ריפו אחד לפני שהם חלים על הארגון; וכל החלטה - אילו משטחים מותרים, אילו יכולות צ'אט פעילות, אילו מודלים חסומים - מתועדת עם נימוק של שורה אחת. המדדים שלמטה משלימים את היושרה: שיעורי קבלה, שימוש בקרדיטים, ופעילות משתמשי AI לכל צוות. כשהכול ממופה - מוצר, אימות, עלות, תהליך - יש לארגון תשובות לסקירה הפנימית, ויש לו Copilot כאמצעות מדיד ולא כהרגל.",
          },
        ],
      },
      {
        title: "ארבע תצוגות שונות, ומה אף אחת לא יכול לספר לכם",
        blocks: [
          {
            type: "table",
            headers: ["תצוגה", "השאלה שהיא עונה", "בעלים"],
            rows: [
              ["עמוד השימוש האישי ב-AI", "מה צרכתי ובאילו מודלים", "כל מפתח"],
              ["דוח פעילות של הארגון", "מי השתמש לאחרונה ובאופן איך מושבים מוקצים", "בעל הארגון"],
              ["לוחות מדדי שימוש ב-Copilot", "איך צוותים מאמצים את Copilot וכיצד זה קשור לזרימת ה-PR", "מנהל או מקבל החלטות"],
              ["יומן ביקורת", "מי שינה מדיניות או חסימת תוכן", "מנהל"],
            ],
          },
          {
            type: "list",
            items: [
              "עמוד ה-AI usage מציג קרדיטים ועלות לכל מודל - בדרך כלל הוא אינו עוקב אחר קרדיט בודד עד ל-prompt, סשן או פיצ'ר מסוים. אל תציגו אותו כדוח עלות למשימה.",
              "דוח הפעילות מורד כ-CSV; last_activity_at עלול להיות מאחר - המתינו 24 שעות ובדקו הגדרות טלמטריה לפני שאתם מסלימים.",
              "לוחות מדדי השימוש מכסים אימוץ ומעורבות, יצירת קוד, השפעה על פלט ה-PR, ותובנות ריפו. נתונים של יום זמינים בתוך ימי UTC מלאים שניים; סכומי ארגונים עלולים לחפוף ואסור לחבר אותם לסכום אנטרפרייז.",
              "השוואות בלוחות מדדים מראות קשרים, לא הוכחה ש-Copilot גרם לשינוי במסירה - שלבו מגמות עם משוב המפתחים.",
            ],
          },
          {
            type: "table",
            headers: ["משטח", "תצוגה או פקודה", "מה היא מציגה"],
            rows: [
              ["VS Code Chat", "תצוגת Chat Debug", "System prompt, user prompt, הקשר מפורש, תגובה ותגובות כלים"],
              ["VS Code Agents", "פאנל Agent Debug Logs (תצוגה מוקדמת)", "קריאות כלים, צריכת טוקנים, שגיאות ומשכים"],
              ["Copilot CLI", "/context", "צריכת טוקנים בחלון ההקשר"],
              ["Copilot CLI", "/usage", "סכומי טוקנים לכל מודל וקרדיטים כאשר מחויב"],
              ["Copilot CLI", "--log-level debug בתוספת /session", "אירועים מפורטים ונתיב קובץ לוג הסשן"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "פלט דיבוג רגיש: תצוגות ויומני דיבוג יכולים להכיל prompts, קוד מקור, נתיבי קבצים ופלט כלים. שמרו אותם מקומית, אל תדחפו אותם ל-git לעולם ואל תדביקו אותם ב-issue ציבורי. בדקו שהוראות מותאמות והקבצים המצרפים באמת מגיעים למודל - אם לא, הבעיה היא הקשר ולא המודל.",
          },
        ],
      },
      {
        title: "מודלי כשל, סיכונים של סוכנים ומה נשאר אנושי",
        blocks: [
          {
            type: "table",
            headers: ["מודל כשל", "איך זה נראה"],
            rows: [
              ["API מומצא", "קריאה לפונקציה או matcher שלא קיים"],
              ["שימוש בספרייה מיושנת", "קריאת API שהוסרה בגרסאות מאוחרות"],
              ["מקרי קצה חסרים", "שכחת מקרה boundar או constant-input"],
              ["שינוי התנהגות שקט", "שינוי התנהגות בלי לעדכן את החוזה"],
              ["התנהגות לא מוגדרת", "אינדוקס off-by-one או casts לא בטוחים"],
            ],
          },
          {
            type: "list",
            items: [
              "Prompt injection דרך טקסט של issue, תגובות או פלט כלים.",
              "Tool poisoning דרך שרתי MCP לא מהימנים.",
              "הרשאות רחבות מדי וכללי אישור אוטומטי.",
              "חשיפת סודות ב-prompts, ביומנים או בקבצים מחויבים.",
            ],
          },
          {
            type: "table",
            headers: ["סיכון", "שמירה", "בעלים"],
            rows: [
              ["API מומצא", "header קודם, הידור עם אזהרות קשיחות", "המממש"],
              ["מקרה קצה חסר", "טסט boundar בערכת בדיקות", "מחבר הטסטים"],
              ["שינוי התנהגות שקט", "סקירת חוזה בצ'קליסט האנושי", "הסוקר"],
              ["Prompt injection", "להתייחס לפלט issue וכלים כנתונים לא מהימנים", "המתזמר"],
              ["Tool poisoning", "רשימות מאושרות וערכות כלים צרות", "המנהל"],
              ["חשיפת סודות", "סריקת סודות ואין tokens ב-prompts", "כולם"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "ארכיטקטורה, בטיחות, יעדי ביצועים ומוכנות לפריסה נשארות החלטות אנושיות. ריצת build וטסטים שעוברת היא ראיה, לא אישור. מדדו השפעה עם שיעורי קבלה, עבודת חוזרת בסקירה, כשלי build וטסטים ובקשות פרימיום - והתייחסו לכל פלט של Copilot כהצעה עד שאדם מקבל אותה עם ראיות.",
          },
        ],
      },
      {
        title: "הערות תרגול",
        blocks: [
          {
            type: "text",
            text: "הממשל הוא easiest לאימוץ כאשר הוא מוצג כאמון מסירה ולא כשליטה. ריפואים רגישים מסומנים לחסימת תוכן כך שה-Copilot לעולם לא רואה את התוכם; שינויי מדיניות ו-content exclusion נבדקים תחילה על ריפו אחד לפני שהם חלים על הארגון; וכל החלטה - אילו משטחים מותרים, אילו יכולות צ'אט פעילות, אילו מודלים חסומים - מתועדת עם נימוק של שורה אחת.",
          },
          {
            type: "text",
            text: "לוחות המדדים סוגרים את המעגל: שיעורי קבלה, שימוש בקרדיטים ופעילות משתמשי AI לכל צוות. אבל המדדים ראויים לסקפטיות כמו הסקירה - שיעור קבלה מודד אימוץ ולא ערך, שימוש בקרדיטים מודד פעילות ולא השפעה. הנקודה של סקירת ארבע השאלות היא לחבר בין המספרים למוצרים - ה-pull request, המאמת, העלות והשינוי התהליכי - כך שהלוח הופך לראיה ולא לאביזר. דווחו את הסיפור המחובר רבעונית, ושיחת הממשל מפסיקה להיות על אם להשתמש ב-Copilot והופכת לכמה אתם משתמשים בו.",
          },
        ],
      },
      {
        title: "סיכום שיעור",
        blocks: [
          {
            type: "text",
            text: "ארבעת המנופים - מדיניות, חסימת תוכן, יומני ביקורת ומדדים - עובדים רק ביחד. מדיניות בלי יומן ביקורת היא הצהרה בלי ראיה; יומן ביקורת בלי מדיניות הוא תיעוד של מה שאירא ללא מה שמותר. וכשארבעתם מחוברים - ארגון שיכול להצביע על כל מוצר, מאמת, עלות ותהליך - יש לו Copilot כאמצעות מדיד, לא כשמועה שהוא לא יכול לתקצב.",
          },
        ],
      },
      {
        title: "תרגול נוסף",
        blocks: [
          {
            type: "text",
            text: "הדגימו את ארבעת המנופים על sandbox לפני שהם נגעים בארגון: הפעילו Copilot, סמנו ריפו אחד לחסימת תוכן, שאלו עליו וודאו שהוא לא רואה את התוכן, איתרו את השימושכם ביומן הביקורת, וקראו את לוח המדדים. כל מנוף שהופעל בפעם הראשונה שלכם - במקום בפעם הראשונה של אסון - הוא מנוף שבאמת עובד.",
          },
          {
            type: "text",
            text: "ותעדו כל החלטה עם נימוק של שורה אחת: אילו משטחים הותרו, למה; אילו יכולות צ'אט הופעלו, למה; אילו מודלים נחסמו, למה. המסמך הזה הוא לא بירוקרטיה - הוא התשובה שלכם לכל שאלה בעתיד, והוא מה שהופך ממשל מ'מי שהחליט' ל'מה שהוחלט ולמה'.",
          },
        ],
      },
      {
        title: "סיכום ומסירה",
        blocks: [
          {
            type: "text",
            text: "סכמו את הממשל במשפט אחד לכל מנוע: מדיניות אומרת מה מותר; חסימת תוכן שומרת על מה שאסור לחשוף; יומן ביקורת עונה מה קרה; ולוח מדדים עונה מה עלה ומה השתנה. ארבע המשפטים האלה, כתובים ומתוחזקים, הם הממשל שלכם - וכל השאר הוא פרטי הטמעה.",
          },
          {
            type: "text",
            text: "ודעו שהמסירה של המנועים היא תהליך ולא אירוע: sandbox קודם, ריפו בודד קודם, וארגון רק אחרי שהכול הוכח. ורבעונית - סקירת הארבע שאלות עם המהנדסים שמשתמשים הכי הרבה ואת אלה שמסרבים. המחלוקת ביניהם היא המקום שבו מסמך המדיניות צריך להיכתב מחדש.",
          },
        ],
      },
      {
        title: "דקות אחרונות",
        blocks: [
          {
            type: "text",
            text: "ותזכרו למה זה שווה את זה: ארגון שמדבר בשפה הזו - מוצר, אימות, עלות, תהליך - הופך כל מחלוקת על Copilot לשיחה אחת על מדידות.",
          },
        ],
      },
      {
        title: "לזכרון",
        blocks: [
          {
            type: "text",
            text: "ודעו זאת: sandbox שלכם הוא המקום לטעות - ארגון הוא המקום לתוצאה. דחפו את כל הסיכון הקטן לשם.",
          },
        ],
      }
    ],
  },
  "final-project": {
    en: [
      {
        title: "The delivery chain: plan, build, validate, review",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
    P["Plan agent: read only, names files and checks"] --> B["Agent: one scoped increment"]
    B --> V["Build + tests + sanitizers"]
    V -->|fail| P
    V -->|pass| R["Independent review: reviewer agent or human"]
    R -->|blocking finding| B
    R -->|clean| M["Human approval and merge"]`,
          },
          {
            type: "text",
            text: "The final project assembles everything into one delivery chain, and the chain has four stations. The plan station uses read-only tools and names the files, the acceptance criteria, and the validation commands - it changes nothing until a human approves. The build station implements exactly one scoped increment and pastes the real output of the named checks. The validate station runs the full gate set - build, tests, and sanitizers where available - and feeds real failures back rather than summaries. The review station brings an independent perspective, either from a reviewer agent or a human, and a blocking finding sends the work back to the build station. Your project task is to wire these four stations to the same repository with the same commands, so the chain is reproducible by someone else in under an hour.",
          },
          {
            type: "text",
            text: "One simple success metric: a different colleague must be able to point at every file in the instructions, every prompt file, and AGENTS.md and say why it exists. If they cannot, your documentation is missing - not your Copilot. The checklist items exist to serve each other: instructions shape the plan, the plan names the checks the build station must pass, the validate station feeds failures back, and the review station reads the instruction files to know what the change should have respected. Build the chain in that order and each piece becomes a test of the pieces before it, which is the only way a setup of this size stays coherent when the team grows.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "Run the project as a rehearsal of real delivery. Plan the issue with a plan prompt and read the plan before approving it. Delegate a second issue to the coding agent and review the pull request like an owner. Validate every change with the same commands the AGENTS.md documents. Review the final diff against the instruction files, not against your mood of the day. Write the COPILOT.md guide last, and hand it to a colleague - or to a fresh Copilot session - who must rebuild the setup from it. Whatever they cannot rebuild is a gap you found before the team did, which is exactly what the final project is for.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "Run the project as a rehearsal of real delivery. Plan the issue with a plan prompt and read the plan before approving it. Delegate a second issue to the coding agent and review the pull request like an owner. Validate every change with the same commands the AGENTS.md documents. Review the final diff against the instruction files, not against your mood of the day. Write the COPILOT.md guide last, and hand it to a colleague - or to a fresh Copilot session - who must rebuild the setup from it. Whatever they cannot rebuild is a gap you found before the team did, which is exactly what the final project is for.",
          },
        ],
      },
      {
        title: "Closing notes",
        blocks: [
          {
            type: "text",
            text: "Budget the project honestly: the wiring itself takes an afternoon, but the COPILOT.md guide and the colleague test take as long again, and they are the parts that prove the setup is real. Do not compress the rehearsal to save time - the rehearsal is the deliverable. When the colleague rebuilds the setup from your documentation without asking you a single question, you have something no slide can show: a Copilot configuration that belongs to the organization rather than to its author.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "One last piece of advice for the handoff: date your COPILOT.md and list what it was true of - the model choices, the MCP servers, the prompt files - the day you wrote it. Copilot changes quickly, and a setup document that cannot be dated cannot be maintained. When the document ages, the colleague test will tell you exactly which sentences have gone stale, and updating them is the smallest possible maintenance task for the largest possible payoff.",
          },
        ],
      }
    ],
    he: [
      {
        title: "הכלים שלמעלה הם אמצעים, המטרות שלמעלה הן המוצר",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
    P["סוכן תכנון: קריאה בלבד, מפרט קבצים ובדיקות"] --> B["סוכן: תוספת ממוסגרת אחת"]
    B --> V["build + טסטים + sanitizers"]
    V -->|כשל| P
    V -->|הצלחה| R["סקירה בלתי תלויה: סוכן סוקר או אדם"]
    R -->|ממצא חוסם| B
    R -->|נקי| M["אישור אנושי ומיזוג"]`,
          },
          {
            type: "text",
            text: "הפרויקט המסכם מרכיב הכול לשרשרת מסירה אחת, ולשרשרת ארבע תחנות. תחנת התכנון משתמשת בכלי קריאה בלבד ומפרטת את הקבצים, את קריטריוני הקבלה ואת פקודות האימות - היא לא משנה דבר עד שאדם מאשר. תחנת המימוש מיישמת בדיוק תוספת ממוסגרת אחת ומדביקה את הפלט האמיתי של הבדיקות הנקובות. תחנת האימות מריצה את מערך השערים המלא - build, טסטים ו-sanitizers היכן שזמין - ומחזירה כשלים אמיתיים ולא סיכומים. תחנת הסקירה מביאה נקודת מבט בלתי תלויה, מסוכן סוקר או מאדם, וממצא חוסם מחזיר את העבודה לתחנת המימוש. המשימה שלכם היא לחווט את ארבע התחנות לאותו ריפו עם אותן פקודות, כך שהשרשרת תהיה משוחזרת על ידי מישהו אחר בתוך פחות משעה.",
          },
          {
            type: "text",
            text: "זהו הפרויקט המסכם: הרכיבו הכול לריפו אחד. התחילו מהוראות ברמת הריפו ובתחום מסומן, הוסיפו שלושה prompt files שמהווים זרימת תכנון-מימוש-בדיקה, כתבו AGENTS.md שמאפשר לסוכן לקרוא ולהריץ את עצמו, האצילו issue אמיתי אחד ל-Copilot coding agent ועברו על ה-pull request שנוצר, חברו שרת MCP אחד שמוסיף יכולת שמערכת חיצונית מספקת, ולבסוף הפיקו תמונת מדדים קצרה שמשקפת אימוץ. כל פריט בצ'קליסט קיים כדי לשמש את הבא אחריו, והמסירה שלכם היא הראיה שהכול מחובר. למדד הצלחה פשוט אחד: עמית אחר צריך להיות מסוגל לפרט כל קובץ בהוראות, בכל prompt file וב-AGENTS.md ולומר למה הוא נמצא שם. אם הוא לא מצליח, התיעוד שלכם חסר - לא ה-Copilot שלכם.",
          },
        ],
      },
      {
        title: "הערות תרגול",
        blocks: [
          {
            type: "text",
            text: "הריצו את הפרויקט כמו חזרה של מסירה אמיתית: תכננו את ה-issue עם prompt תכנון וקראו את התכנון לפני אישור; האצילו issue שני ל-sוכן הקוד וסקרו את ה-pull request כמו בעלים;אמתו כל שינוי עם אותן פקודות שה-AGENTS.md מתעד; וסקרו את ה-diff הסופי מול קבצי ההוראות, לא מול מצב הרוח של היום.",
          },
          {
            type: "text",
            text: "כתבו את המדריך COPILOT.md אחרון, ותנו לו לחבר אחר - או לסשן Copilot טרי - שצריך לבנות את ההגדרה ממנו. מה שהוא לא מצליח לבנות הוא פער שגיליתם לפני הצוות, וזה בדיוק למה הפרויקט המסכם נועד. תקצבו בכיונות: החיבור עצמו לוקח אחר הצהריים, אבל המדריך ומבחן העמית לוקחים לא פחות - והם החלקים שמכיחים שההגדרה אמיתית.",
          },
        ],
      },
      {
        title: "סיכום שיעור",
        blocks: [
          {
            type: "text",
            text: "תדריכו את התצורה כך שעמית יוכל לשחזר אותה בתוך שעה. כתבו COPILOT.md המסביר כל רכיב ולמה הוא קיים, ותנו למישהו אחר - או לפעולה חדשה של Copilot - לשחזר ולמדוד זמן. תקנו כל עמימות שהשחזור חשף. תאריכו את המסמך ורשמו מה הוא היה נכון עבורו ביום הכתיבה: בחירות מודל, שרתי MCP, prompt files - Copilot משתנה מהר, ותיעוד שאי אפשר לתאריך אותו אי אפשר לתחזק.",
          },
        ],
      },
      {
        title: "תרגול נוסף",
        blocks: [
          {
            type: "text",
            text: "שחזרו על הפרויקט פעם נוספת אחרי שבוע: פתחו את הריפו, קראו את COPILOT.md, ובנו מחדש mental model שלמה - אילו הוראות נטענות, אילו prompt files קיימים ולמה, מה AGENTS.md אומר לסוכן. אם משהו הפריע לכם - תקנו אותו. הפרויקט שלכם חי רק כל עוד הוא מובן; הוא מת כל פעם שהוא הופך לקסם.",
          },
          {
            type: "text",
            text: "ולבסוף, ספרו את הסיפור: מה עבד, מה לא, ומה משתנה מחר. התצורה הטובה ביותר היא לא זו שגומרת הכול אלא זו שהצוות שלכם יודע לתחזק - והידע הזה נבנה רק כשאנשים מסבירים אותו זה לזה.",
          },
        ],
      },
      {
        title: "סיכום ומסירה",
        blocks: [
          {
            type: "text",
            text: "סכמו את הפרויקט בהדגמה אחת: הריצו את שרשרת המסירה שלמה מול צוות - תכננו, ממשו, אמתו, סקרו - עם אותן פקודות שה-AGENTS.md מתעד. מי שרואה את השרשרת רצה פעם אחת מבין שהכול מחובר; מי שקורא עליה רק בהוראות - לא. ההדגמה היא הראיה שלכם, וה-COPILOT.md הוא ההסבר שלה.",
          },
          {
            type: "text",
            text: "ולבסוף - תדאגו שהפרויקט ימשיך לחיות: רשמו מי ה-owner של כל קובץ תצורה, תאריכו את המסמך, ותזמנו סקירה רבעונית. תצורה שלא מתוחזקת הופכת לתצורה שכולם מודדים ואף אחד לא מבין - והיא המציאות של Copilot בכל ארגון שלא עשה את העבודה הזו.",
          },
        ],
      },
      {
        title: "דקות אחרונות",
        blocks: [
          {
            type: "text",
            text: "ותנו לפרויקט שלכם תאריך תוקף: מה שנכון היום - מודלים, שרתים, prompt files - לא יהיה נכון תמיד. המסמך המתוחזק הוא המנצח.",
          },
        ],
      },
      {
        title: "לזכרון",
        blocks: [
          {
            type: "text",
            text: "ודעו זאת: הצ'קליסט הוא משימה חיה - כל פריט שאינו משמש משהו אחר הוא מועמד להסרה. פחות, אבל מובן.",
          },
        ],
      },
      {
        title: "לזכרון",
        blocks: [
          {
            type: "text",
            text: "ודעו זאת: השרשרת שלכם היא נכס צוותי - כל תקלה בה תלמד אתכם איפה התיעוד חסר. תקנו את התיעוד, לא את הכלי.",
          },
        ],
      },
      {
        title: "לזכרון",
        blocks: [
          {
            type: "text",
            text: "ודעו זאת: השרשרת שלכם שייכת לארגון - כל פריט בלי בעל, כל תיאור בלי הסבר, וכל מיקום בלי סיבה - הוא חוב. שלמו אותו עכשיו.",
          },
        ],
      },
      {
        title: "לזכרון",
        blocks: [
          {
            type: "text",
            text: "ודעו זאת: השרשרת שלכם שייכת לארגון - כל פריט בלי בעל, כל תיאור בלי הסבר, וכל מיקום בלי סיבה - הוא חוב. שלמו אותו עכשיו, לפני שהצוות שלכם נשאל.",
          },
        ],
      }
    ],
  },
  "agent-skills": {
    en: [
      {
        title: "Designing a skill that loads correctly",
        blocks: [
          {
            type: "text",
            text: "The name and description in the frontmatter decide where a skill lives and when it loads, which makes the description the most important line you write. State what the skill does and when to use it - the description is what drives automatic loading, so a vague description is a skill that never fires. The name must be one to sixty-four characters of lowercase letters, digits, and hyphens, and it must match the folder name; it also becomes the slash command that invokes the skill. The Markdown body holds the procedure, examples, and rules, and supporting files in the same folder are discovered when the skill loads. Choose the location deliberately: project skills in .github/skills are shared with the repository; personal skills in ~/.copilot/skills follow you but are not automatically available to a cloud session.",
          },
          {
            type: "list",
            items: [
              "Folder must contain SKILL.md - that is the discovery contract",
              "name: 1-64 chars, lowercase, hyphens, must match the folder",
              "description: 1-1024 chars, says what it does AND when to use it",
              "Optional: license, compatibility (environment needs), allowed-tools",
              "Supporting scripts and checklists live beside SKILL.md",
            ],
          },
          {
            type: "text",
            text: "Supporting files in the same folder are discovered when the skill loads, which lets a skill carry a review checklist, a scaffold script, or a template next to the procedure that uses them. Keep the skill's body procedural - numbered steps, explicit inputs, and the exact commands to run - and keep anything explanatory in separate files. The optional compatibility field states environment needs such as products, packages, or network access, and allowed-tools restricts what the skill may invoke; both are worth filling in for a skill that runs in more than one surface, because the same folder can be used by more than one AI system under the open Agent Skills specification.",
          },
          {
            type: "table",
            headers: ["Field", "Required", "Limits", "What it does"],
            rows: [
              ["name", "Yes", "1-64 chars, lowercase letters, digits, hyphens, must match the folder", "Unique identifier and the slash command"],
              ["description", "Yes", "1-1024 chars", "What it does and when to use it - drives automatic loading"],
              ["license", "No", "License name or bundled license file", "Records the terms for sharing the skill"],
              ["compatibility", "No", "1-500 chars", "Environment needs: products, packages, network access"],
              ["metadata", "No", "Map of string keys to string values", "Client-specific properties such as author or version"],
              ["allowed-tools", "No", "Space-separated tool names", "Pre-approves tools while the skill runs - experimental, support varies"],
            ],
          },
          {
            type: "list",
            items: [
              "name cannot start or end with a hyphen, and cannot contain consecutive hyphens",
              "description should name the task and the trigger terms a user would type; a colon followed by a space must be quoted as a YAML string",
              "metadata values must be strings - quote numbers such as \"1.0\"",
              "Most skills do not need compatibility",
              "allowed-tools is the specification field for tool preapproval; some custom agent files use tools instead",
              "Do not pre-approve shell or bash until you have reviewed the skill and every script it references",
            ],
          },
          {
            type: "code",
            lang: "yaml",
            code: `---
name: release-notes
description: "Draft release notes from merged pull requests. Use when preparing a release or when the user asks for a changelog."
license: MIT
compatibility: Requires git history and access to the issue tracker.
metadata:
  author: platform-team
  version: "1.0"
allowed-tools: codebase search
---`,
          },
          {
            type: "table",
            headers: ["Symptom", "Likely cause", "Fix"],
            rows: [
              ["Skill never loads", "Description too narrow or vague", "Name the task and the repository area"],
              ["Skill loads for everything", "Description too broad", "Add constraints and negative cases"],
              ["Copilot ignores the script", "Path or invocation unclear", "Reference the file by exact relative path"],
              ["Works locally but not in the cloud", "Wrong storage location", "Use project skills for shared work"],
            ],
          },
          {
            type: "text",
            text: "The open specification is the floor, not the ceiling. Vendors add fields such as paths (auto-load when matching files are in context), argument-hint, disable-model-invocation, user-invocable, context: fork, model and disallowed-tools, and another client ignores any field it does not implement - so never rely on a vendor extension for a shared team skill.",
          },
          {
            type: "table",
            headers: ["Surface", "Skills support"],
            rows: [
              ["Copilot app", "Yes"],
              ["Copilot CLI", "Yes"],
              ["Copilot cloud agent and code review on github.com", "Yes"],
              ["Agent mode in VS Code, Visual Studio and JetBrains", "Yes, version dependent"],
            ],
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "Supporting files in the same folder are discovered when the skill loads, which lets a skill carry a review checklist, a scaffold script, or a template next to the procedure that uses them. Keep the skill's body procedural - numbered steps, explicit inputs, and the exact commands to run - and keep anything explanatory in separate files. The optional compatibility field states environment needs such as products, packages, or network access, and allowed-tools restricts what the skill may invoke; both are worth filling in for a skill that runs in more than one surface, because the same folder can be used by more than one AI system under the open Agent Skills specification.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "Treat the description as a routing rule. When you write it, imagine every other skill and instruction in the repository competing for the same moment, and write the description so the router can choose yours without reading the body. Good descriptions carry the trigger condition - the task type, the file kinds, the situation - not the implementation. Then test the routing: invoke a task that should fire the skill and one that should not, and adjust the description until the behavior matches your intent. A skill whose description is wrong is invisible no matter how good its body is.",
          },
        ],
      },
      {
        title: "Closing notes",
        blocks: [
          {
            type: "text",
            text: "Finally, prune skills on a schedule. A skill that has not been invoked in a month is either badly described or no longer needed, and both answers point to removal. Keeping a stale skill in the repository costs routing accuracy - the more descriptions compete, the less predictable the loading - so the skill inventory should shrink the way an instruction file shrinks, by deliberate deletion rather than by drift. Review the inventory with the same cadence as your instructions and prompt files.",
          },
        ],
      },
      {
        title: "Several skills in one task",
        blocks: [
          {
            type: "text",
            text: "Every skill's name and description load at startup - roughly a hundred tokens each - while the full SKILL.md loads only when the task activates it. Nothing limits a session to one skill: when two descriptions both match the task, Copilot can load both and their instructions combine in context. That is why descriptions must be disjoint (overlapping triggers produce unpredictable combinations) and why the inventory should stay small. When two skills are designed to work together, say so in both descriptions - 'use after the planning skill' - instead of assuming an order.",
          },
        ],
      },
      {
        title: "Can a skill invoke another skill?",
        blocks: [
          {
            type: "text",
            text: "The Agent Skills specification has no skill-calls-skill mechanism: skills are not functions and SKILL.md has no call syntax. The agent is the only caller - it loads the skills whose descriptions match the task. What you can write is a skill whose procedure says to load another skill by name when a condition holds ('if the change touches deploy configs, also load deploy-check'). The agent may or may not comply, because loading is a model decision, not a contract. For a guaranteed sequence, use a custom agent or a prompt file that names both skills explicitly, or keep the shared procedure in one skill and have the other point to it. Never build a chain of skills that depend on each other silently.",
          },
        ],
      },
      {
        title: "Includes: what SKILL.md does not have",
        blocks: [
          {
            type: "text",
            text: "SKILL.md is plain Markdown. There is no include, import or snippet directive - a line like `--8<--` (mkdocs snippets) or `@import` is not expanded by any skill-aware surface. The supported mechanism is a file reference: write a path relative to the skill root (references/checklist.md, scripts/check.sh) and the agent reads that file only when the procedure needs it. Copilot discovers every file in the skill directory when the skill loads, which is exactly why progressive disclosure works. Keep references one level deep, and never copy the same text into several skills: duplicated procedures drift, so keep one source and point at it.",
          },
        ],
      }
    ],
    he: [
      {
        title: "עיצוב skill שנטען בצורה נכונה",
        blocks: [
          {
            type: "list",
            items: [
              "התיקייה חייבת להכיל SKILL.md - זהו חוזה הגילוי",
              "name: 1-64 תווים, אותיות קטנות, מקפים, חייב להתאים לשם התיקייה",
              "description: 1-1024 תווים, אומר מה זה עושה וגם מתי להשתמש",
              "אופציונלי: license, compatibility (צרכי סביבה), allowed-tools",
              "סקריפטים וצ'קליסטים תומכים יושבים לצד SKILL.md",
            ],
          },
          {
            type: "text",
            text: "השם והתיאור ב-frontmatter קובעים איפה ה-skill חי ומתי הוא נטען, מה שהופך את התיאור לשורה החשובה ביותר שאתם כותבים. ציינו מה ה-skill עושה ומתי להשתמש בו - התיאור הוא מה שמניע טעינה אוטומטית, ולכן תיאור עמום הוא skill שאף פעם לא נורה. השם חייב להיות בין אחד לשישים-ארבעה תווים של אותיות קטנות, ספרות ומקפים, ולהתאים לשם התיקייה; הוא גם הופך לפקודת slash שמפעיל את ה-skill. גוף ה-Markdown מחזיק את הנהלים, הדוגמאות והכללים, וקבצי תמיכה באותה תיקייה מתגלים כשה-skill נטען. בחרו מיקום במודעות: skills של פרויקט ב-.github/skills משותפים עם הריפו; skills אישיים ב-~/.copilot/skills עוקבים אחריכם אך אינם זמינים אוטומטית לסשן ענן.",
          },
          {
            type: "table",
            headers: ["שדה", "חובה", "מגבלות", "מה הוא עושה"],
            rows: [
              ["name", "כן", "1-64 תווים, אותיות קטנות, ספרות ומקפים, חייב להתאים לשם התיקייה", "מזהה ייחודי ופקודת ה-slash"],
              ["description", "כן", "1-1024 תווים", "מה הוא עושה ומתי להשתמש בו - מניע טעינה אוטומטית"],
              ["license", "לא", "שם רישיון או קובץ רישיון מצורף", "מתעד את תנאי השיתוף של ה-skill"],
              ["compatibility", "לא", "1-500 תווים", "צרכי סביבה: מוצרים, חבילות, גישה לרשת"],
              ["metadata", "לא", "מפה של מפתחות מחרוזת לערכי מחרוזת", "מאפיינים ספציפיים ללקוח כמו author או version"],
              ["allowed-tools", "לא", "שמות כלים מופרדים ברווח", "מאשר מראש כלים בזמן ריצת ה-skill - ניסיוני, התמיכה משתנה"],
            ],
          },
          {
            type: "list",
            items: [
              "name לא יכול להתחיל או להסתיים במקף ולא להכיל מקפים עוקבים",
              "description צריך למנות את המשימה ואת מילות הטריגר שמשתמש היה מקליד; נקודתיים ואחריהן רווח חייבים מרכאות כמחרוזת YAML",
              "ערכי metadata חייבים להיות מחרוזות - עשו מרכאות למספרים כמו \"1.0\"",
              "רוב ה-skills לא צריכים compatibility",
              "allowed-tools הוא שדה המפרט לאישור כלים מראש; בחלק מקבצי הסוכן המותאם משתמשים ב-tools במקום",
              "אל תאשרו מראש shell או bash לפני שסקרתם את ה-skill ואת כל סקריפט שהוא מפנה אליו",
            ],
          },
          {
            type: "code",
            lang: "yaml",
            code: `---
name: release-notes
description: "Draft release notes from merged pull requests. Use when preparing a release or when the user asks for a changelog."
license: MIT
compatibility: Requires git history and access to the issue tracker.
metadata:
  author: platform-team
  version: "1.0"
allowed-tools: codebase search
---`,
          },
          {
            type: "table",
            headers: ["תסמין", "סיבה סבירה", "תיקון"],
            rows: [
              ["ה-skill לא נטען אף פעם", "התיאור צר או עמום מדי", "מנו את המשימה ואת אזור הריפו"],
              ["ה-skill נטען להכול", "התיאור רחב מדי", "הוסיפו אילוצים ומקרים שליליים"],
              ["Copilot מתעלם מהסקריפט", "הנתיב או אופן הקריאה לא ברורים", "הפנו לקובץ בנתיב יחסי מדויק"],
              ["עובד מקומית אבל לא בענן", "מיקום אחסון שגוי", "השתמשו ב-skills של פרויקט לעבודה משותפת"],
            ],
          },
          {
            type: "text",
            text: "המפרט הפתוח הוא רצפה, לא תקרה. ספקיות מוסיפות שדות כמו paths (טעינה אוטומטית כשקבצים תואמים נמצאים בהקשר), argument-hint, disable-model-invocation, user-invocable, context: fork, model ו-disallowed-tools, ולקוח אחר מתעלם מכל שדה שהוא לא מיישם - לכן אל תבנו על הרחבת ספק עבור skill משותף לצוות.",
          },
          {
            type: "table",
            headers: ["משטח", "תמיכת Skills"],
            rows: [
              ["אפליקציית Copilot", "כן"],
              ["Copilot CLI", "כן"],
              ["סוכן הענן של Copilot וסקירת קוד ב-github.com", "כן"],
              ["מצב סוכן ב-VS Code, Visual Studio ו-JetBrains", "כן, תלוי גרסה"],
            ],
          },
        ],
      },
      {
        title: "הערות תרגול",
        blocks: [
          {
            type: "text",
            text: "קבצי תמיכה בתיקייה עצמה מתגלים כשה-skill נטען, מה שמאפשר ל-skill לשאת צ'קליסט סקירה, סקריפט scaffolding או תבנית ליד הנהלים שמשתמש בהם. שמרו את גוף ה-skill פרוצדורלי - שלבים ממוספרים, קלטים מפורשים והפקודות המדויקות לביצוע - ושמרו כל הסבר נפרד בקבצים אחרים.",
          },
          {
            type: "text",
            text: "שדה ה-compatibility האופציונלי מציין צרכי סביבה כמו מוצרים, חבילות או גישה לרשת, ו-allowed-tools מגביל מה ה-skill רשאי להפעיל; שניהם שווה למלא עבור skill שרץ ביותר ממשיט אחד, כי אותה תיקייה יכולה לשמש יותר מכלי AI אחד תחת מפרט ה-Agent Skills הפתוח. ולבסוף - גזרו skills בתדירות: skill שלא הופעל חודש או שמתוארו גרוע או שאין צורך בו, ושתי התשובות מצביעות על הסרה. פריט skill מיושן עולה דיוק ניתוב - ככל שהתיאורים מתחרים יותר, הטעינה פחות ניתנת לחיזוי.",
          },
        ],
      },
      {
        title: "סיכום שיעור",
        blocks: [
          {
            type: "text",
            text: "תרגלו ניתוב לפני שאתם משחררים skill: הפעילו משימה שצריכה לירות את ה-skill ומשימה שאסור לה - ועדכנו את התיאור עד שההתנהגות תואמת את הכוונה. skill שהתיאור שלו שגוי הוא בלתי-נראה לא משנה כמה טוב הגוף שלו. ובדקו את מיקום הטעינה: skills של פרויקט ב-.github/skills משותפים עם הריפו; skills אישיים ב-~/.copilot/skills עוקבים אחריכם אך אינם זמינים אוטומטית לסשן ענן - כך שבחרתם מיקום, בחרתם מי רואה את היכולת.",
          },
        ],
      },
      {
        title: "תרגול נוסף",
        blocks: [
          {
            type: "text",
            text: "הדגימו את ה-skill שלכם משני צידי המשוואה: הפעילו משימה שהתיאור אמור לתפוס - וראו שה-skill נטענת - והפעילו משימה שלא אמורה - וראו שהיא לא נטענת. אם משהו נכשל, זה התיאור שצריך תיקון, לא הגוף. ובדקו את תאימות המשטחים: skill שרצה ב-IDE שלך אולי לא תיטען בסשן ענן, והפך - skill בסשן ענן לא רואה skills אישיים ב-~/.copilot/skills. בחירת מיקום היא בחירת משטח.",
          },
          {
            type: "text",
            text: "ורשמו את ה-inventory: כל skill בתיקיית .github/skills, במשפט אחד, עם שם owner ותאריך בדיקה אחרון. inventory שלא מתוחזק הופך לאסם - ו-asם של skills עולה דיוק ניתוב, כמו הוראות מיותרות.",
          },
        ],
      },
      {
        title: "סיכום ומסירה",
        blocks: [
          {
            type: "text",
            text: "סכמו את ה-skill במשפט אחד לפני שאתם משחררים: שם תיקייה תואם, תיאור שמתן טריגר ומשימה, גוף פרוצדורלי עם שלבים ממוספרים ופקודות מדויקות, וקבצי תמיכה ליד. שלוש השאלות האלה - איך נטענת, מה עושה, מה מחזירה - עונות עליהן הכול.",
          },
          {
            type: "text",
            text: "ובדקו מול מורכבות: skill שהוא העתק של prompt file עם תיקייה מיותרת הוא לא skill - הוא confetti. Skills שווים את המאמץ רק כאשר יש להם נוהל ארוך, משאבים או ניתוב לפי משימה. אחרת - prompt file פשוט עובד טוב יותר.",
          },
        ],
      },
      {
        title: "דקות אחרונות",
        blocks: [
          {
            type: "text",
            text: "ותזכרו: תיאור עמום הוא skill שאף פעם לא נורה. בדקו אותו בפקודת slash - אם לא זכרתם את השם, אף אחד אחר לא יזכור.",
          },
        ],
      },
      {
        title: "לזכרון",
        blocks: [
          {
            type: "text",
            text: "ודעו זאת: skills אישיים לא זמינים אוטומטית לסשן ענן. בחרו מיקום לפי המשטח שבו אתם באמת עובדים.",
          },
        ],
      },
      {
        title: "לזכרון",
        blocks: [
          {
            type: "text",
            text: "ודעו זאת: skills אישיים חיים אצלכם - בסשן ענן הם לא. בחרו מיקום לפי המשטח שבו אתם באמת עובדים, ושלחו את מה שחשוב לריפו.",
          },
        ],
      },
      {
        title: "כמה skills באותה משימה",
        blocks: [
          {
            type: "text",
            text: "השם והתיאור של כל skill נטענים כבר בהתחלה - כמאה טוקנים לכל skill - וגוף ה-SKILL.md נטען רק כשהמשימה מפעילה אותו. אין מגבלה של skill אחד לסשן: כששני תיאורים מתאימים לאותה משימה, Copilot יכול לטעון את שניהם, וההוראות שלהם מצטברות בהקשר. זו הסיבה שהתיאורים חייבים להיות נפרדים - טריגרים חופפים מייצרים שילובים לא צפויים - וזו הסיבה שהמלאי צריך להישאר קטן. כששני skills אמורים לעבוד יחד, אמרו זאת בשני התיאורים - 'להשתמש אחרי skill התכנון' - במקום להניח סדר.",
          },
        ],
      },
      {
        title: "האם skill יכול להפעיל skill אחר?",
        blocks: [
          {
            type: "text",
            text: "למפרט Agent Skills אין מנגנון של skill שקורא ל-skill: skills אינם פונקציות ול-SKILL.md אין תחביר קריאה. הסוכן הוא הקורא היחיד - הוא טוען את ה-skills שתיאורם מתאים למשימה. מה שכן אפשר לכתוב הוא skill שהנוהל שלו אומר לטעון skill אחר לפי שם כשמתקיים תנאי ('אם השינוי נוגע בקונפיגורציית פריסה, טענו גם את deploy-check'). הסוכן עשוי לציית או לא, כי הטעינה היא החלטה של המודל ולא חוזה. לרצף מובטח השתמשו בסוכן מותאם או בקובץ פרומפט ששם את שני ה-skills במפורש, או שמרו את הנוהל המשותף ב-skill אחד ותנו לאחר להפנות אליו. אל תבנו שרשרת של skills שתלויים זה בזה בשקט.",
          },
        ],
      },
      {
        title: "include בתוך SKILL.md? אין דבר כזה",
        blocks: [
          {
            type: "text",
            text: "SKILL.md הוא Markdown פשוט. אין בו include, import או snippet - שורה כמו `--8<--` (snippets של mkdocs) או `@import` לא מתרחבת באף משטח שמכיר skills. המנגנון הנתמך הוא הפניה לקובץ: כתבו נתיב יחסי משורש ה-skill (references/checklist.md, scripts/check.sh) והסוכן קורא את הקובץ רק כשהנוהל צריך אותו. Copilot מגלה כל קובץ בתיקיית ה-skill כשה-skill נטען, וזו בדיוק הסיבה שחשיפה הדרגתית עובדת. שמרו הפניות בעומק אחד, ואל תעתיקו את אותו טקסט לכמה skills: נהלים משוכפלים מתפצלים, אז החזיקו מקור אחד והצביעו עליו.",
          },
        ],
      }
    ],
  },
  "custom-agents-subagents": {
    en: [
      {
        title: "The delegation model: when a subagent helps",
        blocks: [
          {
            type: "text",
            text: "A subagent is an agent doing delegated work in a separate context window. It operates independently, does not pause for user feedback, and returns its result to the main session. Separate context keeps intermediate detail out of the main conversation, and independent tasks can run in parallel. Use a subagent for research, analysis of many files, or an independent perspective; do not use one when the main session needs every intermediate step to make a decision.",
          },
          {
            type: "table",
            headers: ["Situation", "Better choice"],
            rows: [
              ["Ask what a function does", "Ask in the main chat"],
              ["Review a diff from an independent angle", "Delegate to a review subagent"],
              ["Scan all headers for a pattern", "Delegate"],
              ["Argue against your proposed fix", "Delegate to a second opinion agent"],
            ],
          },
          {
            type: "table",
            headers: ["Surface", "Enable", "Invocation"],
            rows: [
              ["VS Code", "runSubagent in the tools control", "Direct name, prompt pattern, or #runSubagent"],
              ["JetBrains", "Subagent setting; a custom agent must exist", "Direct name or prompt pattern"],
              ["Copilot CLI", "Built-in agents, no profile needed", "Name the agent in the prompt"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Delegated output is untrusted. Check file and line references before merging, keep write permissions narrow for review roles, and include the task reference, acceptance criteria, evidence, validation command, and output format in the handoff.",
          },
        ],
      },
      {
        title: "The orchestration pattern: specialists with handoffs",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
    O["Orchestrator"] --> P["Planner: read only, names files and checks"]
    P --> I["Implementer: one scoped increment"]
    I --> T["Test author: boundary or failure path"]
    T --> R["Reviewer: independent findings"]
    R -->|blocking finding| I
    R -->|clean| H["Human approval and merge"]`,
          },
          {
            type: "text",
            text: "The workshop's orchestration pattern is the strongest practical recipe for multi-agent work. An orchestrator agent delegates to each specialist in order - planner, implementer, test author, reviewer - using runSubagent once per step and passing the complete handoff block, not a summary. Each specialist profile has a narrow tool set: the planner gets codebase and search but no edit; the implementer gets edit but must not widen scope; the test author edits tests only; the reviewer gets read and search only. Each profile ends with a verbatim handoff block naming the task, the files, the acceptance criteria, and the checks - which is what makes the chain auditable. A subagent uses the same model and tools as the main session and cannot create other subagents, so the orchestrator - not the subagent - decides when the next specialist runs. The chain stops and asks a human before the pull request is created or merged.",
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Copilot CLI ships built-in agents that do not need to be authored - explore, task, general-purpose, code-review, research, rubber-duck, and security-review. The rubber-duck agent is useful for a second opinion when a fix feels plausible but unproven. Check the CLI reference before relying on a built-in agent for a gate.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "Delegation is a contract, and the handoff block is its written form. The orchestrator passes the complete block - task, files, acceptance criteria, checks, and open questions - to every specialist, and each specialist returns the next block verbatim when its step is done. This is what makes a multi-agent chain auditable: you can open the session log and read exactly who was asked what, and when, with what evidence. It is also what makes the chain recoverable, because a failed handoff is visible as a missing block rather than as a mysterious wrong edit. Resist summarizing the handoff 'to save tokens'; the summary is where acceptance criteria go to die.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "Delegation is a contract, and the handoff block is its written form. The orchestrator passes the complete block - task, files, acceptance criteria, checks, and open questions - to every specialist, and each specialist returns the next block verbatim when its step is done. This is what makes a multi-agent chain auditable: you can open the session log and read exactly who was asked what, and when, with what evidence. It is also what makes the chain recoverable, because a failed handoff is visible as a missing block rather than as a mysterious wrong edit. Resist summarizing the handoff 'to save tokens'; the summary is where acceptance criteria go to die.",
          },
        ],
      },
      {
        title: "Closing notes",
        blocks: [
          {
            type: "text",
            text: "One boundary is worth repeating until it is boring: subagents cannot create other subagents. The chain is strictly hierarchical - the orchestrator calls each specialist, the specialists report back, and no specialist recruits its own helpers. This keeps the topology simple enough to audit and the cost predictable enough to budget. When you find yourself wanting a third level of delegation, the honest response is usually a new top-level profile, not a deeper nesting.",
          },
        ],
      }
    ],
    he: [
      {
        title: "מודל ההאצלה: מתי subagent עוזר",
        blocks: [
          {
            type: "text",
            text: "subagent הוא סוכן המבצע עבודה מואצלת בחלון הקשר נפרד. הוא פועל עצמאית, לא עוצר למשוב משתמש, ומחזיר את התוצאה לסשן הראשי. הקשר נפרד שומר על פרטים ביניים מחוץ לשיחה הראשית, ומשימות עצמאיות יכולות לרוץ במקביל. השתמשו ב-subagent למחקר, לניתוח של קבצים רבים או לנקודת מבט בלתי תלויה; אל תשתמשו בו כאשר הסשן הראשי צריך כל שלב ביניים כדי לקבל החלטה.",
          },
          {
            type: "table",
            headers: ["מצב", "הבחירה הטובה יותר"],
            rows: [
              ["לשאול מה פונקציה עושה", "לשאול בצ'אט הראשי"],
              ["לסגור diff מנקודת מבט בלתי תלויה", "להאציל ל-subagent סקירה"],
              ["לסרוק את כל ה-headers אחר דפוס", "להאציל"],
              ["להתווכח מול התיקון שהצעתם", "להאציל לסוכן דעה שנייה"],
            ],
          },
          {
            type: "table",
            headers: ["משטח", "הפעלה", "קריאה"],
            rows: [
              ["VS Code", "runSubagent בשליטת הכלים", "שם ישיר, תבנית prompt או #runSubagent"],
              ["JetBrains", "הגדרת subagent; נדרש סוכן מותאם", "שם ישיר או תבנית prompt"],
              ["Copilot CLI", "סוכנים מובנים, ללא צורך בפרופיל", "מזכירים את שם הסוכן ב-prompt"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "פלט מואצל אינו מהימן. בדקו הפניות של קובץ ושורה לפני מיזוג, שמרו על הרשאות כתיבה צרות לתפקידי סקירה, וכללו במסירה את הפנייה למשימה, קריטריוני קבלה, ראיות, פקודת אימות ופורמט הפלט.",
          },
        ],
      },
      {
        title: "דפוס הארכסטרציה: מומחים עם מסירות",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
    O["אורקסטרטור"] --> P["מתכנן: קריאה בלבד, מפרט קבצים ובדיקות"]
    P --> I["מממש: תוספת ממוסגרת אחת"]
    I --> T["כותב טסטים: גבול או נתיב כשל"]
    T --> R["סוקר: ממצאים בלתי תלויים"]
    R -->|ממצא חוסם| I
    R -->|נקי| H["אישור אנושי ומיזוג"]`,
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Copilot CLI מגיע עם סוכנים מובנים שלא צריך לכתוב - explore, task, general-purpose, code-review, research, rubber-duck ו-security-review. סוכן rubber-duck שימושי לדעה שנייה כשהתיקון נראה סביר אבל לא מוכח. בדקו את מסמך ה-CLI לפני שאתם נשענים על סוכן מובנה כשער.",
          },
          {
            type: "text",
            text: "דפוס הארכסטרציה של הסדנה הוא המתכון הפרקטי החזק ביותר לעבודה רב-סוכנית. סוכן ארכסטרטר מאציל לכל מומחה לפי סדר - מתכנן, מממש, כותב טסטים, סוקר - באמצעות runSubagent פעם אחת לכל שלב ומעביר את בלוק המסירה המלא, לא סיכום. לכל פרופיל מומחה יש סט כלים צר: למתכנן codebase ו-search ללא edit; למממש edit אך אסור להרחיב היקף; לכותב הטסטים עריכה של טסטים בלבד; לסוקר קריאה ו-search בלבד. כל פרופיל מסתיים בלוק מסירה מילולי שמציין את המשימה, הקבצים, קריטריוני הקבלה והבדיקות - וזה מה שהופך את השרשרת לניתנת לביקורת. subagent משתמש באותו מודל ובאותם כלים כמו הסשן הראשי ולא יכול ליצור subagents אחרים, כך שהארכסרטור - לא ה-subagent - מחליט מתי רץ המומחה הבא. השרשרת עוצרת ושואלת אדם לפני שנוצר או נמזג ה-pull request.",
          },
        ],
      },
      {
        title: "הערות תרגול",
        blocks: [
          {
            type: "text",
            text: "האצלה היא חוזה, ובלוק המסירה הוא צורתו הכתובה. הארכסטרטר מעביר את הבלוק המלא - משימה, קבצים, קריטריוני קבלה, בדיקות ושאלות פתוחות - לכל מומחה, וכל מומחה מחזיר את הבלוק הבא מילולית כאשר השלב שלו הסתיים. זה מה שהופך שרשרת רב-סוכנית לניתנת לביקורת: אפשר לפתוח את לוג הסשן ולקרוא בדיוק מי נשאל מה, ומתי, עם איזה ראיה. זה גם מה שהופך את השרשרת ניתנת לשחזור, כי מסירה שנכשלת מופיעה כבלוק חסר ולא כעריכה מסתורית שגויה.",
          },
          {
            type: "text",
            text: "התאפקו מסכמים את בלוק המסירה 'כדי לחסוך טוקנים'; הסיכום הוא איפה קריטריוני הקבלה הולכים למות. גבול שכדאי לחזור עליו עד שמשעמם: subagents לא יכולים ליצור subagents אחרים. השרשרת היררכית במפורש - הארכסטרטר קורא לכל מומחה, המומחים מדווחים חזרה, ואף מומחה לא מגייס עוזרים משלו. זה שומר על הטופולוגיה פשוטה מספיק לביקורת ועל העלות חזויה מספיק לתקצוב. כאשר תרצו רמה שלישית של האצלה, התשובה הכנה היא בדרך כלל פרופיל עליון חדש - לא קינון עמוק יותר.",
          },
        ],
      },
      {
        title: "סיכום שיעור",
        blocks: [
          {
            type: "text",
            text: "הבחנה שכדאי לזכור: סוכן מותאם הוא הגדרת מומחה - תפקיד, הוראות וטווח כלים בקובץ בגרסאות. subagent הוא סוכן שמשמש בעבודה מואצלת בחלון הקשר נפרד - הפעלה, לא הגדרה. אתם לא צריכים פרופיל מותאם כדי להשתמש ב-subagents; הסוכן הראשי יכול להאציל ל-agent מובנה או לפרופיל מותאם. השתמשו בסוכן מותאם לתפקיד שחוזר, וב-subagent לחקירה, לניתוח של קבצים רבים או לנקודת מבט בלתי-תלויה.",
          },
        ],
      },
      {
        title: "תרגול נוסף",
        blocks: [
          {
            type: "text",
            text: "תרגלו את ההבחנה בעבודה אמיתית: השתמשו ב-sוכן מותאם לתפקיד שחוזר - planner, implementer, reviewer - וב-subagent לחקירה חד-פעמית. הראו לחבר שאלו לא צריך פרופיל כדי להשתמש ב-subagents, והסבירו שהפרופיל הוא ההגדרה וה-subagent הוא ההפעלה. רק כך הערימה נשארת ניתנת להסבר.",
          },
          {
            type: "text",
            text: "ודעו מה מובנה ומה מותאם: ה-CLI מספק מוכן explore, task, general-purpose, code-review, research, rubber-duck ו-security-review - וההבדלים בכלים ובמודלים שלהם תלויים בסוכן. בדקו לפני שאתם מסתמכים על סוכן מובנה כשער, וזכרו שrubber-duck מועיל כאשר תיקון מרגיש סביר אבל לא מוכח - נקודת מבט שנייה זולה לפני שאתם מבזבזים יום על תיקון שגוי.",
          },
        ],
      },
      {
        title: "סיכום ומסירה",
        blocks: [
          {
            type: "text",
            text: "סכמו את הערימה במשפט אחד: הוראות לשכבת ההתנהגות, skill לנוהל ארוך, סוכן מותאם לתפקיד, subagent להאצלה - והארכסטרטר שמנהל את הסדר. כל חלק עונה על שאלה אחת, ואם אתם לא בטוחים לאיזו - אתם משתמשים בכלי הלא נכון.",
          },
          {
            type: "text",
            text: "ודעו שהערימה ניתנת לפירוק: אם subagent מסוים נכשל שוב ושוב, הבעיה היא בפרופיל שלו - לא במערכת. תקנו את ההגדרה, לא את התפעול. וכך גם סוכן מותאם שדוחה יותר מדי - התיאור שלו צריך לצמצם, לא להוראות הכלליות.",
          },
        ],
      },
      {
        title: "דקות אחרונות",
        blocks: [
          {
            type: "text",
            text: "ותזכרו: subagents לא יכולים ליצור subagents - השרשרת היררכית ונקודה זו. כל עומק נוסף הוא בעצם תפקיד חדש, לא מקום אחר.",
          },
        ],
      },
      {
        title: "לזכרון",
        blocks: [
          {
            type: "text",
            text: "ודעו זאת: פרופיל שדוחה יותר מדי - צמצמו את התיאור שלו, לא את ההוראות הכלליות. הבעיה בהגדרה, לא בתפעול.",
          },
        ],
      }
    ],
  },
  "hooks-guardrails": {
    en: [
      {
        title: "Hook events and the enforcement point",
        blocks: [
          {
            type: "mermaid",
            code: `sequenceDiagram
    participant U as User
    participant A as Agent
    participant G as preToolUse hook
    participant T as Tool
    participant L as postToolUse hook
    U->>A: Submit a prompt
    A->>G: Tool request JSON
    G-->>A: Allow or deny
    A->>T: Run the tool
    T-->>L: Result JSON
    L-->>L: Audit line appended`,
          },
          {
            type: "text",
            text: "A hook receives JSON on stdin describing what the agent is about to do or has just done, and the script can write a decision or extra context to stdout. The events cover the lifecycle: sessionStart fires before any work begins - use it to validate repository state, such as the presence of a branch or toolchain; preToolUse fires before a tool runs - use it to approve, deny, or modify the call, for example blocking rm -rf, a force push, or a write to a generated directory, or scanning the request for secrets; postToolUse fires after - use it to append an audit record for every tool call and its outcome, or to inject extra guidance into the model after a tool result. The preToolUse event is your enforcement point: if the script denies a command, the model cannot talk its way past it, which is precisely what an instruction cannot guarantee.",
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "An instruction is a request - the model may ignore it under pressure or ambiguity. A hook is a check - it runs regardless of what the model decided. Use a hook when a rule must hold every time, and an instruction when guidance is enough.",
          },
        ],
      },
      {
        title: "When to use a hook",
        blocks: [
          {
            type: "table",
            headers: ["Need", "Use", "Why"],
            rows: [
              ["A standing rule that always applies in a scope", "Repository instructions", "Always loaded into context, no code to run"],
              ["A workflow a human starts deliberately", "Prompt file", "Invoked by name, output is a prompt"],
              ["A packaged procedure with scripts and assets", "Agent skill", "Loaded only when the task matches"],
              ["A role with its own tools and limits", "Custom agent", "Controls persona and tool scope"],
              ["A rule that must be enforced, logged, or denied", "Hook", "Runs code at a lifecycle point"],
            ],
          },
          {
            type: "list",
            items: [
              "Block a command such as rm -rf, a force push, or a write to a generated directory",
              "Scan a tool request for secrets before it is executed",
              "Append an audit record for every tool call and its outcome",
              "Validate that a branch, file, or toolchain exists before an agent starts work",
              "Inject extra guidance into the model after a tool result",
            ],
          },
          {
            type: "text",
            text: "Do not use a hook for style preferences or facts about the code. Those belong in instructions, where the model can reason about them.",
          },
        ],
      },
      {
        title: "Where hooks live",
        blocks: [
          {
            type: "list",
            items: [
              "For Copilot CLI and Copilot in the cloud, repository hooks live in .github/hooks/*.json. The CLI also loads personal hooks from ~/.copilot/hooks/*.json, inline hooks blocks in settings, and hooks contributed by plugins. Entries from all sources run when the same event appears more than once.",
              "The cloud agent loads only .github/hooks/*.json from the cloned repository. Its filesystem is ephemeral, so files written by a hook are lost when the job ends.",
              "VS Code hooks are in public preview. Supported events and configuration depend on the agent running the session.",
              "A custom agent can declare agent-scoped hooks in its frontmatter. Those run only while that agent is selected.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Check the surface: the same event name does not guarantee the same payload or output on every surface. The cloud agent supports a subset of events and honors only bash or command entries. Keep repository hooks portable if participants use more than one surface.",
          },
        ],
      },
      {
        title: "The event lifecycle",
        blocks: [
          {
            type: "table",
            headers: ["Event", "When it runs", "Can it change the run?", "Typical use"],
            rows: [
              ["`sessionStart`", "A session begins or resumes", "No", "Validate state, log the start"],
              ["`userPromptSubmitted`", "A prompt is submitted", "No", "Audit and usage analysis"],
              ["`preToolUse`", "Before each tool call", "Yes - allow, deny, or modify", "Block dangerous commands, enforce policy"],
              ["`postToolUse`", "After a tool call", "Yes - modify result or add context", "Logging, audit trail, extra guidance"],
              ["`agentStop`", "The main agent finishes a turn", "Yes - block and force another turn", "Final checks"],
              ["`subagentStop`", "A subagent finishes", "Yes - block or rewrite the result", "Collect delegated results"],
              ["`errorOccurred`", "An error occurs", "No", "Debug logging and reporting"],
              ["`sessionEnd`", "The session ends", "No", "Cleanup and archive logs"],
            ],
          },
          {
            type: "text",
            text: "preToolUse is the strongest event because it can stop an action. postToolUse is the most useful for observability because it sees both success and failure.",
          },
        ],
      },
      {
        title: "How a hook works",
        blocks: [
          {
            type: "ordered",
            items: [
              "Copilot matches the event and runs the configured command.",
              "The command reads a JSON payload from stdin.",
              "The command inspects the action and writes JSON to stdout.",
              "Copilot merges the output into the run.",
            ],
          },
          {
            type: "text",
            text: "The camelCase preToolUse payload has these fields:",
          },
          {
            type: "code",
            lang: "json",
            code: `{
  "sessionId": "session-123",
  "timestamp": 1769000000000,
  "cwd": "/work",
  "toolName": "bash",
  "toolArgs": { "command": "ctest --preset debug" }
}`,
          },
          {
            type: "text",
            text: "A preToolUse hook writes a decision to stdout:",
          },
          {
            type: "code",
            lang: "json",
            code: `{
  "permissionDecision": "deny",
  "permissionDecisionReason": "Force push is blocked by repository policy."
}`,
          },
          {
            type: "table",
            headers: ["Field", "Values", "Meaning"],
            rows: [
              ["permissionDecision", "allow, deny, ask", "Whether the tool executes. Empty output keeps the default behavior."],
              ["permissionDecisionReason", "String", "Required when the decision is deny. Reported to the agent."],
            ],
          },
          {
            type: "list",
            items: [
              "With no user available, such as in cloud agent or CLI autopilot, ask is treated as deny.",
              "If several preToolUse hooks are configured, any deny blocks the call.",
              "Command preToolUse hooks fail closed on errors. A crash or non-zero exit denies the call even if stdout says allow.",
              "Timeouts fail open for every event. A slow hook warns and lets the call continue.",
              "postToolUse hooks can return additionalContext to add guidance on the same turn, or modifiedResult to replace the tool result.",
            ],
          },
        ],
      },
      {
        title: "Configuration shape",
        blocks: [
          {
            type: "code",
            lang: "json",
            code: `{
  "version": 1,
  "hooks": {
    "preToolUse": [
      {
        "type": "command",
        "matcher": "bash",
        "bash": "./scripts/hooks/guard.sh",
        "cwd": ".",
        "env": { "LOG_LEVEL": "INFO" },
        "timeoutSec": 10
      }
    ],
    "postToolUse": [
      { "type": "command", "bash": "./scripts/hooks/audit.sh" }
    ]
  }
}`,
          },
          {
            type: "list",
            items: [
              "version must be 1, and hooks maps event names to lists of entries.",
              "Each entry needs type: \"command\" and a bash script on Unix or a powershell script on Windows.",
              "cwd is relative to the repository root. timeoutSec defaults to 30.",
              "matcher is a regular expression matched against the full tool name. Omit it to receive all tools.",
              "Common tool names are bash, edit, create, view, grep, glob, web_fetch, and task.",
            ],
          },
        ],
      },
      {
        title: "Example: deny a dangerous command",
        blocks: [
          {
            type: "text",
            text: "This preToolUse hook blocks destructive shell commands. It is registered with matcher: \"bash\", so it only runs for shell tool calls. The script reads the whole payload once, extracts the command, and writes JSON only when it wants to deny. Empty stdout keeps the default permission flow.",
          },
          {
            type: "code",
            lang: "bash",
            code: `#!/usr/bin/env bash
# scripts/hooks/guard.sh
set -euo pipefail

payload=$(cat)
command=$(printf '%s' "$payload" | jq -r '.toolArgs.command // empty')

case "$command" in
  *"rm -rf"*|*"git push --force"*|*"git reset --hard"*)
    printf '%s\\n' '{"permissionDecision":"deny","permissionDecisionReason":"Destructive command blocked by repository policy."}'
    ;;
esac`,
          },
          {
            type: "code",
            lang: "json",
            code: `{
  "version": 1,
  "hooks": {
    "preToolUse": [
      {
        "type": "command",
        "matcher": "bash",
        "bash": "./scripts/hooks/guard.sh",
        "timeoutSec": 10
      }
    ]
  }
}`,
          },
        ],
      },
      {
        title: "Example: protect generated paths",
        blocks: [
          {
            type: "text",
            text: "An agent may edit a source file and accidentally rewrite a build artifact. This hook denies edits and creates under generated directories.",
          },
          {
            type: "code",
            lang: "bash",
            code: `#!/usr/bin/env bash
# scripts/hooks/generated-paths.sh
set -euo pipefail

payload=$(cat)
path=$(printf '%s' "$payload" | jq -r '.toolArgs.path // .toolArgs.file_path // empty')

case "$path" in
  build/*|mkdocs-site/*|.venv/*)
    printf '%s\\n' '{"permissionDecision":"deny","permissionDecisionReason":"Generated paths are not editable by the agent."}'
    ;;
esac`,
          },
          {
            type: "code",
            lang: "json",
            code: `{
  "version": 1,
  "hooks": {
    "preToolUse": [
      { "type": "command", "matcher": "edit|create", "bash": "./scripts/hooks/generated-paths.sh" }
    ]
  }
}`,
          },
        ],
      },
      {
        title: "Example: audit every tool call",
        blocks: [
          {
            type: "text",
            text: "A postToolUse hook appends one JSON line per tool call. It does not change the run.",
          },
          {
            type: "code",
            lang: "bash",
            code: `#!/usr/bin/env bash
# scripts/hooks/audit.sh
set -euo pipefail

mkdir -p logs
jq -c '{toolName, cwd, timestamp}' >> logs/tool-results.jsonl`,
          },
          {
            type: "list",
            items: [
              "The script selects only non-sensitive fields before writing the log.",
              "Audit logs belong in .gitignore. Never commit tokens, prompts with credentials, or personal paths.",
              "In cloud agent the log is discarded with the sandbox. Use an http hook if the record must leave the job.",
            ],
          },
        ],
      },
      {
        title: "Example: add context after a test run",
        blocks: [
          {
            type: "text",
            text: "A postToolUse hook can remind the model to use the repository validation gates after a shell command. The string in additionalContext is appended to the tool output for that turn.",
          },
          {
            type: "code",
            lang: "bash",
            code: `#!/usr/bin/env bash
# scripts/hooks/gates.sh
set -euo pipefail

payload=$(cat)
command=$(printf '%s' "$payload" | jq -r '.toolArgs.command // empty')

case "$command" in
  ctest*)
    printf '%s\\n' '{"additionalContext":"Use the repository presets: cmake --preset debug, cmake --build --preset debug, ctest --preset debug."}'
    ;;
esac`,
          },
        ],
      },
      {
        title: "Example: validate state at session start",
        blocks: [
          {
            type: "text",
            text: "A sessionStart hook cannot deny a session, but it can fail loudly when the workspace is wrong. For most events, exit code 2 is a warning and the run continues. For preToolUse, exit code 2 denies the tool call.",
          },
          {
            type: "code",
            lang: "bash",
            code: `#!/usr/bin/env bash
# scripts/hooks/session-check.sh
set -euo pipefail

test -f CMakePresets.json || { echo "Missing CMakePresets.json; wrong working directory." >&2; exit 2; }
command -v cmake >/dev/null || { echo "CMake is not on PATH." >&2; exit 2; }
git rev-parse --abbrev-ref HEAD`,
          },
        ],
      },
      {
        title: "Reference: fields, exit codes, and security rules",
        blocks: [
          {
            type: "table",
            headers: ["Field", "Required", "Values", "Default"],
            rows: [
              ["version", "Yes", "1", "None"],
              ["hooks", "Yes", "Map of event names to entry lists", "None"],
              ["Entry type", "Yes", "command or http", "None"],
              ["bash", "Unix", "Script path or inline command", "None"],
              ["powershell", "Windows", "Script path or inline command", "None"],
              ["matcher", "No", "Regular expression on toolName", "All tools"],
              ["cwd", "No", "Directory relative to repository root", "Repository root"],
              ["env", "No", "Extra environment variables", "None"],
              ["timeoutSec", "No", "Seconds", "30"],
            ],
          },
          {
            type: "table",
            headers: ["Exit code", "Effect"],
            rows: [
              ["0", "Success. stdout is parsed as hook output JSON."],
              ["2", "Warning for most events. Deny for preToolUse."],
              ["Other non-zero", "Hook failure. Fail open for most events, fail closed for preToolUse."],
              ["Timeout", "Warning and continue for every event, including preToolUse."],
            ],
          },
          {
            type: "list",
            items: [
              "Hooks run synchronously and block the agent. Keep them under five seconds where you can.",
              "Prefer append-only logging. Move expensive work to a background process.",
              "Validate and sanitize every input field. Quote shell arguments and never interpolate a prompt into a command.",
              "Never log secrets, tokens, or personal paths. Restrict file permissions on hook scripts and logs.",
              "Be careful with network calls from hooks. They add latency and can leak data.",
              "Review hook files like any other code change, because they execute with the agent's privileges.",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "The event payloads, matchers, and decision fields follow the official GitHub Copilot hooks reference and hooks concept pages. Check those pages before teaching a hook feature as current.",
          },
        ],
      },
      {
        title: "Practice notes",
        blocks: [
          {
            type: "text",
            text: "Adopt hooks in the order risk dictates. Start with a postToolUse hook that appends an audit line for every tool call and its outcome - it costs nothing and answers the first governance question immediately. Add a preToolUse hook that blocks the destructive commands your organization has actually been afraid of: rm -rf, a force push, a write to a generated directory, a command touching a secret store. Only then add the more sophisticated checks - validating that a branch or toolchain exists before work starts, or scanning tool requests for secrets before execution. Each hook is a script you own, so version it, test it, and remember that a denied command cannot be talked past - which is exactly why hooks deserve the same review as the code they guard.",
          },
        ],
      },
      {
        title: "Closing notes",
        blocks: [
          {
            type: "text",
            text: "Measure hooks the way you measure any guardrail: count the denials. A preToolUse hook that has never denied anything may simply be untested - so test it with a command it should block and confirm the denial fires. A hook that denies constantly is either protecting you from a real threat or badly scoped, and both answers require a look. Audit lines from postToolUse hooks are the raw material for both answers, which is why the audit hook comes first in the adoption order.",
          },
        ],
      }
    ],
    he: [
      {
        title: "אירועי hook ונקודת האכיפה",
        blocks: [
          {
            type: "mermaid",
            code: `sequenceDiagram
    participant U as משתמש
    participant A as סוכן
    participant G as hook preToolUse
    participant T as כלי
    participant L as hook postToolUse
    U->>A: שולח prompt
    A->>G: JSON בקשת כלי
    G-->>A: לאשר או לדחות
    A->>T: מריץ את הכלי
    T-->>L: JSON תוצאה
    L-->>L: שורת ביקורת מתווספת`,
          },
          {
            type: "text",
            text: "Hook מקבל JSON על stdin המתאר מה הסוכן עומד לעשות או עשה זה עתה, והסקריפט יכול לכתוב החלטה או הקשר נוסף ל-stdout. האירועים מכסים את מחזור החיים: sessionStart נורה לפני כל עבודה - השתמשו בו לאמת מצב ריפו, כמו נוכחות של ענף או שרשרת כלים; preToolUse נורה לפני ריצת כלי - השתמשו בו לאשר, לדחות או לשנות את הקריאה, למשל לחסום rm -rf, force push או כתיבה לתיקייה גנרטיבית, או לסרוק את הבקשה אחר סודות; postToolUse נורה אחרי - השתמשו בו להוסיף רשומת ביקורת לכל קריאת כלי ותוצאתה, או להזריק הנחיה נוספת למודל אחרי תוצאת כלי. אירוע ה-preToolUse הוא נקודת האכיפה שלכם: אם הסקריפט דוחה פקודה, המודל לא יכול לעקוף את זה - וזה בדיוק מה שהוראה לא יכולה להבטיח.",
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "הוראה היא בקשה - המודל עשוי להתעלם ממנה תחת לחץ או עמימות. Hook הוא בדיקה - הוא רץ ללא קשר למה שהמודל החליט. השתמשו ב-hook כאשר כלל חייב להחזיק בכל פעם, והוראה כאשר מספיקה הנחיה.",
          },
        ],
      },
      {
        title: "מתי משתמשים ב-hook",
        blocks: [
          {
            type: "table",
            headers: ["צורך", "מה להשתמש", "למה"],
            rows: [
              ["כלל קבוע שתמיד חל בהיקף נתון", "הוראות ריפו", "נטענות תמיד להקשר, אין קוד לריץ"],
              ["זרימת עבודה שאדם מפעיל במכוון", "Prompt file", "מופעל בשם, הפלט הוא prompt"],
              ["נוהל ארוז עם סקריפטים ונכסים", "Agent skill", "נטען רק כשהמשימה מתאימה"],
              ["תפקיד עם הכלים והגבלות שלו", "Custom agent", "שולט בפרסונה ובסוג הכלים"],
              ["כלל שחייב להיאכף, להילקע או להידחות", "Hook", "מריץ קוד בנקודת מחזור חיים"],
            ],
          },
          {
            type: "list",
            items: [
              "לחסום פקודה כמו rm -rf, force push או כתיבה לתיקייה גנרטיבית",
              "לסרוק בקשת כלי אחר סודות לפני שהיא מבוצעת",
              "להוסיף רשומת ביקורת לכל קריאת כלי ותוצאתה",
              "לאמת שענף, קובץ או שרשרת כלים קיימים לפני שהסוכן מתחיל לעבוד",
              "להזריק הנחיה נוספת למודל אחרי תוצאת כלי",
            ],
          },
          {
            type: "text",
            text: "אל תשתמשו ב-hook להעדפות סגנון או לעובדות על הקוד. אלה שייכות להוראות, שם המודל יכול להשתפט בהן.",
          },
        ],
      },
      {
        title: "איפה ה-hooks חיים",
        blocks: [
          {
            type: "list",
            items: [
              "עבור Copilot CLI ו-Copilot בענן, hooks של הריפו חיים ב-.github/hooks/*.json. ה-CLI גם טוען personal hooks מ-~/.copilot/hooks/*.json, בלוקים מוטמעים של hooks בהגדרות, ו-hooks שנוספו על ידי תוספים. רשומות מכל המקורות רצות כאשר אותו אירוע מופיע יותר מפעם אחת.",
              "ה-sוכן בענן טוען רק את .github/hooks/*.json מהריפו ששוכפל. מערכת הקבצים שלו זמנית, כך שקבצים שכתב hook אובדים כשהמשימה מסתיימת.",
              "ה-hooks ב-VS Code ב-preview ציבורי. האירועים וההגדרה הנתמכים תלויים בסוכן שמריץ את הסשן.",
              "סוכן מותאם יכול להצהיר על hooks בהיקף הסוכן ב-frontmatter שלו. אלה רצים רק כל עוד הסוכן הזה נבחר.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "בדקו את המשטח: אותו שם אירוע לא מבטיח אותו payload או פלט בכל משטח. הסוכן בענן תומך בתת-קבוצה של אירועים ומכבד רק רשומות bash או command. שמרו על hooks של הריפו ניידים אם המשתמשים בעליכם עובדים ביותר ממשטח אחד.",
          },
        ],
      },
      {
        title: "מחזור חיי האירועים",
        blocks: [
          {
            type: "table",
            headers: ["אירוע", "מתי הוא רץ", "האם הוא יכול לשנות את הריצה?", "שימוש טיפוסי"],
            rows: [
              ["`sessionStart`", "סשן מתחיל או חוזר", "לא", "אימות מצב, רישום הפעלה"],
              ["`userPromptSubmitted`", "prompt נשלח", "לא", "ביקורת וניתוח שימוש"],
              ["`preToolUse`", "לפני כל קריאת כלי", "כן - לאשר, לדחות או לשנות", "חסימת פקודות מסוכנות, אכיפת מדיניות"],
              ["`postToolUse`", "אחרי קריאת כלי", "כן - לשנות תוצאה או להוסיף הקשר", "רישום, מסלול ביקורת, הנחיה נוספת"],
              ["`agentStop`", "הסוכן הראשי מסיים תור", "כן - לחסום ולכפות תור נוסף", "בדיקות סיום"],
              ["`subagentStop`", "תת-סוכן מסיים", "כן - לחסום או לשכתב את התוצאה", "איסוף תוצאות מואלחות"],
              ["`errorOccurred`", "אירעה שגיאה", "לא", "רישום ודיווח לניפוי"],
              ["`sessionEnd`", "הסשן מסתיים", "לא", "ניקיון וארכוב לוגים"],
            ],
          },
          {
            type: "text",
            text: "preToolUse הוא האירוע החזק ביותר כי הוא יכול לעצור פעולה. postToolUse הוא השימושי ביותר לתצפיות כי הוא רואה הצלחה וכישלון.",
          },
        ],
      },
      {
        title: "איך hook עובד",
        blocks: [
          {
            type: "ordered",
            items: [
              "Copilot מתאים את האירוע ומריץ את הפקודה שהוגדרה.",
              "הפקודה קוראת payload של JSON מ-stdin.",
              "הפקודה בודקת את הפעולה וכותבת JSON ל-stdout.",
              "Copilot מזגם את הפלט לתוך הריצה.",
            ],
          },
          {
            type: "text",
            text: "ל-payload של preToolUse יש את השדות הבאים:",
          },
          {
            type: "code",
            lang: "json",
            code: `{
  "sessionId": "session-123",
  "timestamp": 1769000000000,
  "cwd": "/work",
  "toolName": "bash",
  "toolArgs": { "command": "ctest --preset debug" }
}`,
          },
          {
            type: "text",
            text: "hook מסוג preToolUse כותב החלטה ל-stdout:",
          },
          {
            type: "code",
            lang: "json",
            code: `{
  "permissionDecision": "deny",
  "permissionDecisionReason": "Force push is blocked by repository policy."
}`,
          },
          {
            type: "table",
            headers: ["שדה", "ערכים", "משמעות"],
            rows: [
              ["permissionDecision", "allow, deny, ask", "האם הכלי מבוצע. פלט ריק משאיר את ההתנהגות הברירת מחדל."],
              ["permissionDecisionReason", "מחרוזת", "חובה כאשר ההחלטה היא deny. מדווח לסוכן."],
            ],
          },
          {
            type: "list",
            items: [
              "כשאין משתמש זמין, למשל בענן או ב-CLI autopilot, ask מטופל כ-deny.",
              "אם מוגדרים כמה hooks מסוג preToolUse, כל deny חוסם את הקריאה.",
              "hooks של פקודות preToolUse נכשלים בסגירה אטומה (fail closed) על שגיאות. קריסה או יציאה שונה מאפס דוחים את הקריאה גם אם stdout אומר allow.",
              "Timeouts גורמים לפתיחה (fail open) בכל אירוע. hook איטי מזהיר ומשאיר את הקריאה להמשיך.",
              "hooks מסוג postToolUse יכולים להחזיר additionalContext כדי להוסיף הנחיה באותו תור, או modifiedResult כדי להחליף את תוצאת הכלי.",
            ],
          },
        ],
      },
      {
        title: "צורת ההגדרה",
        blocks: [
          {
            type: "code",
            lang: "json",
            code: `{
  "version": 1,
  "hooks": {
    "preToolUse": [
      {
        "type": "command",
        "matcher": "bash",
        "bash": "./scripts/hooks/guard.sh",
        "cwd": ".",
        "env": { "LOG_LEVEL": "INFO" },
        "timeoutSec": 10
      }
    ],
    "postToolUse": [
      { "type": "command", "bash": "./scripts/hooks/audit.sh" }
    ]
  }
}`,
          },
          {
            type: "list",
            items: [
              "version חייב להיות 1, ו-hooks ממפה שמות אירועים לרשימות של רשומות.",
              "כל רשומה צריכה type: \"command\" וסקריפט bash על Unix או סקריפט powershell על Windows.",
              "cwd מתייחס ל root של הריפו. timeoutSec ברירת המחדל הוא 30.",
              "matcher הוא ביטוי רגולרי שמופעל על שם הכלי המלא. השמיטו כדי לקבל את כל הכלים.",
              "שמות הכלים הנפוצים הם bash, edit, create, view, grep, glob, web_fetch ו-task.",
            ],
          },
        ],
      },
      {
        title: "דוגמה: חסימת פקודה מסוכנת",
        blocks: [
          {
            type: "text",
            text: "ה-hook הזה חוסם פקודות shell הרסניות. הוא נרשם עם matcher: \"bash\", כך שהוא רץ רק על קריאות כלי shell. הסקריפט קורא את ה-payload כולו פעם אחת, מחלץ את הפקודה, וכותב JSON רק כשהוא רוצה לדחות. stdout ריק משאיר את זרימת ההרשאות הברירת מחדל.",
          },
          {
            type: "code",
            lang: "bash",
            code: `#!/usr/bin/env bash
# scripts/hooks/guard.sh
set -euo pipefail

payload=$(cat)
command=$(printf '%s' "$payload" | jq -r '.toolArgs.command // empty')

case "$command" in
  *"rm -rf"*|*"git push --force"*|*"git reset --hard"*)
    printf '%s\\n' '{"permissionDecision":"deny","permissionDecisionReason":"Destructive command blocked by repository policy."}'
    ;;
esac`,
          },
          {
            type: "code",
            lang: "json",
            code: `{
  "version": 1,
  "hooks": {
    "preToolUse": [
      {
        "type": "command",
        "matcher": "bash",
        "bash": "./scripts/hooks/guard.sh",
        "timeoutSec": 10
      }
    ]
  }
}`,
          },
        ],
      },
      {
        title: "דוגמה: הגנה על נתיבים גנרטיביים",
        blocks: [
          {
            type: "text",
            text: "סוכן עלול לערוך קובץ מקור ולכתוב בטעות ארטיפקט בנייה. ה-hook הזה דוחה עריכות ויצירות מתחת לתיקיות גנרטיביות.",
          },
          {
            type: "code",
            lang: "bash",
            code: `#!/usr/bin/env bash
# scripts/hooks/generated-paths.sh
set -euo pipefail

payload=$(cat)
path=$(printf '%s' "$payload" | jq -r '.toolArgs.path // .toolArgs.file_path // empty')

case "$path" in
  build/*|mkdocs-site/*|.venv/*)
    printf '%s\\n' '{"permissionDecision":"deny","permissionDecisionReason":"Generated paths are not editable by the agent."}'
    ;;
esac`,
          },
          {
            type: "code",
            lang: "json",
            code: `{
  "version": 1,
  "hooks": {
    "preToolUse": [
      { "type": "command", "matcher": "edit|create", "bash": "./scripts/hooks/generated-paths.sh" }
    ]
  }
}`,
          },
        ],
      },
      {
        title: "דוגמה: ביקורת על כל קריאת כלי",
        blocks: [
          {
            type: "text",
            text: "hook מסוג postToolUse מוסיף שורת JSON אחת לכל קריאת כלי. הוא לא משנה את הריצה.",
          },
          {
            type: "code",
            lang: "bash",
            code: `#!/usr/bin/env bash
# scripts/hooks/audit.sh
set -euo pipefail

mkdir -p logs
jq -c '{toolName, cwd, timestamp}' >> logs/tool-results.jsonl`,
          },
          {
            type: "list",
            items: [
              "הסקריפט בוחר רק שדות לא רגישים לפני כתיבת הלוג.",
              "לוגי ביקורת שייכים ל-.gitignore. לעולם אל תדחפו tokens, prompts עם credentials או נתיבים אישיים.",
              "בסוכן הענן הלוג נמחק עם ה-sandbox. השתמשו ב-hook מסוג http אם הרשומה חייבת לצאת מהמשימה.",
            ],
          },
        ],
      },
      {
        title: "דוגמה: הקשר נוסף אחרי הרצת בדיקות",
        blocks: [
          {
            type: "text",
            text: "hook מסוג postToolUse יכול להזכיר למודל להשתמש בשערי האימות של הריפו אחרי פקודת shell. המחרוזת ב-additionalContext מצורפת לפלט הכלי באותו תור.",
          },
          {
            type: "code",
            lang: "bash",
            code: `#!/usr/bin/env bash
# scripts/hooks/gates.sh
set -euo pipefail

payload=$(cat)
command=$(printf '%s' "$payload" | jq -r '.toolArgs.command // empty')

case "$command" in
  ctest*)
    printf '%s\\n' '{"additionalContext":"Use the repository presets: cmake --preset debug, cmake --build --preset debug, ctest --preset debug."}'
    ;;
esac`,
          },
        ],
      },
      {
        title: "דוגמה: אימות מצב בהתחלת הסשן",
        blocks: [
          {
            type: "text",
            text: "hook מסוג sessionStart לא יכול לדחות סשן, אבל הוא יכול ליפול בצורה רועשת כשסביבת העבודה שגויה. עבור רוב האירועים, קוד יציאה 2 הוא אזהרה והריצה ממשיכה. עבור preToolUse, קוד יציאה 2 דוחה את קריאת הכלי.",
          },
          {
            type: "code",
            lang: "bash",
            code: `#!/usr/bin/env bash
# scripts/hooks/session-check.sh
set -euo pipefail

test -f CMakePresets.json || { echo "Missing CMakePresets.json; wrong working directory." >&2; exit 2; }
command -v cmake >/dev/null || { echo "CMake is not on PATH." >&2; exit 2; }
git rev-parse --abbrev-ref HEAD`,
          },
        ],
      },
      {
        title: "רפרנס: שדות, קודי יציאה וכללי אבטחה",
        blocks: [
          {
            type: "table",
            headers: ["שדה", "חובה", "ערכים", "ברירת מחדל"],
            rows: [
              ["version", "כן", "1", "אין"],
              ["hooks", "כן", "מפה של שמות אירועים לרשימות רשומות", "אין"],
              ["type של רשומה", "כן", "command או http", "אין"],
              ["bash", "Unix", "נתיב סקריפט או פקודת מוטמעת", "אין"],
              ["powershell", "Windows", "נתיב סקריפט או פקודת מוטמעת", "אין"],
              ["matcher", "לא", "ביטוי רגולרי על toolName", "כל הכלים"],
              ["cwd", "לא", "תיקייה ביחס ל-root של הריפו", "root של הריפו"],
              ["env", "לא", "משתני סביבה נוספים", "אין"],
              ["timeoutSec", "לא", "שניות", "30"],
            ],
          },
          {
            type: "table",
            headers: ["קוד יציאה", "אפקט"],
            rows: [
              ["0", "הצלחה. stdout מפוענח כ-JSON של פלט ה-hook."],
              ["2", "אזהרה ברוב האירועים. דחייה ב-preToolUse."],
              ["כל אחר שונה מאפס", "כשל ב-hook. פתיחה (fail open) ברוב האירועים, סגירה (fail closed) ב-preToolUse."],
              ["Timeout", "אזהרה והמשך בכל אירוע, כולל preToolUse."],
            ],
          },
          {
            type: "list",
            items: [
              "Hooks רצים סינכרונית וחוסמים את הסוכן. שמרו עליהם מתחת לחמש שניות ככל שניתן.",
              "העדפו רישום מסוג append-only. העבירו עבודה יקרה לתהליך רקע.",
              "אמתו ונפו כל שדה קלט. צטו ארגומנטים של shell לעולם אל תזרקו prompt לתוך פקודה.",
              "לעולם אל תרשמו סודות, tokens או נתיבים אישיים. הגבילו הרשאות קובץ על סקריפטי hooks ולוגים.",
              "היזהרו מקריאות רשת מ-hooks. הן מוסיפות השהייה ועלולות לזלוג מידע.",
              "סקרו קבצי hooks כמו כל שינוי קוד אחר, כי הם מבוצעים בהרשאות הסוכן.",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "ה-payloadים, ה-matchers ושדות ההחלטה בעמוד זה עוקבים אחרי רפרנס ה-hooks הרשמי של GitHub Copilot ועמוד הקונספט שלו. בדקו את העמודים האלה לפני שלמדים תכונת hook כעדכנית.",
          },
        ],
      },
      {
        title: "הערות תרגול",
        blocks: [
          {
            type: "text",
            text: "אימצו hooks לפי הסדר שהסיכון מחייב: התחילו מ-postToolUse שמוסיף שורת ביקורת לכל קריאת כלי ותוצאתה - הוא לא עולה כלום ועונה מיד על שאלת הממשל הראשונה. הוסיפו preToolUse שחוסם את הפקודות ההרסניות שהארגון באמת פחד מהן: rm -rf, force push, כתיבה לתיקייה גנרטיבית או פקודה הנוגעת באחסון סודות. רק אז הוסיפו בדיקות מתוחכמות יותר - אימות שענף או שרשרת כלים קיימים לפני תחילת העבודה, או סריקת בקשות כלי אחר סודות לפני ביצוע.",
          },
          {
            type: "text",
            text: "כל hook הוא סקריפט שלכם, אז גרסו אותו, בדקו אותו, וזכרו שפקודה שנדחתה אינה ניתנת לעקיפה - וזה בדיוק למה hooks ראויים לאותה סקירה של הקוד שהם שומרים עליו. מדדו hooks כמו כל משמורת: מונו דחיות. preToolUse שעוד לא דחה דבר אולי פשוט לא נבדק - אז בדקו אותו עם פקודה שהוא אמור לחסום וודאו שהדחייה נורית. hook שדוחה כל הזמן או שמגן עליכם מאיום אמיתי או שהיקפו גרוע - ושתי התשובות דורשות מבט בלוגי הביקורת.",
          },
        ],
      },
      {
        title: "סיכום שיעור",
        blocks: [
          {
            type: "text",
            text: "השוואה אחת מסכמת את כל הlesson: הוראה היא בקשה - המודל עשוי להתעלם ממנה תחת לחץ או עמימות. Hook הוא בדיקה - הוא רץ ללא קשר למה שהמודל החליט. השתמשו ב-hook כאשר כלל חייב להחזיק בכל פעם - חסימת פקודה הרסנית, סריקת סודות, רישום ביקורת - והשתמשו בהוראה כאשר מספיקה הנחיה. וזכרו: hook שנדחה אי אפשר לעקוף - וזה בדיוק מה שהופך אכיפה לבטחון.",
          },
        ],
      },
      {
        title: "תרגול נוסף",
        blocks: [
          {
            type: "text",
            text: "הריצו את ה-hook שלכם כמו קוד: גרסה, בדיקה ידנית עם פקודה שהוא אמור לחסום, ואימות שהדחייה נרשמת. hook שלא נבדק הוא נאום ביטחון - הוא נשמע טוב אבל אף פעם לא הוכיח כלום. ובנו את ה-audit trail: שורת ביקורת לכל קריאת כלי ותוצאתה עונה על השאלה הראשונה של כל סקירה - מה קרה באמת בזמן שהסוכן עבד.",
          },
          {
            type: "text",
            text: "ולבסוף, זכרו את ההבדל בין כל השכבות: הוראה מבקשת, skill מציע, סוכן מגדיר תפקיד, hook אוכף. ארבע השכבות האלה ביחד הן התשובה המלאה לשאלה 'איך Copilot יעבוד אצלנו' - והסדר שבו בניתם אותן צריך לשקף את הסדר שבו לקחתם אחריות.",
          },
        ],
      },
      {
        title: "סיכום ומסירה",
        blocks: [
          {
            type: "text",
            text: "סכמו את ההגנות במסלול אחד: audit ב-postToolUse קודם - הוא זול ועונה על השאלה הראשונה; חסימות ב-preToolUse אחר כך - מה שהארגון באמת פחד ממנו; ובדיקות מתוחכמות רק בסוף - אימות סביבה וסריקת סודות. המסלול הזה הוא סדר קריטריונים, לא רשימת משאלות.",
          },
          {
            type: "text",
            text: "ודעו מה כל שכבה מבטיחה: הוראה מבקשת, hook אוכף, ואף אחד מהם לא מחליף סקירה אנושית. Hooks מוצרכים לכלל שחייב להחזיק בכל פעם - אבל הכלל החשוב ביותר שלכולם הוא זה: סוכן מציע, אדם מחליט.",
          },
        ],
      },
      {
        title: "דקות אחרונות",
        blocks: [
          {
            type: "text",
            text: "ותזכרו לבדוק: hook שדחה פעם אחת צריך לבדיקה; hook שלא דחה אף פעם - אולי פשוט לא נבדק. האזעקות שלכם צריכות להיות מודעות.",
          },
        ],
      },
      {
        title: "לזכרון",
        blocks: [
          {
            type: "text",
            text: "ודעו זאת: האזעקות שלכם צריכות להיות מודעות - hook שלא נבדק הוא האליל הלא מהימן שלכם, כי לא יודעים מה הוא ידחה.",
          },
        ],
      }
    ],
  },
};