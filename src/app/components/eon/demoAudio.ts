/*
 * The demo calls' voices: one clip per spoken turn, keyed by scenario id, then the step's index in `steps`.
 * Generated once with Eon's production voices (Cartesia Sonic) and a different voice for the other side;
 * `ms` is the clip's length. A step without an entry is silent. Generated: do not edit by hand.
 */
const base = `${import.meta.env.BASE_URL}audio/demo`;

export const DEMO_AUDIO: Record<string, Record<number, { src: string; ms: number }>> = {
  hotel: {
    0: { src: `${base}/hotel/0.mp3`, ms: 6499 },
    2: { src: `${base}/hotel/2.mp3`, ms: 1631 },
    3: { src: `${base}/hotel/3.mp3`, ms: 6349 },
    4: { src: `${base}/hotel/4.mp3`, ms: 1045 },
    6: { src: `${base}/hotel/6.mp3`, ms: 3811 },
    7: { src: `${base}/hotel/7.mp3`, ms: 3668 },
    8: { src: `${base}/hotel/8.mp3`, ms: 5098 },
    9: { src: `${base}/hotel/9.mp3`, ms: 6135 },
    10: { src: `${base}/hotel/10.mp3`, ms: 4729 },
    11: { src: `${base}/hotel/11.mp3`, ms: 5251 },
  },
  clinic: {
    0: { src: `${base}/clinic/0.mp3`, ms: 419 },
    1: { src: `${base}/clinic/1.mp3`, ms: 5669 },
    2: { src: `${base}/clinic/2.mp3`, ms: 803 },
    3: { src: `${base}/clinic/3.mp3`, ms: 3520 },
    4: { src: `${base}/clinic/4.mp3`, ms: 3036 },
    5: { src: `${base}/clinic/5.mp3`, ms: 8637 },
    6: { src: `${base}/clinic/6.mp3`, ms: 3655 },
    7: { src: `${base}/clinic/7.mp3`, ms: 5901 },
    8: { src: `${base}/clinic/8.mp3`, ms: 3121 },
    9: { src: `${base}/clinic/9.mp3`, ms: 6912 },
  },
  delivery: {
    0: { src: `${base}/delivery/0.mp3`, ms: 2640 },
    1: { src: `${base}/delivery/1.mp3`, ms: 5253 },
    2: { src: `${base}/delivery/2.mp3`, ms: 2800 },
    4: { src: `${base}/delivery/4.mp3`, ms: 1760 },
    5: { src: `${base}/delivery/5.mp3`, ms: 5215 },
    6: { src: `${base}/delivery/6.mp3`, ms: 4264 },
    7: { src: `${base}/delivery/7.mp3`, ms: 7184 },
    8: { src: `${base}/delivery/8.mp3`, ms: 4777 },
    9: { src: `${base}/delivery/9.mp3`, ms: 2842 },
  },
};
