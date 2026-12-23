/*
 * The looping calls of CallConsole (and the call CallStory tells). Placeholder names only: John Doe, Jane Doe,
 * Richard Roe, Mary Roe; invented businesses (Hotel Ostrelle, Brivenza Hospital); Eon's clients are invented too
 * (Taliora Travel, Meridane Health). Each call settles six
 * details against the record; exactly one differs (so the panel can keep room for one note and never changes size).
 */
export type Settle = [key: string, status: 'ok' | 'attn', value?: string];

export type Line = { who: 'eon' | 'them'; text: string; en: string; set?: Settle[] };

export type CheckDef = { key: string; label: string; value: string };

export type Script = {
  /** Who Eon calls, at the top of the panel. */
  place: string;
  city: string;
  language: string;
  lang: string;
  them: string;
  /** "Checked against the booking". */
  checksTitle: string;
  /** What the call is for, after the city and language ("reservation check"). */
  purpose: string;
  /** Six details, in order. */
  checks: CheckDef[];
  /** The amber note under the detail that differs. */
  note: string;
  /** The same difference in one or two words, for the compact grid of checks ("Room only"). */
  found: string;
  /** For the text alternative: what was called and checked ("a hotel booking"). */
  what: string;
  /** The result written back after the call ("Confirmed with differences"). */
  result: string;
  lines: Line[];
};

const HOTEL_CHECKS = (guest: string, dates: string, room: string, party: string): CheckDef[] => [
  { key: 'guest', label: 'Guest name', value: guest },
  { key: 'dates', label: 'Stay dates', value: dates },
  { key: 'room', label: 'Room type', value: room },
  { key: 'party', label: 'Party', value: party },
  { key: 'breakfast', label: 'Breakfast', value: 'Included' },
  { key: 'conf', label: 'Confirmation no.', value: 'Pending' },
];

