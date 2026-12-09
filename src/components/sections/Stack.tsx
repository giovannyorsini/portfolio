import type { CSSProperties, ReactNode } from "react";
import { T } from "@/i18n/T";
import type { I18nKey } from "@/i18n/messages";
import { SectionHead } from "./SectionHead";

type Tool =
  { name: string; icon: string; w: number; h: number; ink?: boolean } | { name: string; glyph: ReactNode };
type Group = { title: I18nKey; desc: I18nKey; tools: Tool[] };

const ServerGlyph = (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <rect x="3" y="4" width="18" height="7" rx="1.5" />
    <rect x="3" y="13" width="18" height="7" rx="1.5" />
    <path d="M7 7.5h.01M7 16.5h.01" />
  </svg>
);

const DatabaseGlyph = (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <ellipse cx="12" cy="5" rx="8" ry="3" />
    <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
  </svg>
);

const TYPESCRIPT: Tool = { name: "TypeScript", icon: "typescript", w: 26, h: 26 };

const GROUPS: Group[] = [
  {
    title: "stack.fe.t",
    desc: "stack.fe.d",
    tools: [
      { name: "React", icon: "react", w: 26, h: 23 },
      TYPESCRIPT,
      { name: "JavaScript", icon: "javascript", w: 26, h: 26 },
      { name: "HTML", icon: "html-5", w: 18, h: 26 },
      { name: "CSS", icon: "css", w: 26, h: 26 },
    ],
  },
  {
    title: "stack.be.t",
    desc: "stack.be.d",
    tools: [
      TYPESCRIPT,
      { name: "Node.js", icon: "nodejs", w: 23, h: 26 },
      { name: "Express.js", glyph: ServerGlyph },
      { name: "Fastify", icon: "fastify", w: 26, h: 17, ink: true },
      { name: "NestJS", icon: "nestjs", w: 26, h: 26 },
      { name: "Next.js", icon: "nextjs", w: 26, h: 26, ink: true },
    ],
  },
  {
    title: "stack.db.t",
    desc: "stack.db.d",
    tools: [
      { name: "MySQL", icon: "mysql", w: 26, h: 25 },
      { name: "PostgreSQL", icon: "postgres", w: 25, h: 26 },
      { name: "MongoDB", icon: "mongodb", w: 12, h: 26 },
      { name: "SQL Server", glyph: DatabaseGlyph },
    ],
  },
  {
    title: "stack.wf.t",
    desc: "stack.wf.d",
    tools: [
      { name: "Git", icon: "git", w: 26, h: 26 },
      { name: "GitHub", icon: "github", w: 26, h: 25, ink: true },
      { name: "VS Code", icon: "visual-studio-code", w: 26, h: 26 },
    ],
  },
];

function ToolItem({ tool, index }: { tool: Tool; index: number }) {
  return (
    <li className="tool" style={{ "--i": index } as CSSProperties}>
      {"glyph" in tool ? (
        tool.glyph
      ) : (
        <img
          className={tool.ink ? "ic-ink" : undefined}
          src={`/icons/${tool.icon}.svg`}
          alt=""
          width={tool.w}
          height={tool.h}
          loading="lazy"
          decoding="async"
        />
      )}
      {tool.name}
    </li>
  );
}

export function Stack() {
  return (
    <section className="section stack" id="stack" aria-labelledby="stack-h">
      <div className="wrap grid">
        <SectionHead id="stack-h" k="stack.h" />
        <T as="p" k="stack.intro" fx="fade" className="stack-intro" data-reveal="" />
        <div className="spec">
          {GROUPS.map((group) => (
            <div key={group.title} className="spec-row" data-reveal="">
              <div className="spec-head">
                <T as="h3" k={group.title} fx="scramble" className="spec-name cond" />
                <T as="p" k={group.desc} fx="fade" className="spec-d" />
              </div>
              <ul className="tools">
                {group.tools.map((tool, i) => (
                  <ToolItem key={tool.name} tool={tool} index={i} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
