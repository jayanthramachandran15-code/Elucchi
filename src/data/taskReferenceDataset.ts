import { TaskGrade } from '../types/elucchi';

/** Curated local calibration corpus. Bump this when examples or calibration change. */
export const TASK_REFERENCE_DATASET_VERSION = 2;

export type TaskCategory =
  | 'education' | 'fitness' | 'household' | 'creative' | 'professional'
  | 'personal-development' | 'health-wellness' | 'social' | 'technical' | 'projects';

export interface TaskReference {
  id: string;
  name: string;
  aliases: string[];
  category: TaskCategory;
  typicalDurationMinutes: [number, number];
  mentalEffort: number;
  physicalEffort: number;
  complexity: number;
  executionDifficulty: number;
  preparation: number;
  expectedGrade: TaskGrade;
  expectedBasePoints: number;
}

const CATEGORY_LABELS: Record<TaskCategory, string> = {
  education: 'Education and learning', fitness: 'Fitness and exercise', household: 'Responsibilities and household',
  creative: 'Creative activities', professional: 'Professional work', 'personal-development': 'Personal development',
  'health-wellness': 'Health and wellness', social: 'Social and communication', technical: 'Technical and programming',
  projects: 'Long-term projects and goals',
};

const GRADE_POINTS: Record<TaskGrade, number> = { E: 3, D: 6, C: 10, B: 15, A: 22, S: 30 };
const GRADE_PROFILE: Record<TaskGrade, Omit<TaskReference, 'id' | 'name' | 'aliases' | 'category' | 'typicalDurationMinutes' | 'expectedGrade' | 'expectedBasePoints'>> = {
  E: { mentalEffort: 1, physicalEffort: 1, complexity: 1, executionDifficulty: 1, preparation: 0.5 },
  D: { mentalEffort: 2, physicalEffort: 1.5, complexity: 1.7, executionDifficulty: 2, preparation: 1 },
  C: { mentalEffort: 3, physicalEffort: 2, complexity: 3, executionDifficulty: 3, preparation: 2 },
  B: { mentalEffort: 4, physicalEffort: 3, complexity: 4, executionDifficulty: 4, preparation: 3 },
  A: { mentalEffort: 4.7, physicalEffort: 3, complexity: 4.7, executionDifficulty: 4.6, preparation: 4 },
  S: { mentalEffort: 5, physicalEffort: 4, complexity: 5, executionDifficulty: 5, preparation: 5 },
};