export const SCRIPTS: Record<'hotel-fr' | 'hotel-tr' | 'hotel-it' | 'hotel-ar' | 'claim-it', Script> = {
  'hotel-fr': {
    place: 'Hotel Ostrelle',
    city: 'Nice',
    language: 'French',
    lang: 'fr',
    them: 'Front desk',
    checksTitle: 'Checked against the booking',
    purpose: 'reservation check',
    checks: HOTEL_CHECKS('John Doe', '14 to 17 May', 'Superior double', 'Two adults'),
    note: 'Hotel has room only',
    found: 'Room only',
    what: 'a hotel booking',
    result: 'Confirmed with differences',
    lines: [
      { who: 'them', text: 'Hôtel Ostrelle, bonjour.', en: 'Hotel Ostrelle, good morning.' },
      {
        who: 'eon',
        text: 'Bonjour, ici Eon, de Taliora Travel. J’appelle pour confirmer la réservation de M. John Doe.',
        en: 'Hello, this is Eon from Taliora Travel. I’m calling to confirm Mr John Doe’s booking.',
      },
      {
        who: 'them',
        text: 'Oui, je la vois. Du 14 au 17 mai, chambre double supérieure.',
        en: 'Yes, I see it. 14 to 17 May, superior double room.',
        set: [['guest', 'ok'], ['dates', 'ok'], ['room', 'ok']],
      },
      { who: 'eon', text: 'Parfait. Pour deux adultes, petit-déjeuner inclus ?', en: 'Perfect. For two adults, breakfast included?' },
      {
        who: 'them',
        text: 'Deux adultes, oui. Mais la réservation est sans petit-déjeuner.',
        en: 'Two adults, yes. But the booking is without breakfast.',
        set: [['party', 'ok'], ['breakfast', 'attn']],
      },
      {
        who: 'eon',
        text: 'Merci, je le note. Pouvez-vous me donner le numéro de confirmation ?',
        en: 'Thank you, I’ll note it. Could you give me the confirmation number?',
      },
      { who: 'them', text: 'C’est le 12345.', en: 'It’s 12345.', set: [['conf', 'ok', '12345']] },
      { who: 'eon', text: 'Merci beaucoup, bonne journée.', en: 'Thank you very much, have a good day.' },
    ],
  },
  'hotel-tr': {
    place: 'Hotel Calvessa',
    city: 'Antalya',
    language: 'Turkish',
    lang: 'tr',
    them: 'Reception',
    checksTitle: 'Checked against the booking',
    purpose: 'reservation check',
    checks: HOTEL_CHECKS('Jane Doe', '2 to 6 June', 'Double, sea view', '2 adults, 1 child'),
    note: 'Hotel has two adults',
    found: 'Two adults',
    what: 'a hotel booking',
    result: 'Confirmed with differences',
    lines: [
      { who: 'them', text: 'Hotel Calvessa, iyi günler.', en: 'Hotel Calvessa, good afternoon.' },
      {
        who: 'eon',
        text: 'İyi günler, ben Taliora Travel’dan Eon. Jane Doe adına rezervasyonu teyit etmek için arıyorum.',
        en: 'Good afternoon, this is Eon from Taliora Travel. I’m calling to confirm the booking for Jane Doe.',
      },
      {
        who: 'them',
        text: 'Bir saniye bakıyorum. Evet, 2–6 Haziran, deniz manzaralı oda.',
        en: 'One moment, let me look. Yes, 2–6 June, sea-view room.',
        set: [['guest', 'ok'], ['dates', 'ok'], ['room', 'ok']],
      },
      { who: 'eon', text: 'Teşekkürler. İki yetişkin ve bir çocuk, değil mi?', en: 'Thank you. Two adults and one child, correct?' },
      { who: 'them', text: 'Burada iki yetişkin görünüyor, çocuk yok.', en: 'I see two adults here, no child.', set: [['party', 'attn']] },
      { who: 'eon', text: 'Anladım, not alıyorum. Kahvaltı dahil mi?', en: 'Understood, I’m noting it. Is breakfast included?' },
      {
        who: 'them',
        text: 'Evet, kahvaltı dahil. Onay numarası 67890.',
        en: 'Yes, breakfast is included. The confirmation number is 67890.',
        set: [['breakfast', 'ok'], ['conf', 'ok', '67890']],
      },
      { who: 'eon', text: 'Çok teşekkürler, iyi çalışmalar.', en: 'Thank you very much, have a good day.' },
    ],
  },
  'hotel-it': {
    place: 'Hotel Orvenna',
    city: 'Lake Como',
    language: 'Italian',
    lang: 'it',
    them: 'Front desk',
    checksTitle: 'Checked against the booking',
    purpose: 'reservation check',
    checks: HOTEL_CHECKS('Mary Roe', '9 to 12 July', 'Double, lake view', 'Two adults'),
    note: 'Hotel has classic double',
    found: 'Classic double',
    what: 'a hotel booking',
    result: 'Confirmed with differences',
    lines: [
      { who: 'them', text: 'Hotel Orvenna, buongiorno.', en: 'Hotel Orvenna, good morning.' },
      {
        who: 'eon',
        text: 'Buongiorno, sono Eon di Taliora Travel. Chiamo per confermare la prenotazione della signora Mary Roe.',
        en: 'Good morning, this is Eon from Taliora Travel. I’m calling to confirm Ms Mary Roe’s booking.',
      },
      {
        who: 'them',
        text: 'Sì, eccola. Dal 9 al 12 luglio, camera doppia classica.',
        en: 'Yes, here it is. 9 to 12 July, classic double room.',
        set: [['guest', 'ok'], ['dates', 'ok'], ['room', 'attn']],
      },
      { who: 'eon', text: 'Grazie, lo segnalo. Due adulti, con colazione inclusa?', en: 'Thank you, I’ll flag it. Two adults, breakfast included?' },
      { who: 'them', text: 'Sì, due adulti con colazione.', en: 'Yes, two adults with breakfast.', set: [['party', 'ok'], ['breakfast', 'ok']] },
      { who: 'eon', text: 'Mi può dare il numero di conferma?', en: 'Could you give me the confirmation number?' },
      { who: 'them', text: 'Certo, è 24680.', en: 'Of course, it’s 24680.', set: [['conf', 'ok', '24680']] },
      { who: 'eon', text: 'Grazie mille, buona giornata.', en: 'Thank you very much, have a good day.' },
    ],
  },
  'hotel-ar': {
    place: 'Hotel Samarel',
    city: 'Beirut',
    language: 'Arabic',
    lang: 'ar-LB',
    them: 'Reception',
    checksTitle: 'Checked against the booking',
    purpose: 'reservation check',
    checks: HOTEL_CHECKS('Richard Roe', '20 to 23 Aug', 'Double, city view', 'Two adults'),
    note: 'Hotel has room only',
    found: 'Room only',
    what: 'a hotel booking',
    result: 'Confirmed with differences',
    lines: [
      { who: 'them', text: 'أوتيل سامريل، مرحبا.', en: 'Hotel Samarel, hello.' },
      {
        who: 'eon',
        text: 'مرحبا، معك إيون من تاليورا ترافل. عم اتصل لأكّد حجز السيد ريتشارد رو.',
        en: 'Hello, this is Eon from Taliora Travel. I’m calling to confirm Mr Richard Roe’s booking.',
      },
      {
        who: 'them',
        text: 'إيه، لحظة… لقيته. من ٢٠ لـ ٢٣ آب، أوضة دبل عالمدينة.',
        en: 'Yes, one moment… found it. 20 to 23 August, double room with city view.',
        set: [['guest', 'ok'], ['dates', 'ok'], ['room', 'ok']],
      },
      { who: 'eon', text: 'تمام. شخصين، والترويقة مشمولة؟', en: 'Great. Two people, and breakfast is included?' },
      {
        who: 'them',
        text: 'شخصين إيه، بس الترويقة مش مشمولة بالحجز.',
        en: 'Two people, yes, but breakfast isn’t included in the booking.',
        set: [['party', 'ok'], ['breakfast', 'attn']],
      },
      { who: 'eon', text: 'ماشي، بسجّلها. فيك تعطيني رقم التأكيد؟', en: 'Okay, I’ll note it. Can you give me the confirmation number?' },
      { who: 'them', text: 'أكيد، ١٣٥٧٩.', en: 'Sure, 13579.', set: [['conf', 'ok', '13579']] },
      { who: 'eon', text: 'ميرسي كتير، نهارك سعيد.', en: 'Thanks a lot, have a nice day.' },
    ],
  },
  'claim-it': {
    place: 'Brivenza Hospital',
    city: 'Milan',
    language: 'Italian',
    lang: 'it',
    them: 'Admissions',
    checksTitle: 'Checked against the claim',
    purpose: 'admission check',
    checks: [
      { key: 'patient', label: 'Patient', value: 'John Doe' },
      { key: 'admitted', label: 'Admitted', value: '3 March' },
      { key: 'ward', label: 'Department', value: 'Cardiology' },
      { key: 'stay', label: 'Expected stay', value: '3 nights' },
      { key: 'approval', label: 'Approval no.', value: 'Pending' },
      { key: 'claim', label: 'Claim status', value: 'Pending' },
    ],
    note: 'Hospital has 5 nights',
    found: '5 nights',
    what: 'a hospital admission and its claim',
    result: 'Checked, one difference',
    lines: [
      { who: 'them', text: 'Accettazione, buongiorno.', en: 'Admissions, good morning.' },
      {
        who: 'eon',
        text: 'Buongiorno, sono Eon di Meridane Health. Chiamo per verificare il ricovero del signor John Doe.',
        en: 'Good morning, this is Eon from Meridane Health. I’m calling to check Mr John Doe’s admission.',
      },
      {
        who: 'them',
        text: 'Sì, ricoverato il 3 marzo in cardiologia.',
        en: 'Yes, admitted on 3 March to cardiology.',
        set: [['patient', 'ok'], ['admitted', 'ok'], ['ward', 'ok']],
      },
      { who: 'eon', text: 'Grazie. La degenza prevista è di tre notti?', en: 'Thank you. Is the expected stay three nights?' },
      { who: 'them', text: 'No, il medico ne ha previste cinque.', en: 'No, the doctor has planned five.', set: [['stay', 'attn']] },
      {
        who: 'eon',
        text: 'Grazie, lo segnalo. Mi conferma il numero di autorizzazione e lo stato della pratica?',
        en: 'Thank you, I’ll flag it. Can you confirm the approval number and the claim status?',
      },
      {
        who: 'them',
        text: 'Autorizzazione MRD-0001, pratica inviata ieri.',
        en: 'Approval MRD-0001, claim sent yesterday.',
        set: [['approval', 'ok', 'MRD-0001'], ['claim', 'ok', 'Sent']],
      },
      { who: 'eon', text: 'Grazie mille, buona giornata.', en: 'Thank you very much, have a good day.' },
    ],
  },
};

