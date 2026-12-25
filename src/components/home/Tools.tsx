import { roomColor } from '@/content/rooms';
import type { Dictionary } from '@/i18n/dictionaries';

// The real icons of the tools in use, fetched by icons.mjs into public/assets/icons (their own
// colours; width and height as it printed them).
const TOOLS: {
  id: string;
  name: string;
  w: number;
  h: number;
  cls?: string;
}[] = [
  { id: 'react', name: 'React', w: 40, h: 36 },
  { id: 'nextjs', name: 'Next.js', w: 40, h: 40 },
  { id: 'typescript', name: 'TypeScript', w: 40, h: 40 },
  { id: 'tailwindcss', name: 'Tailwind CSS', w: 40, h: 24, cls: 'ic-land' },
  { id: 'angular', name: 'Angular', w: 38, h: 40 },
  { id: 'nodejs', name: 'Node.js', w: 35, h: 40 },
  { id: 'nestjs', name: 'NestJS', w: 40, h: 40 },
  { id: 'python', name: 'Python', w: 40, h: 40 },
  { id: 'fastapi', name: 'FastAPI', w: 40, h: 40 },
  { id: 'graphql', name: 'GraphQL', w: 36, h: 40 },
  { id: 'rabbitmq', name: 'RabbitMQ', w: 40, h: 40 },
  { id: 'langchain', name: 'LangChain', w: 40, h: 40, cls: 'ic-ink' },
  { id: 'openai', name: 'OpenAI', w: 39, h: 40, cls: 'ic-ink' },
  { id: 'claude', name: 'Claude', w: 40, h: 40 },
  { id: 'mongodb', name: 'MongoDB', w: 19, h: 40, cls: 'ic-tall' },
  { id: 'postgres', name: 'PostgreSQL', w: 39, h: 40 },
  { id: 'redis', name: 'Redis', w: 40, h: 34 },
  { id: 'docker', name: 'Docker', w: 40, h: 29, cls: 'ic-land' },
  { id: 'google-cloud', name: 'Google Cloud', w: 40, h: 32 },
  { id: 'git', name: 'Git', w: 40, h: 40 },
];

export default function Tools({ dict }: { dict: Dictionary['tools'] }) {
  return (
    <section
      className="section ground-base"
      data-room="tools"
      data-color={roomColor('tools')}
      id="tools"
      aria-labelledby="tools-h"
    >
      <div className="wrap">
        <div className="section-head">
          <h2 id="tools-h">{dict.heading}</h2>
          <p>{dict.intro}</p>
        </div>
        <ul className="ic-grid ic-grid--mosaic tools-grid">
          {TOOLS.map((tool) => (
            <li className="ic-cell" key={tool.id}>
              <span className="ic-tile ic-tile--40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className={`ic ic-40${tool.cls ? ` ${tool.cls}` : ''}`}
                  src={`/assets/icons/${tool.id}.svg`}
                  alt=""
                  width={tool.w}
                  height={tool.h}
                  loading="lazy"
                />
              </span>
              <div>
                <div className="ic-cell__name">{tool.name}</div>
                <div className="ic-cell__meta">{dict.meta[tool.id]}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
