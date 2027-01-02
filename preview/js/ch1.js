// Chapter 1: Everyday workplace etiquette.
// Content source: team content document (Everyday workplace etiquette) and interview codebook (paraphrased, anonymised).
import { floorKind } from './art.js';
// fx: t = trust, r = respect, i = inclusion, e = your energy. Points per answer = t + r + i.

export const MAP = [
  '##############################',
  '#WWWNWWW#WBBWWWWWWWWWW#WWWWWW#',
  '#P.....P#P...........P#.....P#',
  '#.DDD...#.DD.DD.DD.DD.#.TTT..#',
  '#.hhh...#.hh.hh.hh.hh.#.TTT..#',
  '#.......#.............#......#',
  '#P......#.DD.DD.DD.DD.#.h.h.P#',
  '#####.###.hh.hh.hh.hh.###.####',
  '#............................#',
  '#P..........................P#',
  '#N###.#####........###N#.#####',
  '#=======xx#,,,,,,,,#,,,,,,,KK#',
  '#S=======x#,,,,,,,,#,,,,,,,KF#',
  '#S==TTT===#,,P,,P,,#,TT,,TT,,#',
  '#S==TTT===#,,,,,,,,#,TT,,TT,,#',
  '#S========#,,,,,,,,#,hh,,hh,,#',
  '#=========#,,,,,,,,#,,,,,,,,,#',
  '#xx=====xx#,,,,,,,,#,,,,,,,PP#',
  '############LL##LL############',
  '##############################'
];

export const START = { x: 14, y: 17, dir: 'up' };
export const CORE = ['labels', 'ben', 'aisha', 'marcus', 'siti', 'daniel'];

export const CAST = {
  priya: { name: 'Priya', role: 'Team manager', skin: '#a8724f', hair: '#1f1a17', style: 'long', shirt: '#2c6a73', pants: '#2a2a2a' },
  kelvin: { name: 'Kelvin', role: 'Packing team', skin: '#e8c09a', hair: '#2a221d', style: 'short', shirt: '#8fb5cc', pants: '#3b4a5a' },
  ben: { name: 'Ben', role: 'Packing team, new', skin: '#edc8a0', hair: '#1d1a18', style: 'short', shirt: '#e2a93b', pants: '#3a3a44' },
  tan: { name: 'Mdm Tan', role: 'Job coach', skin: '#e6bf98', hair: '#b9b4ad', style: 'bun', shirt: '#7a9a68', pants: '#5a4a3a' },
  aisha: { name: 'Aisha', role: 'Analyst', skin: '#b98159', hair: '#2b2120', style: 'bun', shirt: '#d8432f', pants: '#2f2f38' },
  marcus: { name: 'Marcus', role: 'Sales', skin: '#d9a77c', hair: '#3a2a1f', style: 'short', shirt: '#f1ede4', pants: '#2c6a73' },
  siti: { name: 'Siti', role: 'Reception, new', skin: '#c99470', hair: '#c57b9a', style: 'hijab', shirt: '#f0d9c4', pants: '#4a3f52' },
  daniel: { name: 'Daniel', role: 'Designer', skin: '#7a4f35', hair: '#1b1614', style: 'short', shirt: '#5b7fa3', pants: '#2f3440', chair: true },
  huimin: { name: 'Hui Min', role: 'Finance', skin: '#edc9a3', hair: '#1d1a19', style: 'long', shirt: '#e9b44c', pants: '#3b3a40' },
  ravi: { name: 'Ravi', role: 'Finance', skin: '#8a5a3c', hair: '#161210', style: 'short', shirt: '#b9cfd9', pants: '#33333a' },
  lim: { name: 'Mr Lim', role: 'Visitor', skin: '#d9b08c', hair: '#9a9a9a', style: 'short', shirt: '#3b4a5a', pants: '#2b2b30', cane: true },
  nadia: { name: 'Nadia', role: 'Accounts', skin: '#c99470', hair: '#3a2a1f', style: 'long', shirt: '#b9cfd9', pants: '#2f2f38' },
  grace: { name: 'Grace', role: 'Design', skin: '#f1d2b3', hair: '#5a3a26', style: 'bun', shirt: '#e2a93b', pants: '#3b3a40', phones: '#2a2a2a' },
  weiling: { name: 'Wei Ling', role: 'Quality checks', skin: '#edc9a3', hair: '#1d1a19', style: 'bun', shirt: '#7a9a68', pants: '#33333a', cane: true },
  farah: { name: 'Farah', role: 'Sorting', skin: '#b98159', hair: '#2c6a73', style: 'hijab', shirt: '#f1ede4', pants: '#3b4a5a', muffs: '#d8432f' },
  raj: { name: 'Raj', role: 'Stores', skin: '#8a5a3c', hair: '#161210', style: 'short', shirt: '#d8432f', pants: '#2f3440' },
  farid: { name: 'Farid', role: 'New hire', skin: '#b98159', hair: '#1b1614', style: 'short', shirt: '#e2a93b', pants: '#2f3440', chair: true },
  darren: { name: 'Darren', role: 'Sales', skin: '#e3b98f', hair: '#3a2a1f', style: 'short', shirt: '#5b7fa3', pants: '#2b2b30' },
  mei: { name: 'Mei', role: 'Barista', skin: '#f1d2b3', hair: '#1d1a18', style: 'bun', shirt: '#2f6db0', pants: '#2b2b30' },
  jun: { name: 'Jun', role: 'IT', skin: '#e3b98f', hair: '#2a2420', style: 'short', shirt: '#6f6f6f', pants: '#2b2b30' },
  hassan: { name: 'Hassan', role: 'Hiring manager', skin: '#9a6644', hair: '#1b1614', style: 'short', shirt: '#f1ede4', pants: '#2b2b30', top: 'blazer', glasses: true },
  meiling: { name: 'Mei Ling', role: 'HR manager', skin: '#edc9a3', hair: '#2a2120', style: 'ponytail', shirt: '#b04a6a', pants: '#2f2f38', top: 'blazer' },
  rahman: { name: 'Rahman', role: 'Operations manager', skin: '#b98159', hair: '#5a5550', style: 'short', shirt: '#3b4a5a', pants: '#2b2b30', top: 'collar' },
  arif: { name: 'Arif', role: 'Job candidate', skin: '#c99470', hair: '#1d1a18', style: 'fringe', shirt: '#5b7fa3', pants: '#2f3440', top: 'collar' }
};

