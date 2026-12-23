/*
 * The scripted calls of the Eon demo: a hotel reconfirmation (English), a clinic appointment (French) and a delivery
 * check (Arabic). Placeholder people (John Doe, Jane Doe, Dr Roe) and invented businesses (Hotel Ostrelle, Taliora
 * Travel, Meridane Health, Tavrin Market, Kestro Distribution): no real client, business or system.
 *
 * A scenario is a list of steps (turns and events) on the call's own clock (`t`, seconds from the start of the call),
 * and the details Eon checks. A turn may settle details (`settles`): they change the moment its words appear.
 * The turns are voiced (demoAudio.ts, one clip per turn, keyed by the step's index): `t` comes from the real clip
 * lengths, so a turn starts after the previous clip ends plus a short pause. Change a turn's words → regenerate its clip
 * and the times.
 */

export type Speaker = 'agent' | 'them' | 'machine';
export type CheckStatus = 'pending' | 'confirmed' | 'mismatch';
export type EventIcon = 'keypad' | 'language' | 'hold' | 'end';

/** What a turn settles: one of the details. */
export type Settle = {
  key: string;
  status: Exclude<CheckStatus, 'pending'>;
  /** The value once settled, when the booking did not hold it (a confirmation number). */
  value?: string;
  /** Under the value: the difference, in the counterpart's terms ("Hotel has room only"). */
  note?: string;
};

export type TurnStep = {
  kind: 'turn';
  who: Speaker;
  t: number;
  text: string;
  /** BCP 47 language of the words, when not English. */
  lang?: string;
  /** The English, under a turn said in another language. */
  en?: string;
  settles?: Settle[];
};

export type EventStep = {
  kind: 'event';
  icon: EventIcon;
  t: number;
  text: string;
};

export type Step = TurnStep | EventStep;

export type Check = {
  key: string;
  label: string;
  /** The record's value; '' when the record does not hold one. */
  value: string;
};

/** A part of the call, for the bar above the conversation: its name and the step it starts at. */
export type Chapter = { label: string; step: number };

export type Report = {
  tone: 'ok' | 'attn';
  status: string;
  lines: string[];
};

export type Scenario = {
  id: string;
  /** The tab's words. */
  tab: string;
  /** Who Eon calls, at the top of the screen. */
  name: string;
  /** "Eon calling for …" */
  client: string;
  /** The counterpart's name on their turns. */
  them: string;
  checksTitle: string;
  /** Six details in every scenario, so the panel keeps its size from one call to the next. */
  checks: Check[];
  /** In order, the first at step 0, the last at the step that ends the call. Labels ≤ 12 characters. */
  chapters: Chapter[];
  steps: Step[];
  report: Report;
};