type RawExample = `${string}~${TaskGrade}~${number}~${number}`;
const RAW: Record<TaskCategory, RawExample[]> = {
  education: [
    'Read five pages~E~5~15','Review ten flashcards~E~5~15','Watch a short lesson~E~10~20','Copy vocabulary words~E~10~20','Read a short article~D~15~30','Read a book for twenty minutes~D~20~30','Review class notes~D~15~30','Practice basic multiplication~D~15~30','Complete a short worksheet~D~20~40','Listen to a language lesson~D~15~30','Study Python for one hour~C~45~75','Learn a new grammar topic~C~40~60','Summarize a textbook chapter~C~30~60','Prepare for a weekly quiz~C~45~90','Complete a standard problem set~C~45~90','Study mathematics deeply for two hours~B~90~150','Solve thirty advanced mathematics problems~B~75~150','Write a research paper draft~B~90~180','Prepare a detailed exam revision plan~B~60~120','Learn a difficult programming concept~B~60~120','Complete a university lab report~A~120~240','Prepare for a comprehensive final exam~A~180~360','Write a dissertation chapter~A~180~360','Design an original research study~A~180~360','Complete a demanding capstone assignment~A~180~420','Defend a doctoral thesis~S~180~360','Complete a major research thesis~S~240~480','Publish a peer-reviewed research paper~S~240~600','Prepare a national competition solution~S~180~480','Build a complete course curriculum~S~240~600',
  ],
  fitness: [
    'Do five gentle stretches~E~5~15','Take a short easy walk~E~10~20','Complete a light mobility routine~E~10~20','Do ten bodyweight squats~E~5~15','Walk around the block~D~15~30','Complete a beginner yoga flow~D~20~40','Ride a bicycle for twenty minutes~D~20~40','Do a light home workout~D~20~40','Practice easy swimming~D~20~40','Take the stairs for exercise~D~10~20','Complete a strength workout~C~40~70','Jog for thirty minutes~C~25~45','Attend a standard fitness class~C~45~75','Swim continuous laps~C~30~60','Hike a moderate trail~C~60~120','Run five kilometres~B~25~60','Complete a challenging interval workout~B~35~65','Cycle a hilly route~B~60~150','Practice advanced yoga balances~B~45~75','Complete a long endurance session~B~90~180','Run a half marathon~A~100~180','Complete a demanding strength session~A~75~120','Hike a steep mountain trail~A~180~420','Train for a competitive event~A~90~180','Complete a difficult multi-sport workout~A~120~240','Finish a full marathon~S~180~360','Complete an ultramarathon stage~S~300~720','Compete in a full triathlon~S~300~720','Complete an advanced expedition trek~S~360~900','Finish a demanding athletic competition~S~180~600',
  ],
  household: [
    'Put one item away~E~2~10','Make the bed~E~3~10','Wash one cup~E~2~10','Wipe a small surface~E~3~10','Tidy the desk~D~10~20','Take out the rubbish~D~5~15','Fold a small load of laundry~D~15~30','Sweep one small area~D~10~20','Prepare a simple snack~D~5~15','Water indoor plants~D~5~15','Clean the kitchen counters~C~20~40','Cook a simple dinner~C~30~60','Do a full load of laundry~C~45~90','Organize one drawer~C~20~45','Grocery shop for the week~C~45~90','Deep clean an entire room~C~60~150','Meal prep several meals~B~90~180','Clean the bathroom thoroughly~B~45~90','Organize a crowded closet~B~60~150','Complete a full weekly house clean~B~120~240','Deep clean the whole home~A~180~360','Pack and organize a household move~A~240~600','Clear and reorganize a garage~A~180~480','Repair and repaint a room~A~240~600','Plan and complete a major home declutter~A~180~480','Coordinate a complete home renovation~S~360~1200','Move an entire household across town~S~360~900','Restore a neglected property room by room~S~600~1800','Complete a full property deep clean~S~480~1200','Manage a complex home renovation project~S~600~2400',
  ],
  creative: [
    'Doodle for five minutes~E~5~15','Write one journal sentence~E~2~10','Take a casual photo~E~5~15','Hum a familiar song~E~5~15','Sketch a simple object~D~15~30','Write a short poem~D~15~30','Practice a familiar song~D~15~30','Make a simple craft card~D~20~40','Edit a few photos~D~15~30','Do a short drawing study~D~15~30','Draft a short story scene~C~40~90','Paint a small study~C~45~90','Compose a short musical phrase~C~30~60','Edit a chapter of writing~C~45~90','Create a detailed illustration~C~60~120','Write a polished short story~B~90~180','Compose and arrange a full song~B~120~240','Paint a finished canvas~B~120~300','Design a multi-page zine~B~120~240','Rehearse a challenging performance~B~60~150','Create a professional portfolio series~A~180~480','Produce a short film from script to edit~A~240~600','Illustrate a complete children’s book~A~300~900','Compose a complex orchestral piece~A~240~720','Build a polished exhibition collection~A~300~900','Produce a feature-length independent film~S~900~3600','Create and publish a full illustrated novel~S~900~3600','Stage an original theatrical production~S~900~3600','Compose and record a complete album~S~600~2400','Create a major public art installation~S~600~2400',
  ],
  professional: [
    'Reply to one routine email~E~2~10','Review today’s calendar~E~5~15','File a simple document~E~5~15','Write a brief status update~E~5~15','Sort the work inbox~D~10~30','Attend a routine check-in~D~15~30','Prepare a simple meeting agenda~D~15~30','Update a straightforward spreadsheet~D~15~30','Write meeting notes~D~10~25','Complete a standard admin request~D~15~40','Draft a client proposal~C~45~120','Analyze a monthly report~C~45~120','Prepare a team presentation~C~60~150','Coordinate a small work event~C~45~120','Create a project timeline~C~40~90','Lead a high-stakes client negotiation~B~60~180','Write a strategic business plan~B~120~300','Deliver a complex stakeholder presentation~B~90~180','Resolve a difficult team delivery issue~B~60~180','Prepare a detailed quarterly review~B~90~180','Lead a major organizational change~A~240~900','Negotiate a complex multi-party contract~A~180~600','Deliver a critical product launch~A~240~900','Design a company-wide operating strategy~A~240~900','Manage a high-risk business recovery~A~300~1200','Lead a major international turnaround~S~600~2400','Deliver a company-defining transformation~S~900~3600','Negotiate a landmark global partnership~S~600~2400','Launch a complex organization-wide platform~S~600~2400','Direct a major crisis response operation~S~600~1800',
  ],
  'personal-development': [
    'Write one gratitude note~E~2~10','Choose tomorrow’s outfit~E~3~10','List one small goal~E~3~10','Read one motivational quote~E~2~10','Journal for ten minutes~D~10~20','Plan tomorrow’s priorities~D~10~20','Practice a simple breathing exercise~D~5~15','Review a personal budget briefly~D~10~25','Do a short confidence exercise~D~10~20','Reflect on one small win~D~5~15','Complete a weekly personal review~C~30~60','Build a realistic monthly plan~C~30~60','Practice a new communication skill~C~30~60','Create a personal learning plan~C~45~90','Review and adjust life goals~C~40~90','Complete a structured career transition plan~B~90~180','Practice a difficult conversation script~B~45~90','Build a consistent morning routine~B~60~120','Create a detailed financial plan~B~90~180','Work through a guided self-reflection program~B~60~150','Plan a major career change~A~180~360','Complete a demanding certification pathway~A~180~480','Rebuild a long-term personal routine~A~120~360','Create a comprehensive life transition plan~A~180~420','Finish a challenging personal development course~A~180~420','Complete a major multi-year life goal~S~600~2400','Recover and rebuild after a major setback~S~600~2400','Complete a demanding professional retraining plan~S~900~3600','Establish a sustainable long-term financial recovery~S~900~3600','Complete an extensive personal transformation program~S~900~3600',
  ],
  'health-wellness': [
    'Drink a glass of water~E~1~5','Take prescribed medication~E~1~5','Brush teeth before bed~E~2~5','Step outside for fresh air~E~5~15','Prepare a balanced breakfast~D~10~25','Follow a short relaxation exercise~D~10~20','Book a routine health appointment~D~5~15','Complete a short mindfulness session~D~10~20','Prepare a week of medication reminders~D~10~20','Take a screen break and rest eyes~D~5~15','Attend a routine medical appointment~C~30~90','Prepare healthy meals for the week~C~60~120','Complete a guided therapy worksheet~C~30~60','Follow a moderate rehabilitation routine~C~30~60','Set up a consistent sleep routine~C~30~60','Complete a difficult rehabilitation session~B~45~90','Prepare for a complex medical consultation~B~45~90','Make a sustained lifestyle adjustment plan~B~60~150','Coordinate several care appointments~B~60~150','Follow a structured stress recovery program~B~60~120','Manage a demanding long-term recovery plan~A~180~420','Complete an intensive rehabilitation milestone~A~120~300','Coordinate complex family health support~A~180~480','Establish a comprehensive chronic care routine~A~180~420','Complete a challenging wellness reset program~A~180~420','Navigate a long complex recovery with support~S~600~2400','Coordinate an extended multidisciplinary care plan~S~600~1800','Complete a major rehabilitation journey~S~900~3600','Sustain a demanding long-term health recovery goal~S~900~3600','Build and maintain a comprehensive care program~S~600~2400',
  ],
  social: [
    'Send a friendly hello~E~1~5','Thank someone for their help~E~1~5','Reply to a simple message~E~2~10','Share a kind compliment~E~1~5','Call a close friend briefly~D~10~20','Check in with a family member~D~10~20','Arrange a casual coffee~D~5~15','Write a thoughtful thank-you message~D~10~20','Join a short group conversation~D~10~30','Listen attentively to a friend~D~15~30','Have a supportive conversation~C~30~60','Plan a small family gathering~C~45~90','Reconnect with an old friend~C~30~60','Prepare and host a casual dinner~C~90~180','Resolve a minor misunderstanding~C~20~60','Have a difficult honest conversation~B~30~90','Give constructive feedback with care~B~30~60','Coordinate a community volunteer event~B~90~180','Support a friend through a stressful period~B~60~180','Speak to a group at a local event~B~60~120','Mediate a complex family conflict~A~90~240','Organize a large community fundraiser~A~240~600','Deliver a sensitive public address~A~90~240','Build a community support network~A~180~480','Coordinate a major family care transition~A~180~480','Lead a large community crisis response~S~600~1800','Organize a city-wide service campaign~S~600~2400','Mediate a high-stakes multi-party dispute~S~300~1200','Coordinate an international community initiative~S~900~3600','Build a sustained cross-community partnership~S~900~3600',
  ],
  technical: [
    'Open the coding project~E~2~10','Rename a simple file~E~1~5','Review one code comment~E~2~10','Run an existing script~E~2~10','Fix a typo in documentation~D~5~15','Update a small dependency~D~10~30','Write a basic helper function~D~15~30','Practice a simple SQL query~D~10~25','Add a small CSS adjustment~D~10~30','Resolve a straightforward lint warning~D~10~25','Build a small Python feature~C~45~90','Write unit tests for a module~C~30~75','Debug a routine application issue~C~30~90','Create a simple database query~C~30~60','Implement a standard API endpoint~C~60~120','Study Python deeply for two hours~B~90~150','Solve a complex production bug~B~60~180','Refactor a large application module~B~90~240','Design a database schema for a product~B~60~180','Build a secure authentication flow~B~120~240','Complete a difficult programming assignment~A~120~300','Design a distributed system architecture~A~180~420','Migrate a complex production database~A~180~600','Build a polished full-stack application~A~240~720','Resolve a critical security vulnerability~A~120~360','Deliver a production-scale platform migration~S~600~1800','Build a complete distributed platform~S~900~3600','Complete a major system security overhaul~S~600~2400','Design and deliver a complex compiler~S~900~3600','Lead a high-risk infrastructure recovery~S~600~1800',
  ],
  projects: [
    'Write one project idea~E~5~15','Add one item to a project list~E~2~10','Collect one reference image~E~5~15','Label project materials~E~5~15','Outline a small personal project~D~15~30','Gather materials for a craft project~D~15~30','Plan the next project step~D~10~20','Make a simple project checklist~D~10~20','Research one project option~D~15~30','Complete a tiny project task~D~10~30','Build a first project prototype~C~60~150','Plan a small room redesign~C~45~120','Create a project budget and timeline~C~45~120','Complete a weekend woodworking project~C~120~300','Make a working project demonstration~C~60~180','Complete a substantial project milestone~A~120~300','Build and test a functional prototype~B~180~420','Coordinate a small multi-step project~B~180~420','Finish a major home improvement project~B~240~600','Deliver a complete portfolio project~B~180~480','Lead a substantial product milestone~A~240~600','Complete a complex community project~A~300~900','Deliver a major creative project~A~300~900','Build and launch a small business~A~360~1200','Complete a year-long personal goal~A~300~900','Launch a complete independent product~S~900~3600','Complete a major multi-year research project~S~1200~4800','Deliver a substantial community transformation~S~1200~4800','Build a successful organization from the ground up~S~1800~7200','Complete a landmark long-term project milestone~S~900~3600',
  ],
};