export const NPCS = [
  { id: 'priya', x: 6, y: 3, dir: 'down' },
  { id: 'kelvin', x: 13, y: 5, dir: 'down', act: 'carry', path: ['right', 'right', 'wait', 'left', 'left', 'wait'] },
  { id: 'marcus', x: 17, y: 5, dir: 'left', path: ['wait', 'right', 'right', 'wait', 'left', 'left'] },
  { id: 'huimin', x: 16, y: 4, dir: 'up', act: 'typing' },
  { id: 'nadia', x: 10, y: 4, dir: 'up', act: 'typing' },
  { id: 'grace', x: 20, y: 7, dir: 'up', act: 'typing' },
  { id: 'aisha', x: 27, y: 3, dir: 'left' },
  { id: 'ben', x: 5, y: 15, dir: 'up' },
  { id: 'tan', x: 8, y: 13, dir: 'left', path: ['down', 'down', 'wait', 'up', 'up', 'wait'] },
  { id: 'siti', x: 24, y: 12, dir: 'down', path: ['left', 'left', 'wait', 'right', 'right', 'wait'] },
  { id: 'jun', x: 28, y: 16, dir: 'left', path: ['up', 'up', 'wait', 'down', 'down', 'wait'] },
  { id: 'ravi', x: 12, y: 12, dir: 'right', path: ['down', 'down', 'right', 'right', 'wait', 'left', 'left', 'up', 'up', 'wait'] },
  { id: 'daniel', x: 16, y: 17, dir: 'up' },
  { id: 'lim', x: 15, y: 13, dir: 'left', when: ch => lostActive(ch) }
];

const coreDone = ch => CORE.filter(id => ch.done[id]).length;
function lostActive(ch) { return !!ch.flags.briefed && coreDone(ch) >= 3 && !ch.done.lost; }

export const OBJECTS = [
  { x: 10, y: 1, id: 'roster' }, { x: 11, y: 1, id: 'roster' },
  { x: 1, y: 10, id: 'bennote' },
  { x: 19, y: 3, id: 'aishacard' }, { x: 20, y: 3, id: 'aishacard' },
  { x: 22, y: 10, id: 'menu' }, { x: 28, y: 12, id: 'fridge' },
  { x: 4, y: 1, id: 'cert' },
  { x: 12, y: 18, id: 'lift' }, { x: 13, y: 18, id: 'lift' }, { x: 16, y: 18, id: 'lift' }, { x: 17, y: 18, id: 'lift' }
];

export const OBJECTIVES = [
  { id: 'labels', label: 'Update the team roster', where: 'Whiteboard, open office' },
  { id: 'ben', label: 'Teach Ben the packing task', where: 'Packing room' },
  { id: 'aisha', label: 'Get feedback from Aisha', where: 'Meeting corner' },
  { id: 'marcus', label: 'Chat with Kelvin', where: 'Open office' },
  { id: 'siti', label: 'Lunch in the pantry', where: 'Pantry' },
  { id: 'daniel', label: 'End of day at the lift', where: 'Lobby', after: 'all' },
  { id: 'huimin', label: 'Bonus: meet Hui Min', where: 'Open office', bonus: true },
  { id: 'lost', label: 'Urgent: a visitor looks lost', where: 'Lobby', bonus: true, urgent: true, npc: 'lim', show: ch => lostActive(ch) || !!ch.done.lost }
];

export const NOTES = {
  labels: { title: 'Names, not labels', text: 'Use names and roles: "Packing: Siti, Ben", not "Packing: special needs staff".' },
  ben: { title: 'Show it, then check', text: 'Show the task, then ask them to show you. "Do you understand?" often gets a yes, even when someone is unsure.' },
  aisha: { title: 'Direct isn\u2019t rude', text: 'If a colleague is very direct, respond to what they said, not how it sounded.' },
  marcus: { title: 'The person, not the label', text: 'Two people with the same disability can have very different needs. Follow what your colleague tells you.' },
  siti: { title: 'Ask first', text: '"Do you need help, or are you good?" If they say no, carry on as normal. It isn\u2019t a rejection.' },
  daniel: { title: 'Recover quickly', text: 'Said the wrong thing? Apologise briefly, ask what they\u2019d prefer if you aren\u2019t sure, and carry on.' },
  huimin: { title: 'Wave, face, write', text: 'Get attention with a wave or a light tap, face them in good light, and type longer details.' },
  lost: { title: 'Say who you are', text: 'Introduce yourself, give exact directions ("on the counter to your left") and say when you\u2019re leaving.' }
};

const G = {
  language: 'Everyday etiquette \u00b7 Use respectful language',
  clear: 'Everyday etiquette \u00b7 Communicate clearly',
  style: 'Everyday etiquette \u00b7 Don\u2019t misread a different communication style',
  adjust: 'Everyday etiquette \u00b7 Adjust to the person',
  help: 'Everyday etiquette \u00b7 Offer help and respect space',
  privacy: 'Everyday etiquette \u00b7 Protect their privacy',
  recover: 'Everyday etiquette \u00b7 How to recover if you say the wrong thing'
};

