import type { Lesson } from "./copilot-course";

export const lessonsHe: Lesson[] = [
  {
    slug: "custom-instructions",
    num: 1,
    title: "הוראות מותאמות: מלמדים את Copilot את הכללים שלכם",
    summary:
      "הבסיס לכל השאר: קבצי הוראות ברמת הריפו ובתחום מסומן שנעצבים את כל אינטראקציה עם Copilot.",
    goals: [
      "ליצור קובץ .github/copilot-instructions.md ברמת הריפו",
      "להוסיף קבצי הוראות מסומנים-נתיב עם frontmatter של applyTo",
      "להבין כיצד הוראות מתמזגות עם prompts ומצבי צ'אט",
      "לשמור על הוראות קצרות, מוגדרות וניתנות לבדיקה",
    ],
    level: "מתחילים",
    tools: "VS Code + GitHub Copilot",
    sections: [
      {
        title: "מהן הוראות מותאמות?",
        blocks: [
          {
            type: "text",
            text: "הוראות מותאמות הן כללים בשפה טבעית שקורא Copilot לפני תשובה או יצירת קוד. קובץ הוראות כללי חל על כל בקשת צ'אט בריפו; קבצי הוראות בתחום-מסומן מוזרקים רק כאשר השיחה נוגעת בקבצים תואמים. זו ההגדרה בעלת ההשפעה הגבוהה ביותר ב-Copilot: היא הופכת עוזר גנרי לזה שמכיר את הסטנדרטים שלכם.",
          },
          {
            type: "list",
            items: [
              ".github/copilot-instructions.md - כללים פעילים תמיד, ברמת הריפו",
              ".github/instructions/*.instructions.md - כללים מפורדים באמצעות ה-glob applyTo ב-frontmatter",
              "AGENTS.md - מוסכמה בין-כלית (מוכרת גם ל-Copilot coding agent וסוכנים רבים אחרים)",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "הוראות טובות הן קצרות, מוגדרות וניתנות לבדיקה: 'השתמש ב-zod לוולידציה ב-/api/**' עדיף על 'כתוב קוד טוב'.",
          },
        ],
      },
      {
        title: "אנטומיה של קובץ הוראות מתחום מסומן",
        blocks: [
          {
            type: "code",
            lang: "markdown",
            code: `---
applyTo: "**/*.ts"
---
- Use TypeScript strict mode; never use \`any\`.
- Prefer named exports over default exports.
- Every exported function needs JSDoc with a @throws tag.`,
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "הוראות צורכות מקום מחלון ההקשר. קובץ הוראות בן 400 שורות דוחף החוצה הקשר אמיתי. היעד: פחות מ-90 שורות בסך הכל, ותחזוקה שוטפת.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "ci-1",
        title: "יצירת קובץ הוראות ברמת הריפו",
        description:
          "הוסיפו קובץ .github/copilot-instructions.md לפרויקט המרכזי שלכם עם לפחות חמישה כללים שהצוות באמת מקפיד עליהם.",
        steps: [
          "פתחו את הריפו ב-VS Code עם Copilot פעיל",
          "צרו את הקובץ .github/copilot-instructions.md",
          "כתבו 5 כללים: שמות, טיפול בשגיאות, בדיקות, מבנה תיקיות וכלל אחד ספציפי לפרויקט",
          "בצעו commit ו-push של הקובץ",
        ],
        outcome:
          "קובץ copilot-instructions.md שמור בריפו שקוראים לו בכל בקשת Copilot Chat.",
      },
      {
        id: "ci-2",
        title: "הוספת קובץ הוראות בתחום מסומן",
        description:
          "צרו קובץ הוראות שחל רק על נתיבי ה-API, ואמתו שהסימון עובד.",
        steps: [
          "צרו את .github/instructions/api.instructions.md",
          "הוסיפו frontmatter עם applyTo המכוון ל-glob של תיקיית ה-API",
          "הוסיפו כלל כגון 'כל נקודת קצה מחזירה מעטפה עקבית של { ok, data, error }'",
          "בקשו מ-Copilot Chat לייצר endpoint וצפו בכלל נדרש",
        ],
        outcome:
          "קובץ הוראות מסומן + הוכחה שקוד ה-API שנוצר מקפיד על הכלל.",
      },
      {
        id: "ci-3",
        title: "הוכחה שהכללים משנים התנהגות",
        description:
          "הריצו ניסוי לפני/אחרי שמראה שהפלט של Copilot שונה כשההוראה קיימת מול כשהוסרה.",
        steps: [
          "שאלו אותו prompt כשהקובץ חסר והעתיקו את התשובה",
          "הפעילו מחדש את ההוראה וחזרו על אותו prompt במדויק",
          "הבדילו בין שתי התשובות וציינו אילו כללים שינו את הפלט",
        ],
        outcome: "דו\"ח קצר עם שני ה-prompts וההבדל ההתנהגותי שנצפה.",
      },
    ],
  },
  {
    slug: "prompt-files",
    num: 2,
    title: "Prompt Files: prompts ממוחזרים כקוד מנוהל",
    summary:
      "הופכים את ה-prompts הטובים ביותר שלכם לקבצי .prompt.md מגורסאים ומנוהלים בגרסאות שכל הצוות יכול להפעיל.",
    goals: [
      "ליצור קבצי prompt ממוחזרים תחת .github/prompts",
      "להשתמש ב-frontmatter (description, agent, ומודל וכלים אופציונליים) לשליטה באופן הרצה",
      "לשרשר prompts לזרימות עבודה רב-שלבית",
      "להפעיל prompt files מתוך הצ'אט ב-VS Code",
    ],
    level: "בינוני",
    tools: "VS Code + GitHub Copilot",
    sections: [
      {
        title: "מ-prompts חד-פעמיים לנכסי prompt",
        blocks: [
          {
            type: "text",
            text: "Prompt files הם קבצי Markdown שקובעים prompt אחד ונותנים לצוות כולו להשתמש בו שוב. הם חיים ב-.github/prompts, תומכים ב-frontmatter ונטענים לצ'אט כפקודות slash. סקרו אותם כקוד: בגרסאות, בסקירה ובשיפור מתמיד.",
          },
          {
            type: "table",
            headers: ["Frontmatter", "ערכים", "אפקט"],
            rows: [
              ["description", "טקסט קצר", "מה ה-prompt עושה - מוצג בקריאה עם /"],
              ["agent", "לדוגמה agent", "מצב הצ'אט שה-prompt פותח"],
              ["model", "אופציונלי, לדוגמה Claude Sonnet 4.5", "המודל שמבצע את ה-prompt"],
              ["tools", "רשימת כלים אופציונלית", "הכלים שהסוכן רשאי להשתמש בהם"],
            ],
          },
        ],
      },
      {
        title: "תבנית prompt file",
        blocks: [
          {
            type: "code",
            lang: "markdown",
            code: `---
description: Refactor selected code with a verification loop
agent: agent
tools: ['codebase', 'editFiles']
---
# Refactor target
Refactor the selected code to reduce cyclomatic complexity.

## Rules
- Keep all public signatures unchanged
- Extract helper functions with tests
- Do not change behavior; run tests after each step`,
          },
        ],
      },
    ],
    tasks: [
      {
        id: "pf-1",
        title: "כתיבת prompt file ראשון",
        description:
          "לכדו prompt שאתם משתמשים בו לעיתים קרובות כקובץ .prompt.md ממוחזר בריפו.",
        steps: [
          "צרו את .github/prompts/refactor.prompt.md",
          "קבעו mode ב-frontmatter והוסיפו לפחות שלושה כללים מפורשים",
          "הפעילו אותו מהצ'אט כפקודת slash",
        ],
        outcome: "prompt file שמור בריפו שרץ במצב הסוכן מהצ'אט.",
      },
      {
        id: "pf-2",
        title: "בניית זרימת spec רב-שלבית",
        description:
          "בנו זרימת plan ← implement ← test כקבצי prompt נפרדים ושרשרו אותם ידנית.",
        steps: [
          "צרו spec-plan.prompt.md, spec-impl.prompt.md ו-spec-test.prompt.md",
          "כל שלב חייב לקרוא את תוצר השלב הקודם (קובץ תכנון, ואז מימוש)",
          "הריצו את שלושת השלבים על פיצ'ר קטן אחד מקצה לקצה",
        ],
        outcome: "שלושה prompt files של שלבים + פיצ'ר אחד שמומש דרך כל הזרימה.",
      },
    ],
  },
  {
    slug: "chat-modes",
    num: 3,
    title: "Copilot Chat: מצבים, הרשאות, פקודות slash ו-inline chat",
    summary:
      "שליטה על מצבי הצ'אט העדכניים (Ask, Edit, Plan ו-Agent, בתוספת Autopilot), רמות הרשאה, פקודות ה-slash המובנות וה-inline chat בתוך העורך.",
    goals: [
      "לבחור את המצב והרמה הנכונים למשימה",
      "להשתמש בפקודות slash המובנות בשגרה",
      "להחיל עריכות inline chat ישירות בעורך",
      "לשלוט באיזה הקשר המודל מקבל",
    ],
    level: "מתחילים",
    tools: "VS Code + GitHub Copilot",
    sections: [
      {
        title: "מצבים והרשאות: שני בוררים נפרדים",
        blocks: [
          {
            type: "text",
            text: "תיבת הצ'אט כוללת שני בוררים בלתי-תלויים. המנהל שלכם עשוי להסתיר חלק מהאפשרויות. המצבים קובעים איך Copilot עובד; ההרשאות קובעות אילו פעולות דורשות את אישורכם.",
          },
          {
            type: "list",
            items: [
              "Ask - עונה ומסביר; ברירת המחדל לשאלות",
              "Edit (מיושן) - מחיל עריכות ישירות בלי לולאת הסוכן",
              "Agent - בוחר קבצים, עורך ומריץ פקודות לאורך סבבים",
              "Plan - חקר בקריאה בלבד שמנסח תכנית לפני כל עריכה",
              "Autopilot - ממשיך לעבוד אוטונומית בתוך רמת ההרשאה",
            ],
          },
          {
            type: "table",
            headers: ["מצב", "מה הוא עושה", "כותב קבצים?"],
            rows: [
              ["Ask (לשעבר Chat)", "שיתוף פעולה שלב-אחר-שלב עם הפיקוח שלכם", "לא, עונה ומסביר"],
              ["Edit (מיושן)", "מחיל עריכות ישירות על קבצים בלי לולאת הסוכן", "כן - עריכות ישירות"],
              ["Plan", "חוקר עם כלים לקריאה בלבד ומכין תכנון לפני כל עריכה", "לא - עד שתאשרו את התכנון"],
              ["Agent", "בוחר קבצים, עורך ומריץ פקודות לאורך מספר סבבים", "כן, איטרטיבי"],
              ["Autopilot", "ממשיך לעבוד אוטונומית בתוך רמת ההרשאה שלכם", "כן, אוטונומי"],
            ],
          },
          {
            type: "table",
            headers: ["הרשאות", "מה זה אומר"],
            rows: [
              ["ידניות (ברירת המחדל)", "אתם סוקרים פעולות שלא אושרו מראש"],
              ["אסיסטנטיות", "מודל מחליט אילו פעולות דורשות את אישורכם - הוא עשוי לטעות"],
              ["הרשה הכול", "מדלג על אישורים שגרתיים, כולל הרסניים; לא עוקף מדיניות ארגון"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "Autopilot הוא מצב, לא רמת הרשאה.\nעבור מעבדות ועבודה בפרודקשן, התחילו במצב Ask או Plan עם הרשאות ידניות; Autopilot עם הרשה הכול דורש החלטה מפורשת ופיקוח אנושי.",
          },
          {
            type: "list",
            items: [
              "/plan - חקר המשימה והצעת תכנית לפני מימוש",
              "/explain - הסבר הקוד הנבחר",
              "/fix - הצע תיקון לבחירה או לשגיאה",
              "/tests - צור בדיקות לבחירה",
              "/doc - כתוב תיעוד לקוד",
              "/optimize - הצע שיפורי ביצועים",
              "/compact - סכם את הקשר השיחה הקודם",
              "/clear - ארכב את הצ'אט והתחל שיחה חדשה",
              "/fork - העתק את השיחה כדי לחקור חלופה",
              "/troubleshoot - נתח אירועי סשן והתאמות שנטענו",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Inline chat (Ctrl/Cmd+I) מביא את אותן יכולות לתוך העורך בלי לעזוב את הקובץ - מושלם לשינויים קטנים ומקומיים.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "cm-1",
        title: "ספרינט פקודות slash",
        description:
          "השלימו משימת תחזוקה אמיתית באמצעות פקודות slash מובנות בלבד.",
        steps: [
          "בחרו מודול לא מוכר בבסיס הקוד שלכם",
          "השתמשו ב-/explain לבניית מודל מנטלי, תעדו שאלות",
          "השתמשו ב-/tests להעלות את הכיסוי מעל הרמה הנוכחית",
          "השתמשו ב-/fix על באג קטן וידוע שיש לכם ברשימה",
        ],
        outcome: "כיסוי גבוה יותר על מודול אחד ובאג מתוקן, הכל דרך פקודות slash.",
      },
      {
        id: "cm-2",
        title: "Inline chat מול agent chat",
        description:
          "בצעו את אותו שינוי קטן ב-inline chat ובמצב הסוכן, ואז השוו את החוויה.",
        steps: [
          "בצעו שינוי של 3 קבצים ב-inline chat (Cmd/Ctrl+I) בכל קובץ",
          "חזרו על אותו שינוי במצב הסוכן",
          "ציינו בכל גישה מה נכון לכל אחד (מהירות, אפשרות לסקירה, היקף)",
        ],
        outcome: "השוואה קצרה (3-5 נקודות) של שתי זרימות העבודה.",
      },
    ],
  },
  {
    slug: "agentic-workflows",
    num: 4,
    title: "Agentic Workflows: עריכות רב-קובציות ולולאות אימות",
    summary:
      "מנהלים את הסוכן עם לולאות אימות: בדיקות נכשלות, build וכללי lint שמאפשרים ל-Copilot לבדוק את עבודתו.",
    goals: [
      "לתת לסוכן לולאת אימות עצמי (בדיקות/build/lint)",
      "להריץ רפקטורים רב-קובציים עם סקירת תכנון מפורשת",
      "לתקן באגים מבדיקות נכשלות ולא מההסברים שלכם",
      " לדעת מתי לעצור את הסוכן ולקחת את הפיקוד",
    ],
    level: "בינוני",
    tools: "VS Code + GitHub Copilot (מצב סוכן)",
    sections: [
      {
        title: "סוכן בלי טסט הוא מכונת הצעות",
        blocks: [
          {
            type: "text",
            text: "מצב הסוכן איטרטיבי: הצעה ← עריכה ← הרצה ← תצפית ← תיקון. שלב ה'הרצה' הוא מה שמפריד בין סוכן ל-autocomplete. תמיד ספקו לסוכן דרך לאמת את עצמו: טסט נכשל, פקודת build או כלל lint. התחילו במצב Plan כאשר המשימה עמומה או חוצה כמה קבצים; דחו תכנון שמבוסס על ניחושים או שמשמיט את הטסט הנכשל או פקודות אימות.",
          },
          {
            type: "ordered",
            items: [
              "כתבו או זהו אימות נכשל (טסט, build, lint)",
              "תארו את המצב הרצוי, לא את השלבים",
              "סקרו את התכנון של הסוכן לפני שהעריכות חלות",
              "תנו לו לעבור על זה עד שהאימות עובר",
              "קראו את ה-diff הסופי בעצמכם - סמכו אבל תבדקו",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "אם הסוכן מתחיל להחליש או למחוק את הטסט שכתבתם עבורו - עצרו. מערכת בדיקות שעוברת אחרי החלשה היא לא מערכת ירוקה.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "aw-1",
        title: "תיקון באג מבוסס ראיות",
        description:
          "שברו משהו בכוונה, ואז תנו לסוכן למצוא ולתקן באמצעות טסט נכשל - לא באמצעות ההסברים שלכם.",
        steps: [
          "החדירו באג עדין בפונקציה עזר וכתבו טסט שנכשל",
          "בצעו commit של הטסט הנכשל",
          "במצב הסוכן, בקשו מ-Copilot להפוך את הטסט לירוק",
          "סקרו את ה-diff, הריצו את הסוויטה, ודחו כל שינוי שמחליש את הטסט",
        ],
        outcome: "סוויטת בדיקות ירוקה ו-diff שבו הטסט נשאר חזק ממה שהיה.",
      },
      {
        id: "aw-2",
        title: "רפקטור רב-קובצי במצב הסוכן",
        description:
          "בצעו שינוי חוצה-קבצים (שם או חילוץ) שנוגע בלפחות ארבעה קבצים.",
        steps: [
          "בחרו סימול או דפוס שמופיע ב-4+ קבצים",
          "הנחו את הסוכן עם אימות מפורש (build + בדיקות)",
          "השוו את התכנון של הסוכן לפני קבלת העריכות",
        ],
        outcome: "שינוי רב-קובצי עם build נקי ובדיקות עוברות.",
      },
    ],
  },
  {
    slug: "copilot-coding-agent",
    num: 5,
    title: "Copilot Coding Agent: מאצילים issues",
    summary:
      "מאצילים issues ל-Copilot ומקבלים draft pull requests מסוקרים - באמצעות AGENTS.md, קריטריוני קבלה וסוכנים מותאמים.",
    goals: [
      "להאציל issue ל-Copilot ולקבל draft PR מסוקר",
      "להדריך את הסוכן באמצעות AGENTS.md וקריטריוני קבלה",
      "להשתמש בקבצי סוכן מותאמים להתמחות בהתנהגות",
      "לעבור על הערות הסקירה של הסוכן ב-PR ולתקן אותן בעזרתו",
    ],
    level: "מתקדם",
    tools: "GitHub + Copilot coding agent",
    sections: [
      {
        title: "מצ'אט לזמן עבודה מואצלת",
        blocks: [
          {
            type: "text",
            text: "ה-Copilot coding agent רץ בענן: הוא משכפל את הריפו, מתקין תלויות, מממש issue בסביבת sandbox, מריץ את הבדיקות שלכם ופותח draft pull request. התפקיד שלכם עובר מכתיבת קוד לכתיבת משימות מדויקות וסקירת תוצאות.",
          },
          {
            type: "ordered",
            items: [
              "כתבו issue עם קריטריוני קבלה מפורשים (checklist שהסוכן יכול לאמת בעצמו)",
              "האצילו את ה-issue ל-copilot",
              "Copilot פותח draft PR ודוחף commits ככל שהוא עובד",
              "הגיבו על הערות הסקירה שלכם בשרשור ה-PR ותנו לו לעבור שוב",
              "בקשו שינויים, אישרו, מזגו ל-main",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "issues שמייצרים PRים טובים כוללים: היקף ברור, שלבי שחזור או דוגמאות, וקריטריוני קבלה ניתנים לבדיקה. issue עמום מייצר PR גרוע.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "ca-1",
        title: "האצלת issue ל-Copilot",
        description:
          "קחו issue אמיתי מה-Backlog, כתבו אותו מחדש לסוכן, וקבלו draft PR מ-Copilot.",
        steps: [
          "בחרו issue קטן ומצומצם היטב (תיקון באג או פיצ'ר זעיר)",
          "כתבו אותו מחדש עם קריטריוני קבלה כ-checklist",
          "האצילו את ה-issue ל-copilot והמתינו ל-draft ה-PR",
          "סקרו את ה-PR כמו שסוקרים קוד של developer Junior: הריצו, קראו את ה-diff",
        ],
        outcome: "draft PR של Copilot שה-diff שלו אתם יכולים להצדיק באישור או בדחייה.",
      },
      {
        id: "ca-2",
        title: "הדרכה באמצעות AGENTS.md",
        description:
          "הוסיפו קובץ AGENTS.md עם פקודות build/test והרגלים, ואמתו שהסוכן מקפיד עליהן.",
        steps: [
          "צרו AGENTS.md בשורש הריפו: איך בונים, איך בודקים, סגנון קוד",
          "האצילו issue שני שדורש הרצת סוויטת הבדיקות",
          "בדקו בלוג ההפעלה של הסוכן שהוא השתמש בפקודות שלכם",
        ],
        outcome: "קובץ AGENTS.md + PR שהפקודות שבו תואמות לאלה שמתועדות.",
      },
    ],
  },
  {
    slug: "code-review",
    num: 6,
    title: "Copilot Code Review כשער איכות",
    summary:
      "גורמים ל-Copilot לבדוק את ה-PRים שלכם לפי הסטנדרטים של הצוות - ולמדוד את יחס הסיגנל לרעש בהערותיו.",
    goals: [
      "להפעיל סקירת קוד אוטומטית באמצעות AI על pull requests",
      "לכוונן את התנהגות הסקירה באמצעות קבצי הוראות",
      "להדוף רעש עם כללי התעלמות מפורשים",
      "למדוד יחס סיגנל-לרעש ולשפר שוב ושוב",
    ],
    level: "בינוני",
    tools: "GitHub + Copilot code review",
    sections: [
      {
        title: "סקירות שמכירות את הסטנדרטים שלכם",
        blocks: [
          {
            type: "text",
            text: "Copilot יכול לשמש כסוקר ראשון על כל pull request. עם קבצי הוראות, הסקירה מפסיקה להיות גנרית ('שקול להוסיף הערות') ומתחילה לאכוף את הכללים האמיתיים שלכם.",
          },
          {
            type: "list",
            items: [
              "כללים תמיד-לסקירה: דפוסים רגישים לביטחון, חוסר בבדיקות, שינויי API שוברים",
              "כללי סגנון: מה לסמן ומה להתעלם ממנו",
              "כללי דיכוי: קבצים גנרטיביים, lockfiles, קוד ונדור, vendored code",
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "cr-1",
        title: "הגדרת הוראות סקירה",
        description:
          "הוסיפו הוראות ייעודיות לסקירה כך שהערותיו של Copilot יעמדו בסטנדרטים של הצוות.",
        steps: [
          "צרו קובץ הוראות לסקירת קוד עם 5 כללים מוגדרים",
          "פתחו PR שמפר בכוונה שניים מהכללים",
          "אמתו ש-Copilot מסמן את שתי ההפרות בסקירה",
        ],
        outcome: "PR שבו הסקירה של Copilot תופסת את ההפרות ששתלתם.",
      },
      {
        id: "cr-2",
        title: "מדידת יחס סיגנל לרעש",
        description:
          "אספו 10 הערות סקירה של Copilot על פני הריפו וסווגו אותן.",
        steps: [
          "תנו ל-Copilot לסקור כמה PRים אמיתיים",
          "סווגו כל הערה: שימושית / נכונה אך רעש / שגויה",
          "הוסיפו כלל דיכוי או כיונון אחד על סמך דפוס הרעש הגרוע",
        ],
        outcome: "דו\"ח מדדים קצר + קובץ הוראות הסקירה המעודכן.",
      },
    ],
  },
  {
    slug: "mcp",
    num: 7,
    title: "MCP Servers: הרחבת Copilot עם כלים",
    summary:
      "מחברים מערכות חיצוניות ל-Copilot Chat בפרוטוקול Model Context Protocol - משירות לקריאה בלבד ועד הכלי המותאם שלכם.",
    goals: [
      "להבין את תפקידי הלקוח/המארח/השרת ב-MCP",
      "להגדיר שרת MCP ב-VS Code עבור Copilot",
      "לכתוב שרת MCP מינימלי: מחשבון פשוט",
      "לבדוק ולתקן שרת מותאם עם ה-MCP Inspector",
      "להבין את השלכות האבטחה של גישה לכלים",
    ],
    level: "מתקדם",
    tools: "VS Code + כל שרת MCP",
    sections: [
      {
        title: "MCP בתמונה אחת",
        blocks: [
          {
            type: "text",
            text: "MCP הוא פרוטוקול שמאפשר ל-host AI (כמו Copilot Chat) לקרוא לכלים ששרת חושף. השרת אוכף את ההרשאות שלו; המודל רק מחליט מתי לקרוא לכלי. שימושים טיפוסיים: שאילת סכמת מסד נתונים, אחזור תיעוד, פתיחת issues או קריאה ל-API פנימי.",
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "התקינו רק שרתי MCP מהימנים, והעדפו כלים לקריאה בלבד בהתחלה. כל כלי הוא יכולת שהמודל יכול להפעיל בשמכם.",
          },
        ],
      },
      {
        title: "הגדרת שרת מינימלית",
        blocks: [
          {
            type: "code",
            lang: "json",
            code: `{
  "servers": {
    "my-readonly-db": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-sqlite", "--db", "./data/app.db"]
    }
  }
}`,
          },
        ],
      },
      {
        title: "בונים MCP משלכם: מחשבון פשוט",
        blocks: [
          {
            type: "text",
            text: "הדרך המהירה להבין MCP היא לכתוב שרת בעצמכם. הנה שרת מחשבון MCP מלא ב-TypeScript: הוא חושף ארבעה כלים (add, subtract, multiply, divide) דרך stdio באמצעות ה-SDK הרשמי של MCP. נתחיל בהקמת הפרויקט:",
          },
          {
            type: "code",
            lang: "bash",
            code: `mkdir calculator-mcp && cd calculator-mcp
npm init -y
npm install @modelcontextprotocol/sdk zod
npm install -D typescript @types/node tsx`,
          },
          {
            type: "text",
            text: "צרו את הקובץ src/index.ts. כל כלי מכריז על שם, תיאור וסכמת קלט של Zod - הסכמה היא מה שמארח ה-AI רואה כשהוא מחליט מתי לקרוא לכלי:",
          },
          {
            type: "code",
            lang: "typescript",
            code: `import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({ name: "calculator", version: "1.0.0" });

// כל כלי מחזיר text content
const result = (value: string) => ({
  content: [{ type: "text" as const, text: value }],
});

server.registerTool(
  "add",
  {
    title: "Add",
    description: "Add two numbers",
    inputSchema: { a: z.number(), b: z.number() },
    annotations: { readOnlyHint: true },
  },
  async ({ a, b }) => result(String(a + b)),
);

server.registerTool(
  "subtract",
  {
    title: "Subtract",
    description: "Subtract b from a",
    inputSchema: { a: z.number(), b: z.number() },
    annotations: { readOnlyHint: true },
  },
  async ({ a, b }) => result(String(a - b)),
);

server.registerTool(
  "multiply",
  {
    title: "Multiply",
    description: "Multiply two numbers",
    inputSchema: { a: z.number(), b: z.number() },
    annotations: { readOnlyHint: true },
  },
  async ({ a, b }) => result(String(a * b)),
);

server.registerTool(
  "divide",
  {
    title: "Divide",
    description: "Divide a by b",
    inputSchema: { a: z.number(), b: z.number() },
    annotations: { readOnlyHint: true },
  },
  async ({ a, b }) =>
    b === 0
      ? result("Error: cannot divide by zero")
      : result(String(a / b)),
);

// stdio transport: השרת מדבר JSON-RPC דרך stdin/stdout
const transport = new StdioServerTransport();
await server.connect(transport);`,
          },
          {
            type: "text",
            text: "עכשיו נרשום את השרת ב-workspace של VS Code. צרו את הקובץ .vscode/mcp.json כדי ש-Copilot Chat יוכל להגיע אליו:",
          },
          {
            type: "code",
            lang: "json",
            code: `{
  "servers": {
    "calculator": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "tsx", "src/index.ts"]
    }
  }
}`,
          },
          {
            type: "text",
            text: "כשה-workspace פתוח, Copilot Chat מזהה אוטומטית את ארבעת הכלים. שאלו אותו: \"מה זה 42 כפול 17?\" וצפו בו קורא לכלי multiply עם a=42, b=17.",
          },
        ],
      },
      {
        title: "איתור באגים עם MCP Inspector",
        blocks: [
          {
            type: "text",
            text: "ה-MCP Inspector הוא כלי הפיתוח הרשמי לשרתי MCP: ממשק דפדפן שמריץ פרוקסי בין הלקוח לשרת. אפשר לרשום את הכלים, לעיין בסכמות שלהם ולקרוא אליהם ישירות - בלי צורך ב-host של AI. זהו הדרך המהירה ביותר לבדוק שרת שכתבתם ממש עכשיו. אין שום התקנה נדרשת; מריצים אותו עם npx:",
          },
          {
            type: "code",
            lang: "bash",
            code: `npx @modelcontextprotocol/inspector`,
          },
          {
            type: "ordered",
            items: [
              "הריצו את הפקודה מהתיקייה calculator-mcp. הטרמינל מדפיס כתובת - פתחו אותה (בדיפולט http://localhost:6274).",
              "בממשק ה-Inspector הגדירו Transport Type ל-STDIO.",
              "הגדירו Command ל-npx ו-Arguments ל- -y tsx src/index.ts - אותה פקודת מה-mcp.json שלכם.",
              "לחצו Connect. ה-Inspector מבצע את מחוות ה-MCP ורשם את ארבעה כלי המחשבון שלכם.",
              "בחרו בכלי add, מלאו a=2 ו-b=3 ולחצו Run Tool. התשובה צריכה להיות 5.",
              "נסו divide עם b=0 כדי לוודא שהטיפול בשגיאות עובד דרך הפרוטוקול.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "ה-Inspector מריץ את השרת בהרשאות המשתמש המקומי שלכם וחושף אותו בממשק ווב. זהו כלי פיתוח בלבד - לעולם אל תחשפו מופע Inspector בפרודקשן.",
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "אם כלי לא מופיע ב-Inspector, בדקו את נתיב הפקודה ושהשרת כותב ל-stdout רק טראפיק של פרוטוקול. לוגי ניפוי חייבים ללכת ל-stderr - כל דבר שמודפס ל-stdout משחית את זרם ה-JSON-RPC.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "mcp-1",
        title: "צריכה של שרת MCP מוכן מראש",
        description:
          "הוסיפו שרת MCP לקריאה בלבד ל-VS Code והשתמשו בו מ-Copilot Chat.",
        steps: [
          "בחרו שרת לקריאה בלבד (למשל SQLite או filesystem)",
          "רשמו אותו בהגדרות ה-MCP של ה-VS Code",
          "שאלו את Copilot שאלה שרק הכלי יכול לענות עליה (נתונים חיים, לא קוד)",
        ],
        outcome: "תשובת צ'אט שהגיעה מהכלי בפועל, לא מזיכרון המודל.",
      },
      {
        id: "mcp-2",
        title: "בניית שרת מחשבון MCP",
        description:
          "כתבו שרת מחשבון MCP זעיר, אמתו אותו עם ה-MCP Inspector וקראו לו מ-Copilot Chat.",
        steps: [
          "הקימו את שרת המחשבון מהשיעור עם ה-SDK של MCP (TypeScript או Python)",
          "אמתו את הכלים ב-MCP Inspector (npx @modelcontextprotocol/inspector): בדקו את add ואז divide עם b=0",
          "רשמו אותו ב-.vscode/mcp.json ושאלו את Copilot Chat שאלת חישוב שרק הכלי יכול לענות עליה",
        ],
        outcome: "שרת מחשבון MCP שעובד, אומת ב-MCP Inspector וניתן לקריאה מ-Copilot Chat.",
      },
    ],
  },
  {
    slug: "extensions",
    num: 8,
    title: "Copilot Extensions: יכולות בתוך הצ'אט",
    summary:
      "מביאים שירותים מצד-ג' - ואת השלכם - ל-Copilot Chat כיכולות הניתנות להפעלה עם אזכורי @.",
    goals: [
      "להפעיל ולקרא ל-Copilot Extensions מהצ'אט",
      "להבין את ההבדל בין extensions לשרתי MCP",
      "לשלב extension עם פקודות slash לזרימת עבודה",
    ],
    level: "בינוני",
    tools: "GitHub Copilot Chat (VS Code או github.com)",
    sections: [
      {
        title: "יכולות לפי דרישה",
        blocks: [
          {
            type: "text",
            text: "Copilot Extensions מוסיפים לצ'אט 'יכולות': יכולות שסופקו על ידי שירותים כגון תיעוד Microsoft Learn, אבחון Kubernetes או Stripe. ב-VS Code מזמינים אותן עם אזכורי @; ב-github.com הן יכולות לפעול על issues וב-PRים.",
          },
          {
            type: "table",
            headers: ["מנגנון", "מה הוא מוסיף", "מי מספק"],
            rows: [
              ["שרת MCP", "כלים גנריים שכל host יכול לקרוא", "אתם או הספק שלכם"],
              ["Copilot Extension", "יכולות ייעודיות ל-Copilot Chat", "GitHub / ספקי השירות"],
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "ext-1",
        title: "שימוש בשני extensions בזרימה אחת",
        description:
          "הפעילו Copilot Extensions עם אזכורי @ ושלבו ביניהם במשימה אחת.",
        steps: [
          "הפעילו שני extensions ב-IDE (למשל Microsoft Learn ואחד עבור הסטאק שלכם)",
          "שאלו שאלה שדורשת את שתי היכולות",
          "שמרו את התמליל של הצ'אט וציינו איזו יכולת ענתה מה",
        ],
        outcome: "תמליל שמראה שני extensions תורמים לאותה תשובה.",
      },
    ],
  },
  {
    slug: "spaces-knowledge",
    num: 9,
    title: "Copilot Spaces, בסיסי ידע וזיכרון",
    summary:
      "עיצוב הקשר: בונים Spaces לעבודה חוזרת, מוסיפים בסיסי ידע מתוך תיעוד הצוות ומשתמשים ב-Copilot Memory.",
    goals: [
      "ליצור Copilot Space עם קבצים, הוראות ומשאבים מיוחדים",
      "להוסיף בסיסי ידע כך שתשובות יצטטו את התיעוד של הארגון",
      "להשתמש ב-Copilot Memory לשימור עובדות עמידות",
      "לדעת מה כל מנגנון שומר ואיפה",
    ],
    level: "בינוני",
    tools: "Copilot ב-github.com + VS Code",
    sections: [
      {
        title: "שלוש דרכים לתת ל-Copilot הקשר עמיד",
        blocks: [
          {
            type: "table",
            headers: ["מנגנון", "היקף", "למה זה טוב"],
            rows: [
              ["Space", "קבצים, הוראות ומשאבים מיוחדים", "פרויקט או תחום עבודה חוזר"],
              ["בסיס ידע", "תיעוד צוות עם ציטוטים", "תשובות מבוססות על התיעוד של הארגון"],
              ["Memory", "עובדות עמידות שנלמדות בין הפעלות", "העדפות שלכם ועובדות פרויקט"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Space הוא הקשר לשימוש חוזר כמוצר: עמיתים פותחים אותו ומקבלים את אותה חוויית Copilot מותאמת כמו אתם.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "sk-1",
        title: "בניית Copilot Space",
        description:
          "צרו Space לאחד תחומי העבודה החוזרים שלכם עם קבצים, הוראות מותאמות ולפחות משאב אחד.",
        steps: [
          "צרו Space לפרויקט או תחום עבודה חוזר",
          "הוסיפו 5+ קבצים רלוונטיים וקובץ הוראות ל-Space",
          "הוסיפו בסיס ידע או ריפו כמשאב",
          "שאלו שאלה שתשובתה דורשת את ההקשר המיוחד",
        ],
        outcome: "Space משותף שעונה נכון על שאלות תחום ומצטט את המשאבים שלו.",
      },
      {
        id: "sk-2",
        title: "עיצוב Copilot Memory",
        description:
          "זרעו זיכרונות שימושיים, ואז בדקו ותקנו אותם.",
        steps: [
          "ספרו ל-Copilot שלוש עובדות עמידות על הפרויקט (פקודת build, יעד פריסה, מוסכמת שמות)",
          "בהפעלה חדשה, ודאו שהוא מיישם אותן בלי שתזכירו",
          "סקרו את רשימת הזיכרונות השמורים ותקנו או מחקו כל שגיאה",
        ],
        outcome: "רשימת זיכרונות שבדקתם + הוכחה של זיכרון בין-הפעלות.",
      },
    ],
  },
  {
    slug: "copilot-cli",
    num: 10,
    title: "Copilot CLI: הסוכן בתוך הטרמינל",
    summary:
      "מריצים זרימות עבודה סוכניות של Copilot משורת הפקודה - סקריפטים, עזרים ל-CI ופיתוח טרמינל-תחילה.",
    goals: [
      "להתקין ולאמת את GitHub Copilot CLI",
      "להריץ הפעלות סוכן אינטראקטיביות מהטרמינל",
      "להשתמש במצב הלא-אינטראקטיבי בתוך סקריפטים",
      "לשלב את ה-CLI עם זרימות עבודה של git (commit, PR, סקירות)",
    ],
    level: "בינוני",
    tools: "טרמינל + GitHub Copilot CLI",
    sections: [
      {
        title: "אותו סוכן, בלי IDE",
        blocks: [
          {
            type: "text",
            text: "ה-Copilot CLI מביא את מצב הסוכן לטרמינל: שאלות על הריפו, שינויים רב-קובציים, הרצת פקודות עם אישור שלכם, ומסירת עבודה ל-GitHub - הכול מבלי לעזוב את ה-shell. המצב הלא-אינטראקטיבי הופך את Copilot לרכיב בסקריפטים וב-CI.",
          },
          {
            type: "code",
            lang: "bash",
            code: `# interactive agent session
gh copilot

# one-shot, scriptable
gh copilot suggest "find the slowest SQL query in this repo"
gh copilot explain "git rebase -i HEAD~5"`,
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "השאירו approvals פעילים לפקודות הרסניות עד שאתם סומכים על הזרימה - ה-CLI יכול להריץ פקודות shell על המחשב שלכם.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "cli-1",
        title: "יום טרמינל-ראשון",
        description:
          "השלימו חלק קטן מעבודה אמיתית באמצעות ה-Copilot CLI בלבד.",
        steps: [
          "התקינו ואמתו את ה-Copilot CLI",
          "השתמשו בו לחקירת ריפו: 'איפה ממומש X ולמה'",
          "השתמשו בו לניסוח הודעת commit מהשינויים ב-stage",
          "השתמשו בו לפתיחת תיאור draft PR",
        ],
        outcome: "commit ו-draft PR שנוצרו בעזרת ה-CLI.",
      },
      {
        id: "cli-2",
        title: "סריקת Copilot בזרימת CI",
        description:
          "השתמשו במצב הלא-אינטראקטיבי לאוטומציה של משימת ריפו קטנה.",
        steps: [
          "בחרו משימה חוזרת (ניסוח changelog, סיכום שדרוג תלויות)",
          "כתבו סקריפט שקורא ל-Copilot בצורה לא-אינטראקטיבית",
          "הריצו את הסקריפט על ריפו אמיתי וסקרו את הפלט",
        ],
        outcome: "סקריפט לשחזור עם פלט Copilot שמור בריפו.",
      },
    ],
  },
  {
    slug: "multi-ide-models",
    num: 11,
    title: "Copilot בכל מקום: סביבות פיתוח, מודלים ו-next edit suggestions",
    summary:
      "Copilot ב-VS Code, Visual Studio, JetBrains, Xcode, Eclipse ו-Neovim - לצד בחירת מודלים ו-next edit suggestions.",
    goals: [
      "להבין את שקלול היכולות בין משטחי ה-IDE של Copilot",
      "לנתב משימות במודעות: Auto, רמות (Efficiency/Balance/Intelligence) או מודל מקובע",
      "להשתמש ב-next edit suggestions וביצירת הודעות commit",
      "להגדיר התנהגות השלמות עבור השפה שלכם",
    ],
    level: "מתחילים",
    tools: "כל IDE נתמך",
    sections: [
      {
        title: "בוחרים מודל במודעות",
        blocks: [
          {
            type: "text",
            text: "Copilot אינו מודל אחד. הבורר מציע Auto (מנתב כל משימה; Copilot Fusion כאשר זמין), אופטימיזציה של משימות, רמות ניתוב (Efficiency, Balance, Intelligence), בחירה ידנית, ומודל מספק חיצוני (bring-your-own-key). next edit suggestions חורגים מהשלמת שורה בודדת: הם חוזים את השינוי הבא שלכם ואת מיקומו.",
          },
          {
            type: "table",
            headers: ["משטח", "חוזקות בולטות"],
            rows: [
              ["VS Code", "מלא תכונות: מצב סוכן, MCP, prompt files"],
              ["Visual Studio", "אינטגרציה עמוקה ל-.NET ולארגון"],
              ["JetBrains / Xcode / Eclipse", "Copilot בתוך סביבת JVM/Swift/Java הטבעית שלכם"],
              ["Neovim / CLI / github.com", "זרימות טרמינל-ראשונות וזרימות אינטרנט"],
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "mi-1",
        title: "קרב מודלים",
        description:
          "הריצו את אותה משימה קשה על שני מודלים שונים והשוו תוצאות.",
        steps: [
          "בחרו רפקטור או שאלת עיצוב קשה באמת בבסיס הקוד שלכם",
          "הריצו אותה עם שני מודלים שונים דרך בורר המודלים",
          "קבעו ניקוד: נכונות, מהירות וציות להוראות",
        ],
        outcome: "השוואה בכתב ובחירת מודל שתתאים עבור סוג משימה זה.",
      },
      {
        id: "mi-2",
        title: "יום עם next edit suggestions",
        description:
          "עבדו יום שלם עם next edit suggestions ותיעדו מתי הם עוזרים ומתי הם מפריעים.",
        steps: [
          "הפעילו next edit suggestions ב-IDE המרכזי שלכם",
          "עבדו כרגיל יום שלם; רשמו יומן של אישורים ודחיות",
          "כתבו שני מצבים שבהם NES היה הכי שימושי בזרימה שלכם",
        ],
        outcome: "יומן יום אחד + שני מצבי שימוש מוגדרים ל-NES.",
      },
    ],
  },
  {
    slug: "governance",
    num: 12,
    title: "ממשל ארגוני: מדיניות, חסימת תוכן, ביקורת ומדדים",
    summary:
      "פורסים Copilot באחריות: מדיניות ארגונית, חסימת תוכן, יומני ביקורת ומדדי אימוץ.",
    goals: [
      "להגדיר מדיניות Copilot ברמת הארגון (התאמה לקוד ציבורי, יכולות צ'אט)",
      "להגדיר content exclusion כך שריפואים רגישים יוחרגו מ-Copilot",
      "להשתמש ביומני ביקורת כדי לענות 'מה Copilot עשה?'",
      "לקרוא את לוח המדדים ולהוכיח אימוץ והשפעה",
    ],
    level: "מתקדם",
    tools: "הגדרות ארגון GitHub",
    sections: [
      {
        title: "ארבעה מנופים לכל מנהל",
        blocks: [
          {
            type: "list",
            items: [
              "מדיניות: האם השלמות מתאימות לקוד ציבורי, אילו יכולות צ'אט פעילות, רשימות IP מורשות",
              "חסימת תוכן: ריפואים שמוגדרים מחוץ ל-prompts ולהשלמות של Copilot",
              "יומן ביקורת: מי השתמש באיזו יכולת, מתי - כולל צ'אט ופעולות סוכן",
              "לוח מדדים: אימוץ, שיעורי קבלה ופעילות משתמשי AI לכל צוות",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "שינויי content exclusion ומדיניות עשויים להגיע בהשהיה ולדרוש אימות מחדש. בדקו קודם על ריפו אחד.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "gov-1",
        title: "הגדרת מדיניות ב-sandbox",
        description:
          "הגדירו מדיניות Copilot בארגון sandbox ותעדו כל החלטה.",
        steps: [
          "בארגון sandbox, הפעילו Copilot וסקרו כל מדיניות שזמינה",
          "כווננו התאמת קוד ציבורי ומדיניות צ'אט בהתאם לעמדת הצוות",
          "תעדו כל החלטה עם נימוק של שורה אחת",
        ],
        outcome: "מסמך החלטות מקושר לארגון sandbox שהוגדר.",
      },
      {
        id: "gov-2",
        title: "אימות חסימה + ביקורת",
        description:
          "הוכיחו ש-content exclusion עובד ומצאו את פעילות Copilot ביומן הביקורת.",
        steps: [
          "סמנו ריפו אחד לחסימת תוכן מ-Copilot",
          "שאלו את Copilot עליו וודאו שהוא לא רואה את התוכן",
          "איתרו את השימוש שלכם ב-Copilot ביומן הביקורת",
        ],
        outcome: "הוכחת אכיפת חסימה + ייצוא ביקורת או צילום מסך.",
      },
    ],
  },
  {
    slug: "final-project",
    num: 13,
    title: "פרויקט מסכם: הגדרת Copilot מחוברת במלואה",
    summary:
      "משלבים הכול: הוראות, prompt files, האצלה לסוכן, שער סקירה, כלי MCP ומדדים - בריפו אחד.",
    goals: [
      "להרכיב תצורת Copilot מלאה ומתועדת לריפו אמיתי",
      "להריץ פיצ'ר אחד מקצה לקצה באמצעות כל השרשרת",
      "לכתוב מדריך לצוות שיתן לאחרים לשחזר את התצורה",
    ],
    level: "מתקדם",
    tools: "הכול משיעורים 1-12",
    sections: [
      {
        title: "צ'קליסט",
        blocks: [
          {
            type: "list",
            items: [
              "copilot-instructions.md + לפחות שני קבצי הוראות מסומנים",
              "שלושה prompt files המהווים זרימת plan ← implement ← test",
              "AGENTS.md שמאפשר לסוכן הקוד לאמת את עצמו",
              "issue אחד שהאצלנו ל-Copilot ונמזג דרך סקירה",
              "שרת MCP אחד מחובר ל-IDE",
              "תמונת מדדים קצרה (שיעור קבלה, יחס סיגנל לרעש בסקירה)",
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "fp-1",
        title: "חיבור התצורה המלאה",
        description:
          "בנו את התצורה המלאה מהצ'קליסט על ריפו אמיתי אחד.",
        steps: [
          "ממשו כל פריט בצ'קליסט בריפו יחיד",
          "האצילו issue אחד ל-Copilot coding agent ומזגו את ה-PR",
          "בצעו commit של כל קבצי התצורה",
        ],
        outcome: "ריפו עם כל שרשרת הכלים של Copilot שמורה ועובדת.",
      },
      {
        id: "fp-2",
        title: "כתיבת המדריך לצוות",
        description:
          "תעדו את התצורה כך שעמית יוכל לשחזר אותה בתוך שעה.",
        steps: [
          "כתבו COPILOT.md המסביר כל רכיב ולמה הוא קיים",
          "תנו לעמית אחר (או להפעלה חדשה של Copilot) לשחזר ולמדוד זמן",
          "תקנו כל עמימות שהשחזור חשף",
        ],
        outcome: "מדריך COPILOT.md שמור בריפו ונבדק.",
      },
    ],
  },
  {
    slug: "agent-skills",
    num: 14,
    title: "Agent Skills: נהלים ארוזים",
    summary:
      "אורזים נוהל עם קבצי תמיכה ש-Copilot טוען אוטומטית כאשר המשימה מתאימה - ושכלי AI אחרים יכולים למחזר.",
    goals: [
      "ליצור תיקיית skill עם SKILL.md ו-frontmatter נדרש",
      "להבין איפה skills חיים לפי משטח (פרויקט מול אישי)",
      "לדעת מתי skill עדיף על הוראה, prompt file או סוכן",
      "להבין הרכבה: כמה skills במשימה אחת, ואיך skill מפנה ל-skill אחר",
    ],
    level: "בינוני",
    tools: "VS Code או Copilot CLI",
    sections: [
      {
        title: "מהי skill",
        blocks: [
          {
            type: "text",
            text: "Agent skill היא תיקייה של הוראות, סקריפטים ומשאבים ש-Copilot טוען כאשר המשימה רלוונטית. Skills פועלות לפי מפרט ה-Agent Skills הפתוח, כך שהתיקייה עצמה יכולה לשמש יותר מכלי AI אחד. השם והתיאור ב-frontmatter קובעים איפה הוא חי ומתי הוא נטען.",
          },
          {
            type: "list",
            items: [
              "התיקייה חייבת להכיל קובץ בשם SKILL.md",
              "ה-frontmatter דורש name (אותיות קטנות, מקפים) ו-description (מה היא עושה ומתי להשתמש בה); שדות אופציונליים הם license, compatibility, metadata ו-allowed-tools",
              "Skills של פרויקט חיים ב-.github/skills; skills אישיים ב-~/.copilot/skills או ~/.agents/skills",
              "Skill אישי אינו זמין אוטומטית לסשן ענן",
            ],
          },
        ],
      },
      {
        title: "Skill מול כל השאר",
        blocks: [
          {
            type: "table",
            headers: ["צורך", "מה משתמשים"],
            rows: [
              ["כלל קבוע שחל תמיד בתחום", "הוראות ריפו"],
              ["זרימת עבודה שהאדם מפעיל במודע", "Prompt file"],
              ["נוהל ארוז עם סקריפטים ומשאבים", "Agent skill"],
              ["תפקיד עם הכלים והמגבלות שלו", "סוכן מותאם"],
              ["כלל שחייב להיאכף או לדחות", "Hook"],
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "skl-1",
        title: "כתיבת skill שהצוות שלכם צריך",
        description:
          "צרו skill של פרויקט שאורז נוהל חוזר שהצוות מבצע.",
        steps: [
          "צרו את .github/skills/<skill-name>/SKILL.md",
          "הוסיפו frontmatter תקין: name באותיות קטנות התואם לתיקייה, ו-description שמציין מתי להשתמש",
          "הוסיפו לפחות קובץ תמיכה אחד (סקריפט או checklist) והפנו אליו מ-SKILL.md",
          "הפעילו את ה-skill ממשימה מתאימה ואמתו שהיא נטענה",
        ],
        outcome: "תיקיית skill שמורה שה-Copilot טוען אוטומטית למשימות מתאימות.",
      },
    ],
  },
  {
    slug: "custom-agents-subagents",
    num: 15,
    title: "סוכנים מותאמים ו-Subagents",
    summary:
      "מגדירים תפקידי מומחה עם טווח כלים משלהם, ומאצילים עבודה ל-subagents בחלונות הקשר מבודדים.",
    goals: [
      "ליצור פרופיל סוכן מותאם ב-.github/agents",
      "להגביל את הכלים של תפקיד (סוקר לא צריך לערוך)",
      "להאציל עבודה ל-subagent עם חוזה מסירה",
      "להבחין בין סוכן מותאם ל-subagent",
    ],
    level: "מתקדם",
    tools: "VS Code, Copilot CLI או github.com",
    sections: [
      {
        title: "פרופילים של סוכנים",
        blocks: [
          {
            type: "text",
            text: "סוכן מותאם הוא קובץ Markdown עם YAML frontmatter שמתאר תפקיד, נותן הוראות, ומגביל את הכלים הזמינים. פרופילים של הריפו חיים ב-.github/agents/*.agent.md ויכולים גם להיות משותפים ברמת הארגון. מגדירים תפקיד פעם אחת במקום לחזור על ההוראות בכל סשן.",          },
          {
            type: "table",
            headers: ["תפקיד", "קריאה", "כתיבה", "הרצת פקודות"],
            rows: [
              ["מתכנן", "כן", "לא", "לא"],
              ["מממש", "כן", "כן", "כן, מאושר"],
              ["כותב טסטים", "כן", "רק טסטים", "build ובדיקות"],
              ["סוקר", "כן", "לא", "לא"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "סוכן מותאם הוא הגדרה של מומחה. Subagent הוא סוכן שמבצע עבודה מואצלת בחלון הקשר נפרד - אינכם זקוקים לפרופיל מותאם כדי להשתמש ב-subagents.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "cas-1",
        title: "בניית שרשרת סוכני מומחים",
        description:
          "צרו פרופילים של מתכנן, מממש וסוקר עם כלים מוגבלים כנדרש.",
        steps: [
          "צרו ב-.github/agents לפחות שלושה פרופילי agent.md",
          "הסירו כלי עריכה מהסוקר ומהמתכנן",
          "הריצו פיצ'ר קטן דרך השרשרת והשוו לשימוש בסוכן גנרי אחד",
        ],
        outcome: "שלושה פרופילי סוכנים שמורים עם טווחי כלים התואמים את תפקידיהם.",
      },
      {
        id: "cas-2",
        title: "האצלה ל-subagent",
        description:
          "השתמשו ב-subagent לנקודת מבט בלתי-תלויה על diff.",
        steps: [
          "צרו diff שאתם לא בטוחים בו",
          "האצילו ל-subagent עם חוזה מסירה (מה לבדוק, ממה להתעלם)",
          "השוו את ממצאי ה-subagent עם הסקירה שלכם",
        ],
        outcome: "סקירת subagent שמוסיפה לפחות ממצא אחד שפספסתם - או שמאמתת את שלכם.",
      },
    ],
  },
  {
    slug: "hooks-guardrails",
    num: 16,
    title: "Hooks & Guardrails: כללים שבאמת רצים",
    summary:
      "בדיקות דטרמיניסטיות בנקודות מחזור חיי הסשן הסוכני - ההבדל בין לבקש מהמודל לבין לאכוף את הכלל.",
    goals: [
      "להבין אירועי hook (sessionStart, preToolUse, postToolUse)",
      "לכתוב preToolUse hook שיכול לדחות פקודה מסוכנת",
      "לדעת מתי אכיפה עדיפה על הוראות",
    ],
    level: "מתקדם",
    tools: "Copilot CLI / הגדרות סוכן",
    sections: [
      {
        title: "הוראות מבקשות, hooks אוכפים",
        blocks: [
          {
            type: "text",
            text: "Hook הוא פקודה חיצונית ש-Copilot מריץ בנקודה מוגדרת בסשן הסוכן. הוא מקבל JSON על stdin המתאר מה הסוכן עומד לעשות או עשה זה עתה, ויכול לכתוב החלטה או הקשר נוסף ל-stdout. הוראה מבקשת מהמודל לציית לכלל; hook מריץ קוד שבודק את הבקשה. אם הסקריפט דוחה פקודה, המודל לא יכול לעקוף את זה.",
          },
          {
            type: "list",
            items: [
              "חסימת פקודה כגון rm -rf, force push או כתיבה לתיקייה גנרטיבית",
              "סריקת בקשת כלי לחיפוש סודות לפני ביצועה",
              "הוספת רשומת ביקורת לכל קריאת כלי ותוצאתה",
              "הזרקת הנחיה נוספת למודל אחרי תוצאת כלי",
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "hg-1",
        title: "כתיבת hook של כלל דחייה",
        description:
          "צרו preToolUse hook שחוסם סוג אחד של פקודה מסוכנת.",
        steps: [
          "כתבו סקריפט שקורא את JSON של בקשת הכלי מ-stdin",
          "דחו כל פקודה שמתאימה לדפוס שבחרתם (למשל force push)",
          "רשמו אותו בהגדרות הסוכן ונסו את הפעולה החסומה",
        ],
        outcome: "hook שעוצר את הפקודה המסוכנת באופן מוכח אפילו כשהמודל מנסה.",
      },
    ],
  },
  {
    slug: "multi-agent-orchestration",
    num: 17,
    title: "אורכסטרציה של סוכנים מרובים: תבניות, Subagents ושרשרת סוכנים",
    summary:
      "נותנים לכל סוכן הקשר צר וחוזה ברור: תבניות אורכסטרציה, האצלה ל-subagents, ושרשרת מומחים מלאה מתכנון ועד pull request.",
    goals: [
      "לבחור את תבנית האורכסטרציה המתאימה למשימה",
      "להאציל ל-subagent עם חוזה בכתב ותוצאה צפויה",
      "להבחין בין סוכנים מקומיים, רקע וענן ולמסלול אישור שלהם",
      "לחבר שרשרת מומחים עם בלוקי מסירה (HANDOFF) מפורשים",
    ],
    level: "מתקדם",
    tools: "VS Code, Copilot CLI, github.com",
    sections: [
      {
        title: "הגישה של האורכסטרציה",
        blocks: [
          {
            type: "text",
            text: "עבודה רב-sוכנית פירושה מתן הקשר צר וחוזה ברור לכל סוכן. האורכסטרציה מחליטה מה להאציל, מתי לעצור, ומה אנוש חייב לאשר. כל מסירה מכפילה הנחות, ולכן החוזה - לא המודל - הוא מה שהופך שרשרת לאמינה.",
          },
          {
            type: "list",
            items: [
              "עבודה רב-sוכנית פירושה מתן הקשר צר וחוזה ברור לכל סוכן.",
              "האורכסטרציה מחליטה מה להאציל, מתי לעצור, ומה אנוש חייב לאשר.",
            ],
          },
        ],
      },
      {
        title: "תבניות",
        blocks: [
          {
            type: "table",
            headers: ["תבנית", "מתי משתמשים בה"],
            rows: [
              ["אורכסטרציה ופועלים", "פיצול משימה גדולה לתתי-משימות מוגדרות"],
              ["מיצוי מקבילי", "בדיקת כמה השערות בו-זמנית"],
              ["סקירה של מומחה", "החלת הסוקר C++ באופן בלתי-תלוי במממש"],
              ["הקשר מבודד", "שמירת סשן debugging ארוך מזיהום משימה חדשה"],
            ],
          },
        ],
      },
      {
        title: "Subagents",
        blocks: [
          {
            type: "list",
            items: [
              "ל-subagent יש חלון הקשר משלו והוראה צרה.",
              "סוכנים מותאמים מ-.github/agents/ יכולים לשמש כ-subagents.",
              "הגדירו את התוצאה הצפויה לפני ההאצלה: diff, טסט או ממצא.",
            ],
          },
          {
            type: "callout",
            calloutKind: "success",
            text: "האצלה טובה: \"תקן את argmax ב-src/postprocessing.cpp, הוסף טסט רגרסיה אחד ב-tests/test_postprocessing.cpp, והרץ ctest --preset debug --output-on-failure -R postprocessing_tests.\" זה עדיף על \"תקן את באג ה-C++\".",
          },
        ],
      },
      {
        title: "סוכנים מקומיים, ברקע ובענן",
        blocks: [
          {
            type: "list",
            items: [
              "מקומי: אינטראקטיבי, ב-IDE, הכי קל לבדיקה.",
              "רקע: רץ בזמן שאתם עובדים על משהו אחר.",
              "ענן: סוכן ה-coding של Copilot עובד בסבימת Actions ומחזיר pull request.",
            ],
          },
          {
            type: "table",
            headers: ["שאלה", "מה לשים עליו לב"],
            rows: [
              ["איפה הוא רץ?", "מקומי, רקע או ענן"],
              ["מה ההרשאות שלו?", "טווח כלים, טווחי tokens, גישה לרשת"],
              ["איך בודקים אותו?", "יומן סשן, pull request, agent trace"],
              ["מי מאשר?", "אנוש, תמיד"],
            ],
          },
        ],
      },
      {
        title: "Copilot CLI",
        blocks: [
          {
            type: "list",
            items: [
              "השתמשו ב-Copilot CLI לעבודה אינטראקטיבית ותכנותית.",
              "פקודות slash, הרשאות כלים, סוכנים מותאמים ו-skills חלים גם שם.",
              "שמרו על אותם קריטריוני קבלה כמו ב-IDE.",
            ],
          },
        ],
      },
      {
        title: "סוכן ה-coding של Copilot",
        blocks: [
          {
            type: "list",
            items: [
              "שייכו issue לסוכן ה-coding מה-IDE, מה-CLI או מ-github.com.",
              "הכינו את הסביבה שלו: מהדר, CMake, headers של Boost וכל מטמון מאושר.",
              "עברו על הערות הסקירה של ה-pull request. קראו את יומן הסשן לפני מיזוג.",
            ],
          },
        ],
      },
      {
        title: "דוגמה: צינור סוכנים",
        blocks: [
          {
            type: "text",
            text: "שרשרת אמינה נותנת לכל סוכן תפקיד אחד, חוזה קלט קבוע ויורש מוגדר. האורכסטר האנושי מתחיל את השרשרת ומאשר את התוצאה. כל סוכן מחזיר בלוק HANDOFF שמהווה את הקלט של הסוכן הבא.",
          },
          {
            type: "mermaid",
            code: `flowchart TD
    H[Human] --> O[cpp-orchestrator]
    O --> P[cpp-planner]
    P -->|plan| I[cpp-implementer]
    I -->|diff and build output| T[cpp-test-author]
    T -->|test and CTest output| R[cpp-reviewer]
    R -->|blocking finding| I
    R -->|no blocking findings| PR[pr-agent]
    PR -->|pull request| H`,
          },
          {
            type: "table",
            headers: ["סוכן", "קובץ", "כלים", "מייצר", "קורא לבא"],
            rows: [
              ["אורכסטרציה", "cpp-orchestrator.agent.md", "codebase, search, runSubagent", "שלבים מואצלים", "כל מומחה לפי הסדר"],
              ["מתכנן", "cpp-planner.agent.md", "codebase, search", "תכנון וקריטריוני קבלה", "cpp-implementer"],
              ["מממש", "cpp-implementer.agent.md", "codebase, search, edit", "diff התקנה מוגדר", "cpp-test-author"],
              ["כותב טסטים", "cpp-test-author.agent.md", "codebase, search, edit", "מקרה Boost.Test ממוקד", "cpp-reviewer"],
              ["סוקר", "cpp-reviewer.agent.md", "codebase, search", "ממצאים ופסיקה", "cpp-implementer או pr-agent"],
              ["סוכן PR", "pr-agent.agent.md", "codebase, search, shell", "pull request לאישור אנושי", "אנוש"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "מזהי כלים משתנים בין משטחים. בדקו את רפרנס הגדרת הסוכן המותאם של הלקוח שלכם לפני שמתבססים על שם.",
          },
        ],
      },
      {
        title: "פרופילים מלאים של סוכנים",
        blocks: [
          {
            type: "text",
            text: "כל מומחה שלהלה הוא קובץ סוכן מותאם מלא. שמרו אותם תחת .github/agents/ ותנו להארכסטטר לקראא להם לפי הסדר. להתמששו בלשוניות כדי לעוין בפרופילים.",
          },
          {
            type: "tabs",
            tabs: [
          { label: "cpp-orchestrator", code: "---\ndescription: Orchestrates the C++ agent chain by delegating to each specialist with runSubagent\ntools: [\"codebase\", \"search\", \"runSubagent\"]\n---\n\n# C++ orchestrator\n\nYou do not write code yourself. You call one specialist at a time and pass the\nprevious handoff block as the next agent's input.\n\n## Chain\n\n1. \\`cpp-planner\\` -> \\`cpp-implementer\\`\n2. \\`cpp-implementer\\` -> \\`cpp-test-author\\`\n3. \\`cpp-test-author\\` -> \\`cpp-reviewer\\`\n4. \\`cpp-reviewer\\` -> \\`cpp-implementer\\` on a blocking finding, else \\`pr-agent\\`\n5. \\`pr-agent\\` -> human\n\n## Rules\n\n- Call \\`runSubagent\\` once per step. Do not skip a step.\n- Pass the complete handoff block, not a summary.\n- A subagent uses the same model and tools as this session and cannot create\n  other subagents. Do not ask it to spawn the next specialist.\n- Stop and ask a human before the pull request is created or merged." },
          { label: "cpp-planner", code: "---\ndescription: Plans a scoped C++ change without editing files and hands off to the implementer\ntools: [\"codebase\", \"search\"]\n---\n\n# C++ planner\n\nYou plan. You do not edit files and you do not run mutating commands.\n\n## Procedure\n\n1. Restate the task and acceptance criteria.\n2. Read the public header before the implementation.\n3. Find the test that would prove the change.\n4. List the exact build and test commands from \\`CMakePresets.json\\`.\n5. Name open questions. Do not guess answers.\n\n## Output\n\nscope, file list, steps, checks, risks, open questions.\n\n## Handoff\n\nWhen the plan is complete, return this block verbatim so the orchestrator can\ninvoke \\`cpp-implementer\\`:\n\nHANDOFF TO cpp-implementer\ntask: <issue reference and one sentence>\nfiles: <exact paths>\nacceptance: <test name and expected result>\nchecks: <build and test commands>\nopen questions: <list or none>" },
          { label: "cpp-implementer", code: "---\ndescription: Implements one scoped C++ change and hands off to the test author\ntools: [\"codebase\", \"search\", \"edit\"]\n---\n\n# C++ implementer\n\nYou implement exactly one scoped change from a plan. You do not widen scope.\n\n## Procedure\n\n1. Read the handoff and the public header first.\n2. Change only the files named in the plan.\n3. Run the build command from the handoff.\n4. Run the named test command and paste the real output.\n5. Stop. Do not write new tests and do not open a pull request.\n\n## Output\n\nThe diff, the build result, the test output, and any deviation from the plan.\n\n## Handoff\n\nWhen the named test passes, return this block so the orchestrator can invoke\n\\`cpp-test-author\\`:\n\nHANDOFF TO cpp-test-author\ntask: <what changed and why>\nfiles: <changed production files>\nevidence: <build output and CTest output>\nbehavior to cover: <one boundary or failure path>\nnext checks: <full CTest command>" },
          { label: "cpp-test-author", code: "---\ndescription: Adds one focused Boost.Test case and hands off to the reviewer\ntools: [\"codebase\", \"search\", \"edit\"]\n---\n\n# C++ test author\n\nYou add one focused test. You do not change production code.\n\n## Procedure\n\n1. Read the changed header and the implementer handoff.\n2. Add one case under \\`tests/\\` using \\`BOOST_AUTO_TEST_SUITE\\` and\n   \\`BOOST_AUTO_TEST_CASE\\`.\n3. Cover one boundary or failure path, not a broad smoke check.\n4. If the test file is new, add it to the \\`edge_unit_tests\\` target.\n5. Run the full CTest set and paste the output.\n\n## Rules\n\n- Never delete, skip, or weaken an assertion.\n- Never edit production code to satisfy your test.\n- Do not add a test framework. Boost headers are already present.\n\n## Handoff\n\nReturn this block so the orchestrator can invoke \\`cpp-reviewer\\`:\n\nHANDOFF TO cpp-reviewer\ntask: <function under test>\ntest file: <path and case name>\nevidence: <full CTest output>\nrisk: <what could still be wrong in the production diff>" },
          { label: "cpp-reviewer", code: "---\ndescription: Reviews the full diff against the C++ checklist and routes it to the next agent\ntools: [\"codebase\", \"search\"]\n---\n\n# C++ reviewer\n\nYou review. You do not edit files and you do not open a pull request.\n\n## Procedure\n\n1. Read \\`docs/review-checklist.md\\` as the authority.\n2. Review the production diff and the new test together.\n3. Report blocking findings first with file and line.\n4. State clearly when validation evidence is missing.\n5. Never approve solely because tests pass.\n\n## Routing\n\n- Blocking finding: return the handoff to \\`cpp-implementer\\` with the finding\n  and the file and line. The chain restarts at implementation.\n- No blocking finding: return the handoff to \\`pr-agent\\`.\n\n## Handoff\n\nHANDOFF TO pr-agent\ntask: <issue reference>\nverdict: no blocking findings\nevidence: <build and full CTest output>\nchanges: <production files and test files>\nreview notes: <non-blocking suggestions>" },
          { label: "pr-agent", code: "---\ndescription: Prepares a pull request from verified changes and stops for human approval\ntools: [\"codebase\", \"search\", \"shell\"]\n---\n\n# Pull request agent\n\nYou prepare a pull request. You do not merge it and you do not approve it.\n\n## Procedure\n\n1. Confirm the reviewer verdict and attach the build and test evidence.\n2. Check that only the expected files changed and no secret was added.\n3. Write the title and body: what changed, why, how it was tested, and the\n   issue reference.\n4. Create the pull request only when a human has approved the diff.\n5. Report the pull request URL and the remaining human checks.\n\n## Rules\n\n- \\`shell\\` access requires approval for each command. Do not pre-approve it.\n- Your own approval never counts toward a required approval.\n- Workflows under \\`.github/workflows/\\` must be inspected before they run.\n\n## Handoff\n\nThe chain ends here. Return the pull request URL and the human approval checklist." },
            ],
          },
        ],
      },
      {
        title: "חוזה המסירה והשרשרת בפועל",
        blocks: [
          {
            type: "text",
            text: "כל מסירה בין סוכנים משתמשת באותה תבנית, כך שכל סוכן יודע בדיוק מה הקודם שלו צריך:",
          },
          {
            type: "code",
            lang: "markdown",
            code: `## HANDOFF
from: <agent name>
to: <next agent name>
task: <issue reference and one sentence>
files: <exact paths>
evidence: <build and CTest output, pasted verbatim>
acceptance: <test name and expected result>
risks: <known open questions>
next check: <exact command the next agent must run>`,
          },
          {
            type: "code",
            lang: "text",
            code: `You: Use cpp-planner for issue #1. Do not edit files.

cpp-planner: [HANDOFF TO cpp-implementer - files src/preprocessing.cpp and
tests/test_preprocessing.cpp, acceptance: NormalizesToUnitRange passes,
checks: cmake --preset debug and ctest --preset debug --output-on-failure]

You (orchestrator): runSubagent -> cpp-implementer with the full handoff block.

cpp-implementer: [diff in src/preprocessing.cpp, build passes,
preprocessing_tests passes, HANDOFF TO cpp-test-author with the boundary
case "constant input"]

You (orchestrator): runSubagent -> cpp-test-author with the full handoff block.

cpp-test-author: [added ConstantInputMapsToZero, full CTest output attached,
HANDOFF TO cpp-reviewer with the risk "padded zero slots"]

You (orchestrator): runSubagent -> cpp-reviewer with the full handoff block.

cpp-reviewer: [no blocking findings, non-blocking suggestion about naming,
HANDOFF TO pr-agent with build and CTest evidence]

You: review the diff yourself, then approve creating the pull request.
cpp-orchestrator: runSubagent -> pr-agent with the reviewer handoff.
pr-agent: [pull request URL and human approval checklist]`,
          },
          {
            type: "text",
            text: "הגדרת הסיום של השרשרת:",
          },
          {
            type: "list",
            items: [
              "כל סוכן קיבל את מסירת הקודם המלאה, לא סיכום.",
              "המממש לא כתב טסטים וכותב הטסטים לא ערך קוד ייצור.",
              "לסוקר לא היו כלי עריכה והוא נתב את התוצאה במפורש.",
              "ממצא חוסם החזיר את השרשרת למממש.",
              "לא נוצר pull request לפני אישור אנושי.",
              "פלט build ו-CTest מצורף בכל מסירה.",
            ],
          },
        ],
      },
      {
        title: "רפרנס: מיקום, שדות מסירה וסביבה",
        blocks: [
          {
            type: "table",
            headers: ["מיקום", "איך הוא מתחיל", "בודקים דרך", "אישור"],
            rows: [
              ["מקומי", "פקודה ב-IDE או CLI", "יומן סשן ו-diff", "אנוש בכל שלב"],
              ["רקע", "סשן מנותק ב-IDE", "יומן סשן אחרי סיום", "אנוש לפני מיזוג"],
              ["ענן", "issue שויך לסוכן ה-coding", "pull request ויומן סשן הסוכן", "סקירה אנושית ואישורים נדרשים"],
            ],
          },
          {
            type: "table",
            headers: ["שדה מסירה", "למה הוא נחוץ"],
            rows: [
              ["משימה או הפניה ל-issue", "שומר על הסוכן בתוך ההיקף שנקבע"],
              ["קריטריוני קבלה", "מגדיר מה זה מוגמר לפני תחילת העבודה"],
              ["ראיות מדויקות", "מציין headers, טסטים ופקודות לקריאה"],
              ["פקודת ולידציה", "הופכת את התוצאה לבדיקה"],
              ["פורמט פלט", "מצהיר מה להחזיר ומתי לדווח על ראיות חסרות"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "סביבה: הכינו את סביבת הסוכן בענן עם מהדר C++17, CMake ו-Headers של Boost. אף סוכן לא מאשר את הפלט של עצמו. אנוש תמיד מאשר.",
          },
        ],
      },
      {
        title: "פיתוח מונח-מפרט (Spec-Driven)",
        blocks: [
          {
            type: "text",
            text: "מפרט, תוכנית ומשימות מהווים את החוזה בין אנוש לסוכנים. בריפו הסדנה, גוף ה-issue הוא המפרט ופקודת התכנון מייצרת את רשימת המשימות.",
          },
          {
            type: "code",
            lang: "text",
            code: `Task: challenge the proposed fix for preprocessing_tests.
Evidence: docs/review-checklist.md, src/preprocessing.cpp, its header,
          tests/test_preprocessing.cpp, the failing CTest block.
Validation: cmake --build --preset debug and ctest --preset debug --output-on-failure
Output: at most three blocking findings, each with file and line.
Rules: do not edit, state clearly when evidence is missing.`,
          },
          {
            type: "ordered",
            items: [
              "בחרו תבנית שמתאימה למשימה.",
              "צרו הקשר צר ופלט צפוי ל-subagent.",
              "הכינו את סביבת הסוכן בענן לבניית C++.",
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "mao-1",
        title: "האצלת שתי חקירות לקריאה ב-subagents",
        description:
          "האצילו שתי חקירות מבודדות של טסט תקול, אחת לכל השערה, השוו את התוצאות והחליטו כאורכסטר. לא מתקנים כאן את הפגם.",
        steps: [
          "בחרו טסט תקול עם שתי סיבות סבירות (למשל סדר נרמול מול רוחב מספרים שלמים)",
          "כתבו חוזה האצלה אחד לכל השערה: לקריאה בלבד, הכרעה, שלוש ראיות, בדיקה אחת מפחזת, הפניות לקבצים בכל טענה",
          "הריצו את שני סשני ה-subagent בבידוד ורשמו אילו קבצים כל אחד קרא",
          "הריצו בעצמכם את הטסט התקול (ctest --preset debug --output-on-failure -R <suite>) ובחרו את ההשערה המובילה עם ראיות מצוטטות",
        ],
        outcome:
          "שתי פלטות subagent בפורמט הכרעה/ראיות/הפחה, והחלטת אורכסטר המצטטת נתיבי קבצים אמיתיים - ללא קובץ אחד שיערך ע\"י סוכן.",
      },
      {
        id: "mao-2",
        title: "הרצת סקירת C++ בלתי-תלויה",
        description:
          "השתמשו בפרופיל הסוקר של הריפו על שינוי קטן, בצעו ביקורת על טווח הכלים שלו ודרגו את הממצאים מול צ'קליסט הצוות.",
        steps: [
          "יצרו diff קטן שכבר שייך לכם (פחות מכמה קבצים)",
          "בדקו את .github/agents/cpp-reviewer.agent.md: ה-description מתאר את התפקיד, רשימת הכלים ללא כלי edit, והוא מצביע על docs/review-checklist.md",
          "בקשו מהסוקר לבדוק רק את ה-diff הנוכחי, עם קריטריוני הקבלה ופלט הלידול מצורפים",
          "דרגו כל ממצא כקבלה, דחייה בנימוק או צורך-בראיות - ואמתו לפחות אחד מול המקור האמיתי",
          "החילו רק ממצאים מקובלים, הריצו build וטסטים מחדש והשאירו את האישור הסופי עם אנוש",
        ],
        outcome:
          "פלט סקירה עם הפניות לקובץ ולשורה, רישום דירוג לכל ממצא, ו-diff סופי שאושר ע\"י אנוש.",
      },
    ],
  },
  {
    slug: "delivery-and-review",
    num: 18,
    title: "אספקה וסקירה: מעבדת ה-Argmax עם שני סוכנים",
    summary:
      "סיפור אספקה מלא: סוכן coding מתקן את הפגם, subagent מוסיף את הטסט הרגרסיה, סוקר בלתי-תלוי פוסק על ה-diff, ואנוש מאשר עם ראיות.",
    goals: [
      "להניע זרימת תיקון-ובדיקה דו-סוכנית לפי פגם אחד",
      "לאסוף ראיות אספקה: פלט סוכן, הערות סקירה, יומן סשן, diff סופי, סיכום טסטים",
      "להפריד בין ממצאים חוסמים להצעות לא-חוסמות",
      "לאשר diff סופי רק עם ראיות מצורפות",
    ],
    level: "בינוני",
    tools: "VS Code, Copilot coding agent, Copilot CLI",
    sections: [
      {
        title: "על המעבדה",
        blocks: [
          {
            type: "text",
            text: "פגם ה-argmax מוגדר ע\"י טסט תקול וזרימת עבודה דו-סוכנית. ראיות האספקה מראות מה כל עובד הציע ומה אנוש אישר.",
          },
          {
            type: "list",
            items: [
              "argmax מתחיל את החיפוש באינדקס 1.",
              "ציון גבוה ביותר ב-Class 0 מתעלם ממנו, ולכן PostprocessingTest.ArgmaxIncludesFirstClass נכשל.",
            ],
          },
        ],
      },
      {
        title: "זרימת האספקה",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
    IS["Issue #3"] --> O["Human orchestrator"]
    O --> A["Agent A: coding agent fixes argmax"]
    O --> B["Agent B: subagent adds class 0 regression test"]
    A --> R["cpp-reviewer: independent review"]
    B --> R
    R -->|findings| O
    O -->|revise| A
    R -->|no blocking findings| V["Full CTest and benchmark"]
    V --> H["Human approves the final diff"]`,
          },
        ],
      },
      {
        title: "רפרנס ראיות אספקה",
        blocks: [
          {
            type: "table",
            headers: ["ארטיפקט", "מאיפה הוא מגיע", "למה לשמור אותו"],
            rows: [
              ["Issue #3", "Issues של הריפו", "המפרט של המשימה"],
              ["פלט סוכן", "Pull request של סוכן ה-coding או תוצאת subagent", "מה כל עובד הציע"],
              ["הערות סקירה", "צ'קליסט של .github/agents/cpp-reviewer.agent.md", "ממצאים בלתי-תלויים"],
              ["יומן סשן או trace", "הרצת הסוכן", "מראה מה הסוכן באמת עשה"],
              ["Diff סופי", "ענף", "השינוי שאנוש מאשר"],
              ["סיכום טסטים ו benchmark", "CTest ו-edge_benchmark", "ראיות התנהגות"],
            ],
          },
          {
            type: "list",
            items: [
              "בדקו בעלות, גבולות, רוחב מספרים ויציבות API לפני אישור.",
              "אל תשנו את ה-preprocessing במעבדה זו ואל תחלישו את הטסט הקיים.",
              "התייחסו לשומר הקלט-הריק כחלק מהחוזה.",
            ],
          },
          {
            type: "code",
            lang: "sh",
            code: `ctest --preset debug --output-on-failure
./build/debug/edge_benchmark data/valid.json 2000`,
          },
        ],
      },
      {
        title: "דוגמה: סקירה בלתי-תלויה",
        blocks: [
          {
            type: "code",
            lang: "text",
            code: `Reviewer: cpp-reviewer agent, read only tools
Diff: src/postprocessing.cpp, tests/test_postprocessing.cpp

Blocking:
  1. src/postprocessing.cpp:14 - index without a bounds check.

Non-blocking:
  1. tests/test_postprocessing.cpp:12 - add a constant-input case.

Evidence:
  cmake --build --preset debug -> pass
  ctest --preset debug --output-on-failure -> 3/3 pass

Verdict: human approves after the blocking finding is addressed.`,
          },
        ],
      },
    ],
    tasks: [
      {
        id: "dar-1",
        title: "תיקון פגם ה-argmax בזרימת עבודה דו-סוכנית",
        description:
          "תנו לסוכן אחד לתקן את הפגם ולשני להוסיף את טסט הרגרסיה של Class 0, ואז אספו את כל ראיות האספקה לפני אישור אנושי.",
        steps: [
          "אמתו ש-PostprocessingTest.ArgmaxIncludesFirstClass נכשל עם ctest --preset debug --output-on-failure",
          "האצילו את התיקון לסוכן אחד ואת הטסט הרגרסיה ל-subagent אחר, כל אחד עם חוזה מפורש",
          "הריצו את ה-cpp-reviewer העצמאי על ה-diff המשולב",
          "צרפו את יומן הסשן, הערות הסקירה, ה-diff הסופי ופלט הטסטים ל-issue לפני האישור",
        ],
        outcome:
          "חבילת טסטים ירוקה, סקירה בלתי-תלויה ללא ממצאים חוסמים, וראיות אספקה מצורפות ל-issue.",
      },
    ],
  },
  {
    slug: "setup-install-tools",
    num: 19,
    title: "הכנה 1: התקנת סביבת הפיתוח",
    summary:
      "התקנת סביבת הכלים המשמשת בכל המעבדות: Git, מהדר C++17, CMake, headers של Boost.Test והרחבות VS Code.",
    goals: [
      "להתקין את Git ואת GitHub CLI",
      "להתקין מהדר C++17, CMake 3.20+ ו-Headers של Boost.Test",
      "להתקין את הרחבות VS Code שהמעבדות מסתמכות עליהן",
      "לאמת את הסביבה באמצעות preset-ים של הריפו",
    ],
    level: "מתחילים",
    tools: "טרמינל, VS Code, מנהלי חבילות",
    sections: [
      {
        title: "על המדריך",
        blocks: [
          {
            type: "text",
            text: "התקנת סביבת הכלים המשמשת בכל המעבדות. תצורת ה-CMake אינה מורידה דבר: פרויקט ה-C++ משתמש ב-Boost.Test במצב header-only ואינו זקוק לבנאי מודל או לחבילת רשת בזמן בנייה.",
          },
        ],
      },
      {
        title: "1. התקנת Git ו-GitHub CLI",
        blocks: [
          {
            type: "list",
            items: [
              "Git נדרש ל-ענפים, issues ו-pull requests.",
              "GitHub CLI (gh) אופציונלי אך שימושי לקריאת issues כהקשר לסוכן.",
            ],
          },
          {
            type: "code",
            lang: "sh",
            code: `# macOS
brew install git gh

# Linux
sudo apt install git gh

# Windows: install Git for Windows (https://git-scm.com/download/win)
# and GitHub CLI (https://cli.github.com/).`,
          },
        ],
      },
      {
        title: "2. התקנת מהדר C++17 ו-CMake",
        blocks: [
          {
            type: "text",
            text: "נדרש מהדר C++17, CMake 3.20 ומעלה ו-CTest. המעבדות מניחות Windows 11 עם MSVC בכיתה, אך הריפו גם נבנה על macOS ו-Linux.",
          },
          {
            type: "code",
            lang: "sh",
            code: `# macOS
xcode-select --install
brew install cmake boost

# Linux
sudo apt install build-essential cmake libboost-dev

# Windows: install Visual Studio 2022 with the "Desktop development with
# C++" workload and CMake, then install Boost headers from an approved
# internal package or vcpkg mirror.`,
          },
        ],
      },
      {
        title: "3. התקנת Headers של Boost.Test",
        blocks: [
          {
            type: "text",
            text: "הטסטים משתמשים ב-boost/test/unit_test.hpp וב-boost/test/included/unit_test.hpp. נדרש Boost 1.70 ומעלה. Headers לבדם מספיקים; אין צורך בשלב קישור של ספרייה.",
          },
          {
            type: "code",
            lang: "bash",
            code: `# Verify Boost is discoverable
cmake --preset debug`,
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "אם Boost נמצא במיקום לא סטנדרטי, בצעו configure עם -DBOOST_ROOT=/path/to/boost.",
          },
        ],
      },
      {
        title: "4. התקנת הרחבות VS Code",
        blocks: [
          {
            type: "table",
            headers: ["הרחבה", "מטרה"],
            rows: [
              ["GitHub Copilot", "השלמות וצ'אט בעורך"],
              ["GitHub Copilot Chat", "חלון הצ'אט, סוכנים ו-prompt files"],
              ["C/C++", "IntelliSense, ניווט ו-debugging"],
              ["CMake Tools", "configure, build והרצת CTest מהעורך"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "מדיניות ארגונית: התקינו רק הרחבות ותכונות שאושרו לסביבה שלכם. Copilot חייב להיות מופעל ע\"י הארגון לפני הסדנה.",
          },
        ],
      },
      {
        title: "רפרנס סביבת הכלים",
        blocks: [
          {
            type: "table",
            headers: ["רכיב", "מינימום", "אימות עם", "הערה"],
            rows: [
              ["Git", "מהדורה נוכחית", "git --version", "זרימת ענפים ו-issues"],
              ["GitHub CLI", "מהדורה נוכחית", "gh --version", "הקשר issues אופציונלי לסוכנים"],
              ["מהדר C++", "C++17", "cmake --preset debug", "MSVC, GCC או Clang"],
              ["CMake ו-CTest", "3.20", "cmake --version", "preset-ים מניעים כל שער"],
              ["Headers של Boost.Test", "1.70", "שלב ה-configure", "header only, ללא שלב קישור"],
              ["הרחבות VS Code", "רשומות למעלה", "תצוגת ההרחבות", "נדרש אישור מדיניות"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "הפרשי פלטפורמות: Windows משתמש ב-workload ה-C++ של Visual Studio 2022 ובחבילת Boost מאושרת או מראת vcpkg. macOS ו-Linux מתקינים headers של Boost דרך מנהל החבילות. לעולם אל תתקינו הרחבה או תכונת תצוגה מוקדמת שלא אושרה על ידי המדיניות.",
          },
        ],
      },
      {
        title: "כלים בשימוש ופלט לדוגמה",
        blocks: [
          {
            type: "code",
            lang: "text",
            code: `$ cmake --version
cmake version 3.25.1

$ g++ --version | head -1
g++ (Debian 12.2.0-14+deb12u1) 12.2.0

$ echo '#include <boost/test/unit_test.hpp>' | g++ -x c++ -std=c++17 -fsyntax-only -
(no output means Boost headers are discoverable)

$ cmake --preset debug
-- Configuring done
-- Generating done`,
          },
        ],
      },
    ],
    tasks: [
      {
        id: "sit-1",
        title: "אימות סביבת הכלים מקצה לקצה",
        description:
          "התקינו את הסביבה ואמתו אותה מול הריפו: configure, בדיקת גילוי של Boost ורישום הגרסאות.",
        steps: [
          "התקינו Git, מהדר C++17, CMake ו-Headers של Boost.Test לפי הפלטפורמה",
          "הריצו cmake --preset debug וודאו שה-configure מסתיים ללא הורדות",
          "רשמו בפתקכם את git --version, cmake --version וגרסת המהדר",
        ],
        outcome: "סביבת כלים עובדת עם גרסאות מתועדות ו-configure מושלם ללא רשת.",
      },
    ],
  },
  {
    slug: "setup-configure-copilot",
    num: 20,
    title: "הכנה 2: הגדרת GitHub Copilot",
    summary:
      "חיבור Copilot ל-VS Code, אישור הזכאות שלכם וסקירת הנחיות הריפו ובקרות הארגון החלים על המעבדות.",
    goals: [
      "להתחבר ל-Copilot ולאשר מושב פעיל",
      "להכיר כל משטח Copilot המשמש במעבדות",
      "לסקור את קבצי ההתאמה אישית של הריפו לפני כל שינוי",
      "להתקין CLI ו-MCP רק כשאושרו",
    ],
    level: "מתחילים",
    tools: "VS Code, חשבון GitHub, דפדפן",
    sections: [
      {
        title: "1. התחברות ל-Copilot",
        blocks: [
          {
            type: "ordered",
            items: [
              "פתחו את VS Code.",
              "בחרו בסמל Copilot בפס הפעילות ובחרו ב-Sign in.",
              "השלימו את האימות עם חשבון GitHub מאושר.",
              "ודאו שפריט המצב של Copilot מציג את חשבונכם ומושב פעיל.",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "מושבים וזכאויות: למושבי Business ו-Enterprise יש תכונות ובקרות מדיניות שונות. המנהל שלכם מחליט אילו מודלים, תכונות תצוגה מוקדמת ושרתי MCP מופעלים.",
          },
        ],
      },
      {
        title: "2. אישור משטחי Copilot",
        blocks: [
          {
            type: "table",
            headers: ["משטח", "איפה", "בשימוש במעבדות"],
            rows: [
              ["השלמות בשורה", "העורך", "קבלה, קבלה חלקית והנחיית הצעות C++"],
              ["הצעות עריכה הבאות", "העורך", "עריכות המשך קטנות ב-Headers ובמקורות"],
              ["חלון צ'אט", "סרגל צד", "הקשר, פקודות slash, checkpoints"],
              ["Ask, Edit, Agent, Plan", "מצבי צ'אט", "מיצוי, עריכות, עבודה רב-שלבית ותכנון"],
              ["Copilot CLI", "טרמינל", "שימוש תכנותי וסקריפטים, אם אושר"],
              ["סוכן ה-coding של Copilot", "github.com", "האצלה מ-issue ל-pull request ב-Lab 3"],
            ],
          },
        ],
      },
      {
        title: "3. סקירת הנחיות הריפו",
        blocks: [
          {
            type: "text",
            text: "GitHub Copilot תומך בכמה דרכים להנחיית ההתנהגות שלו. הטבלה מפרטת כל אפשרות, איפה היא חיה והאם הסדנה הזו משתמשת בה.",
          },
          {
            type: "table",
            headers: ["אפשרות", "איפה היא חיה", "מטרה", "בריפו הזה"],
            rows: [
              ["הנחיות מותאמות, רמת ריפו", "AGENTS.md", "פקודות build ו-test, כללי C++ שערי ולידציה", "כן"],
              ["הנחיות מותאמות, רמת ריפו", ".github/copilot-instructions.md", "הנחיית Copilot ברמת הריפו", "כן"],
              ["הנחיות מותאמות, לפי נתיב", ".github/instructions/*.instructions.md", "כללים לתחום קבצי C++ ו-CMake", "כן"],
              ["הנחיות אישיות או ארגוניות", "הגדרות חשבון או ארגון", "העדפות שנעות אחרי משתמש או חלות על ריפ", "לא"],
              ["Prompt files", ".github/prompts/*.prompt.md", "תבניות תכנון, סקירה וטסטים לשימוש חוזר", "כן"],
              ["סוכנים מותאמים", ".github/agents/*.agent.md", "פרסונות מומחה עם טווח כלים צר", "כן"],
              ["Agent skills", ".github/skills/<skill-name>/SKILL.md", "נהלי צוות ש-Copilot טוען כשרלוונטי", "כן"],
              ["Hooks", ".github/hooks/*.json", "פקודות shell שרצות באירועי מחזור חיי סוכן", "לא"],
              ["שרתי MCP", "mcp.json או הגדרות MCP של הריפו", "חיבורים לכלים ולמקורות מידה חיצוניים", "Lab 2"],
              ["Subagents", "תהליך ריצה, ללא קובץ", "עבודה מואצלת מבודד שסוכן מתחיל", "Lab 3"],
              ["Copilot connectors", "הגדרות חשבון או ארגון", "הקשר פרויקט משירותים חיצוניים מחוברים", "לא"],
              ["Copilot memory", "הגדרות אישיות ושל ריפו ב-GitHub", "עובדות והעדפות שנשמרות בין סשנים", "לא"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "אל תשנו את הקבצים האלה עדיין. קראו אותם עכשיו - Lab 1 מבקש ממכם לייטב אותם. שינוי מראש מוחק את ההשוואה לפני/אחרי.",
          },
        ],
      },
      {
        title: "4. אופציונלי: Copilot CLI ו-MCP",
        blocks: [
          {
            type: "list",
            items: [
              "התקינו את Copilot CLI רק אם הוא ברשימת התוכנות המאושרת.",
              "שרתי MCP שמשמשים ב-Lab 2 חייבים להגיע מרשימת allowlist של הארגון.",
              "השתמשו בהיקפי קריאה בלבד ככל שניתן. אל תדביקו tokens ל-prompt-ים או לקבצים.",
            ],
          },
        ],
      },
      {
        title: "רפרנס קבצי התאמה אישית",
        blocks: [
          {
            type: "table",
            headers: ["קובץ", "סיומת", "היקף", "נטען"],
            rows: [
              ["הנחיות ריפו", "copilot-instructions.md", "כל הריפו", "תמיד"],
              ["הנחיות נתיב", "*.instructions.md", "globs של applyTo", "כשקובץ תואם נמצא בהקשר"],
              ["כללים לסוכנים", "AGENTS.md", "כל סוכן קוד", "תמיד"],
              ["Prompt file", "*.prompt.md", "אינטראקציה אחת שנקראה", "לפי דרישה"],
              ["סוכן מותאם", "*.agent.md", "תפקיד מומחה אחד", "כשנבחר"],
              ["Skill", "SKILL.md", "נהל ארוז אחד", "כשהתיאור מתאים"],
            ],
          },
          {
            type: "code",
            lang: "yaml",
            code: `---
applyTo: "**/*.cpp, **/*.hpp"
---`,
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "קבצי הריפו חיים תחת .github/ וניתנים לסקירה ב-pull request. לא לכל משטחי Copilot יש קריאה לכל סוגי הקבצים - בדקו את customization cheat sheet לפני התבססות.",
          },
        ],
      },
      {
        title: "דוגמה: הנחיות ריפו",
        blocks: [
          {
            type: "code",
            lang: "markdown",
            code: `# Repository instructions

- Configure, build, and test with the presets in \`CMakePresets.json\`.
- Boost.Test is header only. Do not add a test framework.
- Do not add network downloads to CMake.
- Copilot output is a proposal. A human reviews every diff.
- Keep prose in ASCII hyphens.`,
          },
        ],
      },
    ],
    tasks: [
      {
        id: "scc-1",
        title: "מיפוי שכבת ההתאמה האישית של ה-Copilot שלכם",
        description:
          "קראו כל קובץ התאמה אישית בריפו ורשמו אילו משטחים שלו מפעיל.",
        steps: [
          "=listו את קבצי ההנחיות, ה-prompts, הסוכנים וה-skills בריפו",
          "התחברו ל-VS Code ואשרו את המושב ואת המשטחים המופעלים",
          "רשמו אילו אפשרויות מופעלות ע\"י המדיניות ואילו אינן זמינות",
        ],
        outcome: "מלאי בכתב של שכבת ההתאמה האישית ובקרות המדיניות שחלות עליכם.",
      },
    ],
  },
  {
    slug: "setup-verify-environment",
    num: 21,
    title: "הכנה 3: אימות הסביבה",
    summary:
      "שכפול הריפו, בנייה ורישום התנהגות הבסיס - הבדיקה שמכיחה שכל כשל מאוחר יותר נובע מהשינויים שלכם ולא מסביבת עבודה שבורה.",
    goals: [
      "לשכפל את ריפו הסדנה דרך זרימת ה-Git המאושרת",
      "לבצע configure, build ולהריץ את בסיס ה-CTest",
      "להריץ את ה-CLI ואת ה-benchmark ולצפות בדחיית הקלט הלא-תקין",
      "לתעד את ראיות הבסיס למעבדות הבאות",
    ],
    level: "מתחילים",
    tools: "טרמינל, CMake, CTest, VS Code",
    sections: [
      {
        title: "1. שכפול הריפו",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
    A["Clone on a lab branch"] --> B["Configure and build debug"]
    B --> C["Run CTest"]
    C -->|"model_tests green, two seeded failures"| D["Record baseline"]
    C -->|"unexpected result"| E["Fix the environment before lab work"]`,
          },
          {
            type: "code",
            lang: "sh",
            code: `git clone https://github.com/nirgeier/Copilot-Cpp-Workshop.git
cd Copilot-Cpp-Workshop
git checkout -b lab/my-name`,
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "זרימת Git מאושרת: השתמשו בתהליך ה-Git של הארגון שלכם אם נדרש שכפול דרך פרוקסי או מראה. אל תחליפו ריפו חיצוני אקראי בחומר הסדנה.",
          },
        ],
      },
      {
        title: "2. configure ובנייה",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `cmake --preset debug
cmake --build --preset debug`,
          },
          {
            type: "text",
            text: "compile_commands.json נוצר ב-build/debug/. הפנו את הרחבת C/C++ של VS Code אליו כך ש-Copilot יראה את אותם הפלאגים שהמהדר משתמש בהם.",
          },
        ],
      },
      {
        title: "3. הרצת הטסטים",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `ctest --preset debug --output-on-failure`,
          },
          {
            type: "table",
            headers: ["רשומת CTest", "צפוי בשכפול נקי"],
            rows: [
              ["model_tests", "עובר"],
              ["preprocessing_tests", "נכשל ב-NormalizesToUnitRange"],
              ["postprocessing_tests", "נכשל ב-ArgmaxIncludesFirstClass"],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "No tests were found זה כשל. CTest חייב לגלות את שלוש הרשומות. אם הוא מדווח על אפס טסטים, עצרו ותקנו את שלב ה-configure לפני שתמשיכו.",
          },
        ],
      },
      {
        title: "4. הרצת ה-CLI ואת ה-benchmark",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `./build/debug/edge_inference_cli data/valid.json
./build/debug/edge_inference_cli data/invalid.json
./build/debug/edge_benchmark data/valid.json 500`,
          },
          {
            type: "list",
            items: [
              "הדוגמה התקינה מדפיסה שלוש מחלקות בסדר ביטחון.",
              "הדוגמה הלא-תקינה מכילה 1e309 ועליה להידחות עם שגיאה וקוד יציאה שונה מאפס.",
              "ה-benchmark מדפיס p50_ms ו-p95_ms.",
            ],
          },
        ],
      },
      {
        title: "5. בדיקת sanitizers אופציונלית",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `cmake --preset sanitizers
cmake --build --preset sanitizers
ctest --preset sanitizers --output-on-failure`,
          },
          {
            type: "text",
            text: "אותם שני טסטים נכשלים גם תחת sanitizers. אין אמור להופיע דוח sanitizer.",
          },
        ],
      },
      {
        title: "רפרנס פקודות הולידציה",
        blocks: [
          {
            type: "table",
            headers: ["פקודה", "Preset", "בסיס צפוי"],
            rows: [
              ["cmake --preset debug", "debug", "ה-configure מצליח, compile_commands.json נוצר"],
              ["cmake --build --preset debug", "debug", "הבנייה מצליחה"],
              ["ctest --preset debug --output-on-failure", "debug", "model_tests עובר, שני טסטים זרועים נכשלים"],
              ["cmake --preset sanitizers", "sanitizers", "ה-configure מצליח היכן ש-sanitizers קיימים"],
              ["ctest --preset sanitizers --output-on-failure", "sanitizers", "אותם שני כשלים, ללא דוח sanitizer"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "ראיות לשמור: רשמו את גרסאות המהדר ו-CMake, את שורת הסיכום של CTest, את שגיאת הקלט הלא-תקין ואת פלט ה-benchmark. הדביקו את הפלטים המדויקים האלה לצ'אט בהמשך במקום לתאר אותם.",
          },
        ],
      },
      {
        title: "6. תעדו את הבסיס שלכם - פלט צפוי",
        blocks: [
          {
            type: "code",
            lang: "text",
            code: `$ ctest --preset debug --output-on-failure
1/3 Test #1: preprocessing_tests ..........***Failed
  error: check std::fabs(*bounds.first - 0.0f) < 1e-5f has failed
2/3 Test #2: postprocessing_tests .........***Failed
  error: check best.label == 0u has failed [1 != 0]
3/3 Test #3: model_tests ...................   Passed

33% tests passed, 2 tests failed out of 3`,
          },
          {
            type: "text",
            text: "זהו הבסיס הצפוי. שכפול נקי נבנה, ושני הכשלים הם נקודות הפתיחה למשימות ה-debugging והסקירה.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "sve-1",
        title: "בנייה ואימות של ריפו הפתיחה",
        description:
          "ציימו בסיס לפני שבודשים מ-Copilot לשנות דבר: configure, בנייה, הרצת טסטים ו-CLI ורישום מצב הפתיחה המדויק.",
        steps: [
          "הכינו ענף (git switch -c tasks/baseline) עם עץ עבודה נקי",
          "הריצו cmake --preset debug, cmake --build --preset debug ותפסו את הפלט המלא",
          "הריצו ctest --preset debug --output-on-failure והגדירו בשמם את שני הכשלים הזרועים",
          "הריצו את ה-CLI על data/valid.json ו-data/invalid.json ואת ה-benchmark על 500 דגימות",
          "הריצו את preset ה-sanitizers אם זמין, או ציינו במפורש שהוא אינו זמין",
        ],
        outcome:
          "בסיס מתועד: בניית debug נקייה, model_tests ירוק, שתי החבילות הזרועות אדומות, ופלט CLI ו-benchmark מצורף.",
        solution: `cmake --preset debug
cmake --build --preset debug
ctest --preset debug --output-on-failure
./build/debug/edge_inference_cli data/valid.json
./build/debug/edge_inference_cli data/invalid.json
./build/debug/edge_benchmark data/valid.json 500

הסיכום הצפוי: model_tests עובר, preprocessing_tests ו-postprocessing_tests
נכשלים. הבסיס הוא בניית debug נקייה עם model_tests ירוק ושתי החבילות
הזרועות אדומות. שמרו את הפלט הגולמי, תעדו את מצב ה-sanitizers כבוצע או
לא זמין, ואל תשנו אף קובץ מקור. אם שתי החבילות הזרועות עוברות, השכפול
לא היה נקי.`,
      },
    ],
  },
  {
    slug: "setup-container",
    num: 22,
    title: "הכנה 4: שימוש בקונטיינר הסדנה",
    summary:
      "תמונת הקונטיינר אורזת את סביבת ה-C++, headers של Boost.Test, סביבת MkDocs מקובצת ואת GitHub Copilot CLI - ללא התקנות מקומיות.",
    goals: [
      "להכיר את תכולת תמונת הסדנה ולהבין שהיא אינה מכילה סודות",
      "למשוך או לבנות את התמונה ולהריץ אותה עם checkout מורכב",
      "להריץ את שערי הולידציה ולהתחבר ל-Copilot CLI בתוך הקונטיינר",
      "לבנות או להגיש את אתר הסדנה מהקונטיינר",
    ],
    level: "מתחילים",
    tools: "Docker, GitHub Container Registry, Copilot CLI",
    sections: [
      {
        title: "1. מה יש בתמונה",
        blocks: [
          {
            type: "table",
            headers: ["רכיב", "גרסה או מקור", "משמש ל"],
            rows: [
              ["תמונת בסיס", "mirror.gcr.io/library/node:22-bookworm", "Node 22 ל-Copilot CLI"],
              ["מהדר", "GNU C++ מ-build-essential", "בניית C++17"],
              ["CMake ו-CTest", "חבילת Debian bookworm, 3.25 ומעלה", "preset-ים וטסטים"],
              ["Headers של Boost", "libboost-test-dev, 1.74 ומעלה", "Boost.Test ב-header-only"],
              ["Python ו-MkDocs", "סביבת Python 3 מ-mkdocs/requirements.txt", "בנייה והגשת האתר"],
              ["GitHub Copilot CLI", "@github/copilot מ-npm", "מעבדות טרמינל"],
              ["ארגזי Git ו-GitHub", "git, jq, curl", "משימות ריפו ו-API"],
              ["פקודות עזר", "workshop-verify, workshop-site", "ולידציה שחזרה על עצמה"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "שום סוד אפוי בתמונה: היא אינה מכילה token של Copilot, אין בה credentials ולא בנאי מודל. כל משתתף מתחבר ל-Copilot CLI בזמן ריצה.",
          },
        ],
      },
      {
        title: "2. קבלת התמונה",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `docker pull ghcr.io/nirgeier/copilot-cpp-workshop:latest

# If the package is private, authenticate first:
echo "$(gh auth token)" | docker login ghcr.io -u nirgeier --password-stdin

# Or build locally from the repository root:
docker build -t copilot-cpp-workshop -f Dockerfile .`,
          },
          {
            type: "text",
            text: "תמונת הבסיס מגיעה מראת registry. אם לסביבה שלכם יש גישה ישירה ל-Docker Hub, ניתן לשנות את שורת ה-FROM ל-תמונת node:22-bookworm הרשמית. זמן הבנייה תלוי ברשת ובמכונה: התמונה מורידה חבילות apt, גלגלי Python מקובצים ואת חבילת ה-npm של Copilot CLI פעם אחת, ואז הכל רץ אופליין.",
          },
        ],
      },
      {
        title: "3. ריצה עם ה-checkout שלכם",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `docker run --rm -it \\
  -v "$PWD":/work \\
  -p 8000:8000 \\
  copilot-cpp-workshop`,
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "עבדו על ענף: צרו ענף מעבדה לפני ההתחלה, למשל git switch -c labs/your-name. Copilot עשוי לערוך קבצים בתיקייה המורכבת.",
          },
        ],
      },
      {
        title: "4. ריצה עם הבסיס האפוי",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `docker run --rm -it -p 8000:8000 copilot-cpp-workshop`,
          },
          {
            type: "text",
            text: "אם אינכם מרכיבים checkout, התמונה מתחילה עם עותק בסיס של הריפו ב-/work. כל שינוי במצב זה נמחק ביציאת הקונטיינר אלא אם תתעדפו אותו לנפח. השתמשו בצורת ההרכבה לעבודה אמיתית במעבדות.",
          },
        ],
      },
      {
        title: "5. הרצת שערי הולידציה",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `workshop-verify                      # configure, build, run CTest
WORKSHOP_SANITIZERS=1 workshop-verify  # add a time-capped sanitizer run

# or run the commands directly:
cmake --preset debug
cmake --build --preset debug
ctest --preset debug --output-on-failure`,
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "שני כשלים צפויים: preprocessing_tests ו-postprocessing_tests נכשלים בשכפול נקי. model_tests עובר. משימות מייחדות את הפגמים האלה; אל תתקנו אותם במשימות לא קשורות.",
          },
        ],
      },
      {
        title: "6. התחברות ל-Copilot CLI",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `copilot`,
          },
          {
            type: "list",
            items: [
              "אשרו שאתם סומכים על /work עבור הסשן הזה בלבד.",
              "אם יתבקשו, הריצו /login ועקבו אחר זרימת קוד המכשיר.",
              "השתמשו ב-@CMakePresets.json לצירוף קובץ, במצב plan לתכנון וב-/review לסקירת diff.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "הגנו על האסימונים שלכם: לעולם אל תעתיקו token לקובץ מעבדה, ל-prompt או ל-diff שמתועד. אל תאפו token אישי לתוך התמונה.",
          },
        ],
      },
      {
        title: "7. בנייה או הגשת האתר",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `workshop-site build
workshop-site serve`,
          },
          {
            type: "text",
            text: "פקודת ה-serve נקשרת ל-0.0.0.0:8000 בתוך הקונטיינר. עם -p 8000:8000 פתחו http://localhost:8000/Copilot-Cpp-Workshop/ בדפדפן. כדי לבנות מחדש את mkdocs.yml שנוצר מהקטעים שלו, הריצו ./init_site.sh --no-serve על checkout של המחשב ואז בניו מחדש את התמונה.",
          },
        ],
      },
      {
        title: "רפרנס הנעת קונטיינר",
        blocks: [
          {
            type: "table",
            headers: ["אפשרות", "נדרש", "אפקט"],
            rows: [
              ["--rm", "מומלץ", "מסיר את הקונטיינר ביציאה"],
              ["-it", "אינטראקטיבי", "שומר סשן טרמינל פתוח"],
              ["-v \"$PWD\":/work", "לעבודת מעבדות", "מרכיב את ה-checkout למחשב לעריכות קבועות"],
              ["-p 8000:8000", "לשימוש באתר", "מפה את פורט שרת ה-MkDocs"],
              ["--user \"$(id -u):$(id -g)\"", " רק כש-UID לא תואם", "מונע שגיאות הרשאות על קבצים מורכבים"],
            ],
          },
          {
            type: "table",
            headers: ["פקודה או משתנה", "מטרה"],
            rows: [
              ["workshop-verify", "configure, בנייה והרצת CTest"],
              ["WORKSHOP_SANITIZERS=1", "הוספת ריצת sanitizer מוגבלת זמן"],
              ["workshop-site build", "בניית אתר MkDocs"],
              ["workshop-site serve", "הגשה על 0.0.0.0:8000"],
              ["copilot", "הפעלת Copilot CLI והתחברות"],
            ],
          },
        ],
      },
      {
        title: "8. פתרון תקלות",
        blocks: [
          {
            type: "table",
            headers: ["סימפטום", "סיבה", "תיקון"],
            rows: [
              ["Permission denied על קבצים מורכבים", "ה-UID של המחשב שונה מ-UID 1001 של הקונטיינר", "הוסיפו --user \"$(id -u):$(id -g)\" ל-docker run"],
              ["detected dubious ownership מ-git", "בעל הריפו המורכב שונה", "התמונה סומכת על /work; נתיבים אחרים דורשים git config --global --add safe.directory <path>"],
              ["פורט 8000 תפוס", "שרת אחר רץ", "מפו פורט אחר, למשל -p 8010:8000"],
              ["משיכת תמונה נכשלת בשגיאת אימות Docker Hub", "בעיית אימות registry", "השתמשו במראה שבשורת ה-FROM, כפי ש-Dockerfile עושה"],
              ["ריצת טסט sanitizer נתקעת", "סביבת sanitizer איטית או לא נתמכת", "השתמשו ב-WORKSHOP_SANITIZERS=1 שמגביל את הריצה ל-120 שניות"],
              ["Copilot CLI אומר ש-Node ישן מדי", "Node במערכת מתחת ל-22", "השתמשו בתמונה הזו; היא מבוססת Node 22"],
            ],
          },
        ],
      },
      {
        title: "9. הגדרת סיום וסיכום",
        blocks: [
          {
            type: "list",
            items: [
              "התמונה נבנית משורש הריפו.",
              "workshop-verify מציג רשומה אחת עוברת ושתי רשומות זרועות נכשלות.",
              "workshop-site build מסתיים בקוד יציאה 0.",
              "Copilot CLI עולה וניתן להיכנס עם החשבון שלכם.",
              "אין token, credentials או נתיב אישי בקובץ מתועד.",
            ],
          },
          {
            type: "ordered",
            items: [
              "בנו והריצו קונטיינר סדנה שחזר על עצמו.",
              "השתמשו ב-checkout מורכב לעבודת מעבדות קבועה.",
              "הריצו שערי C++, כלי אתר ו-Copilot CLI ללא התקנות מקומיות.",
            ],
          },
        ],
      },
    ],
    tasks: [],
  },
  {
    slug: "alignment-session",
    num: 23,
    title: "יסודות 1: סשן יישור בסיסי",
    summary:
      "סשן בסיס בן 60 דקות: מהו Copilot, איפה הוא רץ, איך נראה סביבת ה-C++ לעיניו ואיזו התנהגות מדיניות מאפשרת.",
    goals: [
      "לתאר את יכולות Copilot ואת המשטחים שהן רצות עליהן",
      "לבחור את מצב הצ'אט ורמת ההרשאות הנכונים",
      "להסביר איזה הקשר Copilot ראה בסביבת ה-C++",
      "להשתמש בסשנים, checkpoints ו-forks כדי לשמור על שינויים ניתנים לסקירה",
    ],
    level: "מתחילים",
    tools: "VS Code, Copilot Chat, Copilot CLI",
    sections: [
      {
        title: "מהו GitHub Copilot היום",
        blocks: [
          {
            type: "text",
            text: "הסשן מביא את כולם לאותה נקודת פתיחה: מהו Copilot, איפה הוא רץ, איך נראה סביבת ה-C++ לעיניו ואיזו התנהגות מדיניות מותרת.",
          },
          {
            type: "table",
            headers: ["יכולת", "דוגמה בריפו הזה"],
            rows: [
              ["השלמה", "השלמת target של CMake או מקרה טסט"],
              ["צ'אט", "הסבר על preprocess או argmax"],
              ["עריכה", "שינוי שם סימבול ב-header ובמקור"],
              ["סוכן", "סגירת פגם זרוע עם ולידציית build וטסט"],
              ["תכנון", "הפקת תוכנית מימוש לפני עריכות"],
            ],
          },
        ],
      },
      {
        title: "איפה Copilot רץ",
        blocks: [
          {
            type: "list",
            items: [
              "VS Code ו-Visual Studio",
              "JetBrains CLion ו-Eclipse",
              "github.com ו-GitHub Mobile",
              "הטרמינל עם Copilot CLI",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "Copilot ראה את הקבצים שאתם פותחים, את הסימבולים שאתם מזכירים, את פקודות ה-build ב-CMakePresets.json ואת פלט המהדר שאתם מדביקים לצ'אט. אותו prompt יכול להניב תשובות שונות עם הקשר שונה.",
          },
        ],
      },
      {
        title: "ממשק הצ'אט: מצבים והרשאות",
        blocks: [
          {
            type: "table",
            headers: ["מצב", "טקסט בבורר", "מה הוא עושה"],
            rows: [
              ["Interactive", "שיתוף פעולה שלב-אחר-שלב", "Copilot עובד בזמן שאתם מנחים וסקרים כל שלב. זה ברירת המחדל של המעבדות."],
              ["Plan", "תכנון ראשון, ביצוע כשמוכן", "חוקר את המשימה וגורר תוכנית לפני כל עריכה. Start Implementation מעביר את התוכנית ל-Interactive."],
              ["Autopilot", "עבודה אוטונומית בהרשאות", "ממשיך לעבוד בין סבבים עד שהוא מחליט שהמשימה גמרה, ללא prompt נוסף. זה לא משנה את רמת ההרשאות שלכם."],
            ],
          },
          {
            type: "table",
            headers: ["רמה", "מה זה אומר"],
            rows: [
              ["Manual (ברירת מחדל)", "אתם סוקרים פעולות שלא אושרו מראש. זה לא אומר שכל פקודה תבקש אישור."],
              ["Assisted", "מודל מחליט אילו פעולות דורשות את ביקכם. לבודק האutomטי עשוי להיות שגיאות."],
              ["Allow all", "מדלג על אישורי כלים רגילים, כולל הרסניים. זה לא עוקף מדיניות ארגונית או מגבלות sandbox."],
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "בסיס הסדנה: השתמשו ב-Interactive עם הרשאות Manual במעבדות. Plan שייך ל-Lab 2. Autopilot ו-Allow all דורשים החלטה מפורשת ובדיקת אדם.",
          },
        ],
      },
      {
        title: "סביבת ה-C++ ש-Copilot ראה",
        blocks: [
          {
            type: "code",
            lang: "sh",
            code: `cmake --preset debug
cmake --build --preset debug
ctest --preset debug --output-on-failure`,
          },
          {
            type: "list",
            items: [
              "CMakeLists.txt מגדיר את הספרייה, ה-CLI, ה-benchmark ו-target הטסטים.",
              "include/edge_inference/*.hpp מכריז על המממשים הציבוריים.",
              "src/*.cpp ממומש אותם.",
              "tests/ מכיל חבילות Boost.Test הרשומות ב-CTest.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "קובץ ה-compile_commands.json שנוצר נותן לכלים את נתיבי ה-include המדויקים ופלאגי האזהרות. בלעדיו Copilot והרחבת C/C++ עשויים לנחש.",
          },
        ],
      },
      {
        title: "אספקת הקשר",
        blocks: [
          {
            type: "table",
            headers: ["מנגנון", "מתי משתמשים"],
            rows: [
              ["הזכרות #file ו-#folder", "עיגון תשובה ב-header או תיקייה ספציפית"],
              ["#codebase", "שאלות על כל הריפו, בשימוש מוגבל"],
              ["בחירת סימבול", "שאלה על פונקציה או מחלקה אחת"],
              ["פלט מהדר", "תיקון השגיאה האמיתית, לא הדמיונית"],
              ["פלט טסטים ולוגי טרמינל", "debugbing מבוסס ראיות"],
              ["תמונות וצילומי מסך", "שאלות ממשק, לא לוגיקת C++"],
            ],
          },
          {
            type: "list",
            items: [
              "פקודות slash כסות פעולות נפוצות: explain, fix, tests, docs, commit message, ו-pull request description",
              "סשני צ'אט שומרים היסטוריה ו-checkpoints. גלגלו אחורה עריכות סוכן כשהכיוון שגוי.",
            ],
          },
        ],
      },
      {
        title: "סשנים בין משטחים",
        blocks: [
          {
            type: "table",
            headers: ["משטח", "איפה מוצאים סשן קודם", "להמשך או שחזור"],
            rows: [
              ["צ'אט VS Code", "רשימת הסשנים בראש תצוגת הצ'אט", "בחרו סשן, כולל Archived, ושלחו המשך"],
              ["חלון הסוכנים של VS Code", "רשימת סשנים בסרגל הצד, בין סביבות עבודה", "בחרו סשן מסומן Done ושחזרו אותו לפני תשובה"],
              ["Copilot CLI", "סרגל צד לסשנים מקומיים, Sessions tab להיסטוריה מלאה", "copilot --continue, copilot --resume או /resume מתוך הסשן"],
              ["סוכן ה-coding ב-github.com", "רשימת סשני הסוכן של הריפו", "פתחו את יומן הסשן ואת ה-pull request שיצר"],
            ],
          },
          {
            type: "list",
            items: [
              "ב-VS Code כל תשובת סוכן היא checkpoint. Restore Checkpoint מגלגל אחורה קבצי סביבה ושיחה לנקודה ההיא.",
              "checkpoints אינם מבטלים פקודות טרמינל, קריאות רשת או שינויים בשירותים חיצוניים.",
              "השתמשו ב-/fork כדי לבחון חלופה בלי לאבד את השיחה המקורית.",
              "סנכרון היסטוריית סשנים ניסיוני ונתון למדיניות. כיבוי הסנכרון אינו עוצר בקשות למודל.",
            ],
          },
        ],
      },
      {
        title: "דוגמה: prompt מעוגן",
        blocks: [
          {
            type: "code",
            lang: "text",
            code: `Prompt: What does preprocess do, and which command proves it?
Attach: include/edge_inference/preprocessing.hpp
        src/preprocessing.cpp
        tests/test_preprocessing.cpp
        the failing CTest block

A grounded answer: "preprocess copies at most kInputSize (8) values into a
fixed width Tensor. tests/test_preprocessing.cpp asserts a [0, 1] range.
Prove it with cmake --preset debug, cmake --build --preset debug, then
ctest --preset debug --output-on-failure."

Without the attachments, the answer names no real file and guesses a command.`,
          },
          {
            type: "list",
            items: [
              "חלים סינון קוד מציין ציבורי והתאמה לקוד פומבי.",
              "עקבו אחר כללים מקומיים להקשר קוד מקור, מידע רגיש ושירותים מאושרים.",
              "פלט Copilot הוא הצעה. אדם מחליט מה יוצא.",
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "als-1",
        title: "הרצת שאלת בסיס מעוגנת",
        description:
          "שאלו שאלה אחת על הריפו עם ובלי הקשר מצורף, והשוו את התשובות.",
        steps: [
          "שאלו מה פונקציה עושה ללא קבצים מצורפים ורשמו את התשובה",
          "שאלו את אותה שאלה עם ה-header, המקור והטסט מצורפים",
          "סמנו אילו טענות בכל תשובה מזכירות קבצים ופקודות אמיתיות",
        ],
        outcome: "שתי תשובות זה לצד זה, שמראות שעגינה עדיפה על תיאור.",
      },
    ],
  },
  {
    slug: "context-engineering",
    num: 24,
    title: "יסודות 2: הנדסת הקשר",
    summary:
      "ליתת ל-Copilot את הראיות המינימליות המספיקות למשימה: שכבות הנחיות, prompt files והעגינה שמשתלמת בעבודה עם C++.",
    goals: [
      "להריץ את לולאת המשוב מהנדס-AI עם ראיות אמיתיות",
      "לשלב שכבות הנחיות של ריפו, נתיב וסוכן",
      "לארוז זרימות עבודה שחזרתיות כ-prompt files",
      "לעגן prompts של C++ עם פקודות, headers ופלט כשל",
    ],
    level: "בינוני",
    tools: "VS Code, קבצי התאמה אישית ב-.github",
    sections: [
      {
        title: "לולאת המשוב מהנדס-AI",
        blocks: [
          {
            type: "text",
            text: "הנדסת הקשר היא פרקטיקה של מתן ל-Copilot את הראיות המינימליות המספיקות למשימה. עוד הקשר לא בהכרח טוב יותר; גבולות מודעים מייצרים שינויי C++ טובים יותר.",
          },
          {
            type: "mermaid",
            code: `flowchart TD
    T["Task in one sentence"] --> E["Evidence: files, failing test, compiler output"]
    E --> D["Inspect the diff line by line"]
    D --> C["Run build, CTest, sanitizers"]
    C --> Q{"Matches the intent?"}
    Q -->|no| E
    Q -->|yes| R["Refine the prompt with what actually happened"]`,
          },
          {
            type: "callout",
            calloutKind: "success",
            text: "עגינה עדיפה על אורך. prompt קצר עם tests/test_preprocessing.cpp, src/preprocessing.cpp והאסרציה הנכשלת שימושי יותר מתיאור ארוך של הריפו.",
          },
        ],
      },
      {
        title: "שכבת הנחיות",
        blocks: [
          {
            type: "table",
            headers: ["שכבה", "מיקום בריפו", "היקף"],
            rows: [
              ["רמת ריפו", ".github/copilot-instructions.md", "כל אינטראקציית Copilot כאן"],
              ["לפי נתיב", ".github/instructions/cpp.instructions.md", "**/*.cpp, **/*.hpp"],
              ["לפי נתיב", ".github/instructions/cmake.instructions.md", "**/CMakeLists.txt"],
              ["פונה לסוכן", "AGENTS.md", "כל סוכני הקוד, לא רק Copilot"],
            ],
          },
          {
            type: "list",
            items: [
              "כללי נתיב משתמשים ב-globs של applyTo. שמרו אותם צרים.",
              "AGENTS.md משותף בין כלים. שימו בו עובדות פרויקט קבועות, לא תחביר ספציפי לכלי.",
              "הנחיות אישיות וארגוניות משתלבות עם קבצי הריפו. כללי הריפו הם מה שניתן לסקור ולגרס.",
            ],
          },
        ],
      },
      {
        title: "Prompt files לשימוש חוזר",
        blocks: [
          {
            type: "table",
            headers: ["Prompt בריפו", "מטרה"],
            rows: [
              ["plan-implementation.prompt.md", "הפיכת issue לתוכנית מעוגנת לריפו"],
              ["review-diff.prompt.md", "סקירת ה-diff הנוכחי מול צ'קליסט ה-C++"],
              ["generate-tests.prompt.md", "הוספת מקרי Boost.Test ממוקדים"],
            ],
          },
        ],
      },
      {
        title: "עגינת C++ שמשתלמת",
        blocks: [
          {
            type: "list",
            items: [
              "תנו את פקודות ה-build וה-test המדויקות מ-CMakePresets.json.",
              "ציינו את מדיניות הפורמטר והאזהרות: -Wall -Wextra -Wpedantic או /W4.",
              "הפנו ל-header לפני המקור כך ש-Copilot יכבד את הממשק הציבורי.",
              "כללו את פלט הכשל של Boost.Test במקום לתאר את הכשל.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "סחף הקשר: בסשנים ארוכים Copilot עשוי לאבד את העקבות של אילוצים מוקדמים. רעננו הקשר ע\"י חזרה על קריטריוני הקבלה ושערי הולידציה לפני כל משימה חדשה.",
          },
        ],
      },
      {
        title: "דוגמה: קובץ הנחיות טסטים מוגדר",
        blocks: [
          {
            type: "code",
            lang: "markdown",
            code: `---
applyTo: "tests/**"
---

# Test rules for edge_inference

- Use Boost.Test in header-only mode. Do not add a test framework.
- Add one assertion that proves the reported behavior.
- Never delete, skip, or weaken an assertion to get a green run.`,
          },
        ],
      },
    ],
    tasks: [
      {
        id: "cxe-1",
        title: "עיגון שינוי עם הראיות המינימליות המספיקות",
        description:
          "קחו משימה אחת והריצו אותה פעמיים: פעם עם prompt עמום ופעם עם ערכת הראיות המינימלית.",
        steps: [
          "כתבו את המשימה במשפט אחד",
          "שמו את שמות הקבצים המדויקים, האסרציה הנכשלת ופקודות הולידציה",
          "השוו את שתי התוצאות ורשמו איזה הקשר באמת היה נדרש",
        ],
        outcome: "prompt מעוגן שתוכלו למחזר, ופתק על מה שהמודל לא זקוק לו.",
      },
    ],
  },
  {
    slug: "documentation-map",
    num: 25,
    title: "יסודות 3: מפת התיעוד הרשמי",
    summary:
      "כל מעבדה מעוגנת בתיעוד GitHub Copilot: המפה לאמת טענה, לבדוק זמינות תכונה או להכין עדכון לסבב הסדנה הבא.",
    goals: [
      "למצוא את המאמר הרשמי מאחורי כל טענה במעבדות",
      "לעית את דפי הרפרנס ששווה לפתוח לפני לימוד תכונה",
      "לשמור את מעבדות הסדנה מעודכנות מול התיעוד הנוכחי",
    ],
    level: "מתחילים",
    tools: "docs.github.com, github.blog",
    sections: [
      {
        title: "על דף זה",
        blocks: [
          {
            type: "text",
            text: "כל מעבדה בסעיף זה מעוגנת בתיעוד GitHub Copilot. השתמשו במפה כדי לאמת טענה, לבדוק זמינות תכונה נוכחית או להכין עדכון לסבב הסדנה הבא. התיעוד משתנה לעיתים קרובות - התייחסו למפה כנקודת פתיחה ופתחו את המאמר המקושר לפני שלמדתם תכונה כעדכנית.",
          },
        ],
      },
      {
        title: "מעבדות יסודות ותכונות",
        blocks: [
          {
            type: "table",
            headers: ["מעבדה", "תיעוד רשמי"],
            rows: [
              ["1. סשן יישור", "What is GitHub Copilot; Features; Best practices"],
              ["2. הנדסת הקשר", "Prompting and context; Custom instructions"],
              ["3. סוכנים ו-skills מותאמים", "Custom agents; Agent skills; Hooks"],
            ],
          },
        ],
      },
      {
        title: "מעבדות התאמה אישית",
        blocks: [
          {
            type: "table",
            headers: ["מעבדה", "תיעוד רשמי"],
            rows: [
              ["5. Agent skills", "Agent skills; Adding skills for CLI; Adding skills for cloud agent"],
              ["6. סוכנים מותאמים", "Custom agents; Cloud agent custom agents; Custom agents in the IDE"],
              ["11. Prompt files והנחיות", "Prompt files; Custom instructions"],
              ["16. Hooks", "Hooks; Hooks reference"],
            ],
          },
        ],
      },
      {
        title: "מעבדות מודל, סוכן וכלים",
        blocks: [
          {
            type: "table",
            headers: ["מעבדה", "תיעוד רשמי"],
            rows: [
              ["7. בחירת מודל", "Supported models; Auto model selection; Models and pricing; Changing the chat model"],
              ["12. MCP ו-connectors", "Model Context Protocol; Extend Chat with MCP; Configure repository MCP"],
              ["13. מצבי Agent ו-Plan", "Agent mode; Plan mode"],
              ["14. Subagents", "Subagents; Delegating and parallelizing work"],
              ["15. Copilot CLI", "CLI overview; CLI best practices; CLI reference"],
            ],
          },
        ],
      },
      {
        title: "מעבדות סקירה, debugging וניהול",
        blocks: [
          {
            type: "table",
            headers: ["מעבדה", "תיעוד רשמי"],
            rows: [
              ["8. Debugging", "Get IDE code suggestions; Agentic code review in CLI"],
              ["9. סקירת שימוש", "Usage metrics; Monitor AI credits; Review user activity; Content exclusion changes"],
              ["10. סקירת קוד", "Code review; Use code review; Review Copilot output"],
              ["17. Spaces ו-Memory", "Spaces; Creating a Space; Copilot Memory"],
              ["18. השלמות וצ'אט", "Get IDE code suggestions; Responsible use of chat"],
            ],
          },
        ],
      },
      {
        title: "דפי רפרנס שווה לבדוק",
        blocks: [
          {
            type: "list",
            items: [
              "Feature matrix: איזה לקוח וגרסה תומכים בתכונה.",
              "Customization cheat sheet: איפה כל קובץ התאמה אישית חי.",
              "Custom agents configuration: מאפייני frontmatter נתמכים.",
              "Hooks reference: אירועים נתמכים ומבנה קלט ופלט.",
              "Metrics data: הגדרות שדות כגון last_activity_at.",
              "CLI session data: חידוש סשן CLI קודם, שינוי שמות וסנכרון.",
              "VS Code chat debugging: ה-prompt, ההקשר וה-token-ים שנשלחים למודל.",
              "GitHub trust center: טיפול בנתונים וניסוח אבטחה.",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "תחזוקת המעבדות: פתחו מחדש את המאמר הרשמי ורשמו תאריך גישה; שנו רק את הטענה שזזה; החזיקו את התרגילים קשורים לקבצים קיימים; לבנות מחדש את האתר וודאו שהתווית בנווט נוכחת.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "dcm-1",
        title: "אימות טענה אחת של מעבדה מול התיעוד",
        description:
          "בחרו טענה שהצוות שלכם מלמד, פתחו מחדש את המאמר הרשמי ורשמו הכרעה עם תאריך גישה.",
        steps: [
          "בחרו טענה אחת מפנקי העבודה שלכם",
          "פתחו את המאמר הרשמי המקושר וקראו את הניסוח הנוכחי",
          "רשמו את כתובת המקור, תאריך הגישה והכרעה מאושרת/מתוקנת",
        ],
        outcome: "רשומת אימות מתוארכת שהצוות יכול לסמוך עליה במקום פנקים מיושנים.",
      },
    ],
  },
  {
    slug: "latest-copilot-changes",
    num: 26,
    title: "יסודות 4: עדכוני Copilot האחרונים",
    summary:
      "הוצאות GitHub Copilot מ-17 ו-18 בנובמבר 2026, כל אחת מופנית לסדנה - עם מקורות, סטטוסים והיכן ליישם.",
    goals: [
      "למנות את הוצאות Copilot של נובמבר 2026 ואת הסטטוס שלהן",
      "להפנות כל פריט הוצאה למעבדה שצריכה ללמד אותו",
      "להבחין בין general availability ל-public preview בפתקים שלכם",
    ],
    level: "בינוני",
    tools: "השינויים של github.blog, VS Code, github.com",
    sections: [
      {
        title: "1. מקור והיקף",
        blocks: [
          {
            type: "text",
            text: "המעבדה הזו מתעדת את הוצאות GitHub Copilot מ-17 ו-18 בנובמבר 2026 וומפה כל שינוי לסדנה. כל הפריטים שלהלן מגיעים מ-GitHub Changelog עם התגית copilot. בדקו את המאמרים המקושרים לפני שלמדתם תכונה: פריט public preview כפוף לשינוי ופריט עם תאריך הוא נקודה בזמן, לא הבטחה על ה שלכם.",
          },
          {
            type: "table",
            headers: ["תאריך", "הוצאה", "סטטוס הסדנה לפני המעבדה"],
            rows: [
              ["18 בנוב", "שמונה connectors נוספים", "חלקי, כיסוי MCP גנרי בלבד"],
              ["18 בנוב", "Gemini 4 Neon", "חסר"],
              ["18 בנוב", "התאמות צוות לתוספים", "חסר"],
              ["17 בנוב", "GPT-6.2 Astra ו-Sol", "חסר"],
              ["17 בנוב", "עדכוני Copilot Fusion", "חלקי, אזכור אחד ב-Lab 07"],
              ["17 בנוב", "אפליקציית Copilot ב-Ignite", "חסר"],
              ["17 בנוב", "עדכוני סקירת קוד של Copilot", "חלקי, Adaptive effort בלבד"],
              ["17 בנוב", "MAI Code 2 ו-MAI Code 2 Flash", "חסר"],
              ["17 בנוב", "JetBrains ב-Ignite", "חסר"],
              ["17 בנוב", "ניטור פעילות דרך Agent 365", "חסר"],
            ],
          },
        ],
      },
      {
        title: "2. שמונה connectors נוספים",
        blocks: [
          {
            type: "text",
            text: "שרתי MCP מאומתים של GitHub, שנקראים connectors, כוללים כעת את Box, Buildkite, Calendly, ClickUp, Mixpanel, Supabase, Webflow ו-Wix. הם מצטרפים ליותר מ-25 שירותים קיימים כגון Slack, Figma ו-Sentry. הם ב-public preview לכל התוכניות.",
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "דרישות מנהל: עבור Copilot Business או Enterprise, מנהל חייב להפעיל את מדיניות Editor preview features. אם ה-MCP allowlist הארגוני מזכיר connectors בנפרד במקום wildcard, יש להוסיף את החדשים. חלק מהשירותים דורשים גם הפעלה צד מנהל, כגון התרת גישת Box MCP.",
          },
        ],
      },
      {
        title: "3. התאמות צוות לתוספים",
        blocks: [
          {
            type: "text",
            text: "התאמות צוות זמינות באופן כללי לקבוצות ארגון. מנהלי קבוצות ובעלי ארגון יכולים לבחור Agent Plugins מאושרים כברירות מחדל של הקבוצה. זה יושב בין התאמה אישית למדיניות רמת ארגון.",
          },
          {
            type: "list",
            items: [
              "פתחו את קבוצת הארגון ב-github.com ובחרו ב-Customize Copilot.",
              "עיין בתוספים משוקים מובנים, משוקים ארגוניים ומשוקים שהקבוצה הוסיפה.",
              "הוספו משוק מריפו GitHub המכיל שוק תוספים, ואז הפעילו תוספים בודדים.",
              "תוספים שנבחרים מופעלים כברירת מחדל לחברים ישירים ב-VS Code, באפליקציית Copilot וב-Copilot CLI.",
              "קבוצות בנות אינן יורשות אותן. ברירות המחדל אופציונליות וחברים יכולים לבטל תוסף היכן שהמדיניות מתירה.",
              "מדיניות ארגונית וארגונית עוקפת את בחירות הקבוצה.",
              "זמין עבור Copilot Business ו-Copilot Enterprise.",
            ],
          },
        ],
      },
      {
        title: "4. מודלים חדשים",
        blocks: [
          {
            type: "text",
            text: "שלושה פוסטים הודיעו על תוספת מודלים לבורר. הסדנה משתמשת בשמסני מקום של <approved-model-id>, כך שיש להוסיף את השמות כאשר ה שלכם מכיל אותם.",
          },
          {
            type: "list",
            items: [
              "Gemini 4 Neon: general availability; Pro+, Max, Business, Enterprise; חוזק ב-coding סוכני, שימוש רב-שלבי בכלים ועבודת ידע.",
              "GPT-6.2 Astra: coding סוכני ועבודת טרמינל; tokens פחותים מ-GPT-6 Astra. Sol: coding סוכני מורכב וסקירת קוד מעמיקה.",
              "MAI Code 2: debugging עמוק, מימוש רב-קבצי, refactoring והיגיון רמת-ריפו. Flash: הסברי קוד, עריכות ממוקדות, תיקונים שגרתיים וסבב מהיר.",
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "מדיניות מודלים: מודלים חדשים מופעלים אוטומטית תחת ברירת המחדל אלא אם מנהל כבה את ברירת המחדל הגלובלית או השבית במפורש. שליטה granular פר-מודל ב-public preview.",
          },
        ],
      },
      {
        title: "5. עדכוני Copilot Fusion",
        blocks: [
          {
            type: "list",
            items: [
              "Fusion הוא המערכת בוחרת ומתאמת מודלים למשימה. בוחרים בו בבורר המודלים ומגדירים רמת מאמץ.",
              "Fusion מופיע בלוחות התוצאה הציבוריים של Terminal-Bench 4.1. Fusion Max צלח 71.2 אחוז ברזולוציה, במחיר נמוך בהרבה. צטו את המאמר ותאריך שלו, לא benchmark טרי.",
              "רמות המאמץ בהוצאה זו: Standard, High ו-Max.",
              "מודלים רכיב: Claude Sonnet 5.5 ב-Fusion Max, GPT-6.1 Terra ב-Fusion High ו-MAI-Code-2 ב-Fusion Standard.",
            ],
          },
        ],
      },
      {
        title: "6-9. עדכונים נוספים",
        blocks: [
          {
            type: "list",
            items: [
              "Copilot app ב-Ignite: repositories של Azure DevOps ב-public preview, browser use ב-public preview (חלקי כברירת מחדל), וגישת GHES לאפליקציה.",
              "עדכוני סקירת קוד: adaptive effort, הקשר רב-ריפוי, זיהוי סודות, תובענות ריפו ו-Azure Repos ב-general availability.",
              "JetBrains: sandbox ענן, גישה מרוחקת, browser use, dikut קולית על ההתקן ו-split mode - כולם public preview.",
              "ניטור פעילות דרך Microsoft Agent 365: ארגונים יכולים לזרום פעילות ביקורת של Copilot ל-Agent 365; דורש GitHub Enterprise Cloud עם Enterprise Managed Users.",
            ],
          },
        ],
      },
      {
        title: "10. היכן ליישם את זה בקורס",
        blocks: [
          {
            type: "table",
            headers: ["פריט הוצאה", "עדכנו את המעבדות"],
            rows: [
              ["Connectors", "Lab 12 ומשימה 09"],
              ["התאמות צוות", "יישור Lab 01 ותפקידי סוכן Lab 06"],
              ["מודלים חדשים", "Lab 07 ומשימה 04"],
              ["Fusion", "Lab 07"],
              ["אפליקציית Copilot", "יישור Lab 01"],
              ["עדכוני סקירת קוד", "Lab 10 ומשימה 07"],
              ["תכונות JetBrains", "מצב הסוכן Lab 13"],
              ["Agent 365", "Lab 09 ומשימה 06"],
            ],
          },
        ],
      },
    ],
    tasks: [
      {
        id: "lcc-1",
        title: "מעקב אחרי פריט הוצאה אחד אצלכם",
        description:
          "בחרו פריט אחד מהוצאות נובמבר 2026 ורשמו את הסטטוס, המקור והמצב בארגון שלכם.",
        steps: [
          "בחרו פריט אחד (connector, מודל או תכונת סקירת קוד)",
          "קראו את המאמר המקושר וציימו GA מול public preview",
          "בדקו את הגדרות ה ורשמו האם התכונה זמינה עבורכם",
        ],
        outcome: "רשומה מתוארכת שמחברת בין הודעת ההוצאה למה שה שלכם באמת יש.",
      },
    ],
  },
  {
    slug: "models-cost-governance",
    num: 27,
    title: "מצב סוכן 1: מודלים, עלות וממשל",
    summary:
      "בחירת מודל היא החלטת הנדסה: בחרו את המודל הזול ביותר שיכול לבצע את המשימה באמינות, קבעו אותו כשצוות מסכים והכבדו את המדיניות.",
    goals: [
      "להתאים מודל למשימה לפי הנחיות הבורר",
      "להסביר premium requests ומכפילים",
      "לציין אילו מדיניות ארגוניות מגבילות בחירת מודל וכלים",
    ],
    level: "בינוני",
    tools: "בורר מודלים, הגדרות מדיניות ארגונית",
    sections: [
      {
        title: "1. בורר המודלים",
        blocks: [
          {
            type: "table",
            headers: ["משימה בריפו", "בחירה מוצעת"],
            rows: [
              ["לחקור את גרף ה-include", "מודל מהיר"],
              ["לשכתב ממשק template ציבורי", "מודל חשיבה"],
              ["ליצור מקרה Boost.Test", "מודל מהיר"],
              ["לאבחן ממצא sanitizer", "מודל חשיבה"],
              ["לכתוב תיעוד מעבדות", "מודל מהיר"],
            ],
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "קיבוע מודל: prompt files וסוכנים מותאמים יכולים להצהיר על מודל מועדף. השתמשו בזה רק כאשר הצוות הסכים שהמודל מתאים למשימה.",
          },
        ],
      },
      {
        title: "2. Premium requests ומכפילים",
        blocks: [
          {
            type: "list",
            items: [
              "חלק מהמודלים צורכים premium requests במכפיל גבוה יותר.",
              "תכננו שימוש לאורך יום סדנה כך שהצוות לא יזהם מושבים.",
              "מדדו על המשימות שלכם: אותו prompt, אותו הקשר, השוואה מבוססת ראיות.",
            ],
          },
        ],
      },
      {
        title: "3. מודל עצמאי (BYOM)",
        blocks: [
          {
            type: "list",
            items: [
              "חלק מההגדרות מאפשרות endpoint מודל של הארגון.",
              "זה משנה את חובות הטיפול בנתונים ואת חובות הממשל.",
              "קבלו אישור לפני הפעלה. אל תדביקו מפתחות ל-prompts או לקבצי ריפו.",
            ],
          },
        ],
      },
      {
        title: "4. מדיניות ארגונית",
        blocks: [
          {
            type: "list",
            items: [
              "הפעלת תכונות: צ'אט, סוכנים, תכונות תצוגה מוקדמת וסוכן קודינג.",
              "רשימות מודלים מותרות (allowlists) וגישה למודלים בתצוגה מוקדמת.",
              "מרטגיסטרי שרתי MCP, ערכות כלים ומצבי קריאה בלבד.",
              "Content exclusion, audit logs, and הגדרות retention.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "ממשל הוא בקרה ולא הצעה: מודל או כלי שלא אושר לא יכול לשמש במעבדה, גם אם הוא מייצר תשובה טובה יותר. מודל שאינו ב-allowlist לא יכול לשמש, גם אם הוא עונה טוב יותר.",
          },
        ],
      },
      {
        title: "דוגמה: רשומת allowlist",
        blocks: [
          {
            type: "code",
            lang: "json",
            code: `{
  "policy": "copilot-model-allowlist",
  "default": "auto:balance",
  "allowed": [
    "auto",
    "fast-approved-model-id",
    "reasoning-approved-model-id"
  ],
  "denied": ["preview-evaluation-model"],
  "notes": [
    "Use reasoning for ABI and sanitizer work only.",
    "Bring your own key requires separate approval."
  ]
}`,
          },
          {
            type: "text",
            text: "החליפו את מזהי המקום במודלים מהבורר של הארגון שלכם. כלל הסדנה: מודל מהיר לעבודה דפוסית ומודל חשיבה לשינויי C++ חוצי-תחום ול-debugging קשה.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "mcg-1",
        title: "השוואת מודלים על משימה אמיתית",
        description:
          "הריצו את אותו prompt על מודל מהיר ומודל חשיבה, עם אותו הקשר, והשוו את הראיות.",
        steps: [
          "בחרו משימה אחת מהריפו עם תוצאה ניתנת לבדיקה",
          "הריצו על שתי רמות המודל עם הקשר זהה",
          "רשמו איכות, זמן ועלות premium requests לכל אחד",
        ],
        outcome: "פתק מבוסס ראיות על איזו רמת מודל שייכת לאיזו עבודה בצוות שלכם.",
      },
    ],
  },
  {
    slug: "agent-mode-tools-mcp",
    num: 28,
    title: "מצב סוכן 2: מצב סוכן, כלים ו-MCP",
    summary:
      "מצב הסוכן מתכנן, עורך קבצים, מריץ פקודות טרמינל ומתקן את עצמו משגיאות - התפקיד שלכם הוא הגדרת הגדרת-סיום שהסוכן יכול באמת לציית לה.",
    goals: [
      "לאשר תוכנית לפני כל עריכה",
      "להשתמש באישור כלים, checkpoints ו-keep-or-undo במודע",
      "להזין כשלים אמיתיים של מהדר וטסט חזרה לסוכן",
      "להגדיר שרתי MCP בהרשאות המינימליות הנדרשות",
    ],
    level: "בינוני",
    tools: "מצב הסוכן של VS Code, Copilot CLI, MCP",
    sections: [
      {
        title: "1. תכננו קודם",
        blocks: [
          {
            type: "mermaid",
            code: `flowchart TD
    I["Agree on a plan"] --> A["Agent edits one scoped increment"]
    A --> C["Keep or undo each change"]
    C --> B["Run build and CTest"]
    B --> F{"Real failure?"}
    F -->|yes| P["Paste the exact output back to the agent"]
    P --> A
    F -->|no| D["Review the final diff"]`,
          },
          {
            type: "list",
            items: [
              "השתמשו בסוכן Plan להסכים על גישה לפני כל שינוי בקוד.",
              "התוכנית צריכה לציין קבצים, קריטריוני קבלה ושערי ולידציה.",
              "דחו השערות שאינן נתמכות על ידי הריפו.",
            ],
          },
          {
            type: "callout",
            calloutKind: "success",
            text: "הגדרת סיום בת-הרצה לריפו הזה: cmake --build --preset debug; ctest --preset debug --output-on-failure; ואז preset sanitizers עם הבנייה והטסטים שלו.",
          },
        ],
      },
      {
        title: "2. אישור כלים ו-checkpoints",
        blocks: [
          {
            type: "table",
            headers: ["בקרה", "למה היא חשובה"],
            rows: [
              ["אישור כלים", "מונע פקודות טרמינל או עריכות שלא נסקרו"],
              ["כללי auto-approval", "מפחיתים חיכוך לפקודות בטוחות ידועות בלבד"],
              ["מגבלות בקשות", "מגבילים עלות וזמן ריצה"],
              ["רשימות todo", "הופכים עבודה רב-שלבית לנראית"],
              ["Keep או undo", "מאפשרים לדחות עריכה אחרי בדיקה"],
            ],
          },
        ],
      },
      {
        title: "3. הזנת כשלים אמיתיים חזרה",
        blocks: [
          {
            type: "list",
            items: [
              "הדביקו את הדיגנוסטיקה של המהדר, לא פרפרזה.",
              "הדביקו את כשל ה-Boost.Test, כולל קובץ ושורה.",
              "בקשו מהסוכן לתקן את הבדיקה הנכשלת, לא להשתיק אותה.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "לעולם אל תחלישו טסט: שינוי אסרציות EXPECT/BOOST_CHECK או מחיקת טסט כדי לקבל ריצה ירוקה הם מעבדה כשולה, לא עוברה.",
          },
        ],
      },
      {
        title: "4. Model Context Protocol (MCP)",
        blocks: [
          {
            type: "table",
            headers: ["דאגת MCP", "הכלל למעבדות"],
            rows: [
              ["מרטגיות", "השתמשו רק בשרתים מאושרים"],
              ["Allowlists", "עקבו אחר רשימת הארגון"],
              ["הרשאות", "הרשאה מינימלית, לעולם לא ב-prompts או בקבצים"],
              ["Toolsets", "תנו לכל סוכן רק את מה שהוא צריך"],
              ["פלט", "התייחסו לפלט כלים כאל נתונים לא-מהימנים"],
            ],
          },
        ],
      },
      {
        title: "5. פרטי C++ ודוגמת mcp.json",
        blocks: [
          {
            type: "list",
            items: [
              "עריכות סוכן ב-CMakeLists.txt חייבות לשמור את הפרויקט אופליין ו-C++17.",
              "קוד שנוצר חייב לכבד את החלוקה בין header למימוש.",
              "היזהרו מקריאות STL מומצאות והרחבות לא סטנדרטיות.",
              "הריצו sanitizers כאשר השרשרת תומכת בהם.",
            ],
          },
          {
            type: "code",
            lang: "json",
            code: `{
  "servers": {
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/"
    }
  }
}`,
          },
          {
            type: "text",
            text: "השתמשו בבורר הכלים להפעיל רק קריאת issues וחיפוש קוד במשימה הראשונה. הוסיפו PAT ואת header ה-toolset רק אם הזרימה המאושרת שלכם דורשת זאת.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "atm-1",
        title: "סגירת פגם עם לולאת תכנון-ראשון",
        description:
          "הובילו פגם מוגדר אחד דרך תוכנית, אינקרמנט, ולידציה ומשוב כשל אמיתי.",
        steps: [
          "הסכימו על תוכנית שמציינת קבצים, קריטריוני קבלה ושערי ולידציה",
          "תנו לסוכן לערוך אינקרמנט מוגדר אחד ושמרו או בטלו כל שינוי",
          "הדביקו את הפלט האמיתי של המהדר או הטסט כאשר בדיקה נכשלת",
        ],
        outcome: "שינוי מאומת שנוצר דרך לולאת התכנון, ללא אסרציות מוחלשות.",
      },
    ],
  },
  {
    slug: "lab2-plan-build-validate",
    num: 29,
    title: "מצב סוכן 3: תכננו, בנו, ואמתו (Lab 2)",
    summary:
      "פער ה-preprocessing המוגדר ע\"י טסט תקול וזרימת עבודה מבוקרת: קריטריוני קבלה שמציינים את הראיות שפתרון חייב לספק.",
    goals: [
      "לכתוב קריטריוני קבלה עם הוכאות שמות",
      "לנרמל בבטיחות, ולקלוט את המינימום והמקסימום לפי ערך",
      "לוודא עם CTest מבלי להחליש אף טסט",
    ],
    level: "בינוני",
    tools: "CMake, CTest, מצב הסוכן של VS Code",
    sections: [
      {
        title: "1. הצגת הבעיה",
        blocks: [
          {
            type: "list",
            items: [
              "preprocess מעתיק ערכים גולמיים ל-tensor ברוחב קבוע אבל אף פעם לא מנרמל אותם.",
              "PreprocessingTest.NormalizesToUnitRange נכשל בשכפול נקי.",
            ],
          },
        ],
      },
      {
        title: "2. קריטריוני קבלה",
        blocks: [
          {
            type: "list",
            items: [
              "ערכים ממופים לטווח [0, 1] באמצעות המינימום והמקסימום של הקלט.",
              "קלט קבוע לא חולק באפס ונשאר סופי.",
              "קלצים קצרים משמונה ערכים מאוחררים לפני הנרמול.",
              "הממשק הציבורי ב-include/edge_inference/preprocessing.hpp אינו משתנה.",
              "אין תלות חדשה מובאת.",
            ],
          },
          {
            type: "callout",
            calloutKind: "warn",
            text: "קלטו את המינימום לפי ערך: std::minmax_element מחזיר iterators אל ה-vector שאתם עומדים לשנות. קראו את המינימום והמקסימום לערכים מקומיים לפני לולאת הנרמול.",
          },
        ],
      },
      {
        title: "3. רפרנס קריטריונים ודוגמת תוכנית",
        blocks: [
          {
            type: "table",
            headers: ["קריטריון", "הוכחה בריפו"],
            rows: [
              ["ערכים ממופים ל-[0, 1]", "PreprocessingTest.NormalizesToUnitRange עובר"],
              ["קלט קבוע נשאר סופי", "אין חלוקה באפס בלולאת הנרמול"],
              ["קלצים קצרים מאוחררים קודם", "טסט הגבול הקיים וראיות שנוספו"],
              ["הממשק הציבורי ללא שינוי", "אין diff ב-include/edge_inference/preprocessing.hpp"],
              ["אין תלות חדשה", "אין target מבוסס הורדות ב-CMakeLists.txt"],
            ],
          },
          {
            type: "code",
            lang: "text",
            code: `Plan for issue #1

Scope: normalize the tensor produced by preprocess.
Files: src/preprocessing.cpp, tests/test_preprocessing.cpp
Proof: ctest --preset debug --output-on-failure
Steps:
  1. Read include/edge_inference/preprocessing.hpp.
  2. Paste the failing assertion from test_preprocessing.cpp:22.
  3. Normalize by the observed range; guard a constant input.
  4. Add a boundary case. Do not weaken existing assertions.
Checks: cmake --build --preset debug, ctest --preset debug --output-on-failure
Risks: padded zero slots must not change the documented tensor contract.
Open questions: should a constant input map to zero or to 0.5?`,
          },
          {
            type: "callout",
            calloutKind: "info",
            text: "הגדרת סיום: preprocessing_tests ו-model_tests עוברים, postprocessing_tests עדיין נכשל על פגם ה-argmax הזרוע, אף טסט לא שונה ואף ממשק לא נשבר. השתמשו ב-GitHub MCP server לקריאה אם הוא אושר.",
          },
        ],
      },
    ],
    tasks: [
      {
        id: "pbv-1",
        title: "סגירת פער ה-preprocessing בלי לגעת בטסטים",
        description:
          "נרמלו את ה-tensor כך ש-PreprocessingTest.NormalizesToUnitRange יעבור, תחת קריטריוני הקבלה ובלי להחליש אף אסרציה.",
        steps: [
          "הריצו ctest --preset debug --output-on-failure -R preprocessing_tests ותפסו את הכשל",
          "קראו את ה-header הציבורי לפני המימוש",
          "נרמלו לפי הטווח הנצפה, עם קליטת min ו-max לפי ערך ומשמר לקלט קבוע",
          "הריצו מחדש את כל מערך ה-CTest וודאו שהכשל הזרוע השני לא נגע בו",
        ],
        outcome: "preprocessing_tests ו-model_tests ירוקים, postprocessing_tests עדיין נכשל כזרוע.",
      },
    ],
  },
];

export function getLessonHe(slug: string): Lesson | undefined {
  return lessonsHe.find((l) => l.slug === slug);
}

export const totalTasksHe = lessonsHe.reduce((n, l) => n + l.tasks.length, 0);