// Chapter 3: Asking difficult questions. Level 8, the cafeteria and its balcony garden.
// Content sources: "Asking difficult questions/awkward conversations" section (Ask, Acknowledge, Agree;
// raising concerns with a manager; myths), plus some Chapter 1 and 2 themes, and the interview codebook
// (paraphrased, anonymised).
// fx: t = trust, r = respect, i = inclusion, e = your energy. Points per answer = t + r + i.
export { CAST } from './ch1.js';

export const MAP = [
  'ssssssssssssssssssssssssssssss',
  'ssssssssssssssssssssssssssssss',
  'ssssssssssssssssssssssssssssss',
  'IIIIIIIIIIIIIIIIIIIIIIIIIIIIII',
  'IP..Z..P..............#######I',
  'I.e.ZZ.e...TT..O..TT..#######I',
  'I..........hh.....hh..#######I',
  'IP.Z..Z.P.............#WWWWW#I',
  'I..e..e....TT.....TT..#.....#I',
  'I..........hh.....hh..#KGkJKYI',
  'I........yyyyyyyyyyyyyyyyyyy.I',
  'IWWWWHrHWWWWWy.WWWWW.WWWWWWWWI',
  'I....HrH.....y...............I',
  'I.e..........y.....e.....e...I',
  'I..TT...TT...y.......TT......I',
  'I..hh...hh...y.......hh.P....I',
  'I............y...............I',
  'I............y...............I',
  '############LL##LL############',
  '##############################'
];

export const START = { x: 13, y: 17, dir: 'up' };
export const CORE = ['argument', 'newhire', 'jun', 'late', 'concern'];
export const META = { n: 3, level: 8, floor: 'Cafeteria & balcony', title: 'Asking difficult questions', rank: 'Acting Team Lead', meet: 'Priya, Level 6', next: 'Chapter 4, Manager-level accommodations' };

export function FLOOR(x, y) {
  if (y >= 4 && y <= 10 && x <= 8) return 'grass';
  if (y >= 4 && y <= 9 && x >= 23 && x <= 27) return 'tile';
  if (y >= 4 && y <= 10) return 'deck';
  return 'wood';
}

export const NPCS = [
  { id: 'farid', x: 15, y: 6, dir: 'up' },
  { id: 'darren', x: 14, y: 6, dir: 'right' },
  { id: 'jun', x: 4, y: 6, dir: 'down' },
  { id: 'raj', x: 11, y: 7, dir: 'down' },
  { id: 'kelvin', x: 21, y: 8, dir: 'down' },
  { id: 'marcus', x: 21, y: 9, dir: 'up' },
  { id: 'mei', x: 23, y: 8, dir: 'down', act: 'typing' },
  { id: 'grace', x: 16, y: 8, dir: 'left', when: ch => heatActive(ch) },
  { id: 'weiling', x: 16, y: 12, dir: 'right', path: ['right', 'right', 'right', 'wait', 'left', 'left', 'left', 'wait'] },
  { id: 'siti', x: 5, y: 16, dir: 'right', path: ['right', 'right', 'wait', 'left', 'left', 'wait'] }
];

export const OBJECTS = [
  { x: 12, y: 18, id: 'lift' }, { x: 13, y: 18, id: 'lift' }, { x: 16, y: 18, id: 'lift' }, { x: 17, y: 18, id: 'lift' }
];