export const SCENES = {
  intro: {
    story: true,
    nodes: [
      { s: 'priya', t: 'Morning, {name}! Thanks for coming in early.' },
      { s: 'priya', t: 'This week you\u2019re the buddy for our two new teammates, Ben in packing and Siti at reception.' },
      { s: 'priya', t: 'A buddy is a familiar face, not a supervisor and not a caregiver. Teach the job as you would for any new hire: show the task, let them try, and answer their questions.' },
      { q: 'Priya: Any worries before you start?', free: true, o: [
        { t: 'What if I say the wrong thing?', then: [{ s: 'priya', t: 'You probably will, at some point. Everyone does. What matters is how you recover.' }] },
        { t: 'Am I responsible for them now?', then: [{ s: 'priya', t: 'No. You\u2019re a teammate. If something feels too big, or you\u2019re covering extra work, bring it to me early.' }] },
        { t: 'None. Let\u2019s go.', then: [{ s: 'priya', t: 'Love the energy. Just remember: not every tip works for every person. When in doubt, ask them what helps.' }] }
      ] },
      { s: 'priya', t: 'Walk the floor and say hello. Look out for people with a ! above them.' },
      { s: 'priya', t: 'And the roster on the whiteboard needs updating for the new hires. Check it when you pass.' },
      { set: 'briefed' }
    ]
  },

  labels: {
    key: 'Use names and roles, not labels. The same lanyard for everyone.',
    title: 'The roster', guide: G.language,
    nodes: [
      { n: 'The whiteboard roster reads: "Packing: Kelvin, Ravi, special needs staff."' },
      { n: 'Two new lanyards sit in the tray below. Both are printed "TRAINEE \u2013 AGENCY HIRE".' },
      { q: 'How do you update the roster?', o: [
        { t: 'Packing: Kelvin, Ravi, differently-abled staff', fx: { r: -2 }, why: 'It sounds kinder, but "differently-abled" is vague and many disabled people didn\u2019t choose it. It\u2019s still a label in place of names.' },
        { t: 'Packing: Kelvin, Ravi, Ben, Siti', fx: { r: 3, i: 2 }, why: 'Names and roles, not labels. Everyone on the roster is simply part of the team.' },
        { t: 'Packing: Kelvin, Ravi, PWD team', fx: { r: -1, i: -2 }, why: '"PWD team" still splits the roster into us and them.' },
        { t: 'Leave it. HR wrote it.', fx: { i: -1 }, why: 'Small things like rosters tell people whether they belong. It\u2019s a ten-second fix.' }
      ] },
      { s: 'kelvin', t: '{name}, if you take the label off, how will people know to be patient with them?' },
      { q: 'What do you tell Kelvin?', o: [
        { t: 'Fair point. I\u2019ll keep a small "trainee" tag on their lanyards.', fx: { r: -1, i: -1 }, why: 'Labels follow people around. Patience is something every new hire deserves, not only people with a tag.', then: [{ s: 'kelvin', t: 'Okay, okay.' }] },
        { t: 'Every new hire needs patience. I\u2019ll ask Priya to print name-and-role lanyards for everyone.', fx: { r: 2, i: 3, t: 1 }, why: 'The same lanyard for everyone removes the "us and them" signal without hiding anything.', then: [{ s: 'kelvin', t: 'Hm. The same lanyard for everybody. That works.' }] },
        { t: 'I\u2019ll ask Ben and Siti what they\u2019d like on their own lanyards.', fx: { r: 2, t: 2 }, why: 'Asking respects their choice. It does put them on the spot, though; a simple name-and-role lanyard for everyone avoids that.', then: [{ s: 'kelvin', t: 'Up to you. Just don\u2019t make it awkward for them.' }] }
      ] }
    ]
  },

  ben: {
    key: 'Talk to Ben, not his coach. Show the task, set a clear target, ask him to show you, and give feedback in private.',
    title: 'Teaching Ben', guide: G.clear,
    clue: { flag: 'bennote', who: 'tan', line: 'Before you start, please read my note on the pinboard by the packing room door. It explains how Ben learns best.', hint: 'Read Mdm Tan\u2019s note on the pinboard by the packing room door (gold ?), then talk to Ben.' },
    nodes: [
      { n: 'Ben is at the packing table. His job coach, Mdm Tan, stands nearby.' },
      { q: 'Who do you speak to first?', o: [
        { t: '"Mdm Tan, is Ben ready to start?"', fx: { r: -2 }, why: 'Ben can answer for himself. Treat the coach as extra support, and keep speaking to your colleague.', then: [{ s: 'tan', t: 'You can ask him directly.' }, { s: 'ben', t: 'I\u2019m ready.' }] },
        { t: '"Hi Ben, I\u2019m {name}, your buddy this week. Ready to learn the packing?"', fx: { r: 2, t: 2 }, why: 'Speaking to Ben directly, like any new hire, sets the tone for the whole week.', then: [{ s: 'ben', t: 'Hi. Yes, I\u2019m ready.' }] },
        { t: 'Smile at both and wait for Mdm Tan to explain.', fx: { r: -1, t: -1 }, why: 'Waiting for the coach to lead sends the message that Ben can\u2019t.', then: [{ s: 'tan', t: '...Ben, this is {name}. Your buddy.' }, { s: 'ben', t: 'Hi.' }] }
      ] },
      { n: 'Packing has five steps: fold, fill, seal, label, stack.' },
      { q: 'How do you start?', o: [
        { t: 'Give Ben only the labelling for now. It\u2019s easier.', fx: { r: -2, i: -1, e: -10 }, why: 'It feels kind, but it assumes he can\u2019t do more, and you\u2019ll end up doing the other four steps yourself. Expect real work; give clearer steps.', then: [{ s: 'ben', t: 'Only labels?' }] },
        { t: 'Explain all five steps quickly, then let him go.', fx: { e: -5 }, why: 'A long spoken explanation is hard for anyone to hold in their head. Seeing each step works better.', then: [{ s: 'ben', t: '...Fold, fill, then...?' }] },
        { t: 'Do one box slowly while he watches, then do the next one together.', fx: { r: 2, i: 2, t: 1 }, why: 'Show the task, don\u2019t only describe it. Do one slowly, then one together.', then: [{ s: 'ben', t: 'Fold, fill, seal, label, stack. Okay.' }] }
      ] },
      { q: 'You need 20 boxes done today. How do you say it?', o: [
        { t: '"Settle the boxes ASAP when you\u2019re free, okay?"', fx: { r: -1 }, why: '"ASAP" and "when you\u2019re free" contradict each other. Mixed messages are hard to act on.' },
        { t: '"Please pack 20 boxes by 4 pm. The blue label goes on top."', fx: { r: 2, i: 1 }, why: 'Say exactly what you need and by when.' },
        { t: '"Just do as many as you can."', fx: { r: -1, i: -1 }, why: 'With no target, nobody knows what good work looks like. Hold the same standard you would for anyone.' }
      ] },
      { n: 'Ben nods along while you explain.' },
      { q: 'How do you check he\u2019s got it?', o: [
        { t: '"Do you understand?"', fx: { r: -1 }, why: 'People often say yes even when they\u2019re unsure. Ask them to show you instead.', then: [{ s: 'ben', t: 'Yes.' }, { n: 'An hour later, six boxes have the label upside down.' }] },
        { t: '"Can you show me the next box?"', fx: { r: 2, t: 1 }, why: 'For several steps, ask them to show you. It checks understanding without testing them.', then: [{ n: 'Ben packs it well, but the label is upside down.' }, { s: 'you', t: 'Nearly there. The arrow on the label points up. Try the next one?' }, { s: 'ben', t: 'Arrow up. Got it.' }] },
        { t: 'Watch over his shoulder for the next hour.', fx: { t: -2, e: -10 }, why: 'Hovering is tiring for you and stressful for him. Check in at agreed points instead.', then: [{ s: 'ben', t: '...' }] },
        { t: '"I\u2019ll stick a photo checklist of the five steps at your station. Show me one box first?"', needs: 'bennote', fx: { r: 2, i: 2, t: 1 }, why: 'A photo guide lets him check details later without asking each time, and showing one box confirms he\u2019s got it.', then: [{ s: 'ben', t: 'Photos are good. I\u2019ll check them.' }, { n: 'Ben packs the box perfectly.' }] }
      ] },
      { n: 'Near the end of the shift, three of Ben\u2019s boxes have the blue label on the side instead of on top.' },
      { q: 'What do you do?', o: [
        { t: 'Quietly relabel the three boxes yourself.', fx: { t: -1, e: -5 }, why: 'Don\u2019t quietly redo their work. He won\u2019t know something went wrong, and you\u2019ll keep doing extra work.' },
        { t: 'Tell him privately: "These three need the blue label on top. Can you fix them?" Then add, "You counted every box correctly today."', fx: { r: 2, t: 2, i: 1 }, why: 'Give feedback soon and in private, let him try to fix it first, and say what went well too.', then: [{ s: 'ben', t: 'Label on top. Fixing them now.' }] },
        { t: 'Post in the team chat: "Ben\u2019s labels are wrong again."', fx: { r: -2, t: -2 }, why: 'Don\u2019t correct someone in front of the whole team. Give feedback in private.' },
        { t: '"It\u2019s fine, don\u2019t worry about it."', fx: { t: -1 }, why: 'Ignoring mistakes is as unhelpful as overreacting. Keep the same standard for everyone, and be clear what good work looks like.' }
      ] },
      { s: 'tan', t: 'Nicely done. Let him try on his own now, and message me if anything is unclear.' }
    ]
  },

  aisha: {
    key: 'Direct isn\u2019t rude. Respond to what she said, and use the channel she prefers.',
    title: 'Direct feedback', guide: G.style,
    clue: { flag: 'aishacard', who: 'aisha', line: 'Before we talk, read the card on my desk. It says how I like to work.', hint: 'Read the card on Aisha\u2019s desk (gold ?), then talk to her.' },
    nodes: [
      { n: 'You asked Aisha to check your slides for tomorrow\u2019s client meeting.' },
      { s: 'aisha', t: 'Slide 4 has three errors. The chart axis starts at 50, not 0. The date is wrong. The logo is the old one.' },
      { n: 'She says it to the table, not to you.' },
      { q: 'Read the situation. What\u2019s going on?', read: true, o: [
        { t: 'She\u2019s being rude.', fx: { r: -1 }, why: 'Directness isn\u2019t rudeness. Respond to what she said, not how it sounded.' },
        { t: 'She isn\u2019t interested. She won\u2019t even look at me.', fx: { r: -1, t: -1 }, why: 'Little eye contact doesn\u2019t mean someone isn\u2019t listening.' },
        { t: 'She\u2019s being precise. That\u2019s useful.', fx: { r: 2 }, why: 'Some people show care through accuracy, not small talk.' }
      ] },
      { q: 'What do you say?', o: [
        { t: '"Wow, okay. You could say it a bit nicer."', fx: { r: -2, t: -2 }, why: 'Correcting her tone, when the content was helpful, tells her to mask how she communicates.', then: [{ s: 'aisha', t: 'I said what was wrong. I don\u2019t know how else to say it.' }] },
        { t: '"Thanks. Can you send the three fixes in a message so I don\u2019t miss any?"', fx: { r: 2, t: 2 }, why: 'Respond to the content, and agree a clear next step.', then: [{ s: 'aisha', t: 'Yes. I\u2019ll send it now.' }] },
        { t: '"Haha, harsh but fair! So, how was your weekend?"', fx: { t: -1 }, why: 'Jokes and quick topic changes can land badly with someone who takes words literally. Stay on the point.', then: [{ s: 'aisha', t: 'It was fine. Slide 4 still needs fixing.' }] },
        { t: '"Thanks, all three are fixed. I\u2019ll message you the new deck tonight, since you prefer messages."', needs: 'aishacard', fx: { r: 2, t: 3 }, why: 'You used the channel she asked for on her desk card.', then: [{ s: 'aisha', t: 'Good. Thank you for reading my card.' }] }
      ] },
      { s: 'aisha', t: 'The rest of the deck is clear.' }
    ]
  },

  marcus: {
    key: 'Neurodivergent people are all different. Don\u2019t single anyone out; raise real problems privately.',
    title: 'Not what you expect', guide: G.adjust,
    nodes: [
      { n: 'From two desks away, Marcus is telling everyone about the new coffee machine.' },
      { s: 'kelvin', t: 'Marcus told us at lunch he\u2019s neurodivergent. Really? He\u2019s so loud. And he looks you in the eye.' },
      { q: 'What do you say?', o: [
        { t: '"Yeah, maybe he\u2019s just saying it."', fx: { r: -3 }, why: 'Questioning a disability you can\u2019t see is on the "avoid" list. People decide what they share about themselves.', then: [{ s: 'kelvin', t: 'Right? Exactly.' }] },
        { t: '"Neurodivergent people are all different. Aisha\u2019s quiet, Marcus is chatty. Both can be neurodivergent."', fx: { r: 2, i: 1, t: 1 }, why: 'Two people with the same disability can have very different needs and personalities.', then: [{ s: 'kelvin', t: 'Huh. Never thought of it like that.' }] },
        { t: '"Let\u2019s not talk about him behind his back."', fx: { r: 1, t: -1 }, why: 'A fair instinct, but Kelvin had a real question. You can answer it briefly without gossiping.', then: [{ s: 'kelvin', t: 'I was only asking...' }] }
      ] },
      { n: 'Marcus starts humming as he types, repeating a few words under his breath.' },
      { s: 'kelvin', t: 'Now he\u2019s humming. You sit closer to him. Can you ask him to stop?' },
      { q: 'What do you do?', o: [
        { t: 'Call across: "Marcus, can you stop humming? It\u2019s distracting."', fx: { r: -2, i: -2 }, why: 'Calling it out across the floor singles him out. For some people, humming or repeating words is how they stay focused and calm.', then: [{ s: 'marcus', t: 'Oh. Sorry.' }, { n: 'Marcus goes quiet for the rest of the day.' }] },
        { t: '"It might help him focus. If it really bothers us, I\u2019ll ask him privately what works for both of us."', fx: { r: 2, i: 2, t: 1 }, why: 'Don\u2019t take it personally, and don\u2019t single him out. If it affects your work, raise it privately and look for a fix that works for both.', then: [{ s: 'kelvin', t: 'Okay. I\u2019ll get my earphones.' }] },
        { t: 'Plug in earphones and quietly stew about it.', fx: { e: -10 }, why: 'Bottling it up builds frustration. If it keeps affecting your work, raise it calmly and privately.' }
      ] },
      { s: 'marcus', t: 'Morning, {name}! Did you see the new coffee machine? It has fourteen settings!' }
    ]
  },

  siti: {
    key: 'Ask first, accept the answer, and include her.',
    title: 'Lunch in the pantry', guide: G.help,
    nodes: [
      { n: 'Siti walks slowly from the counter with a bowl of soup. Her steps are a little unsteady.' },
      { q: 'What do you do?', o: [
        { t: 'Hurry over and take the bowl from her hands.', fx: { r: -3, t: -2 }, why: 'Grabbing something from someone, even to help, can throw off their balance. Ask first.', then: [{ s: 'siti', t: 'Oh! Okay... I had it, actually.' }] },
        { t: '"Do you need a hand, or are you good?"', fx: { r: 2, t: 1 }, why: 'Ask first, listen to the answer, and help only in the way they ask.', then: [{ s: 'siti', t: 'I\u2019m good, thanks!' }] },
        { t: 'Stay seated and watch nervously in case she spills.', fx: { t: -1 }, why: 'Staring makes people feel watched. Offering once, then carrying on, is kinder.', then: [{ s: 'siti', t: '...Is something on my face?' }] }
      ] },
      { s: 'siti', t: 'I always ask for half a bowl and sit at the table nearest the stall. Works every time.' },
      { q: 'What do you say?', o: [
        { t: '"Are you sure? It looks a bit risky."', fx: { r: -2, t: -2 }, why: 'Questioning her after she\u2019s answered overrides her judgement. She knows what works for her.', then: [{ s: 'siti', t: 'I\u2019ve been doing this for years.' }] },
        { t: '"Smart system. Mind if I join you?"', fx: { r: 2, i: 2, t: 2 }, why: 'Respect her way of doing it, and include her in everyday moments.', then: [{ s: 'siti', t: 'Sure! Kelvin sits with me too, but he only talks about football.' }] },
        { t: 'Walk next to her with your tray, just in case.', fx: { r: -1, e: -5 }, why: 'Shadowing her after she said no is still taking over.', then: [{ s: 'siti', t: 'You don\u2019t need to walk with me, really.' }] }
      ] }
    ]
  },

  daniel: {
    key: 'Apologise briefly, correct it, carry on. Never move a mobility aid without asking.',
    title: 'The slip-up', guide: G.recover,
    nodes: [
      { n: 'End of the day. Daniel, the team\u2019s designer, is waiting at the lift. A visitor from a client asks who designed the new packaging.' },
      { s: 'you', t: '"That\u2019s Daniel, our wheelchair-bound designer\u2014"' },
      { n: 'The words are out before you think. Daniel raises an eyebrow.' },
      { q: 'What now?', o: [
        { t: '"Oh no, I\u2019m so sorry, that was terrible, I really didn\u2019t mean it, I feel awful..."', fx: { t: -1, e: -5 }, why: 'A long apology turns the moment into your feelings, and leaves Daniel comforting you.', then: [{ s: 'daniel', t: 'It\u2019s... fine. Really.' }] },
        { t: '"Sorry, wheelchair user. Anyway, Daniel designed the whole range."', fx: { r: 3, t: 2 }, why: 'Apologise briefly, correct it, and carry on. That\u2019s the whole recipe.', then: [{ s: 'daniel', t: 'The whole range. Thanks for the credit.' }] },
        { t: 'Pretend nothing happened and keep talking.', fx: { r: -2 }, why: 'Ignoring it misses the chance to correct it, and suggests you didn\u2019t notice.' },
        { t: '"Wait, is \u2018wheelchair-bound\u2019 wrong? Everyone says it."', fx: { r: -1, t: -1 }, why: 'A fair question, but asking it in front of a client puts Daniel on the spot. Apologise briefly; learn more later.', then: [{ s: 'daniel', t: 'We can talk about it later.' }] }
      ] },
      { n: 'The visitor leaves.' },
      { s: 'daniel', t: '"Wheelchair user" is good. My chair helps me get around. It doesn\u2019t trap me.' },
      { n: 'The lift arrives and Daniel heads for the doors.' },
      { q: 'What do you do?', o: [
        { t: 'Push his wheelchair into the lift to help.', fx: { r: -3, t: -2 }, why: 'Never push or move a mobility aid without being asked.', then: [{ s: 'daniel', t: 'Whoa. I\u2019ve got it, thanks.' }] },
        { t: 'Hold the door and say, "See you tomorrow!"', fx: { r: 1, i: 1, t: 1 }, why: 'Ordinary courtesy you\u2019d offer anyone, then carry on as normal.', then: [{ s: 'daniel', t: 'See you, {name}.' }] },
        { t: 'Say nothing. You don\u2019t want to say the wrong thing again.', fx: { i: -2 }, why: 'Fear of slipping up can turn into avoiding people. Keep talking to your colleagues.' }
      ] },
      { set: 'boss' },
      { n: 'Your phone buzzes. Priya: "Got a minute before you go? Come by my office."', ifnot: 'complete' }
    ]
  },

  huimin: {
    key: 'Wave or tap to get attention, face her, and write down longer details.',
    title: 'Getting attention', guide: G.adjust, bonus: true,
    nodes: [
      { n: 'Hui Min has her back to you, focused on her screen. You need her sign-off on a form.' },
      { q: 'How do you get her attention?', o: [
        { t: 'Call her name from behind, louder each time.', fx: { r: -1 }, why: 'Hui Min is Deaf. Shouting doesn\u2019t help, and it startles everyone else.', then: [{ n: 'No response. Two people nearby look up.' }, { n: 'You step round to her side and wave.' }] },
        { t: 'Step into her line of sight and give a small wave.', fx: { r: 2, t: 1 }, why: 'Get attention with a wave or a light tap, then face the person in good light.' },
        { t: 'Tap her shoulder lightly.', fx: { r: 1, t: 1 }, why: 'A light tap works too. A wave from the front is less of a surprise.' }
      ] },
      { s: 'huimin', t: 'Hi! I lip-read, so face me and you\u2019re good. Or type it, if it\u2019s long.' },
      { q: 'The form has five fields to explain. What do you do?', o: [
        { t: 'Type the five points in a message and show her.', fx: { r: 2, i: 1 }, why: 'Writing things down is often easier for longer details.', then: [{ s: 'huimin', t: 'Perfect. Signed.' }] },
        { t: 'Speak very slowly with big mouth movements.', fx: { r: -2 }, why: 'Exaggerated lip movements make lip-reading harder. Speak clearly at a natural pace.', then: [{ s: 'huimin', t: 'Normal speed is fine, honestly.' }] }
      ] }
    ]
  },

  lost: {
    title: 'The lost visitor', bonus: true, key: 'Say who you are, offer your arm, give exact directions, and say when you leave.', guide: 'Everyday etiquette \u00b7 Adjust to the person',
    nodes: [
      { n: 'A visitor with a white cane has stepped out of the lift. He turns slowly, listening. Nobody at reception has noticed him.' },
      { q: 'How do you approach him?', o: [
        { t: 'Take his arm and start walking him towards reception.', fx: { r: -3, t: -2 }, why: 'Grabbing someone\u2019s arm is unsafe and takes away their control. Offer yours instead.', then: [{ s: 'lim', t: 'Whoa! Who\u2019s that? Please let go.' }] },
        { t: '"Hi, I\u2019m {name}. I work on this floor. Can I help you find something?"', fx: { r: 2, t: 2 }, why: 'Say who you are first. He can\u2019t see who is talking to him.', then: [{ s: 'lim', t: 'Ah, thank you. I\u2019m Mr Lim. I have an interview at the meeting corner.' }] },
        { t: 'Wave from a distance to get his attention.', fx: { r: -1 }, why: 'He may not see a wave. Say who you are, out loud.', then: [{ n: 'He doesn\u2019t react. You walk over and introduce yourself.' }, { s: 'lim', t: 'Ah, hello. I\u2019m Mr Lim. I have an interview at the meeting corner.' }] }
      ] },
      { q: 'How do you guide him there?', o: [
        { t: '"It\u2019s just over there, past the plants."', fx: { r: -1, i: -1 }, why: '"Over there" means nothing if you can\u2019t see where someone is pointing.', then: [{ s: 'lim', t: 'Over where, sorry?' }] },
        { t: '"Would you like to take my arm? It\u2019s about thirty steps, then a right turn."', fx: { r: 2, i: 2, t: 1 }, why: 'Offer your arm and let him take it, and describe the route in exact terms.', then: [{ s: 'lim', t: 'Yes please. Your left arm is fine.' }] },
        { t: 'Move his cane out of the way so it doesn\u2019t trip anyone, then lead him.', fx: { r: -3 }, why: 'Never move a mobility aid. A cane is how he finds his way.', then: [{ s: 'lim', t: 'I need that, please give it back.' }] }
      ] },
      { n: 'You walk together, slowing down at the turn. You reach the meeting corner.' },
      { q: 'What do you say before you go?', o: [
        { t: 'Leave quietly so you don\u2019t interrupt.', fx: { t: -1 }, why: 'He won\u2019t know you\u2019ve gone. Always say when you\u2019re leaving.' },
        { t: '"This is the meeting corner. There\u2019s a chair just to your right. I\u2019m heading off now. Good luck!"', fx: { r: 2, t: 1 }, why: 'Describe what\u2019s there, and say when you\u2019re leaving.', then: [{ s: 'lim', t: 'Thank you, {name}. That was very clear.' }] },
        { t: '"You\u2019re so brave, coming here on your own."', fx: { r: -2 }, why: 'Praising someone for everyday things suggests you expected less of them.', then: [{ s: 'lim', t: 'I take the train every day. But thanks.' }] }
      ] }
    ]
  },

  finale: {
    story: true,
    nodes: [
      { s: 'priya', t: 'So. Day one as a buddy. How was it?' },
      { s: 'priya', t: 'Ben finished his twenty boxes. Siti\u2019s already joking with the team. And Kelvin asked me for new lanyards.' },
      { s: 'priya', t: 'You don\u2019t need special training to work well with anyone. Clear communication, basic respect, and a willingness to ask.' },
      { set: 'complete' }
    ]
  }
};

