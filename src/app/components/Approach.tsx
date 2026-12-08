import { ArrowRight } from 'lucide-react';
import { chooseInterest, type InterestId } from '../interest';
import { homeHref } from '../links';
import { Section } from './Section';
import { SectionHeader } from './SectionHeader';

type Stage = {
  name: string;
  service: string;
  what: string;
  outcome: string;
  interest: InterestId;
  cta: string;
};

const stages: Stage[] = [
  {
    name: 'Align',
    service: 'Leadership and team training',
    what: 'Workshops for executives, hands-on training for the teams who will use AI.',
    outcome: 'A shared AI plan, and teams who know how to use it.',
    interest: 'training',
    cta: 'Plan a training',
  },
  {
    name: 'Prepare',
    service: 'Operations audit',
    what: 'We review your tools, workflows and data, and fix what blocks AI.',
    outcome: 'A step-by-step plan your teams can carry out.',
    interest: 'audit',
    cta: 'Request an audit',
  },
  {
    name: 'Operate',
    service: 'AI agents',
    what: 'Agents that run tasks inside the tools you already use.',
    outcome: 'Agents doing real work, with your team approving changes.',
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
        intro="Start at the stage that matches where you are. The same team takes you from the first workshop to a working agent."
      />

      <ol className="mt-12 grid md:mt-16 md:grid-cols-3 md:gap-x-8">
        {stages.map((stage, i) => (
          <li key={stage.name} className="flex flex-col border-t border-line-strong py-8 md:pb-0">
            <p className="text-small tabular-nums text-faint">{String(i + 1).padStart(2, '0')}</p>
            <h3 className="mt-6 text-title font-medium">{stage.name}</h3>
            <p className="eyebrow mt-3">{stage.service}</p>
            <p className="mt-5 text-muted">{stage.what}</p>

            <div className="mt-6 border-t border-line pt-5">
              <p className="fine">What you get</p>
              <p className="mt-1 font-medium">{stage.outcome}</p>
            </div>

            <a
              href={homeHref('contact')}
              onClick={() => chooseInterest(stage.interest)}
              className="btn btn-ghost mt-6 self-start md:mt-auto md:pt-8"
            >
              {stage.cta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>
    </Section>
  );
}
