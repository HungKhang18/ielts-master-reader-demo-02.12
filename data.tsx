import React from 'react';
import { Annotation, Vocabulary, Question } from './types';

// Helper to create vocabulary annotation
const createVocabAnnotation = (vocab: Vocabulary): Annotation => ({
  id: vocab.audioId || '',
  type: 'vocabulary',
  title: vocab.word,
  content: '', // Content is now handled by vocabData
  vocabData: vocab
});

export const HOLIDAY_VOCAB: Vocabulary[] = [
  { word: "all-in package/package holiday", phonetic: "/ˌɔːl ˈɪn ˈpækɪdʒ/", definition: "a holiday where you purchase the travel and accommodation together", vietnamese: "kỳ nghỉ trọn gói", audioId: 'AUDIO_1' },
  { word: "breathtaking view", phonetic: "/ˈbreθteɪkɪŋ vjuː/", definition: "an extremely beautiful view", vietnamese: "cảnh đẹp đến nghẹt thở", audioId: 'AUDIO_2' },
  { word: "charter-flight", phonetic: "/ˈtʃɑːtə flaɪt/", definition: "a cheaper form of flying than a scheduled flight", vietnamese: "chuyến bay thuê trọn gói", audioId: 'AUDIO_3' },
  { word: "check-in desk", phonetic: "/ˈtʃek ɪn desk/", definition: "the place at the airport where you register for your flight", vietnamese: "quầy làm thủ tục", audioId: 'AUDIO_4' },
  { word: "far-off destination", phonetic: "/ˌfɑːr ˈɒf ˌdestɪˈneɪʃn/", definition: "somewhere a long way away", vietnamese: "điểm đến xa xôi", audioId: 'AUDIO_6' },
  { word: "guided tour", phonetic: "/ˈɡaɪdɪd tʊə(r)/", definition: "an organised group shown around a place of interest by an expert", vietnamese: "chuyến tham quan có hướng dẫn viên", audioId: 'AUDIO_8' },
  { word: "hordes of tourists", phonetic: "/hɔːdz əv ˈtʊərɪsts/", definition: "crowds of tourists", vietnamese: "đám đông khách du lịch", audioId: 'AUDIO_13' },
  { word: "picturesque village", phonetic: "/ˌpɪktʃəˈresk ˈvɪlɪdʒ/", definition: "very pretty village", vietnamese: "ngôi làng đẹp như tranh vẽ", audioId: 'AUDIO_17' },
];

export const RELATIONSHIP_VOCAB: Vocabulary[] = [
  { word: "to break up", phonetic: "/tə breɪk ʌp/", definition: "to end a romantic relationship", vietnamese: "chia tay", audioId: 'AUDIO_23' },
  { word: "to drift apart", phonetic: "/tə drɪft əˈpɑːt/", definition: "to become less close to someone", vietnamese: "dần xa cách, phai nhạt tình cảm", audioId: 'AUDIO_24' },
  { word: "to enjoy someone's company", phonetic: "/ɪnˈdʒɔɪ ˈsʌmwʌnz ˈkʌmpəni/", definition: "to like spending time with someone", vietnamese: "thích ở bên cạnh ai đó", audioId: 'AUDIO_25' },
  { word: "to fall for", phonetic: "/tə fɔːl fɔː(r)/", definition: "to fall in love", vietnamese: "phải lòng, yêu ai đó", audioId: 'AUDIO_26' },
  { word: "to fall head over heels in love", phonetic: "/... hɪːlz ɪn lʌv/", definition: "to start to love someone a lot", vietnamese: "yêu say đắm, yêu cuồng nhiệt", audioId: 'AUDIO_27' },
  { word: "to get on like a house on fire", phonetic: "/... haʊs ɒn ˈfaɪə(r)/", definition: "to like someone's company very much indeed", vietnamese: "cực kỳ hợp nhau", audioId: 'AUDIO_29' },
];

// Generate annotations map from vocab lists
const vocabAnnotations = [...HOLIDAY_VOCAB, ...RELATIONSHIP_VOCAB].reduce((acc, vocab) => {
  if (vocab.audioId) {
    acc[vocab.audioId] = createVocabAnnotation(vocab);
  }
  return acc;
}, {} as Record<string, Annotation>);