export const LINES = {
  priya: s => {
    if (!s.flags.briefed) return null;
    if (!s.flags.complete) return [['priya', s.left ? `Still on your list: ${s.left}.` : 'Great work today.']];
    const c2 = s.save.ch2, c3 = s.save.ch3;
    const c4 = s.save.ch4;
    if (c4?.flags?.complete) return [['priya', 'TRI Award winner! Replay anything you like, any time.']];
    if (c3?.flags?.complete) return [['priya', c4?.flags?.briefed ? 'The managers on Level 9 need you. Come back for the townhall when you\u2019re done.' : 'Talk to me when you\u2019re ready for Chapter 4.']];
    if (c2?.flags?.complete) return [['priya', 'The cafeteria on Level 8 needs you. Take the lift up when you\u2019re ready.']];
    return [['priya', 'Level 7 needs you. Take the lift up when you\u2019re ready.']];
  },
  kelvin: s => [['kelvin', s.flags.complete ? 'New lanyards came. Same for everybody. Nice.' : 'Busy day. Packing orders doubled this week.']],
  marcus: s => [['marcus', s.done.marcus ? 'Setting seven is the best one. Trust me.' : 'Have you tried the new coffee machine? FOURTEEN settings!']],
  aisha: () => [['aisha', 'I\u2019m reviewing the Q3 numbers.']],
  ben: s => [['ben', s.done.ben ? 'Twelve boxes done. Arrow up.' : 'Hi.']],
  tan: s => [['tan', s.done.ben ? 'I\u2019ll be stepping back more each week. That\u2019s the plan.' : 'I\u2019m Ben\u2019s job coach. I support, I don\u2019t translate. Talk to him directly.']],
  siti: s => [['siti', s.done.siti ? 'See you at lunch tomorrow?' : 'First week at reception. So many names!']],
  jun: () => [['jun', 'I like this corner. It\u2019s quieter.']],
  ravi: () => [['ravi', 'Morning! I\u2019m Ravi, from finance. I stammer sometimes, so give me a moment when I talk. See you at the meeting next week.']],
  daniel: () => [['daniel', 'Hey. Working late on the packaging range.']],
  huimin: s => s.done.huimin ? [['huimin', 'Thanks for typing it out earlier!']] : null,
  nadia: () => [['nadia', 'I use a screen magnifier. Same work, bigger text.']],
  grace: () => [['grace', 'Noise-cancelling headphones. The open office gets loud, and I focus better with them.']]
};

