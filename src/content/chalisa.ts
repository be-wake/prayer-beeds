/**
 * The Hanuman Chalisa: 2 opening dohas, 40 chaupais, 1 closing doha.
 * Devanagari is the single source; every other script is derived in lib/transliterate.ts.
 */
export type VerseKind = 'doha' | 'chaupai';
export type WordMeaning = { word: string; meaning: string };
export type Verse = {
  id: string;
  kind: VerseKind;
  /** Position within its kind: Doha 1-3, Chaupai 1-40. */
  number: number;
  lines: string[];
  /** The victory call spoken after the last doha. */
  jaikara?: string[];
  meaning: string;
  words: WordMeaning[];
  /** Story or allusion behind the verse. */
  note?: string;
};

type Row = [lines: string, meaning: string, words: string, note?: string];

const OPENING: Row[] = [
  [
    'श्रीगुरु चरन सरोज रज|निज मनु मुकुरु सुधारि।|बरनउँ रघुबर बिमल जसु|जो दायकु फल चारि॥',
    'I clean the mirror of my mind with the dust of my Guru’s lotus feet, and tell the spotless glory of Shri Ram, which grants the four fruits of life.',
    'चरन सरोज=lotus feet|रज=dust|मनु मुकुरु=mirror of the mind|सुधारि=having cleaned|रघुबर=best of the Raghus, Ram|बिमल जसु=spotless glory|फल चारि=the four fruits',
    'The four fruits are dharma (right living), artha (means), kama (joy) and moksha (freedom).',
  ],
  [
    'बुद्धिहीन तनु जानिके|सुमिरौं पवन-कुमार।|बल बुधि बिद्या देहु मोहिं|हरहु कलेस बिकार॥',
    'Knowing how little I understand, I remember you, son of the wind. Give me strength, wisdom and knowledge, and take away my troubles and failings.',
    'बुद्धिहीन=without understanding|सुमिरौं=I remember|पवन-कुमार=son of the wind, Hanuman|बल=strength|बुधि=wisdom|बिद्या=knowledge|हरहु=take away|कलेस बिकार=troubles and failings',
  ],
];

