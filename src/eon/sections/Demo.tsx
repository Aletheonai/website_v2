import { CallDemo } from '../../app/components/eon/CallDemo';
import { ChapterHead } from '../../app/components/ChapterHead';
import { playerId } from '../hrefs';

/*
 * The call player: three calls to choose from. It plays by itself, muted, while on screen; "Play with sound" (or the
 * hero's "Hear a call") adds the voices. No hairline here: the section menu above draws it.
 */
export function Demo() {
  return (
    <section id="demo" aria-labelledby="demo-title" className="eon-sec eon-sec--first">
      <div className="shell">
        <ChapterHead
          num="01"
          label="A call"
          note="Fictional names"
          title="One call, start to finish."
          titleId="demo-title"
          rule={false}
        />
        <CallDemo id={playerId} className="mt-9 lg:mt-14" />
      </div>
    </section>
  );
}