export const scenarios: Scenario[] = [
  {
    id: 'hotel',
    tab: 'Hotel, English',
    name: 'Hotel Ostrelle, reservations',
    client: 'Taliora Travel',
    them: 'Front desk',
    checksTitle: 'Checked against your booking',
    checks: [
      { key: 'guest', label: 'Guest', value: 'John Doe' },
      { key: 'dates', label: 'Dates', value: '14 to 17 Nov' },
      { key: 'room', label: 'Room', value: 'Deluxe double' },
      { key: 'guests', label: 'Guests', value: '2 adults' },
      { key: 'breakfast', label: 'Breakfast', value: 'Included' },
      { key: 'number', label: 'Hotel confirmation no.', value: '' },
    ],
    chapters: [
      { label: 'Greeting', step: 0 },
      { label: 'Details', step: 4 },
      { label: 'A difference', step: 8 },
      { label: 'Result', step: 12 },
    ],
    steps: [
      {
        kind: 'turn',
        who: 'machine',
        t: 4,
        text: 'Thank you for calling Hotel Ostrelle. For reservations, press 1. For all other enquiries, press 2.',
      },
      { kind: 'event', icon: 'keypad', t: 11.1, text: 'Eon pressed 1 for “Reservations”' },
      { kind: 'turn', who: 'them', t: 14, text: 'Reservations, good morning.' },
      {
        kind: 'turn',
        who: 'agent',
        t: 16.3,
        text: 'Good morning. I’m calling from Taliora Travel to reconfirm a booking for John Doe, arriving on the 14th of November.',
      },
      { kind: 'turn', who: 'them', t: 23.5, text: 'One moment, please.' },
      { kind: 'event', icon: 'hold', t: 24.9, text: 'On hold. Eon waited.' },
      {
        kind: 'turn',
        who: 'them',
        t: 29.4,
        text: 'Thanks for waiting. Yes, John Doe, the 14th to the 17th.',
        settles: [
          { key: 'guest', status: 'confirmed' },
          { key: 'dates', status: 'confirmed' },
        ],
      },
      { kind: 'turn', who: 'agent', t: 33.9, text: 'Is that a deluxe double for two adults, with breakfast included?' },
      {
        kind: 'turn',
        who: 'them',
        t: 38.2,
        text: 'Deluxe double, two adults, yes. But I have it as room only, no breakfast.',
        settles: [
          { key: 'room', status: 'confirmed' },
          { key: 'guests', status: 'confirmed' },
          { key: 'breakfast', status: 'mismatch', note: 'Hotel has room only' },
        ],
      },
      {
        kind: 'turn',
        who: 'agent',
        t: 44,
        text: 'Thank you. Our booking shows breakfast included, so I’ll pass that to our team. Could I have your confirmation number?',
      },
      {
        kind: 'turn',
        who: 'them',
        t: 50.7,
        text: 'Of course. It’s 1 2 3 4 5.',
        settles: [{ key: 'number', status: 'confirmed', value: '12345' }],
      },
      { kind: 'turn', who: 'agent', t: 56.2, text: '1 2 3 4 5. Thank you, and have a good day.' },
      { kind: 'event', icon: 'end', t: 61.8, text: 'The front desk ended the call.' },
    ],
    report: {
      tone: 'attn',
      status: '1 item needs follow-up',
      lines: [
        'Guest, dates, room and guests confirmed. Breakfast differs: the hotel has room only. Waiting for your review.',
        'Hotel confirmation number: 12345.',
      ],
    },
  },
  {
    id: 'clinic',
    tab: 'Clinic, French',
    name: 'Jane Doe, patient',
    client: 'Meridane Health',
    them: 'Patient',
    checksTitle: 'Checked against the appointment',
    checks: [
      { key: 'name', label: 'Patient', value: 'Jane Doe' },
      { key: 'birth', label: 'Date of birth', value: '14 May 1986' },
      { key: 'time', label: 'Date and time', value: 'Thu 12 Mar, 08:30' },
      { key: 'doctor', label: 'Doctor', value: 'Dr Roe' },
      { key: 'exam', label: 'Appointment', value: 'Blood test' },
      { key: 'prep', label: 'Preparation', value: 'Fasting from 20:00' },
    ],
    chapters: [
      { label: 'Greeting', step: 0 },
      { label: 'Details', step: 3 },
      { label: 'A question', step: 8 },
      { label: 'Result', step: 10 },
    ],
    steps: [
      { kind: 'turn', who: 'them', t: 4, lang: 'fr', text: 'Allô ?', en: 'Hello?' },
      {
        kind: 'turn',
        who: 'agent',
        t: 5.1,
        lang: 'fr',
        text: 'Bonjour, ici Eon, l’assistante du centre Meridane Health. Puis-je parler à Madame Jane Doe ?',
        en: 'Hello, this is Eon, the assistant of the Meridane Health centre. May I speak to Ms Jane Doe?',
      },
      {
        kind: 'turn',
        who: 'them',
        t: 11.6,
        lang: 'fr',
        text: 'Oui, c’est moi.',
        en: 'Yes, speaking.',
        settles: [{ key: 'name', status: 'confirmed' }],
      },
      {
        kind: 'turn',
        who: 'agent',
        t: 13.1,
        lang: 'fr',
        text: 'Pour vérifier votre identité, pouvez-vous me donner votre date de naissance ?',
        en: 'To check your identity, could you give me your date of birth?',
      },
      {
        kind: 'turn',
        who: 'them',
        t: 17.2,
        lang: 'fr',
        text: 'Le 14 mai 1986.',
        en: '14 May 1986.',
        settles: [{ key: 'birth', status: 'confirmed' }],
      },
      {
        kind: 'turn',
        who: 'agent',
        t: 20.9,
        lang: 'fr',
        text: 'Merci. J’appelle pour confirmer votre rendez-vous du jeudi 12 mars à 8 h 30 avec le docteur Roe, pour une prise de sang. Vous serez présente ?',
        en: 'Thank you. I’m calling to confirm your appointment on Thursday 12 March at 8:30 with Dr Roe, for a blood test. Will you be there?',
      },
      {
        kind: 'turn',
        who: 'them',
        t: 30.2,
        lang: 'fr',
        text: 'Oui, jeudi à 8 h 30 avec le docteur Roe, je serai là.',
        en: 'Yes, Thursday at 8:30 with Dr Roe, I will be there.',
        settles: [
          { key: 'time', status: 'confirmed' },
          { key: 'doctor', status: 'confirmed' },
          { key: 'exam', status: 'confirmed' },
        ],
      },
      {
        kind: 'turn',
        who: 'agent',
        t: 34.5,
        lang: 'fr',
        text: 'Parfait. Pour la prise de sang, il faut être à jeun : rien à manger après 20 h la veille, seulement de l’eau.',
        en: 'Perfect. For the blood test you need to fast: nothing to eat after 8 pm the evening before, water only.',
      },
      {
        kind: 'turn',
        who: 'them',
        t: 41,
        lang: 'fr',
        text: 'D’accord. Et mon traitement du matin, je peux le prendre ?',
        en: 'All right. And my morning medication, can I take it?',
        settles: [{ key: 'prep', status: 'confirmed' }],
      },
      {
        kind: 'turn',
        who: 'agent',
        t: 44.8,
        lang: 'fr',
        text: 'Je ne peux pas vous répondre moi-même. Je transmets votre question à l’équipe soignante, qui vous rappellera. Bonne journée, Madame Doe.',
        en: 'I can’t answer that myself. I’m passing your question to the care team, who will call you back. Have a good day, Ms Doe.',
      },
      { kind: 'event', icon: 'end', t: 52.2, text: 'The patient ended the call.' },
    ],
    report: {
      tone: 'attn',
      status: '1 question for the care team',
      lines: [
        'Identity, time, doctor and appointment confirmed. Fasting read out and understood.',
        'The patient asks if she can take her morning medication. Eon did not answer it.',
      ],
    },
  },
  {
    id: 'delivery',
    tab: 'Delivery, Arabic',
    name: 'Tavrin Market, Beirut',
    client: 'Kestro Distribution',
    them: 'Store',
    checksTitle: 'Checked against the order',
    checks: [
      { key: 'order', label: 'Order', value: 'KES-31862' },
      { key: 'items', label: 'Items', value: 'Bottled water' },
      { key: 'quantity', label: 'Quantity', value: '20 cases' },
      { key: 'window', label: 'Delivery window', value: 'Tomorrow, 09:00–12:00' },
      { key: 'payment', label: 'Payment', value: 'Cash on delivery' },
      { key: 'receiver', label: 'Received by', value: '' },
    ],
    chapters: [
      { label: 'Greeting', step: 0 },
      { label: 'Details', step: 3 },
      { label: 'A difference', step: 6 },
      { label: 'Result', step: 10 },
    ],
    steps: [
      { kind: 'turn', who: 'them', t: 4, lang: 'ar-LB', text: 'ألو، تافرين ماركت، تفضّل.', en: 'Hello, Tavrin Market, go ahead.' },
      {
        kind: 'turn',
        who: 'agent',
        t: 7.4,
        lang: 'ar-LB',
        text: 'مرحبا، معك إيون من كيسترو للتوزيع. عم اتّصل لأكّد توصيلة بكرا الصبح.',
        en: 'Hello, this is Eon from Kestro Distribution. I’m calling to confirm tomorrow morning’s delivery.',
      },
      {
        kind: 'turn',
        who: 'them',
        t: 13.3,
        lang: 'ar-LB',
        text: 'إيه أكيد، لحظة خلّيني جيب الطلبية.',
        en: 'Yes, sure. One moment, let me get the order.',
      },
      { kind: 'event', icon: 'hold', t: 16.5, text: 'On hold. Eon waited.' },
      {
        kind: 'turn',
        who: 'them',
        t: 21,
        lang: 'ar-LB',
        text: 'إيه، الطلبية معي هون.',
        en: 'Yes, I have the order here.',
        settles: [{ key: 'order', status: 'confirmed' }],
      },
      {
        kind: 'turn',
        who: 'agent',
        t: 23.5,
        lang: 'ar-LB',
        text: 'تمام. عشرين كرتونة مي، والتسليم بكرا بين التسعة والطنعش. صح؟',
        en: 'Great. Twenty cases of water, delivered tomorrow between nine and twelve. Right?',
      },
      {
        kind: 'turn',
        who: 'them',
        t: 29.3,
        lang: 'ar-LB',
        text: 'الوقت منيح، بس نحنا طالبين تلاتين كرتونة، مش عشرين.',
        en: 'The time is fine, but we ordered thirty cases, not twenty.',
        settles: [
          { key: 'items', status: 'confirmed' },
          { key: 'window', status: 'confirmed' },
          { key: 'quantity', status: 'mismatch', note: 'Store expects 30 cases' },
        ],
      },
      {
        kind: 'turn',
        who: 'agent',
        t: 34.2,
        lang: 'ar-LB',
        text: 'ماشي، بسجّل إنّكن طالبين تلاتين، وبخبّر الفريق قبل ما تطلع الشحنة. والدفع عند التسليم، صح؟',
        en: 'Okay, I’m noting that you ordered thirty, and I’ll tell the team before the truck leaves. And payment is on delivery, right?',
      },
      {
        kind: 'turn',
        who: 'them',
        t: 42,
        lang: 'ar-LB',
        text: 'إيه، كاش عند التسليم. وجون بيكون موجود ليستلم.',
        en: 'Yes, cash on delivery. And John will be there to receive it.',
        settles: [
          { key: 'payment', status: 'confirmed' },
          { key: 'receiver', status: 'confirmed', value: 'John' },
        ],
      },
      { kind: 'turn', who: 'agent', t: 47.5, lang: 'ar-LB', text: 'ممتاز، شكراً كتير. نهارك سعيد.', en: 'Great, thank you very much. Have a nice day.' },
      { kind: 'event', icon: 'end', t: 50.7, text: 'Eon ended the call.' },
    ],
    report: {
      tone: 'attn',
      status: '1 item needs follow-up',
      lines: [
        'Order, items, delivery window and payment confirmed. John receives the delivery.',
        'Quantity differs: the store expects 30 cases, the order has 20. Sent to your team before dispatch.',
      ],
    },
  },
];
