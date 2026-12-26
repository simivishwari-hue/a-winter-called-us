export interface ChatChoice {
  id: string;
  label: string;
  tone: 'funny' | 'sarcastic' | 'sweet' | 'curious' | 'unexpected' | 'end';
  reply: string;
  followUp: string;
  coins: number;
  flag?: string;
}

export interface ChatThreadStage {
  id: string;
  incoming: string;
  senderName: string;
  choices: ChatChoice[];
}

export const CH1_WHO_FIRST = [
  {
    id: 'sansii_first',
    label: 'Sansii sends the first message',
    opening: 'Hey! Okay, random question from a snowy evening — do people actually like winter, or just hot chocolate and dramatic scarves?',
    sender: 'Sansii',
  },
  {
    id: 'puru_first',
    label: 'Puru sends the first message',
    opening: 'Important announcement: I have declared myself chief critic of winter snacks. Are you in or are you wrong?',
    sender: 'Puru',
  },
];

export const CH1_STAGES: ChatThreadStage[] = [
  {
    id: 'topic_1',
    senderName: 'Everfrost Chat',
    incoming: 'A golden notification just popped up! How do you kick off this legendary conversation?',
    choices: [
      {
        id: 'c1_funny',
        label: 'Blame the weather dramatically',
        tone: 'funny',
        reply: 'My hands are officially too cold to type sensibly, so any typos tonight are legally sponsored by winter.',
        followUp: 'Haha fair enough! Typo immunity granted for the next two hours. 😂',
        coins: 8,
        flag: 'ch1_funny_opener',
      },
      {
        id: 'c1_sarcastic',
        label: 'Offer a suspiciously formal greeting',
        tone: 'sarcastic',
        reply: 'Good evening, esteemed colleague. I am writing to inquire about your scarf-to-snack ratio.',
        followUp: 'Oh wow, HR-approved winter friendship. Ratio is currently 1 scarf to 4 biscuits.',
        coins: 8,
        flag: 'ch1_sarcastic_opener',
      },
      {
        id: 'c1_sweet',
        label: 'Be genuinely warm and honest',
        tone: 'sweet',
        reply: 'Honestly, seeing your message made this chilly evening feel a lot warmer.',
        followUp: 'Okay, that was unexpectedly wholesome — thank you! Glad we started talking.',
        coins: 10,
        flag: 'ch1_sweet_opener',
      },
      {
        id: 'c1_curious',
        label: 'Ask a wildly specific question',
        tone: 'curious',
        reply: 'Quick: if you had to soundtrack this exact moment with one fictional town, what would it look like?',
        followUp: 'Definitely somewhere with warm lamps, pine trees, and zero alarms in the morning.',
        coins: 9,
        flag: 'ch1_curious_opener',
      },
      {
        id: 'c1_unexpected',
        label: 'Send a rogue penguin debate',
        tone: 'unexpected',
        reply: 'Do penguins have knees? I need answers before I can sleep.',
        followUp: 'YES THEY DO, they’re just hidden under feathers!! Great, now I’m googling bird anatomy.',
        coins: 10,
        flag: 'ch1_penguin_opener',
      },
      {
        id: 'c1_end',
        label: 'Say "brb!" and pretend to leave',
        tone: 'end',
        reply: 'Okay, goodnight already — just kidding, my curiosity won after 0.4 seconds.',
        followUp: 'Record-breaking exit! Not even two seconds long. Welcome back!',
        coins: 5,
      },
    ],
  },
  {
    id: 'topic_2',
    senderName: 'Everfrost Chat',
    incoming: 'Somehow 20 minutes vanish. Another ping arrives: "Wait — what should we do for round two?"',
    choices: [
      {
        id: 'c2_games',
        label: 'Challenge them to Two Truths & a Lie',
        tone: 'curious',
        reply: 'No escaping: Two Truths and a Lie. Winner gets bragging rights and one virtual marshmallow.',
        followUp: 'Deal! Prepare for elite-level poker-face texting.',
        coins: 10,
        flag: 'ch1_loved_games',
      },
      {
        id: 'c2_roast',
        label: 'Tease about their typing speed',
        tone: 'sarcastic',
        reply: 'I watched those three typing dots write a whole novel and turn into "yeah true".',
        followUp: 'Hey! Quality control takes time! Do not expose my draft folder!',
        coins: 9,
        flag: 'ch1_typing_tease',
      },
      {
        id: 'c2_cozy',
        label: 'Share a cozy winter vibe check',
        tone: 'sweet',
        reply: 'Low-key this is the easiest chat I’ve had in a while. Keep the fun energy going!',
        followUp: 'Same here, honestly. The conversation just flows effortlessly.',
        coins: 10,
        flag: 'ch1_cozy_vibe',
      },
    ],
  },
];

export const CH2_VOICE_NOTES = [
  {
    id: 'vn_1',
    sender: 'Sansii',
    duration: '0:14',
    transcript: '"Okay I promise I was NOT laughing at my own joke for five whole minutes… okay maybe four."',
    freqSeq: [330, 392, 440, 392, 523],
  },
  {
    id: 'vn_2',
    sender: 'Puru',
    duration: '0:19',
    transcript: '"Update from the kitchen: attempted hot cocoa, achieved tiny marshmallow mountain. Zero regrets."',
    freqSeq: [294, 330, 392, 440, 392],
  },
];

export const CALL_CONVERSATION_CARDS = [
  'What tiny win from this week deserves a tiny confetti parade?',
  'If we had a winter road-trip car right now, what snack is legally banned from the passenger seat?',
  'Describe your ideal zero-stress Sunday morning in exactly five words.',
  'What movie, game, or book world would be the coziest place to spend December?',
  'Name a totally harmless pet peeve that makes you weirdly dramatic.',
  'What is one thing you genuinely want to learn or try in 2027?',
  'If Mr. Fluff ran for Mayor of Everfrost, what would his campaign slogan be?',
  'What song always upgrades the vibe the second it starts playing?',
];
