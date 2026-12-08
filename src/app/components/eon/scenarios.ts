/*
 * The scripted calls of the Eon demo. Fictional names only: no real client, hotel, clinic or system.
 *
 * A scenario is a list of steps (turns and events) on the call's own clock (`t`, seconds from the start of the call),
 * and the details Eon checks. A turn may settle details (`settles`): they change the moment its words appear.
 */

export type Speaker = 'agent' | 'them' | 'machine';
export type CheckStatus = 'pending' | 'confirmed' | 'mismatch';
export type EventIcon = 'keypad' | 'language' | 'hold' | 'end';

/** What a turn settles: a detail (`room`) or a part of one (`identity.name`). */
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

export type CheckPart = { key: string; label: string; value: string };

export type Check = {
  key: string;
  label: string;
  /** The booking's value; '' when the booking does not hold one. */
  value: string;
  /** A detail made of parts (Identity: the name, the number). */
  parts?: CheckPart[];
};

export type Report = {
  tone: 'ok' | 'attn';
  status: string;
  lines: string[];
};

export type Scenario = {
  id: string;
  /** The tab's words. */
  tab: string;
  /** A second line under the tab, when there is one. */
  tabNote?: string;
  /** Shown under the screen for this scenario. */
  caption?: string;
  /** Who Eon calls, at the top of the screen. */
  name: string;
  /** "Eon calling for …" */
  client: string;
  /** The counterpart's name on their turns. */
  them: string;
  /** Wall clock when the call starts, "10:02". The turns' times are counted from it. */
  start: string;
  checksTitle: string;
  checks: Check[];
  steps: Step[];
  report: Report;
};