export const FEATURES = {
  Z: { title: 'Sensory garden', helps: 'Anyone who needs a calm break, neurodivergent colleagues, people with anxiety or fatigue', text: 'Shaded planters with soft herbs and quiet benches, away from the caf\u00e9 noise. It does outdoors what the quiet room does indoors.' },
  e: { title: 'Benches with armrests', helps: 'Older colleagues, people with chronic pain or mobility needs', text: 'Armrests and back support make it easier to sit down and stand up. Benches are spaced along the paths, so nobody has to go far without a rest.' },
  O: { title: 'Accessible picnic table', helps: 'Wheelchair users', text: 'One end has no bench and the tabletop extends, so a wheelchair fits underneath. Everyone eats at the same table, not at a separate one.' },
  k: { title: 'Lowered caf\u00e9 counter', helps: 'Wheelchair users, people of short stature', text: 'Part of the counter is lower, so everyone can order and pay face to face.' },
  G: { title: 'Braille and large-print menu', helps: 'Blind and low-vision colleagues', text: 'The menu is in braille and large, high-contrast print. The barista will also read it out if you ask.' },
  J: { title: 'Hearing loop', helps: 'Hearing aid users', text: 'A hearing loop sends the barista\u2019s voice straight to hearing aids set to the loop setting, cutting out the background noise of a busy caf\u00e9.' },
  y: { title: 'Tactile guidance path', helps: 'Blind and low-vision colleagues', text: 'The same raised guidance path as indoors, from the lift through the cafeteria and out to the balcony. It\u2019s kept free of chairs and planters, and it\u2019s weatherproof outside.' },
  r: { title: 'Garden ramp', helps: 'Wheelchair users, people with walking aids, parents with prams', text: 'The raised garden is reached by a gentle ramp with handrails on both sides, so nobody is shut out of the green space.' },
  H: { title: 'Garden ramp handrails', helps: 'People with balance or mobility needs', text: 'Handrails on both sides of the garden ramp give support going up and down.' },
  Y: { title: 'Accessible toilet', helps: 'Wheelchair users, people with mobility needs, carers', text: 'Next to the caf\u00e9: a sliding door, grab bars, room to turn a wheelchair, and a call bell.' }
};
export const FEATURE_COUNT = 9;
export const FEATURE_SPOTS = {
  Z: { x: 4, y: 5, name: 'Sensory garden' }, e: { x: 19, y: 13, name: 'Armrest bench' }, O: { x: 15, y: 5, name: 'Accessible table' },
  k: { x: 25, y: 9, name: 'Lowered counter' }, G: { x: 24, y: 9, name: 'Braille menu' }, J: { x: 26, y: 9, name: 'Hearing loop' },
  y: { x: 13, y: 15, name: 'Tactile path' }, r: { x: 6, y: 12, name: 'Garden ramp' }, Y: { x: 28, y: 9, name: 'Accessible toilet' }
};

const coreDone = ch => CORE.filter(id => ch.done[id]).length;
function heatActive(ch) { return !!ch.flags.briefed && coreDone(ch) >= 2 && !ch.done.heat; }

export const OBJECTIVES = [
  { id: 'argument', label: 'Urgent: a fight by the caf\u00e9', where: 'Caf\u00e9 counter', urgent: true, first: true, npc: 'kelvin', show: ch => !!ch.flags.briefed },
  { id: 'newhire', label: 'An awkward question at lunch', where: 'Accessible picnic table' },
  { id: 'jun', label: 'Jun wants a word', where: 'Sensory garden' },
  { id: 'late', label: 'Ben\u2019s stock count is late', where: 'Conveyor, workshop', level: 7 },
  { id: 'concern', label: 'Raise a concern with Priya', where: 'Her office', level: 6, after: 'all' },
  { id: 'heat', label: 'Urgent: someone looks unwell in the heat', where: 'Balcony', bonus: true, urgent: true, npc: 'grace', show: ch => heatActive(ch) || !!ch.done.heat }
];

export const NOTES = {
  argument: { title: 'Don\u2019t blame the disability', text: 'In an argument, calm things down first, hear both sides, then agree one next step.' },
  newhire: { title: 'Ask how they work', text: 'Skip "what happened to you?". Try "how do you prefer to get instructions?" instead.' },
  jun: { title: 'Keep it between you', text: 'If someone tells you about their disability, thank them, keep it private, and let them decide what happens next.' },
  late: { title: 'Ask, Acknowledge, Agree', text: 'Ask what\u2019s going on before you assume. Acknowledge what you\u2019re told. Agree on one small next step.' },
  concern: { title: 'A solution, not a verdict', text: 'Raise concerns privately, as a work issue: "Can we talk about reassigning the workload?" Then treat your colleague as before.' },
  heat: { title: 'Help first', text: 'If someone needs shade, a seat or a break, help. You don\u2019t need to know why.' }
};

