import { CallDemo } from '../../app/components/eon/CallDemo';

/*
 * The call replay, dark: a product window on the night ground (a slim window bar, the call screen inside). It plays
 * by itself, muted, while on screen; "Play with sound" adds Eon's voice.
 */
export function Demo() {
  return (
    <section id="demo" aria-labelledby="demo-title" className="on-dark on-night section !pt-8 md:!pt-12">
      <div className="shell">
        <h2 id="demo-title" className="title max-w-[18ch] text-ink-text">
          One call, start to finish.
        </h2>

        <div className="eon-window mt-10 md:mt-14">
          <div className="eon-window__bar">
            <span className="flex items-center gap-2">
              <span className="eon-window__mark" aria-hidden="true" />
              Eon
              <span className="text-ink-faint">/ Calls</span>
            </span>
            <span className="example-tag">Example · fictional names</span>
          </div>
          <div className="eon-window__body">
            <CallDemo />
          </div>
        </div>
      </div>
    </section>
  );
}
