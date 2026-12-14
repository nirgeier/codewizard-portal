import Link from "next/link";
import { mergedLessonsHe as lessonsHe, totalTasksHe } from "@/lib/copilot-course-enriched";
import "@/components/copilot/copilot-site.css";

export default function HeHomePage() {
  return (
    <div className="copilot-course">
      <section className="hero">
        <div className="wrap">
          <div className="kicker">GitHub Copilot מתקדם · הקורס המלא</div>
          <h1>
            שולטים ב<em>כל</em> יכולות ה-Copilot המתקדמות
          </h1>
          <p>
            {lessonsHe.length} שיעורים מעשיים ו-{totalTasksHe} משימות ניתנות
            לאימות, הכוללות הוראות מותאמות, prompt files, מצבי צ'אט, זרימות
            סוכניות, הסוכן של Copilot, סקירת קוד, MCP, extensions, Spaces
            וידע, ה-CLI, שימוש רב-סביבתי וממשל ארגוני - כל שיעור מסתיים
            בתוצר מוחשי שניתן להציג.
          </p>
          <div className="chips">
            <span className="chip">{lessonsHe.length} שיעורים</span>
            <span className="chip">{totalTasksHe} משימות</span>
            <span className="chip">הוראות ו-prompts</span>
            <span className="chip">סוכן קוד</span>
            <span className="chip">MCP ו-Extensions</span>
            <span className="chip">Spaces וידע</span>
            <span className="chip">CLI וסביבות פיתוח</span>
            <span className="chip">ממשל ארגוני</span>
          </div>
        </div>
      </section>

      <div className="info-band">
        <div className="wrap info-grid">
          <div className="info-item">
            <div className="k">קהל יעד</div>
            <div className="v">מפתחים שרוצים ש-Copilot יעשה יותר</div>
          </div>
          <div className="info-item">
            <div className="k">פורמט</div>
            <div className="v">כל שיעור: תיאוריה ממוקדת + משימות מעשיות</div>
          </div>
          <div className="info-item">
            <div className="k">תוצר</div>
            <div className="v">פריט מחויב (artifact) לכל משימה</div>
          </div>
          <div className="info-item">
            <div className="k">התקדמות</div>
            <div className="v">נשמרת מקומית בדפדפן שלכם</div>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="wrap">
          <h2>מסלול הלמידה</h2>
          <p className="lead">
            שלוש פאזות, שלושה עשר שיעורים: מעצבים את ההקשר של Copilot
            (הוראות, prompts, צ'אט), מאצילים עבודה אמיתית (סוכן, coding agent,
            סקירה) ומרחיבים ושולטים (MCP, extensions, Spaces, CLI, מדיניות).
          </p>
          <div className="grid">
            <div className="card">
              <h3>1. מעצבים את ההקשר</h3>
              <p>
                שיעורים 1-4: הוראות מותאמות, prompt files, מצבי צ'אט וזרימות
                סוכניות - כל אינטראקציה תעמוד בכללים שלכם ותאמת את עצמה.
              </p>
              <Link className="btn" href="/copilot-course/he/lessons/custom-instructions">
                התחילו מהוראות מותאמות
              </Link>
            </div>
            <div className="card">
              <h3>2. מאצילים עבודה אמיתית</h3>
              <p>
                שיעורים 5-6: הסוכן של Copilot וסקירת קוד AI - issues נכנסות,
                draft PRים מסוקרים יוצאים, עם שער איכות שאפשר למדוד.
              </p>
              <Link className="btn" href="/copilot-course/he/lessons/copilot-coding-agent">
                הכירו את הסוכן של Copilot
              </Link>
            </div>
            <div className="card">
              <h3>3. מרחיבים ושולטים</h3>
              <p>
                שיעורים 7-13: MCP, extensions, Spaces וידע, CLI, מודלים
                רבי-סביבתיים, מדיניות ארגונית - ופרויקט מסכם שמחבר את הכול.
              </p>
              <Link className="btn" href="/copilot-course/he/lessons/mcp">
                גלו את MCP
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 10 }}>
        <div className="wrap">
          <h2>השיעורים</h2>
          <p className="lead">
            עבדו לפי הסדר, או קפצו ליכולת שאתם צריכים עכשיו.
          </p>
          <div className="grid">
            {lessonsHe.map((lesson) => (
              <article className="card" key={lesson.slug}>
                <div className="meta">
                  שיעור {lesson.num} · {lesson.level}
                </div>
                <h3>
                  <Link href={`/copilot-course/he/lessons/${lesson.slug}`}>{lesson.title}</Link>
                </h3>
                <p>{lesson.summary}</p>
                <div className="card-actions">
                  <Link className="btn" href={`/copilot-course/he/lessons/${lesson.slug}`}>
                    כניסה לשיעור
                  </Link>
                  <Link className="btn btn-outline" href="/copilot-course/he/tasks">
                    משימות
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}