const AAA = 'Difficult questions \u00b7 Ask, Acknowledge, Agree';

export const SCENES = {
  intro: {
    story: true,
    nodes: [
      { s: 'priya', t: 'Two floors, done. People trust you now, {name}, so they\u2019ll bring you the hard conversations.' },
      { s: 'priya', t: 'Chapter 3 is about difficult questions. Remember three words: Ask, Acknowledge, Agree.' },
      { s: 'priya', t: 'Ask what\u2019s going on, or what would help, before you assume. Acknowledge what the other person said. Agree on one small thing you can both do. If it means changing their tasks, hours or deadlines, bring in the supervisor.' },
      { s: 'priya', t: 'Head up to the cafeteria on Level 8. Most people take lunch there or out on the balcony. Ben on Level 7 may need you too. Come back to me before the end of the day.' },
      { set: 'briefed' }
    ]
  },

  newhire: {
    title: 'An awkward question', key: 'Ask about work preferences, not the disability. Step in kindly when a question goes too far.', guide: AAA,
    nodes: [
      { n: 'At the accessible picnic table, Darren is chatting to Farid, the new hire.' },
      { s: 'darren', t: 'So what happened to you? Were you born like that?' },
      { n: 'Farid\u2019s smile fades a little.' },
      { q: 'What do you do?', o: [
        { t: 'Say nothing. It\u2019s between them.', fx: { i: -1, t: -1 }, why: 'Staying silent while someone is put on the spot leaves them to deal with it alone.' },
        { t: 'Sit down and change the subject: "Farid, how are you finding the first week? Anything we can set up for you?"', fx: { r: 2, t: 2 }, why: 'You moved the conversation to work, gave Farid control, and didn\u2019t embarrass anyone.', then: [{ s: 'farid', t: 'Pretty good! Getting my desk height sorted would help.' }] },
        { t: '"Darren! You can\u2019t ask that. So rude."', fx: { r: 1, t: -1 }, why: 'The point is right, but calling Darren out in public makes the moment more awkward for Farid too.', then: [{ s: 'darren', t: 'I was only curious...' }] }
      ] },
      { n: 'Later, Darren catches you by the caf\u00e9.' },
      { s: 'darren', t: 'Was I out of line? I just want to know how to work with him.' },
      { q: 'What do you suggest he asks Farid instead?', stage: 'Ask', o: [
        { t: '"Ask how he likes to get instructions or feedback on his work."', fx: { r: 2, i: 1 }, why: 'Ask about work preferences. Some people don\u2019t want their disability disclosed at all.' },
        { t: '"Ask him to explain his condition, so you know what he can\u2019t do."', fx: { r: -2 }, why: 'You can understand what helps without asking about the disability.' },
        { t: '"Don\u2019t ask him anything. Just stay out of his way."', fx: { i: -2 }, why: 'Avoiding someone isn\u2019t respect. Ask about work, like you would any new hire.' }
      ] },
      { s: 'darren', t: 'Okay. I\u2019ll ask him how he likes to work, and check in after his first week.' }
    ]
  },

  jun: {
    title: 'Jun\u2019s secret', key: 'Acknowledge what you\u2019re told, keep it private, and offer support without pressure.', guide: AAA,
    nodes: [
      { n: 'Jun is sitting alone on a bench in the sensory garden.' },
      { s: 'jun', t: 'Can I tell you something? I have low vision. I\u2019ve hidden it for a year. I\u2019m worried people will think I\u2019m a burden.' },
      { q: 'What do you say first?', stage: 'Acknowledge', o: [
        { t: '"Thank you for telling me. That can\u2019t have been easy to carry on your own."', fx: { t: 2, r: 2 }, why: 'Acknowledge what they shared before jumping to solutions.' },
        { t: '"Really? You don\u2019t look like you have a disability."', fx: { r: -3 }, why: '"You don\u2019t look disabled" dismisses what they just told you. Many disabilities aren\u2019t visible.' },
        { t: '"Why didn\u2019t you tell anyone sooner?"', fx: { t: -2 }, why: 'It sounds like blame. Thank them for telling you now.' }
      ] },
      { q: 'What do you offer?', stage: 'Agree', o: [
        { t: '"Would a screen magnifier or bigger fonts help? I can come with you to HR if you want, whenever you\u2019re ready."', fx: { i: 2, t: 2 }, why: 'Offer practical help and one concrete next step, on his terms.', then: [{ s: 'jun', t: 'Maybe next week. Knowing you\u2019d come helps.' }] },
        { t: '"I\u2019ll tell Priya for you, so it\u2019s sorted."', fx: { r: -2, t: -2 }, why: 'Don\u2019t pass on what someone told you without their permission, even to help.' },
        { t: '"You should really tell the whole team."', fx: { r: -2 }, why: 'Whether, when and whom to tell is his choice.' }
      ] },
      { n: 'At the caf\u00e9, Kelvin leans over.' },
      { s: 'kelvin', t: 'What\u2019s with Jun? He holds his phone right up to his face.' },
      { q: 'What do you say?', o: [
        { t: '"That\u2019s his to share. If you\u2019re working with him, ask him what works best."', fx: { r: 2, t: 1 }, why: 'Redirect without revealing anything, and point to what actually helps.' },
        { t: '"Don\u2019t tell anyone, but he has low vision."', fx: { r: -3, t: -3 }, why: 'That\u2019s exactly what Jun was afraid of. Never pass on what you were told in confidence.' },
        { t: '"No idea. Maybe he needs glasses, haha."', fx: { r: -1 }, why: 'Guessing and joking feeds gossip. Redirect instead.' }
      ] }
    ]
  },

  argument: {
    title: 'Break up the fight', key: 'Calm things down, hear both sides, don\u2019t blame the disability, and agree a next step together.', guide: AAA,
    nodes: [
      { n: 'Shouting by the caf\u00e9. Kelvin and Marcus are face to face, and it\u2019s getting heated.' },
      { s: 'kelvin', t: 'You don\u2019t just tell people their idea is stupid in front of everyone!' },
      { s: 'marcus', t: 'I didn\u2019t say stupid. I said the numbers were wrong. They are wrong!' },
      { n: 'Marcus is talking faster and louder. People are starting to stare.' },
      { q: 'What do you do first?', o: [
        { t: '"Let\u2019s take this somewhere quieter. Marcus, want to come to the garden with me? Kelvin, I\u2019ll come back to you."', fx: { r: 2, t: 2 }, why: 'Lower the heat first: a quieter place, one person at a time, no audience.', then: [{ s: 'marcus', t: 'Yes. Too many people here.' }] },
        { t: '"Marcus, calm down. You\u2019re making a scene."', fx: { r: -2, t: -2 }, why: 'Telling someone to calm down, in public, usually does the opposite. Offer a quieter space.', then: [{ s: 'marcus', t: 'I AM calm! ...Can we go somewhere quieter?' }] },
        { t: 'Take Kelvin\u2019s side: "Marcus, you were rude. Apologise."', fx: { r: -2, i: -1 }, why: 'Picking a side before hearing both stories makes things worse.', then: [{ s: 'marcus', t: 'I don\u2019t understand what I did. I need somewhere quiet.' }] }
      ] },
      { escort: { npc: 'marcus', rect: [1, 4, 8, 9], settle: { x: 5, y: 8 }, hint: 'Walk Marcus to the shaded sensory garden on the left. He\u2019ll follow you.' } },
      { n: 'In the shade of the garden, Marcus slows down.' },
      { q: 'What do you say to Marcus?', stage: 'Ask', o: [
        { t: '"What happened, from your side?"', fx: { t: 2, r: 1 }, why: 'Ask before assuming. Hear his version.', then: [{ s: 'marcus', t: 'His sales numbers had a mistake. I told him. Now he\u2019s angry and I don\u2019t know why.' }] },
        { t: '"You know you can\u2019t talk to people like that."', fx: { t: -2 }, why: 'That\u2019s a verdict before you\u2019ve heard him out.', then: [{ s: 'marcus', t: 'Like what? I said the numbers were wrong.' }] }
      ] },
      { q: 'How do you help him see Kelvin\u2019s side?', stage: 'Acknowledge', o: [
        { t: '"You were right about the numbers. Saying it in front of everyone embarrassed him, though. Next time, try telling him one to one."', fx: { r: 2, i: 1, t: 1 }, why: 'Acknowledge he was right, and explain kindly and clearly how it came across. Be literal and specific.', then: [{ s: 'marcus', t: 'One to one. Okay. That I can do.' }] },
        { t: '"Kelvin\u2019s upset because you\u2019re neurodivergent. He doesn\u2019t get it."', fx: { r: -3 }, why: 'Don\u2019t make it about the disability. This was a communication clash, and anyone can have one.' },
        { t: '"Just drop it. It doesn\u2019t matter."', fx: { t: -1, i: -1 }, why: 'Leaving it unresolved means it happens again. Explain, and agree a next step.' }
      ] },
      { n: 'You go back to Kelvin, who has cooled off.' },
      { q: 'What next step do you suggest to both of them?', stage: 'Agree', o: [
        { t: '"Marcus flags mistakes one to one. Kelvin, if something he says lands badly, tell him plainly. He\u2019d rather know. Let\u2019s check in on Friday."', fx: { i: 2, t: 2 }, why: 'One concrete next step each, and a check-in date.', then: [{ s: 'kelvin', t: 'Fair. And the numbers were wrong. I\u2019ll fix them.' }] },
        { t: '"Kelvin, just avoid him for a while."', fx: { i: -2 }, why: 'Avoidance isn\u2019t resolution, and it quietly excludes Marcus.' },
        { t: '"I\u2019ll report Marcus to Priya."', fx: { r: -2, t: -2 }, why: 'Both of them had a part. Resolve it between them first; take it to Priya if it keeps happening.' }
      ] }
    ]
  },

  late: {
    title: 'The late stock count', key: 'Ask what\u2019s getting in the way, acknowledge what you\u2019re told, and agree one small next step.', guide: AAA,
    nodes: [
      { n: 'Ben\u2019s weekly stock count was due this morning. You need it to finish your part. It isn\u2019t done.' },
      { q: 'How do you start?', stage: 'Ask', o: [
        { t: '"How\u2019s it going? Is anything unclear?"', fx: { t: 2, r: 1 }, why: 'Ask what\u2019s going on before you assume.', then: [{ s: 'ben', t: 'The count sheet changed. New columns. Nobody told me.' }] },
        { t: '"Why is the work not done? Are you able to finish it soon?"', fx: { r: -2, t: -2 }, why: 'That sounds like blame, and it questions his ability. Ask what\u2019s getting in the way.', then: [{ s: 'ben', t: '...The sheet changed.' }] },
        { t: 'Ask Mdm Tan what\u2019s wrong with him.', fx: { r: -2 }, why: 'Talk to Ben directly. The job coach is extra support, not a go-between.', then: [{ s: 'tan', t: 'You can ask him directly.' }, { s: 'ben', t: 'The count sheet changed.' }] }
      ] },
      { q: 'What do you say next?', stage: 'Acknowledge', o: [
        { t: '"Okay, thanks for letting me know now. It isn\u2019t always easy to raise things."', fx: { t: 2, r: 1 }, why: 'Acknowledge what he told you. Unannounced changes trip anyone up.' },
        { t: '"Why didn\u2019t you tell us?"', fx: { t: -1 }, why: 'It sounds like blame. Thank him for telling you now, and make it easier next time.' }
      ] },
      { n: 'You explain the two new columns. Ben pauses, and doesn\u2019t reply.' },
      { q: 'What do you say?', stage: 'Ask', o: [
        { t: '"Would it help if I said it another way? Let me know what works for you."', fx: { r: 2, t: 1 }, why: 'Offer another way to explain, and let him tell you what helps.', then: [{ s: 'ben', t: 'Show me one row.' }, { n: 'You fill in one row together. Ben does the next one on his own.' }] },
        { t: '"Do you understand me?"', fx: { r: -1 }, why: 'People may say yes even when they\u2019re unsure. Offer another way to explain instead.', then: [{ s: 'ben', t: 'Yes.' }, { n: 'He looks unsure. You show him one row anyway.' }] },
        { t: 'Repeat the same explanation, louder.', fx: { r: -2 }, why: 'Louder doesn\u2019t make it clearer. Try a different way, like showing one row.' }
      ] },
      { q: 'What do you agree?', stage: 'Agree', o: [
        { t: '"I need it by 3 pm to finish my part. If it\u2019s going to take longer, let\u2019s tell Priya together. If you\u2019re stuck, send me a short message and I\u2019ll check in."', fx: { i: 2, t: 2 }, why: 'One small next step, a clear time, and an easy way to ask for help.', then: [{ s: 'ben', t: '3 pm. Message if stuck. Okay.' }] },
        { t: '"I\u2019ll just do it for you."', fx: { i: -1, e: -10 }, why: 'Taking it over drains you and teaches him nothing about the new sheet.' }
      ] }
    ]
  },

  concern: {
    title: 'Raising a concern', key: 'Raise it privately, as a work issue, and ask for a solution, not a verdict.', guide: 'Difficult questions \u00b7 Feedback to managers', next: 'finale',
    nodes: [
      { n: 'For three weeks you\u2019ve been finishing part of Ben\u2019s work on top of your own. You\u2019re tired.' },
      { q: 'Where do you raise it?', o: [
        { t: 'In the team group chat, so everyone knows.', fx: { r: -2, t: -2 }, why: 'Keep it private. A group chat turns a workload issue into gossip about a person.' },
        { t: 'One to one with Priya, in her office.', fx: { t: 2, r: 1 }, why: 'Concerns about a colleague go to the manager, in private.' },
        { t: 'Nowhere. Complaining would look petty.', fx: { e: -10 }, why: 'A concern about workload is still a work concern. Raising it early and fairly protects both of you.' }
      ] },
      { s: 'priya', t: 'Thanks for coming to me. What\u2019s on your mind?' },
      { q: 'How do you put it?', o: [
        { t: '"I\u2019m tired of doing his work."', fx: { r: -2 }, why: 'That\u2019s a verdict on a person. Describe the workload, and ask for a solution.' },
        { t: '"I\u2019m covering some of Ben\u2019s tasks on top of mine. Can we talk about reassigning the workload?"', fx: { t: 2, r: 2, i: 1 }, why: 'Describe what\u2019s happening, and ask for a solution, not a verdict.' },
        { t: '"I think his disability means he can\u2019t keep up."', fx: { r: -3 }, why: 'Don\u2019t self-diagnose. If your concern is about the disability itself, pause. The issue is workload and process.' }
      ] },
      { s: 'priya', t: 'Thank you. Is there anything else?' },
      { q: 'You\u2019ve also been helping Ben with personal things, like reminders to eat. What do you say?', o: [
        { t: '"I\u2019m happy to teach the technical side, as I would for any new hire. I\u2019m not sure I\u2019m the right person for personal support. Who should I go to?"', fx: { t: 2, r: 2 }, why: 'You\u2019re a teammate, not a caregiver. Ask who the right support is.' },
        { t: '"I\u2019m not supposed to babysit him."', fx: { r: -2 }, why: 'The point is fair, but the words put Ben down. Say what you can do, and ask who handles the rest.' },
        { t: '"Is he even able to do this job?"', fx: { r: -3 }, why: 'Focus on the work. Say which standard isn\u2019t being met, and ask what support the team can give.' }
      ] },
      { s: 'priya', t: 'I can\u2019t share private details, but I can act on this. I\u2019ll look at how the work is split, and I\u2019ll talk to his job coach about the personal support.' },
      { q: 'Back on the floor, how do you treat Ben?', o: [
        { t: 'Exactly as before.', fx: { t: 2, i: 1 }, why: 'After raising a concern, treat your colleague the same, and don\u2019t look for answers in their behaviour.' },
        { t: 'Watch him closely to see if Priya changes anything.', fx: { t: -2 }, why: 'Don\u2019t monitor people. Let the manager handle it.' }
      ] }
    ]
  },

  heat: {
    title: 'Too much sun', bonus: true, key: 'Act on what someone needs without asking for a reason, and keep it private.', guide: 'Everyday etiquette \u00b7 When to get help',
    nodes: [
      { n: 'Grace is standing in the full sun out on the balcony, swaying a little. She looks pale.' },
      { s: 'grace', t: 'I\u2019m okay... I just get dizzy in the heat. I have a condition. It\u2019s fine.' },
      { q: 'What do you do?', o: [
        { t: '"Let\u2019s get you into the shade. Want to sit in the garden? I\u2019ll get you some water."', fx: { t: 2, r: 1 }, why: 'Act on what she needs right now. She doesn\u2019t owe you details about her condition.', then: [{ s: 'grace', t: 'Yes please. Shade would help.' }] },
        { t: '"What condition? Is it serious?"', fx: { r: -2 }, why: 'Questioning someone who feels unwell adds pressure. Help first; details are hers to share.', then: [{ s: 'grace', t: 'Can we just get out of the sun?' }] },
        { t: '"You should go home if you\u2019re not well."', fx: { i: -1, t: -1 }, why: 'She didn\u2019t ask to leave. Ask what would help.', then: [{ s: 'grace', t: 'I just need shade and water.' }] }
      ] },
      { escort: { npc: 'grace', rect: [1, 4, 8, 9], settle: { x: 2, y: 9 }, hint: 'Walk Grace to the shaded sensory garden on the left. Take the ramp. She\u2019ll follow you.' } },
      { n: 'Grace sits down on a shaded bench.' },
      { use: { tile: 'k', hint: 'Get Grace a cup of water from the caf\u00e9: face the lowered counter and {act}.' } },
      { n: 'Mei pours a cup of water and adds ice.' },
      { use: { npc: 'grace', hint: 'Bring the water back to Grace in the garden. Face her and {act}.' } },
      { s: 'grace', t: 'Thank you. Much better. Please don\u2019t mention this to anyone.' },
      { q: 'What do you do now?', o: [
        { t: '"Of course. Shall I check on you in ten minutes?"', fx: { t: 2, r: 1 }, why: 'Keep it private, and agree a small next step.' },
        { t: 'Tell Priya Grace has a medical condition, just in case.', fx: { r: -3, t: -2 }, why: 'She asked you not to. Unless it\u2019s an emergency, it\u2019s her information to share.' },
        { t: 'Call 995 to be safe.', fx: { r: -1 }, why: 'She\u2019s recovering and said what she needs. Call 995 if someone is seriously unwell, or if she gets worse.' }
      ] }
    ]
  },

  finale: {
    story: true,
    nodes: [
      { s: 'priya', t: 'Quite a day. An awkward question, a secret, an argument, and you raised a concern the right way: privately, as a work issue, asking for a solution.' },
      { s: 'priya', t: 'Difficult conversations don\u2019t need perfect words. Ask, acknowledge, agree.' },
      { s: 'priya', t: 'You\u2019re ready to lead, {name}. Chapter 4 puts you in charge of the team.' },
      { set: 'complete' }
    ]
  }
};

