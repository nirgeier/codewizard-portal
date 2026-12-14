import Link from "next/link";
import { mergedLessons, totalTasks } from "@/lib/copilot-course-enriched";
import "@/components/copilot/copilot-site.css";

export default function HomePage() {
  return (
    <div className="copilot-course">
      <section className="hero">
        <div className="wrap">
          <div className="kicker">
            Advanced GitHub Copilot · The complete course
          </div>
          <h1>
            Master <em>every</em> advanced Copilot capability
          </h1>
          <p>
            {mergedLessons.length} lessons and {totalTasks} verifiable tasks covering
            custom instructions, prompt files, chat modes, agentic workflows,
            the coding agent, code review, MCP, extensions, Spaces &amp;
            knowledge, the CLI, multi-IDE usage and enterprise governance -
            every lesson ends with a concrete artifact you can show.
          </p>
          <div className="chips">
            <span className="chip">{mergedLessons.length} lessons</span>
            <span className="chip">{totalTasks} tasks</span>
            <span className="chip">Instructions &amp; Prompts</span>
            <span className="chip">Coding Agent</span>
            <span className="chip">MCP &amp; Extensions</span>
            <span className="chip">Spaces &amp; Knowledge</span>
            <span className="chip">CLI &amp; IDEs</span>
            <span className="chip">Governance</span>
          </div>
        </div>
      </section>

      <div className="info-band">
        <div className="wrap info-grid">
          <div className="info-item">
            <div className="k">Audience</div>
            <div className="v">Developers who want Copilot to do more</div>
          </div>
          <div className="info-item">
            <div className="k">Format</div>
            <div className="v">Each lesson: focused theory + hands-on tasks</div>
          </div>
          <div className="info-item">
            <div className="k">Outcome</div>
            <div className="v">A committed artifact per task</div>
          </div>
          <div className="info-item">
            <div className="k">Progress</div>
            <div className="v">Tracked locally in your browser</div>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="wrap">
          <h2>The learning path</h2>
          <p className="lead">
            Three phases, thirteen lessons: shape Copilot&apos;s context
            (instructions, prompts, chat), delegate real work (agent mode,
            coding agent, review), and extend &amp; govern it (MCP,
            extensions, Spaces, CLI, policies).
          </p>
          <div className="grid">
            <div className="card">
              <h3>1. Shape the context</h3>
              <p>
                Lessons 1-4: custom instructions, prompt files, chat modes and
                agentic workflows - make every interaction follow your rules
                and verify itself.
              </p>
              <Link className="btn" href="/copilot-course/lessons/custom-instructions">
                Start with instructions
              </Link>
            </div>
            <div className="card">
              <h3>2. Delegate real work</h3>
              <p>
                Lessons 5-6: the Copilot coding agent and AI code review -
                issues in, reviewed draft PRs out, with a quality gate you can
                measure.
              </p>
              <Link className="btn" href="/copilot-course/lessons/copilot-coding-agent">
                Meet the coding agent
              </Link>
            </div>
            <div className="card">
              <h3>3. Extend &amp; govern</h3>
              <p>
                Lessons 7-13: MCP, extensions, Spaces &amp; knowledge, CLI,
                multi-IDE models, enterprise policies - and a final project
                that wires it all together.
              </p>
              <Link className="btn" href="/copilot-course/lessons/mcp">
                Explore MCP
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 10 }}>
        <div className="wrap">
          <h2>The lessons</h2>
          <p className="lead">
            Work through them in order, or jump to the feature you need next.
          </p>
          <div className="grid">
            {mergedLessons.map((lesson) => (
              <article className="card" key={lesson.slug}>
                <div className="meta">
                  Lesson {lesson.num} · {lesson.level}
                </div>
                <h3>
                  <Link href={`/copilot-course/lessons/${lesson.slug}`}>{lesson.title}</Link>
                </h3>
                <p>{lesson.summary}</p>
                <div className="card-actions">
                  <Link className="btn" href={`/copilot-course/lessons/${lesson.slug}`}>
                    Enter lesson
                  </Link>
                  <Link className="btn btn-outline" href="/copilot-course/tasks">
                    Tasks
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