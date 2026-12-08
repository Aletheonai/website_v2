import type { ComponentType } from 'react';
import { ArrowRight } from 'lucide-react';
import { chooseInterest, type InterestId } from '../interest';
import { homeHref } from '../links';
import { AgendaCard, AuditCard, TasksCard } from './home/StageCards';
import { DrawRule } from './motion';
import { Section } from './Section';
import { SectionHeader } from './SectionHeader';

type Stage = {
  name: string;
  service: string;
  line: string;
  Card: ComponentType<{ delay?: number }>;
  interest: InterestId;
  cta: string;
};

const stages: Stage[] = [
  {
    name: 'Align',
    service: 'Training',
    line: 'Workshops for leaders, hands-on training for teams.',
    Card: AgendaCard,
    interest: 'training',
    cta: 'Plan a training',
  },
  {
    name: 'Prepare',
    service: 'Operations audit',
    line: 'We review tools, workflows and data, and fix what blocks AI.',
    Card: AuditCard,
    interest: 'audit',
    cta: 'Request an audit',
  },
  {
    name: 'Operate',
    service: 'AI agents',
    line: 'Agents work in your tools. Your team approves changes.',
    Card: TasksCard,
    interest: 'agents',
    cta: 'Discuss an agent',
  },
];

export function Approach() {
  return (
    <Section id="approach" tone="ivory" labelledBy="approach-title">
      <SectionHeader
        id="approach-title"
        eyebrow="Approach"
        title="Three stages, one team"
        intro="Start where you are. The same team takes you from the first workshop to a working agent."
      />

      <div className="relative mt-12 md:mt-16">
        {/* The journey: one rule across the three stages, drawn left to right. */}
        <DrawRule className="absolute inset-x-0 top-0 hidden h-px bg-line-strong lg:block" />
        <ol className="grid gap-y-14 lg:grid-cols-3 lg:gap-x-8">
          {stages.map(({ name, service, line, Card, interest, cta }, i) => (
            <li
              key={name}
              className="grid gap-6 border-t border-line-strong md:grid-cols-2 md:gap-x-8 lg:flex lg:flex-col lg:border-t-0"
            >
              <div className="flex flex-col">
                <span className="hm-node" aria-hidden="true" />
                <p className="mt-6 text-small tabular-nums text-faint">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-3 text-title font-medium">{name}</h3>
                <p className="eyebrow mt-3">{service}</p>
                <p className="mt-4 max-w-[26rem] text-muted lg:min-h-[3.2em]">{line}</p>
              </div>
              <div className="flex flex-col gap-5 md:pt-8 lg:flex-1 lg:pt-0">
                <Card delay={i * 450} />
                <a
                  href={homeHref('contact')}
                  onClick={() => chooseInterest(interest)}
                  className="btn btn-ghost self-start lg:mt-auto"
                >
                  {cta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