const COMMON_ALIASES: Record<string, string[]> = {
  'Read a book for twenty minutes': ['read for 20 minutes', 'read a book for 20 min'],
  'Study mathematics deeply for two hours': ['study math for 2 hours', 'study mathematics for 120 minutes'],
  'Study Python deeply for two hours': ['deep focus session for 2 hours', 'deep focus session (2 hours)', 'spend 120 minutes learning Python', 'two hour deep work session'],
  'Run five kilometres': ['run 5 km', 'run a 5k'],
  'Complete a substantial project milestone': ['finish a major project milestone', 'deliver substantial project milestone'],
  'Deep clean an entire room': ['deep clean a room', 'thoroughly clean one room'],
  'Complete a difficult programming assignment': ['finish a challenging coding assignment', 'solve a difficult programming project'],
  'Drink a glass of water': ['drink water', 'have a glass of water'],
  'Read five pages': ['read 5 pages'],
};

export const TASK_REFERENCE_DATASET: TaskReference[] = (Object.entries(RAW) as [TaskCategory, RawExample[]][])
  .flatMap(([category, rows]) => rows.map((row, index) => {
    const [name, grade, min, max] = row.split('~') as [string, TaskGrade, string, string];
    return {
      id: `${category}-${String(index + 1).padStart(2, '0')}`,
      name,
      aliases: COMMON_ALIASES[name] ?? [],
      category,
      typicalDurationMinutes: [Number(min), Number(max)] as [number, number],
      ...GRADE_PROFILE[grade],
      expectedGrade: grade,
      expectedBasePoints: GRADE_POINTS[grade],
    };
  }));

export const TASK_CATEGORY_LABELS = CATEGORY_LABELS;