/**
 * Today's list beside the call (CallConsole variant="wide"): placeholder people, invented businesses of several kinds.
 * The row at LIVE_ROW is the call in progress: the console fills it from its scenario and moves it on as the call goes.
 */
export type ListRow = { person: string; place: string; status: 'ok' | 'attn' | 'pending'; word: string };

export const TODAY: ListRow[] = [
  { person: 'Jane Doe', place: 'Valmora Clinic, Paris', status: 'ok', word: 'Confirmed' },
  { person: 'Richard Roe', place: 'Corvane Market, London', status: 'attn', word: 'Differences' },
  { person: 'John Doe', place: 'Hotel Ostrelle, Nice', status: 'pending', word: '14:05' },
  { person: 'Mary Major', place: 'Quintar Logistics, Vienna', status: 'pending', word: '14:20' },
  { person: 'John Roe', place: 'Kirasen Store, Tokyo', status: 'pending', word: '14:35' },
  { person: 'Jane Roe', place: 'Brivenza Hospital, Milan', status: 'pending', word: '14:50' },
];
export const LIVE_ROW = 2;
export const TODAY_NOTE = '6 calls · 14 May';

/** How many lines are already on screen when the console starts and at every loop (the first exchange and the answer). */
export const OPENING_LINES = 3;

/** When each line starts and how long it is spoken (s from the start of the loop). Ringing first. */
export const RING = 2.6;
export const HOLD = 7;

export function timeline(lines: Line[]) {
  let t = RING + 0.3;
  const out = lines.map((l) => {
    const dur = Math.min(3.8, Math.max(1.5, l.en.length * 0.042));
    const at = t;
    t += dur + 0.75;
    return { at, dur };
  });
  return { times: out, end: t - 0.3 };
}