export const OBJECT_LINES = {
  roster: s => s.done.labels ? 'Packing: Kelvin, Ravi, Ben, Siti.' : 'The team roster. Priya wants it updated for the new hires.',
  bennote: () => 'A note from Mdm Tan, job coach: "Ben learns best by doing a task together first, then on his own. Photo or written steps help him check details later."',
  aishacard: () => 'A card on Aisha\u2019s desk: "Hi! I\u2019m Aisha. I prefer messages to calls. I say things directly, so please do the same with me."',
  menu: () => 'Today: fishball noodles, nasi lemak, vegetarian bee hoon.',
  fridge: () => '"Please label your food. Yes, Kelvin, this means you."',
  cert: () => 'A framed certificate: "Inclusive Workplace Pledge".'
};
export const OBJECT_FLAGS = { bennote: 'bennote', aishacard: 'aishacard' };

export const META = { n: 1, level: 6, floor: 'Office', title: 'Everyday workplace etiquette', rank: 'Trusted Buddy', meet: 'Her office, top left', next: 'Chapter 2, Practical accommodations' };
export const FLOOR = floorKind;
export const FEATURES = {};
export const ARRIVE = [
  'You arrive on the 6th floor. Priya, your manager, asked to see you first thing. Her office is at the top left.',
  '{move} {talk}',
  'Need a break? Take the lift in the lobby. It saves your progress and takes you to your dashboard.'
];
export const REPLAY = { priya: ['ch2:familyday', 'ch3:concern', 'ch4:award'], kelvin: ['marcus'], ben: ['ben'], tan: ['ben'], aisha: ['aisha'], siti: ['siti'], huimin: ['huimin'], daniel: ['daniel'] };
export const OBJECT_SCENES = { roster: 'labels' };
export const MARKERS = ch => ch.flags.briefed && !ch.done.labels && !ch.flags.complete ? [{ x: 10 * 16 + 8, y: 16 + 4 }] : [];