const CHAUPAIS: Row[] = [
  ['जय हनुमान ज्ञान गुन सागर।|जय कपीस तिहुँ लोक उजागर॥', 'Victory to Hanuman, ocean of wisdom and virtue. Victory to the lord of the vanaras, who lights up the three worlds.', 'ज्ञान गुन सागर=ocean of wisdom and virtue|कपीस=lord of the vanaras|तिहुँ लोक=the three worlds|उजागर=illuminating'],
  ['राम दूत अतुलित बल धामा।|अंजनि-पुत्र पवनसुत नामा॥', 'You are Ram’s messenger, home of strength beyond measure. You are known as Anjani’s son and the son of the wind.', 'राम दूत=messenger of Ram|अतुलित=beyond measure|बल धामा=home of strength|अंजनि-पुत्र=son of Anjani|पवनसुत=son of the wind', 'Hanuman was born to Anjani and Kesari, with the blessing of Pavan, the wind god.'],
  ['महाबीर बिक्रम बजरंगी।|कुमति निवार सुमति के संगी॥', 'Great hero, valiant, with limbs strong as a thunderbolt: you drive out dark thoughts and befriend good ones.', 'महाबीर=great hero|बिक्रम=valiant|बजरंगी=thunderbolt-limbed|कुमति=dark thinking|निवार=remove|सुमति=good sense|संगी=companion', 'Bajrangi comes from vajra-anga: a body as firm as the vajra, Indra’s thunderbolt.'],
  ['कंचन बरन बिराज सुबेसा।|कानन कुंडल कुंचित केसा॥', 'Golden in colour and finely dressed, you shine with rings in your ears and curling hair.', 'कंचन बरन=golden-hued|बिराज=shines|सुबेसा=finely dressed|कानन=in the ears|कुंडल=earrings|कुंचित केसा=curling hair'],
  ['हाथ बज्र औ ध्वजा बिराजै।|काँधे मूँज जनेऊ साजै॥', 'The thunderbolt and the banner shine in your hands, and a sacred thread of munja grass rests on your shoulder.', 'बज्र=thunderbolt|ध्वजा=banner|काँधे=on the shoulder|मूँज जनेऊ=sacred thread of munja grass|साजै=adorns'],
  ['संकर सुवन केसरीनंदन।|तेज प्रताप महा जग बंदन॥', 'Born of Shankar’s essence, joy of Kesari: the whole world bows to your radiance and majesty.', 'संकर सुवन=son of Shankar|केसरीनंदन=joy of Kesari|तेज=radiance|प्रताप=majesty|जग बंदन=revered by the world', 'Tradition sees Hanuman as a form of Shiva (Shankar), born to serve Ram.'],
  ['विद्यावान गुनी अति चातुर।|राम काज करिबे को आतुर॥', 'Learned, virtuous and very clever, you are always eager to do Ram’s work.', 'विद्यावान=learned|गुनी=virtuous|अति चातुर=very clever|राम काज=Ram’s work|आतुर=eager'],
  ['प्रभु चरित्र सुनिबे को रसिया।|राम लखन सीता मन बसिया॥', 'You delight in hearing the Lord’s story. Ram, Lakshman and Sita live in your heart.', 'प्रभु चरित्र=the Lord’s story|रसिया=one who delights|लखन=Lakshman|मन बसिया=living in the heart'],
  ['सूक्ष्म रूप धरि सियहिं दिखावा।|बिकट रूप धरि लंक जरावा॥', 'You took a tiny form to appear before Sita, and a fearsome one to set Lanka ablaze.', 'सूक्ष्म रूप=tiny form|धरि=taking on|सियहिं=to Sita|दिखावा=showed|बिकट रूप=fearsome form|लंक जरावा=burned Lanka', 'Hanuman found Sita in the Ashok grove and gave her Ram’s ring. When Ravana’s men lit his tail, he set the city on fire with it.'],
  ['भीम रूप धरि असुर सँहारे।|रामचंद्र के काज सँवारे॥', 'You took a mighty form to destroy the demons, and brought Ramchandra’s work to completion.', 'भीम रूप=mighty form|असुर=demons|सँहारे=destroyed|काज सँवारे=completed the work'],
  ['लाय सजीवन लखन जियाये।|श्रीरघुबीर हरषि उर लाये॥', 'You brought the life-giving herb and revived Lakshman, and Ram joyfully held you to his heart.', 'लाय=bringing|सजीवन=the life-giving herb|लखन=Lakshman|जियाये=revived|हरषि=joyfully|उर लाये=embraced', 'Unable to pick out the Sanjeevani herb, Hanuman carried the whole mountain to the battlefield.'],
  ['रघुपति कीन्ही बहुत बड़ाई।|तुम मम प्रिय भरतहि सम भाई॥', 'Ram praised you greatly: “You are as dear to me as my brother Bharat.”', 'रघुपति=lord of the Raghus, Ram|बहुत बड़ाई=great praise|मम प्रिय=dear to me|भरतहि सम=equal to Bharat|भाई=brother'],
  ['सहस बदन तुम्हरो जस गावैं।|अस कहि श्रीपति कंठ लगावैं॥', '“May the thousand-mouthed one sing your glory.” Saying this, Ram drew you into an embrace.', 'सहस बदन=the thousand-mouthed one|जस=glory|गावैं=sing|अस कहि=saying this|श्रीपति=lord of Shri, Ram|कंठ लगावैं=embraces', 'The thousand-mouthed one is Sheshnag, the serpent on whom Vishnu rests.'],
  ['सनकादिक ब्रह्मादि मुनीसा।|नारद सारद सहित अहीसा॥', 'Sanaka and his brothers, Brahma and the great sages, Narad, Sharada and the king of serpents all sing of you.', 'सनकादिक=Sanaka and his brothers|ब्रह्मादि=Brahma and others|मुनीसा=great sages|नारद=Narad|सारद=Sharada, Saraswati|अहीसा=king of serpents, Sheshnag', 'Ahisa joins ahi (serpent) and isa (lord): Sheshnag. Sarad is Sharada, a name of Saraswati.'],
  ['जम कुबेर दिगपाल जहाँ ते।|कबि कोबिद कहि सके कहाँ ते॥', 'Yama, Kuber and the guardians of the directions, poets and scholars: none can fully tell your glory.', 'जम=Yama|कुबेर=Kuber|दिगपाल=guardians of the directions|कबि=poets|कोबिद=scholars|कहि सके=can tell'],
  ['तुम उपकार सुग्रीवहिं कीन्हा।|राम मिलाय राज पद दीन्हा॥', 'You did Sugriv a great kindness: you brought him to Ram and gave him back his throne.', 'उपकार=kindness|सुग्रीवहिं=to Sugriv|राम मिलाय=uniting with Ram|राज पद=kingship|दीन्हा=gave'],
  ['तुम्हरो मंत्र बिभीषन माना।|लंकेस्वर भए सब जग जाना॥', 'Vibhishan took your counsel and became king of Lanka, as the whole world knows.', 'मंत्र=counsel|बिभीषन=Vibhishan|माना=accepted|लंकेस्वर=king of Lanka|सब जग=the whole world'],
  ['जुग सहस्र जोजन पर भानू।|लील्यो ताहि मधुर फल जानू॥', 'The sun is thousands of yojanas away, yet you swallowed it, taking it for a sweet fruit.', 'जुग सहस्र जोजन=thousands of yojanas|भानू=the sun|लील्यो=swallowed|ताहि=it|मधुर फल=sweet fruit', 'As a child, Hanuman saw the rising sun and leapt into the sky to eat it.'],
  ['प्रभु मुद्रिका मेलि मुख माहीं।|जलधि लाँघि गये अचरज नाहीं॥', 'You held the Lord’s ring in your mouth and leapt across the ocean. For you, that is no surprise.', 'मुद्रिका=ring|मेलि=placing|मुख माहीं=in the mouth|जलधि=ocean|लाँघि गये=leapt across|अचरज नाहीं=no surprise'],
  ['दुर्गम काज जगत के जेते।|सुगम अनुग्रह तुम्हरे तेते॥', 'However hard the tasks of this world may be, they become easy by your grace.', 'दुर्गम काज=hard tasks|जगत=the world|जेते=as many as|सुगम=easy|अनुग्रह=grace|तेते=that many'],
  ['राम दुआरे तुम रखवारे।|होत न आज्ञा बिनु पैसारे॥', 'You keep watch at Ram’s door. No one enters without your leave.', 'राम दुआरे=at Ram’s door|रखवारे=guardian|आज्ञा बिनु=without leave|पैसारे=entry'],
  ['सब सुख लहै तुम्हारी सरना।|तुम रच्छक काहू को डर ना॥', 'Every happiness is found in your shelter. With you as protector, there is nothing to fear.', 'सब सुख=every happiness|लहै=finds|सरना=shelter|रच्छक=protector|डर ना=no fear'],
  ['आपन तेज सम्हारो आपै।|तीनों लोक हाँक तें काँपै॥', 'Only you can contain your own power. The three worlds tremble at your call.', 'आपन तेज=your own power|सम्हारो आपै=you alone contain|तीनों लोक=the three worlds|हाँक=roar|काँपै=tremble'],
  ['भूत पिसाच निकट नहिं आवै।|महाबीर जब नाम सुनावै॥', 'No ghost or dark spirit comes near when your name, Mahavir, is spoken.', 'भूत पिसाच=ghosts and dark spirits|निकट=near|नहिं आवै=do not come|महाबीर=great hero|नाम सुनावै=the name is spoken'],
  ['नासै रोग हरै सब पीरा।|जपत निरंतर हनुमत बीरा॥', 'Illness fades and all pain is lifted by repeating your name without pause, brave Hanuman.', 'नासै रोग=illness is destroyed|हरै=removes|पीरा=pain|जपत निरंतर=repeating without pause|बीरा=brave one'],
  ['संकट तें हनुमान छुड़ावै।|मन क्रम बचन ध्यान जो लावै॥', 'Hanuman frees from trouble those who hold him in thought, deed and word.', 'संकट तें=from trouble|छुड़ावै=frees|मन क्रम बचन=thought, deed and word|ध्यान=attention'],
  ['सब पर राम तपस्वी राजा।|तिन के काज सकल तुम साजा॥', 'Ram, the ascetic king, is above all, and you carried out all his work.', 'सब पर=above all|तपस्वी राजा=ascetic king|तिन के काज=his work|सकल=all|साजा=carried out'],
  ['और मनोरथ जो कोई लावै।|सोइ अमित जीवन फल पावै॥', 'Whoever comes to you with a heartfelt wish receives the boundless fruit of life.', 'मनोरथ=heartfelt wish|जो कोई=whoever|अमित=boundless|जीवन फल=fruit of life|पावै=receives'],
  ['चारों जुग परताप तुम्हारा।|है परसिद्ध जगत उजियारा॥', 'Your majesty runs through all four ages. Your fame lights up the world.', 'चारों जुग=all four ages|परताप=majesty|परसिद्ध=famous|उजियारा=light', 'The four ages are Satya, Treta, Dvapar and Kali. Hanuman is held to be immortal, present in each.'],
  ['साधु संत के तुम रखवारे।|असुर निकंदन राम दुलारे॥', 'You protect the saints and the good. You destroy demons and are dearly loved by Ram.', 'साधु संत=saints and the good|रखवारे=protector|असुर निकंदन=destroyer of demons|राम दुलारे=dearly loved by Ram'],
  ['अष्ट सिद्धि नौ निधि के दाता।|अस बर दीन जानकी माता॥', 'You can grant the eight powers and nine treasures. Mother Janaki gave you this blessing.', 'अष्ट सिद्धि=eight powers|नौ निधि=nine treasures|दाता=giver|बर दीन=gave the blessing|जानकी माता=Mother Janaki, Sita'],
  ['राम रसायन तुम्हरे पासा।|सदा रहो रघुपति के दासा॥', 'You hold the nectar of devotion to Ram. You remain his servant always.', 'राम रसायन=nectar of devotion to Ram|पासा=with you|सदा=always|दासा=servant'],
  ['तुम्हरे भजन राम को पावै।|जनम जनम के दुख बिसरावै॥', 'Singing your praise leads to Ram, and the sorrows of many births are forgotten.', 'भजन=devotional singing|राम को पावै=reaches Ram|जनम जनम=birth after birth|दुख=sorrow|बिसरावै=forgets'],
  ['अंत काल रघुबर पुर जाई।|जहाँ जन्म हरि-भक्त कहाई॥', 'At life’s end they go to Ram’s own city, and wherever they are born they are known as devotees of Hari.', 'अंत काल=at the end of life|रघुबर पुर=Ram’s city|जन्म=birth|हरि-भक्त=devotee of Hari|कहाई=is called'],
  ['और देवता चित्त न धरई।|हनुमत सेइ सर्ब सुख करई॥', 'Even a heart that turns to no other deity finds every happiness by serving Hanuman.', 'और देवता=other deities|चित्त=heart, mind|न धरई=does not hold|सेइ=serving|सर्ब सुख=every happiness'],
  ['संकट कटै मिटै सब पीरा।|जो सुमिरै हनुमत बलबीरा॥', 'Troubles are cut away and all pain ends for those who remember the mighty Hanuman.', 'संकट कटै=troubles are cut away|मिटै=ends|पीरा=pain|सुमिरै=remembers|बलबीरा=mighty hero'],
  ['जै जै जै हनुमान गोसाईं।|कृपा करहु गुरु देव की नाईं॥', 'Victory, victory, victory to Lord Hanuman. Be gracious to me, as a guru is.', 'जै=victory|गोसाईं=lord, master of the senses|कृपा करहु=be gracious|गुरु देव=divine teacher|नाईं=like'],
  ['जो सत बार पाठ कर कोई।|छूटहि बंदि महा सुख होई॥', 'Whoever recites this a hundred times is freed from bondage and finds great joy.', 'सत बार=a hundred times|पाठ=recitation|छूटहि बंदि=is freed from bondage|महा सुख=great joy'],
  ['जो यह पढ़ै हनुमान चालीसा।|होय सिद्धि साखी गौरीसा॥', 'Whoever reads this Hanuman Chalisa finds fulfilment. Shiva himself is witness.', 'पढ़ै=reads|चालीसा=the forty verses|सिद्धि=fulfilment|साखी=witness|गौरीसा=lord of Gauri, Shiva'],
  ['तुलसीदास सदा हरि चेरा।|कीजै नाथ हृदय महँ डेरा॥', 'Tulsidas is forever Hari’s servant. Lord, make your home in my heart.', 'सदा=always|हरि चेरा=servant of Hari|नाथ=lord|हृदय महँ=in the heart|डेरा=dwelling', 'Tulsidas signs his poem here, as poets of his time did.'],
];