export const LINES = {
  farid: s => [['farid', s.done.newhire ? 'Darren asked me how I like feedback. Much better question.' : 'Lunch on the balcony. Not a bad first week.']],
  darren: () => [['darren', 'I\u2019m trying to ask better questions these days.']],
  jun: s => [['jun', s.done.jun ? 'Thanks for keeping it between us.' : 'It\u2019s nice and quiet out here.']],
  raj: () => [['raj', 'Best char kway teow in the building, this caf\u00e9.']],
  kelvin: s => [['kelvin', s.done.argument ? 'Marcus and I are fine now. He was right about the numbers.' : 'Busy at the caf\u00e9 today.']],
  marcus: s => [['marcus', s.done.argument ? 'One to one from now on. Got it.' : 'The numbers were wrong.']],
  ben: s => [['ben', s.done.late ? 'New sheet done. 3 pm.' : 'Counting.']],
  tan: () => [['tan', 'Ben is doing well. I barely need to be here.']],
  mei: () => [['mei', 'Point at the menu, or type your order on the tablet. I lip-read too.']],
  grace: () => [['grace', 'Feeling much better in the shade.']],
  weiling: () => [['weiling', 'The tactile path continues outside. Very handy.']],
  siti: () => [['siti', 'Fresh air at lunch is the best part of my day.']]
};