export function quest(id, ch, left, ctx) {
  const { flags, done } = ch;
  if (id === 'lim') return lostActive(ch) ? 'lost' : null;
  if (!flags.briefed) return id === 'priya' ? 'intro' : null;
  if (id === 'priya') {
    if (!flags.complete) return flags.boss ? 'finale' : null;
    const c2 = ctx.save.ch2;
    if (!c2?.flags?.briefed) return 'ch2:intro';
    if (!c2.flags.complete) { const l = ctx.coreLeft('ch2').join(); return l === 'familyday' ? 'ch2:familyday' : l === '' ? 'ch2:finale' : null; }
    const c3 = ctx.save.ch3;
    if (!c3?.flags?.briefed) return 'ch3:intro';
    if (!c3.flags.complete) { const l = ctx.coreLeft('ch3').join(); return l === 'concern' ? 'ch3:concern' : l === '' ? 'ch3:finale' : null; }
    const c4 = ctx.save.ch4;
    if (!c4?.flags?.briefed) return 'ch4:intro';
    if (!c4.flags.complete) { const l = ctx.coreLeft('ch4').join(); return l === 'award' ? 'ch4:award' : l === '' ? 'ch4:finale' : null; }
    return null;
  }
  if (flags.complete) return null;
  switch (id) {
    case 'kelvin': return !done.marcus ? 'marcus' : null;
    case 'ben': case 'tan': return !done.ben ? 'ben' : null;
    case 'aisha': return !done.aisha ? 'aisha' : null;
    case 'siti': return !done.siti ? 'siti' : null;
    case 'huimin': return !done.huimin ? 'huimin' : null;
    case 'daniel': return !done.daniel && left.length === 1 && left[0] === 'daniel' ? 'daniel' : null;
  }
  return null;
}

