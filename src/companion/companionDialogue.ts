import { CompanionEmotion } from './companionStates';

type DialogueBank = Record<CompanionEmotion, string[]>;

const SHARED_FALLBACK_LINES: DialogueBank = {
  idle: [
    'Whenever you are ready, one small step is plenty.',
    'The woodland is calm and bright today.',
  ],
  happy: [
    'That felt wonderful! Ready for our next little step?',
    'Look at us making steady progress together!',
  ],
  task_completed: [
    'Hooray! Another quest checked off our adventure log!',
    'Look at us go! Every completed quest grows our world!',
  ],
  celebrating: [
    'That was amazing! Let us keep this bright little streak going!',
    'A full-on forest fiesta! Every step helped us get here!',
  ],
  task_streak: [
    'We are growing stronger together, day by day!',
    'Look at that steady streak — I am so proud of us!',
  ],
  disappointed: [
    'It is okay to miss a day. We can begin gently again today.',
    'Rest happens. Your points are safe, and a fresh path awaits.',
  ],
  speaking: [
    'Welcome back! I missed our little woodland adventures.',
    'Tap any quest whenever you are ready—I am cheering for you!',
    'Our forest clearing feels extra cozy with you here.',
  ],
  sleeping: [
    'Zzz… resting softly beneath the oak leaves…',
    'Zzz… dreaming of warm lanterns and quiet trails…',
  ],
  listening: [
    'Hm? I am right here with you!',
    'All ears, adventurer!',
  ],
};

const CHARACTER_DIALOGUE_OVERRIDES: Record<string, Partial<DialogueBank>> = {
  'fox-ranger': {
    idle: ['Sniffing the morning breeze—ready to explore when you are!'],
    happy: ['Trail marked! That was a crisp step forward!'],
    task_completed: ['Compass locked on victory! Look at us blazing this trail!'],
    celebrating: ['Trail conquered! My tail cannot keep up with all this cheering!'],
    task_streak: ['Day after day, our map of habits keeps growing!'],
    disappointed: ['Even rangers lose the trail sometimes. Let us take one calm step today.'],
    speaking: [
      'Welcome back, explorer! Our forest path is waiting.',
      'My compass says today is a great day for one small quest!',
      'Every habit you complete lights up our woodland clearing!',
    ],
    listening: ['Ears perked! Where are we heading next?'],
  },
  'owl-mage': {
    idle: ['The pages are open and the lantern is warm.'],
    happy: ['A thoughtful victory! Wisdom grows in small moments.'],
    task_completed: ['Marvelous focus! Even the stars seem brighter today.'],
    task_streak: ['Steady discipline is the finest magic of all.'],
    speaking: ['Greetings, scholar. Shall we tend a quiet quest?'],
    listening: ['Listening closely, my friend.'],
  },
  'deer-druid': {
    idle: ['Breathe in the soft meadow air. No rush today.'],
    happy: ['Gentle and steady—a new wildflower just bloomed!'],
    task_completed: ['The whole blossom grove is humming with joy!'],
    task_streak: ['Your gentle consistency keeps the meadow flourishing.'],
    speaking: ['Welcome back to the grove. Take a calm breath with me.'],
    listening: ['I am right beside you in the meadow.'],
  },
  'beaver-artificer': {
    idle: ['Tools are tidy by the riverside whenever you feel ready.'],
    happy: ['Solid work! Another sturdy plank in place.'],
    task_completed: ['Look at that craftsmanship—we are building something great!'],
    task_streak: ['Brick by brick, day by day—this shelter is thriving!'],
    speaking: ['Good to see you back at the workshop!'],
    listening: ['Ready when you are, builder!'],
  },
  'squirrel-bard': {
    idle: ['Humming a little tune while waiting for our next quest!'],
    happy: ['Bravo! That deserves a cheerful acorn chime!'],
    task_completed: ['Encore! Encore! We are unstoppable today!'],
    task_streak: ['What a rhythm! Our streak song sounds sweeter every day!'],
    speaking: ['Hooray, you are back! Ready for a joyful verse?'],
    listening: ['Ooh, what tune shall we play next?'],
  },
  'rabbit-sorcerer': {
    idle: ['Stirring a warm cup of moonpetal tea for us.'],
    happy: ['A tiny spark of everyday magic—well done!'],
    task_completed: ['Whoosh! Look at all those golden sparkles!'],
    task_streak: ['Quiet wishes turn real when we show up each day.'],
    speaking: ['Hello again, dreamer! I saved a cozy spot for you.'],
    listening: ['Listening with soft ears!'],
  },
  'bear-paladin': {
    idle: ['Standing steady beside the hearth. Take your time.'],
    happy: ['Well earned! Steady and true wins the day.'],
    task_completed: ['Hearty cheers! Nothing can shake this cozy momentum!'],
    task_streak: ['True strength is simply returning with kindness each day.'],
    speaking: ['Welcome home, friend. The hearth is warm for you.'],
    listening: ['I am right here, steady as ever.'],
  },
  'cat-monk': {
    idle: ['Basking in a quiet sunbeam on the veranda.'],
    happy: ['Peaceful and effortless—nicely completed.'],
    task_completed: ['Purr-fect harmony! What a lovely flow today!'],
    task_streak: ['Day by day, calm balance becomes second nature.'],
    speaking: ['Welcome back. Let us move at a gentle, mindful pace.'],
    listening: ['Mrr? Listening peacefully.'],
  },
  'wolf-warrior': {
    idle: ['Resting by the campfire, ready for today’s challenge.'],
    happy: ['Clean strike! Another quest conquered!'],
    task_completed: ['What a surge of courage! Keep that warm momentum!'],
    task_streak: ['Our pack grows stronger with every steady day.'],
    speaking: ['Welcome back to camp! Ready to tackle one quest?'],
    listening: ['Standing ready—what is our next move?'],
  },
  'black-cat-rogue': {
    idle: ['Watching the twilight rooftops—pick any quest you like.'],
    happy: ['Smoothly done. Quietly pocketed those golden points!'],
    task_completed: ['Clever streak! Nobody moves quite like us tonight!'],
    task_streak: ['Quietly consistent, effortlessly sharp. Well played.'],
    speaking: ['Oh, you are back. Ready for a clever little quest?'],
    listening: ['Mm? You have my full attention.'],
  },
};

export function getCompanionDialogue(
  avatarId: string,
  emotion: CompanionEmotion,
  seedIndex = 0,
): string {
  const customLines = CHARACTER_DIALOGUE_OVERRIDES[avatarId]?.[emotion];
  const lines =
    customLines && customLines.length > 0
      ? [...customLines, ...SHARED_FALLBACK_LINES[emotion]]
      : SHARED_FALLBACK_LINES[emotion];

  const safeIndex = Math.abs(seedIndex) % lines.length;
  return lines[safeIndex];
}