export const scenarios: Scenario[] = [
  {
    id: 'marlowe',
    tab: 'Hotel, English',
    name: 'Hotel Marlowe, reservations',
    client: 'Atlas Travel',
    them: 'Front desk',
    start: '10:01:36',
    checksTitle: 'Checked against your booking',
    checks: [
      { key: 'guest', label: 'Guest', value: 'Karim Haddad' },
      { key: 'dates', label: 'Dates', value: '14 to 17 Nov' },
      { key: 'room', label: 'Room', value: 'Deluxe double' },
      { key: 'guests', label: 'Guests', value: '2 adults' },
      { key: 'breakfast', label: 'Breakfast', value: 'Included' },
      { key: 'number', label: 'Hotel confirmation no.', value: '' },
    ],
    steps: [
      { kind: 'event', icon: 'keypad', t: 8, text: 'Phone menu answered. Eon chose “Reservations” and waited for a person.' },
      { kind: 'turn', who: 'them', t: 24, text: 'Reservations, Maya speaking.' },
      {
        kind: 'turn',
        who: 'agent',
        t: 27,
        text: 'Hi Maya, I’m calling from Atlas Travel to confirm a booking for Karim Haddad, checking in on the 14th of November.',
      },
      {
        kind: 'turn',
        who: 'them',
        t: 44,
        text: 'Let me look. Yes, Karim Haddad, the 14th to the 17th.',
        settles: [
          { key: 'guest', status: 'confirmed' },
          { key: 'dates', status: 'confirmed' },
        ],
      },
      { kind: 'turn', who: 'agent', t: 86, text: 'Is that a deluxe double for two adults, with breakfast included?' },
      {
        kind: 'turn',
        who: 'them',
        t: 94,
        text: 'Deluxe double, two adults. But I have it as room only, no breakfast.',
        settles: [
          { key: 'room', status: 'confirmed' },
          { key: 'guests', status: 'confirmed' },
          { key: 'breakfast', status: 'mismatch', note: 'Hotel has room only' },
        ],
      },
      {
        kind: 'turn',
        who: 'agent',
        t: 105,
        text: 'Thanks for checking. Our record shows breakfast included, and you have room only. I’ll flag that for our team. Could I have your confirmation number?',
      },
      {
        kind: 'turn',
        who: 'them',
        t: 146,
        text: 'Of course. It’s M 4 8 2 1.',
        settles: [{ key: 'number', status: 'confirmed', value: 'M4821' }],
      },
      { kind: 'turn', who: 'agent', t: 152, text: 'M 4 8 2 1. Thank you, Maya. Have a good day.' },
      { kind: 'event', icon: 'end', t: 164, text: 'The front desk ended the call.' },
    ],
    report: {
      tone: 'attn',
      status: '1 item needs follow-up',
      lines: [
        'Guest, dates, room and guests confirmed. Breakfast differs: the hotel has room only. Waiting for your review.',
        'Hotel confirmation number: M4821.',
      ],
    },
  },
  {
    id: 'altamar',
    tab: 'Hotel, Greek',
    name: 'Hotel Altamar',
    client: 'Cedar Travel',
    them: 'Front desk',
    start: '20:10:55',
    checksTitle: 'Checked against your booking',
    checks: [
      {
        key: 'identity',
        label: 'Identity',
        value: '',
        parts: [
          { key: 'identity.name', label: 'Name', value: '' },
          { key: 'identity.number', label: 'Confirmation number', value: '' },
        ],
      },
      { key: 'guest', label: 'Guest name', value: 'Lea Fontaine' },
      { key: 'dates', label: 'Stay dates', value: '20 to 24 Dec' },
      { key: 'party', label: 'Party', value: 'Two adults' },
      { key: 'room', label: 'Room type', value: 'Deluxe Double, Sea View' },
      { key: 'breakfast', label: 'Breakfast', value: 'Included' },
      { key: 'payment', label: 'Payment', value: 'Prepaid' },
    ],
    steps: [
      {
        kind: 'turn',
        who: 'machine',
        t: 6,
        lang: 'el',
        text: 'Καλώς ήρθατε στο Hotel Altamar. Για κρατήσεις, πατήστε 1.',
        en: 'Welcome to Hotel Altamar. For reservations, press 1.',
      },
      { kind: 'event', icon: 'keypad', t: 13, text: 'Eon pressed 1 for “Reservations”' },
      { kind: 'turn', who: 'them', t: 24, lang: 'el', text: 'Κρατήσεις, καλησπέρα σας.', en: 'Reservations, good afternoon.' },
      {
        kind: 'turn',
        who: 'agent',
        t: 27,
        text: 'Good afternoon. I’m calling from Cedar Travel to confirm a booking for Ms Lea Fontaine, arriving on 20 December.',
      },
      { kind: 'turn', who: 'them', t: 38, lang: 'el', text: 'Μια στιγμή να κοιτάξω.', en: 'One moment, let me look.' },
      { kind: 'event', icon: 'hold', t: 41, text: 'On hold for 40 seconds. Eon waited.' },
      {
        kind: 'turn',
        who: 'them',
        t: 81,
        lang: 'el',
        text: 'Ναι, Fontaine, τη βλέπω.',
        en: 'Yes, Fontaine, I see it.',
        settles: [{ key: 'guest', status: 'confirmed' }],
      },
      { kind: 'event', icon: 'language', t: 85, text: 'Eon switched to Greek' },
      {
        kind: 'turn',
        who: 'agent',
        t: 85,
        lang: 'el',
        text: 'Ευχαριστώ. Με ποιον μιλάω, και ποιος είναι ο αριθμός επιβεβαίωσης;',
        en: 'Thank you. Who am I speaking with, and what is the confirmation number?',
      },
      {
        kind: 'turn',
        who: 'them',
        t: 96,
        lang: 'el',
        text: 'Ελένη. Ο αριθμός είναι 447120.',
        en: 'Eleni. The number is 447120.',
        settles: [
          { key: 'identity.name', status: 'confirmed', value: 'Eleni' },
          { key: 'identity.number', status: 'confirmed', value: '447120' },
        ],
      },
      {
        kind: 'turn',
        who: 'agent',
        t: 108,
        lang: 'el',
        text: 'Ευχαριστώ, Ελένη. Από 20 έως 24 Δεκεμβρίου, για δύο ενήλικες, δίκλινο Deluxe με θέα θάλασσα, με πρωινό και προπληρωμένη. Σωστά;',
        en: 'Thank you, Eleni. From 20 to 24 December, for two adults, a Deluxe Double with sea view, with breakfast and prepaid. Is that right?',
      },
      {
        kind: 'turn',
        who: 'them',
        t: 131,
        lang: 'el',
        text: 'Ναι, 20 με 24, δύο ενήλικες, Deluxe με θέα θάλασσα. Με πρωινό, και είναι πληρωμένη.',
        en: 'Yes, 20 to 24, two adults, Deluxe with sea view. With breakfast, and it is paid.',
        settles: [
          { key: 'dates', status: 'confirmed' },
          { key: 'party', status: 'confirmed' },
          { key: 'room', status: 'confirmed' },
          { key: 'breakfast', status: 'confirmed' },
          { key: 'payment', status: 'confirmed' },
        ],
      },
      {
        kind: 'turn',
        who: 'agent',
        t: 147,
        lang: 'el',
        text: 'Τέλεια, σας ευχαριστώ πολύ. Καλό βράδυ.',
        en: 'Perfect, thank you very much. Have a good evening.',
      },
      { kind: 'event', icon: 'end', t: 156, text: 'Eon ended the call.' },
    ],
    report: {
      tone: 'ok',
      status: 'All details confirmed',
      lines: [
        'All 7 details confirmed by Eleni at the front desk. Hotel confirmation number: 447120.',
        'Ready to write back to your booking system.',
      ],
    },
  },
  {
    id: 'clinic',
    tab: 'Clinic, French',
    tabNote: 'Next use case',
    caption: 'Example: a next use case. The hotel call is in production today.',
    name: 'Claire Moreau, patient',
    client: 'Centre médical Arcadie',
    them: 'Patient',
    start: '16:40:05',
    checksTitle: 'Checked against the appointment',
    checks: [
      {
        key: 'identity',
        label: 'Identity',
        value: '',
        parts: [
          { key: 'identity.name', label: 'Name', value: 'Claire Moreau' },
          { key: 'identity.birth', label: 'Date of birth', value: '14 May 1986' },
        ],
      },
      { key: 'time', label: 'Date and time', value: 'Thu 12 Mar, 08:30' },
      { key: 'doctor', label: 'Doctor', value: 'Dr Leroy' },
      { key: 'exam', label: 'Appointment', value: 'Blood test' },
      { key: 'prep', label: 'Preparation read out', value: 'Fasting from 20:00' },
    ],
    steps: [
      { kind: 'turn', who: 'them', t: 7, lang: 'fr', text: 'Allô ?', en: 'Hello?' },
      {
        kind: 'turn',
        who: 'agent',
        t: 9,
        lang: 'fr',
        text: 'Bonjour, ici Eon, l’assistant du Centre médical Arcadie. Je souhaite parler à Madame Claire Moreau.',
        en: 'Hello, this is Eon, the assistant of Centre médical Arcadie. I would like to speak to Ms Claire Moreau.',
      },
      {
        kind: 'turn',
        who: 'them',
        t: 17,
        lang: 'fr',
        text: 'Oui, c’est moi.',
        en: 'Yes, speaking.',
        settles: [{ key: 'identity.name', status: 'confirmed' }],
      },
      {
        kind: 'turn',
        who: 'agent',
        t: 19,
        lang: 'fr',
        text: 'Pour vérifier votre identité, pouvez-vous me donner votre date de naissance ?',
        en: 'To check your identity, could you give me your date of birth?',
      },
      {
        kind: 'turn',
        who: 'them',
        t: 25,
        lang: 'fr',
        text: 'Le 14 mai 1986.',
        en: '14 May 1986.',
        settles: [{ key: 'identity.birth', status: 'confirmed' }],
      },
      {
        kind: 'turn',
        who: 'agent',
        t: 29,
        lang: 'fr',
        text: 'Merci. Je vous appelle pour confirmer votre rendez-vous du jeudi 12 mars à 8 h 30 avec le docteur Leroy, pour une prise de sang. Vous serez présente ?',
        en: 'Thank you. I’m calling to confirm your appointment on Thursday 12 March at 8:30 with Dr Leroy, for a blood test. Will you be there?',
      },
      {
        kind: 'turn',
        who: 'them',
        t: 44,
        lang: 'fr',
        text: 'Oui, jeudi à 8 h 30 avec le docteur Leroy, je serai là.',
        en: 'Yes, Thursday at 8:30 with Dr Leroy, I will be there.',
        settles: [
          { key: 'time', status: 'confirmed' },
          { key: 'doctor', status: 'confirmed' },
          { key: 'exam', status: 'confirmed' },
        ],
      },
      {
        kind: 'turn',
        who: 'agent',
        t: 51,
        lang: 'fr',
        text: 'Parfait. Pour la prise de sang, il faut être à jeun : rien à manger après 20 h la veille, seulement de l’eau.',
        en: 'Perfect. For the blood test you need to fast: nothing to eat after 8 pm the evening before, water only.',
      },
      {
        kind: 'turn',
        who: 'them',
        t: 65,
        lang: 'fr',
        text: 'D’accord. Et mon traitement du matin, je peux le prendre ?',
        en: 'All right. And my morning medication, can I take it?',
        settles: [{ key: 'prep', status: 'confirmed' }],
      },
      {
        kind: 'turn',
        who: 'agent',
        t: 71,
        lang: 'fr',
        text: 'Je ne peux pas vous le confirmer moi-même. Je transmets votre question à l’équipe soignante. Bonne fin de journée, Madame Moreau.',
        en: 'I can’t confirm that myself. I’m passing your question to the care team. Have a good evening, Ms Moreau.',
      },
      { kind: 'event', icon: 'end', t: 84, text: 'The patient ended the call.' },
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
];