// Everyday tips colleagues share when you chat to them.
export const TIPS = {
  priya: ['When someone tells you what helps them, note it and use it. People shouldn\u2019t have to explain twice.', 'If you\u2019re covering extra work, tell me early. That\u2019s fairer to everyone than quiet frustration.'],
  kelvin: ['I used to shout across the floor. Now I walk over. Nobody gets startled.', 'I asked Ben how he likes instructions. Written lists. Easy.'],
  marcus: ['If something I say comes across badly, tell me kindly. I\u2019d rather know.', 'Tell me early if plans change. A heads-up the day before makes a big difference.'],
  aisha: ['Say what you mean. Hints and sarcasm are hard for me to read.', 'Little eye contact doesn\u2019t mean I\u2019m not listening. I am.'],
  ben: ['Show me one, then let me do the next one.', 'Talk to me, not to Mdm Tan. I can answer.'],
  tan: ['I\u2019m extra support, not a translator. Keep speaking to Ben directly.', 'If showing and writing it down still doesn\u2019t work, message me. We\u2019ll find another way.'],
  siti: ['If you\u2019re not sure I need help, just ask. If I say no, I\u2019m not being rude. I have my own way.', 'Please don\u2019t grab my arm to steady me. It throws my balance off.'],
  jun: ['Many disabilities aren\u2019t visible. If someone moves to a quieter spot, they don\u2019t owe anyone a reason.', 'Ask people about their work preferences, not their diagnosis.'],
  ravi: ['Please don\u2019t finish my sentences. Wait, and I\u2019ll get there.', 'If you didn\u2019t catch what I said, ask me to repeat it. Pretending to understand is worse.'],
  daniel: ['Please don\u2019t lean on or push my chair without asking. It\u2019s part of my personal space.', 'For longer chats, pull up a seat so we\u2019re at eye level.'],
  huimin: ['Face me in good light and speak at a natural pace. No need to shout.', 'If it\u2019s long or detailed, type it. I\u2019ll read it.'],
  nadia: ['Say who you are when you come over. I might not recognise you from across the room.', 'Bigger fonts and good contrast in documents help everyone, not just me.'],
  grace: ['Headphones on doesn\u2019t mean I don\u2019t want to talk. Wave, and I\u2019ll take them off.', 'Message me for quick questions. It keeps the noise down for everyone.']
};