const CLOSING: Row = [
  'पवनतनय संकट हरन|मंगल मूरति रूप।|राम लखन सीता सहित|हृदय बसहु सुर भूप॥',
  'Son of the wind, remover of troubles, form of all that is blessed: live in my heart, with Ram, Lakshman and Sita, O king of the gods.',
  'पवनतनय=son of the wind|संकट हरन=remover of troubles|मंगल मूरति=form of blessing|सहित=together with|हृदय बसहु=live in my heart|सुर भूप=king of the gods',
];

function build(kind: VerseKind, number: number, [lines, meaning, words, note]: Row): Verse {
  return {
    id: `${kind === 'doha' ? 'd' : 'c'}${number}`,
    kind,
    number,
    lines: lines.split('|'),
    meaning,
    words: words.split('|').map((pair) => {
      const [word, gloss] = pair.split('=');
      return { word, meaning: gloss };
    }),
    note,
  };
}

export const VERSES: Verse[] = [
  ...OPENING.map((row, i) => build('doha', i + 1, row)),
  ...CHAUPAIS.map((row, i) => build('chaupai', i + 1, row)),
  { ...build('doha', 3, CLOSING), jaikara: ['सियावर रामचंद्र की जय।', 'पवनसुत हनुमान की जय॥'] },
];

/** The verse as it is recited, jaikara included. */
export const recitedLines = ({ lines, jaikara = [] }: Verse) => [...lines, ...jaikara];

export type Line = { verseIndex: number; lineIndex: number; text: string };

/** Every painted line in reading order; the reader moves through these. */
export const LINES: Line[] = VERSES.flatMap((verse, verseIndex) =>
  recitedLines(verse).map((text, lineIndex) => ({ verseIndex, lineIndex, text })),
);

export const verseName = (verse: Verse) =>
  `${verse.kind === 'doha' ? 'Doha' : 'Chaupai'} ${verse.number}`;

/** Where a line sits in its verse: 'Line 2 of 4', or 'Jaikara'. */
export const linePlace = (verse: Verse, lineIndex: number) =>
  lineIndex < verse.lines.length ? `Line ${lineIndex + 1} of ${verse.lines.length}` : 'Jaikara';

export const verseById = (id: string) => VERSES.find((v) => v.id === id);