export const ANNOTATIONS: Record<string, Annotation> = {
  ...vocabAnnotations, // Spread generated vocab annotations
  'PT1': {
    id: 'PT1',
    type: 'idea',
    title: 'Holiday Activities Ideas',
    content: `Idea 1: Traveling & Exploring
- get a change of scenery and explore new destinations
- broaden my horizons and experience different cultures
- immersing myself in the local way of life, like trying the local cuisine or visiting bustling markets

Idea 2: Relaxing & Recharging at Home (A "Staycation")
- a chance to simply unwind and recharge my batteries at home
- take a break from the hustle and bustle of daily life
- the perfect opportunity to catch up on my reading or binge-watch a series I've been wanting to see
- the time to indulge in my hobbies, such as gardening or painting
- having some "me-time" is essential for my well-being

Idea 3: Spending Quality Time with Loved Ones
- spending quality time with my family and friends
- organize a family get-together or an outing to a park or the beach
- a great chance to strengthen our bonds and catch up with everyone properly, without being in a rush
- cherish these moments because our daily schedules are usually so hectic
- have a nice meal and a heart-to-heart conversation with my loved ones`
  },
  'PT2': {
    id: 'PT2',
    type: 'structure',
    title: 'How to Structure Your Answer',
    content: 'Start by acknowledging both sides:\n"That\'s an interesting question. Both options have their own unique appeal..."\n\nState your preference clearly:\n"While I enjoy the company of friends, I\'m more inclined to travel alone because..."'
  },
  'PT3': {
    id: 'PT3',
    type: 'tip',
    title: 'Specifics Matter',
    content: 'A great answer names a specific place and explains why you are drawn to it. Don\'t just say "Europe", say "Paris for its art museums".'
  },
  'PT4': {
    id: 'PT4',
    type: 'tip',
    title: 'Justify your choice',
    content: 'You can choose any mode of transport. The key is to justify your choice with good reasons and descriptive language.'
  },
  'PT32': {
    id: 'PT32',
    type: 'tip',
    title: 'Frequency varies',
    content: 'Your answer can vary. You might see them a lot, or not very often due to a busy life. The key is to explain your situation clearly.'
  },
  'PT33': {
    id: 'PT33',
    type: 'idea',
    title: 'Meaningful Relationships',
    content: 'This question invites you to talk about a meaningful relationship. The best approach is to mention specific activities you do together.'
  },
};

export const HOLIDAY_QUESTIONS: Question[] = [
  { id: 'q1', text: "What do you like to do on a holiday?", annotationIds: ['PT1'] },
  { id: 'q2', text: "Do you prefer travelling alone or with friends?", annotationIds: ['PT2'] },
  { id: 'q3', text: "Where in the world would you like to visit if you had the chance?", annotationIds: ['PT3'] },
  { id: 'q4', text: "What's your favourite way to travel?", annotationIds: ['PT4'] }
];

export const RELATIONSHIP_QUESTIONS: Question[] = [
  { id: 'q5', text: "Do you see your friends very often?", annotationIds: ['PT32'] },
  { id: 'q6', text: "Have you got a best friend?", annotationIds: ['PT33'] },
  { id: 'q7', text: "What do you like to do with your friends?" },
  { id: 'q8', text: "Do you prefer to spend time alone or with friends?" }
];

export const RELATIONSHIP_EXERCISE = {
  instructions: "Read each short story carefully and fill in the blank with the most suitable expression. Use the correct tense.",
  wordBank: [
    "to drift apart",
    "to get on well with",
    "to go back years",
    "to have a lot in common",
    "to hit it off",
    "to lose touch with",
    "to strike up a relationship",
    "to fall out with",
    "to have ups and downs",
    "to work at a relationship"
  ],
  questions: [
    { id: 1, text: "I met Clara during a study-abroad program in Spain. On the very first evening, we spent hours talking about books, music, and our families. It felt so natural, as if we had known each other for years. We immediately ________ and became inseparable for the rest of the semester.", answer: "hit it off" },
    { id: 2, text: "Paul and I were very close during our twenties. We traveled together, shared an apartment, and supported each other through tough times. But as we started new jobs and moved to different cities, we gradually ________. Now we only send a message once in a while.", answer: "drifted apart" },
    { id: 3, text: "James and Sophie have been married for fifteen years. Their relationship hasn’t always been easy. They’ve argued about money, careers, and raising children, but they always managed to stay together because they both understood that you really need ________ to make a marriage last.", answer: "work at a relationship" },
    { id: 4, text: "I’ve known Mike since primary school. Whenever we meet, we can talk for hours without running out of topics. We ________ because we both love sports, history, and travel.", answer: "have a lot in common" },
    { id: 5, text: "During the group project, Anna and Julia disagreed on almost everything. At one point, they even stopped speaking to each other. It was clear they had completely ________, and the rest of us had to step in to fix things.", answer: "fallen out with" },
    { id: 6, text: "My parents often remind me that a long friendship is like a roller coaster—it’s natural ________, but what matters is staying loyal during the difficult moments.", answer: "to have ups and downs" },
    { id: 7, text: "When I started my new job, I didn’t know anyone. Fortunately, I managed ________ with a few colleagues, and soon we were having lunch together every day.", answer: "to strike up a relationship" },
    { id: 8, text: "It’s funny to think about how long I’ve known David. We met in middle school, which means we really ________. No matter how much time passes, it feels like nothing has changed between us.", answer: "go back years" },
    { id: 9, text: "Maria is my favorite colleague because I truly ________ her. She’s positive, supportive, and always makes stressful days feel lighter.", answer: "get on well with" },
    { id: 10, text: "At university, I had a close group of friends. Sadly, after graduation, I ________ most of them because everyone was busy building their own lives.", answer: "lost touch with" }
  ]
};