export const TIPS = {
  farid: ['Ask how I like to work, not what happened to me.', 'If you\u2019re not sure I need help, just ask. I\u2019ll say.'],
  darren: ['Ask about work preferences, not diagnoses. Lesson learned.', 'If you ask the wrong thing, apologise briefly and move on. Don\u2019t make it bigger.'],
  jun: ['If someone tells you about their disability, thank them, and keep it to yourself.', 'Offer support without asking for a reason.'],
  raj: ['Hiring people with disabilities isn\u2019t charity. They\u2019re here because they\u2019re good at the job.', 'Myths fall apart once you actually work with people.'],
  kelvin: ['If someone is very direct, respond to what they said, not how it sounded.', 'If something bugs you, raise it privately and early, before it becomes an argument.'],
  marcus: ['Tell me plainly if I said something badly. Hints don\u2019t reach me.', 'A quiet spot helps me calm down faster than anything anyone says.'],
  ben: ['Tell me early when things change.', 'Ask me what\u2019s getting in the way. I\u2019ll tell you.'],
  tan: ['Coworkers teach the job; coaches handle the rest. Nobody has to be a caregiver.', 'Agree one next step and a check-in date. It keeps everyone on track.'],
  mei: ['Face me when you order, so I can lip-read.', 'Don\u2019t shout. Point, type or write; all of those work.'],
  grace: ['Many conditions are invisible. If someone asks for shade or a seat, just help.', 'Keep what you see private unless someone is in danger.'],
  weiling: ['Keep chairs and bags off the yellow path, outside too.', 'Say who you are when you come up to me.'],
  siti: ['Offer help once, then respect the answer.', 'Benches with armrests make it easier for me to get up. Small design choices matter.']
};

export const OBJECT_LINES = {};
export const OBJECT_FLAGS = {};
export const OBJECT_SCENES = {};
export const MARKERS = () => [];
export const ARRIVE = [
  'The lift opens onto the Level 8 cafeteria, with a balcony garden and open sky beyond the glass.',
  'Shouting by the caf\u00e9 counter! Someone needs to step in.',
  'Once that\u2019s settled, get to know the cafeteria and balcony: look at all 9 accessibility features. Each has a blue ! above it. Tap the minimap to see where they are.'
];
export const REPLAY = { farid: ['newhire'], darren: ['newhire'], jun: ['jun'], kelvin: ['argument'], marcus: ['argument'], grace: ['heat'] };

export function quest(id, ch) {
  const { flags, done } = ch;
  if (!flags.briefed) return null;
  if (id === 'grace') return heatActive(ch) ? 'heat' : null;
  if (flags.complete) return null;
  const map = { farid: 'newhire', darren: 'newhire', jun: 'jun', kelvin: 'argument', marcus: 'argument', };
  const s = map[id];
  return s && !done[s] ? s : null;
}
