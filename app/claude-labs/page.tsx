import Link from "next/link";
import { flatLabs } from "@/lib/labs";
import "@/components/copilot/copilot-site.css";

export default function ClaudeIndex() {
  const lessons = flatLabs("claude-labs");

  const chipTopics = [
    "Prompting",
    "Projects & Knowledge",
    "Claude Code",
    "The API",
    "MCP Servers",
    "Tool Use",
    "Agent Patterns",
    "Capstone",
  ];

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="kicker">ClaudeLabs · The complete lesson series</div>
          <h1>
            Learn <em>Claude</em> by doing
          </h1>
          <p>
            {lessons.length} hands-on lessons covering Claude in depth:
            effective prompting, Projects and knowledge bases, Claude Code for
            real development work, the Anthropic API, building MCP servers,
            agent tool use and production patterns - with a capstone that ties
            it all together. Each lesson ends with multiple practice tasks.
          </p>
          <div className="chips">
            {chipTopics.map((c) => (
              <span className="chip" key={c}>
                {c}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="info-band">
        <div className="wrap info-grid">
          <div className="info-item">
            <div className="k">Audience</div>
            <div className="v">Developers and technical teams</div>
          </div>
          <div className="info-item">
            <div className="k">Format</div>
            <div className="v">Each lesson: in-depth guide + practice tasks</div>
          </div>
          <div className="info-item">
            <div className="k">Hands-on</div>
            <div className="v">Local install - a Claude account is enough</div>
          </div>
          <div className="info-item">
            <div className="k">Browse</div>
            <div className="v">One flat list, numbered from 01</div>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="wrap">
          <h2>All lessons</h2>
          <div className="grid">
            {lessons.map((lesson) => {
              return (
                <div className="card" key={lesson.slug}>
                  <div className="meta">Lesson {lesson.id}</div>
                  <h3>
                    <Link href={`/claude-labs/${lesson.slug}`}>{lesson.title}</Link>
                  </h3>
                  {lesson.summary && <p className="card-desc">{lesson.summary}</p>}
                  <div className="card-actions">
                    <Link className="btn" href={`/claude-labs/${lesson.slug}`}>
                      Open lesson
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}