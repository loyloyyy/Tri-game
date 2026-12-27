// Chapter 2: Practical accommodations. Level 7, the fulfilment and workshop floor.
// Content sources: manager-level section of the content document (physical premises, sensory triggers,
// visual cues, social inclusion) and the interview codebook (paraphrased, anonymised).
// fx: t = trust, r = respect, i = inclusion, e = your energy. Points per answer = t + r + i.
export { CAST } from './ch1.js';

export const MAP = [
  '##############################',
  '#QQQQQQQ#WMWWEWWWMWWW#WWVWWWW#',
  '#Pb...bP#............#......P#',
  '#.......#.nnnnnnnn...#.TTTTT.#',
  '#.......#............#.hhhhh.#',
  '#.......#.UU..AA..AA.#.......#',
  '#P.....P#............#P.....P#',
  '#QQQ.QQQ#.mm......mm.#Y##.C###',
  '#............................#',
  '#yyyyyyyyyyyyyyyyyyyyyyyyyyyy#',
  '#............................#',
  '#####.#####,,y,,,,,#####.#####',
  '#S..HrH..x#,,y,,,,,#,,,,,,,KF#',
  '#S..HrH..x#,,y,,,P,#,TT,,TT,,#',
  '#S.......x#,,y,,,,,#,TT,,TT,,#',
  '#S..xx...S#,,y,,,,,#,hh,,hh,,#',
  '#.........#,,y,,,,,#,,,,,,,,P#',
  '#xx.....xx#,,y,,,,,#P,,,,,,,P#',
  '############LL##LL############',
  '##############################'
];

export const START = { x: 13, y: 17, dir: 'up' };
export const CORE = ['storm', 'birthday', 'shout', 'overload', 'room', 'walkway', 'familyday'];
export const META = { n: 2, level: 7, floor: 'Workshop', title: 'Practical accommodations', rank: 'Team Go-To', meet: 'Priya, Level 6', next: 'Chapter 3, Asking difficult questions' };

export function FLOOR(x, y) {
  if (x <= 7 && y <= 7) return 'soft';
  if (x >= 22 && y <= 7) return 'carpet';
  if (y >= 11 && x >= 11) return 'tile';
  return 'epoxy';
}

export const NPCS = [
  { id: 'ben', x: 14, y: 4, dir: 'up' },
  { id: 'daniel', x: 11, y: 4, dir: 'down', act: 'typing' },
  { id: 'kelvin', x: 10, y: 6, dir: 'right', path: ['right', 'right', 'wait', 'left', 'left', 'wait'] },
  { id: 'marcus', x: 15, y: 6, dir: 'up', act: 'typing' },
  { id: 'aisha', x: 19, y: 6, dir: 'up', act: 'typing' },
  { id: 'huimin', x: 23, y: 8, dir: 'down' },
  { id: 'ravi', x: 26, y: 5, dir: 'up' },
  { id: 'siti', x: 24, y: 16, dir: 'down', path: ['left', 'left', 'wait', 'right', 'right', 'wait'] },
  { id: 'tan', x: 7, y: 14, dir: 'left', path: ['down', 'down', 'wait', 'up', 'up', 'wait'] },
  { id: 'jun', x: 4, y: 3, dir: 'down' },
  { id: 'farah', x: 16, y: 4, dir: 'up', act: 'typing' },
  { id: 'weiling', x: 4, y: 9, dir: 'right', path: ['right', 'right', 'right', 'right', 'right', 'wait', 'left', 'left', 'left', 'left', 'left', 'wait'] },
  { id: 'raj', x: 3, y: 16, dir: 'right', act: 'carry', path: ['right', 'right', 'right', 'wait', 'left', 'left', 'left', 'wait'] },
  { id: 'farid', x: 15, y: 14, dir: 'up', when: ch => tourActive(ch) }
];

export const OBJECTS = [
  { x: 18, y: 5, id: 'aishanote' },
  { x: 12, y: 18, id: 'lift' }, { x: 13, y: 18, id: 'lift' }, { x: 16, y: 18, id: 'lift' }, { x: 17, y: 18, id: 'lift' }
];

// Accessibility features, keyed by map tile. Face the tile (or stand on it) and {act}.
export const FEATURES = {
  Q: { title: 'Soundproof quiet room', helps: 'Neurodivergent colleagues, anyone with sensory sensitivity, anyone who needs a reset', text: 'Acoustic panels absorb noise from the workshop. Anyone can step in for a few minutes to calm down, no reason needed. Loud, shouting workplaces can push people out of jobs they are good at.' },
  A: { title: 'Adjustable sit-stand desk', helps: 'Wheelchair users, people with chronic pain or fatigue, people of different heights', text: 'One button raises or lowers the desk. Adjustable desks and simple assistive tech like screen magnifiers are some of the easiest adjustments to make.' },
  U: { title: 'Wheelchair-height workbench', helps: 'Wheelchair users, anyone who works seated', text: 'A lower top with open knee space, so a wheelchair fits underneath. Tools hang within reach. Keep the space behind it clear so people can reverse out.' },
  y: { title: 'Tactile guidance path', helps: 'Blind and low-vision colleagues', text: 'Raised bars you can feel with a cane or through your shoes lead from the lift to each area. Bars mean "go this way"; dots mark a turn or a stop. Never leave boxes on it.' },
  r: { title: 'Ramp with handrails', helps: 'Wheelchair users, people with walking aids, anyone pushing a trolley', text: 'A gentle ramp at least 120 cm wide, with handrails on both sides, connects the floor to the storage area. Walkways are kept at least 90 cm clear.' },
  H: { title: 'Ramp handrails', helps: 'People with balance or mobility needs', text: 'Handrails on both sides of the ramp give support going up and down. They are part of the same access route as the ramp.' },
  Y: { title: 'Accessible toilet', helps: 'Wheelchair users, people with mobility needs, carers', text: 'A sliding door, grab bars on both sides, room to turn a wheelchair, and a call bell in case of a fall.' },
  V: { title: 'Visual fire alarm', helps: 'Deaf and hard-of-hearing colleagues', text: 'The alarm flashes as well as sounds, so everyone knows when to leave the building, even in a noisy room or with earmuffs on.' },
  C: { title: 'Waist-height card reader', helps: 'Wheelchair users, people of short stature', text: 'The door access reader is mounted at waist height, so everyone can tap in without asking for help.' },
  E: { title: 'Earmuff station', helps: 'Anyone sensitive to sudden noise', text: 'Earmuffs anyone can borrow. Colleagues sensitive to sudden noise, like thunder or alarms, can put them on and keep working.', flag: 'earmuffs' },
  M: { title: 'Visual task board', helps: 'New hires, people with intellectual disability, anyone back from leave', text: 'Photo steps for each station, in order. People can check details without asking every time, and the board also shows who is away today and when they\u2019ll be back.', flag: 'taskboard' }
};
export const FEATURE_COUNT = 10; // H and r count as one route

export const OBJECTIVES = [
  { id: 'storm', label: 'Check on Ben', where: 'Conveyor, workshop' },
  { id: 'birthday', label: 'Help plan a birthday', where: 'Pantry' },
  { id: 'shout', label: 'The big order', where: 'Workshop' },
  { id: 'overload', label: 'Marcus looks stressed', where: 'Adjustable desks' },
  { id: 'room', label: 'Set up the briefing', where: 'Outside the briefing room' },
  { id: 'walkway', label: 'Daniel needs a hand', where: 'Workbench' },
  { id: 'familyday', label: 'Plan the team lunch with Priya', where: 'Her office', level: 6, after: 'all' },
  { id: 'tour', label: 'Special: a new hire needs answers', where: 'Lift lobby', bonus: true, urgent: true, npc: 'farid', show: ch => tourActive(ch) || !!ch.done.tour },
  { id: 'fall', label: 'Urgent: someone has fallen', where: 'Pantry', bonus: true, urgent: true, npc: 'siti', show: ch => fallActive(ch) || !!ch.done.fall }
];

const coreDone = ch => CORE.filter(id => ch.done[id]).length;
function tourActive(ch) { return !!ch.flags.briefed && coreDone(ch) >= 3 && !ch.done.tour; }
function fallActive(ch) { return !!ch.flags.briefed && !!ch.done.birthday && coreDone(ch) >= 4 && !ch.done.fall; }
export const POSE = (id, ch) => id === 'siti' && fallActive(ch) ? 'fallen' : null;

export const NOTES = {
  storm: { title: 'Keep the fix nearby', text: 'If loud noise is hard for someone, know where the earmuffs or quiet room are, and offer them.' },
  birthday: { title: 'A heads-up beats a surprise', text: 'Say when it\u2019s happening and what will happen. Keep it short, and let people join from the edge or skip the song.' },
  shout: { title: 'Walk over', text: 'Shouting across the floor startles people. Walk over and say what you need.' },
  overload: { title: 'One idea at a time', text: 'Show steps as a short list, put actions in writing, and say early if plans change.' },
  room: { title: 'Five meeting defaults', text: 'Agenda and files a day ahead. Captions on. Breaks, and a choice of how to join. A written recap. A step-free room.' },
  walkway: { title: 'Keep paths clear', text: 'A few boxes in a walkway can trap a wheelchair user. Keep about 90 cm clear.' },
  tour: { title: 'Show the way once', text: 'Show new colleagues the ramp, the low card reader and the visual alarm. After that, they won\u2019t need you.' },
  fall: { title: 'Ask before you lift', text: 'If someone falls, ask where it hurts and how they want to get up. Call 995 if it\u2019s serious.' },
  familyday: { title: 'Five get-together defaults', text: 'Plan in writing. Pick an accessible venue and say what it offers. Offer different kinds of events. Make "no thanks" easy. Let people drop in and out.' }
};

export const SCENES = {
  intro: {
    story: true,
    nodes: [
      { s: 'priya', t: 'Great first day, {name}. Next, I need you upstairs on Level 7, our fulfilment and workshop floor. We renovated it last year.' },
      { s: 'priya', t: 'Most of the changes here were made for one person, and ended up helping everyone. Ramps, a quiet room, desks that move.' },
      { s: 'priya', t: 'Today is busy. A big order ships at 4 pm, a storm is forecast, and it\u2019s Kelvin\u2019s birthday.' },
      { q: 'Priya: Any questions?', free: true, o: [
        { t: 'Why all the features? Isn\u2019t it expensive?', then: [{ s: 'priya', t: 'Most cost nothing or very little. In one 2020 survey, 56% of employers said their accommodations cost nothing at all. The ramp cost more, but everyone with a trolley uses it.' }] },
        { t: 'What do you need from me?', then: [{ s: 'priya', t: 'Small shifts: little changes to how we run a meeting, plan a lunch or set up a chat, so more people can take part. Fix the setup, not the person.' }] }
      ] },
      { s: 'priya', t: 'Take the lift up to Level 7. Walk the floor, and interact with the accessibility features to see why each one is here. There are 10 to find.' },
      { s: 'priya', t: 'Come back down to me when the floor is sorted. We have a team lunch to plan.' },
      { set: 'briefed' }
    ]
  },

  storm: {
    title: 'The storm', key: 'Know people\u2019s triggers and have the fix ready. Offer it, don\u2019t force it.', guide: 'Practical accommodations \u00b7 Sensory triggers',
    nodes: [
      { n: 'Thunder cracks outside. Ben stops the conveyor and presses his hands over his ears.' },
      { s: 'ben', t: 'Too loud. Too loud.' },
      { q: 'What do you do?', o: [
        { t: '"It\u2019s just thunder, Ben. Nothing to be scared of."', fx: { r: -1, t: -1 }, why: 'Brushing it off doesn\u2019t make it quieter. Sensory triggers are real, even when they seem small to you.', then: [{ s: 'ben', t: '...Earmuffs.' }] },
        { t: 'Stay calm, get to his eye level and ask quietly: "Would earmuffs or the quiet room help?"', fx: { r: 2, t: 2, i: 1 }, why: 'Stay calm, give space, and ask what would help.', then: [{ s: 'ben', t: 'Earmuffs. Please.' }] },
        { t: 'Call loudly across the floor for someone to fetch his job coach.', fx: { r: -1, t: -1 }, why: 'More noise and attention make it harder. Ask him first; call the coach if it continues.', then: [{ n: 'Everyone turns to look. Ben covers his ears tighter.' }, { s: 'ben', t: 'Earmuffs...' }] }
      ] },
      { n: 'Spare earmuffs hang at the earmuff station on the workshop\u2019s north wall.' },
      { use: { tile: 'E', hint: 'Fetch earmuffs from the earmuff station on the north wall of the workshop. Face it and {act}.' } },
      { n: 'You take a pair of earmuffs.' },
      { use: { npc: 'ben', hint: 'Bring the earmuffs back to Ben at the conveyor. Face him and {act}.' } },
      { n: 'You hold them out. Ben takes them, puts them on, and starts the conveyor again.' },
      { q: 'Once he\u2019s settled, what next?', o: [
        { t: 'Tell the whole team about Ben and thunder, so everyone knows.', fx: { r: -2 }, why: 'That\u2019s Ben\u2019s information. If a team briefing would help, agree it with Ben and his coach first.' },
        { t: 'Ask Ben privately if he\u2019d like earmuffs kept at his station on stormy days.', fx: { r: 2, i: 2, t: 1 }, why: 'Ask what he wants, privately, then make the support routine.', then: [{ s: 'ben', t: 'Yes. At my station. Good.' }] },
        { t: 'Move Ben off the conveyor until storm season is over.', fx: { r: -2, i: -2 }, why: 'Taking work away because of a trigger is overprotective. Fix the trigger, not the job.' }
      ] }
    ]
  },

  birthday: {
    clue: { flag: 'aishanote', who: 'siti', line: 'Before we plan anything, have a look at the card on Aisha\u2019s desk. I think it matters for this.', hint: 'Read the card on Aisha\u2019s desk (gold ?), then talk to Siti.' },
    title: 'The birthday surprise', key: 'Celebrate in a way everyone can join. A heads-up and a choice beat a surprise.', guide: 'Practical accommodations \u00b7 Socialising',
    nodes: [
      { s: 'siti', t: 'It\u2019s Kelvin\u2019s birthday! At 4 pm we all crowd into the pantry, lights off, surprise, then a big group song. Can you round people up?' },
      { n: 'You remember Aisha wincing earlier when the forklift alarm went off.' },
      { q: 'How do you plan it?', o: [
        { t: '"Love it. The louder the better!"', fx: { i: -1, r: -1 }, why: 'A loud surprise can overwhelm colleagues with sensory sensitivity. Some may have to leave the room.' },
        { t: '"Let\u2019s skip the singing. It might upset someone."', fx: { i: -2 }, why: 'Cancelling for everyone removes the celebration and quietly singles people out. Adjust it instead.' },
        { t: '"Keep the cake, but tell everyone the time and the plan beforehand. Keep it short, and people can join from the edge or skip the song."', fx: { i: 2, r: 1 }, why: 'A heads-up on the time and what will happen lets everyone choose how to join.' },
        { t: '"Let\u2019s give Aisha a heads-up on the time, keep the lights on, and all clap instead of singing."', needs: 'aishanote', fx: { i: 2, r: 2, t: 2 }, why: 'Aisha\u2019s desk card asked for a heads-up about noise. Clapping keeps the celebration and lets her join.' }
      ] },
      { s: 'siti', t: 'Okay! Kelvin will be so embarrassed either way.' },
      { n: '4 pm. Everyone gathers in the pantry. Aisha stays at her desk.' },
      { q: 'What do you do?', o: [
        { t: 'Bring her a slice of cake: "No pressure. You\u2019re welcome to join anytime."', fx: { i: 2, t: 1 }, why: 'Include without pressure. Accept a no kindly and keep inviting.', then: [{ s: 'aisha', t: 'Thank you. I\u2019ll come for the end.' }] },
        { t: 'Go over and insist: "Come on, it\u2019s a team thing!"', fx: { r: -2, t: -2 }, why: 'Pressure turns an invitation into a demand. Saying no to a party doesn\u2019t mean someone dislikes the team.', then: [{ s: 'aisha', t: 'I said I\u2019m fine here.' }] },
        { t: 'Leave her and say nothing.', fx: { i: -1 }, why: 'Respecting space is good, but saying nothing is how people get left out. A low-key offer keeps the door open.' }
      ] }
    ]
  },

  shout: {
    title: 'The big order', key: 'Walk over instead of shouting, and send workload problems to the person who can fix them.', guide: 'Everyday etiquette \u00b7 Communicate clearly',
    nodes: [
      { n: 'The big order ships at 4 pm. Kelvin is behind.' },
      { s: 'kelvin', t: 'BEN! TEN MORE CARTONS! NOW!' },
      { n: 'Ben jumps. Two people near the conveyor stop working.' },
      { q: 'What do you do?', o: [
        { t: 'Shout too, so Ben hears over the machines: "BEN, KELVIN NEEDS CARTONS!"', fx: { r: -2, i: -1 }, why: 'More shouting adds more stress. Some people can\u2019t work in a shouting environment at all.' },
        { t: 'Walk over to Ben: "Kelvin needs ten cartons at packing station 2, please."', fx: { r: 2, i: 1 }, why: 'Walk over, and say it clearly and specifically.', then: [{ s: 'ben', t: 'Ten cartons. Station 2. Okay.' }] },
        { t: 'Ignore it. Deadlines are stressful for everyone.', fx: { i: -1 }, why: 'The stress is real, but a shouting culture drives people out of jobs that otherwise suit them.' }
      ] },
      { s: 'kelvin', t: 'Sorry. It\u2019s so loud in here, and I\u2019m also covering half of Ben\u2019s order.' },
      { q: 'What do you say?', o: [
        { t: '"Walk over or message next time. And tell Priya you\u2019re covering extra, so she can rebalance the work."', fx: { t: 2, i: 1, r: 1 }, why: 'Fix the habit, and send the workload problem to the person who can solve it.', then: [{ s: 'kelvin', t: 'Yes. I should have said something weeks ago.' }] },
        { t: '"Just be patient with him. He has special needs."', fx: { r: -3 }, why: 'That labels Ben and dismisses Kelvin\u2019s real workload problem.' },
        { t: '"Don\u2019t worry, I\u2019ll do Ben\u2019s share myself."', fx: { i: -1, e: -15 }, why: 'Quietly covering drains you and hides the problem from the manager who could fix it.' }
      ] }
    ]
  },

  overload: {
    title: 'Five urgent notes', key: 'One task at a time, in writing, in order. Too much at once can overwhelm anyone.', guide: 'Practical accommodations \u00b7 Visual cues and routines',
    nodes: [
      { n: 'Marcus has five sticky notes on his screen. All say URGENT. He is pacing and talking fast.' },
      { s: 'marcus', t: 'Returns, labels, the courier, the stock count, the email. Which one? They all came at once!' },
      { q: 'What do you do?', o: [
        { t: '"Calm down. It\u2019s not that much."', fx: { r: -2, t: -2 }, why: 'It\u2019s a lot to him even if it seems little to you. Dismissing it adds stress.' },
        { t: 'Help him put the tasks in order, and write the first step down.', fx: { r: 2, i: 1, t: 1 }, why: 'Break complex work into single steps, in order.', then: [{ s: 'marcus', t: 'Courier first. Then labels. Okay.' }] },
        { t: 'Take all five tasks and do them yourself.', fx: { r: -1, e: -15 }, why: 'Taking over drains you and tells him he can\u2019t cope.', then: [{ s: 'marcus', t: 'Oh. Okay. I guess I\u2019ll just... sit here.' }] }
      ] },
      { s: 'marcus', t: 'Can we put them where I can see the order?' },
      { use: { tile: 'M', hint: 'Pin Marcus\u2019s notes on the visual task board on the north wall. Face it and {act}.' } },
      { n: 'You pin the notes in order: courier, labels, returns, stock count, email. One glance shows what\u2019s next.' },
      { use: { npc: 'marcus', hint: 'Go back and tell Marcus the board is ready. Face him and {act}.' } },
      { q: 'He still looks shaken. What else could help?', o: [
        { t: '"Want five minutes in the quiet room first? I\u2019ll tell the courier to wait."', fx: { t: 2, i: 1 }, why: 'Offer a calm space as a choice, then let him get back to it.', then: [{ s: 'marcus', t: 'Five minutes. Yes. Can you walk me there?' }, { escort: { npc: 'marcus', rect: [1, 2, 7, 6], settle: { x: 6, y: 3 }, hint: 'Walk Marcus to the soundproof quiet room, top left. He\u2019ll follow you.' } }, { s: 'marcus', t: 'It\u2019s so quiet in here. Five minutes, then the courier.' }] },
        { t: 'Tell his manager he can\u2019t handle more than one task.', fx: { r: -2, t: -2 }, why: 'Report the problem (tasks arriving all at once), not a verdict on the person.' },
        { t: '"From now on I\u2019ll only give you easy tasks."', fx: { r: -2, i: -1 }, why: 'He doesn\u2019t need easier work. He needs clear priorities.' }
      ] }
    ]
  },

  room: {
    title: 'Setting up the briefing', key: 'Send the agenda and files a day ahead, turn captions on, one speaker at a time, and send a written recap.', guide: 'Practical accommodations \u00b7 Inclusive meetings',
    nodes: [
      { n: 'Hui Min is running tomorrow\u2019s shift briefing. She is Deaf and lip-reads. Wei Ling, who is blind, follows slides with a screen reader.' },
      { s: 'huimin', t: 'Can you help me get the briefing ready? The slides are mostly charts.' },
      { q: 'What do you send round first?', o: [
        { t: 'The agenda and slides today, as a text file with the numbers behind each chart in a table.', fx: { i: 2, r: 1, t: 1 }, why: 'Send the agenda and files a day ahead, with real text, so people can prepare and screen-reader users can open them in their own tools.' },
        { t: 'A photo of the slides in the group chat, five minutes before.', fx: { i: -1 }, why: 'A screen reader can\u2019t read text inside an image, and five minutes isn\u2019t enough time to prepare.' },
        { t: 'Nothing. Everyone will see the slides on the day.', fx: { i: -2 }, why: 'Not everyone can see the slides. Notice helps anyone who needs time to read or prepare.' }
      ] },
      { q: 'How do you set up the briefing room?', o: [
        { t: 'The speaker stands in front of the big window, so the room feels bright.', fx: { r: -1, i: -1 }, why: 'A bright window behind the speaker turns their face into a silhouette. Lip-reading becomes impossible.' },
        { t: 'The speaker faces the window so light falls on their face, and live captions go on the screen.', fx: { i: 2, r: 2 }, why: 'Face people in good light, and turn on live captions, so nobody relies on lip-reading alone.', then: [{ s: 'huimin', t: 'Perfect. That\u2019s exactly it.' }] },
        { t: 'Hold it on the workshop floor instead. It\u2019s quicker.', fx: { i: -2 }, why: 'Machine noise and moving people make it hard for anyone to follow, and impossible to lip-read.' }
      ] },
      { s: 'huimin', t: 'The laptop on the briefing table runs the live captions. Could you switch them on?' },
      { use: { rect: [23, 3, 27, 3], hint: 'Switch on live captions: go into the briefing room (top right), face the table and {act}.' } },
      { n: 'You switch on live captions. The screen starts showing every word spoken in the room.' },
      { q: 'The briefing starts. How do you run it?', o: [
        { t: 'One speaker at a time, people say their name before they speak, and you say what\u2019s on screen: "On slide 4, sales rise from 10 to 15."', fx: { i: 2, r: 2, t: 1 }, why: 'One speaker at a time helps captions and lip-reading. Saying names and what\u2019s on screen helps anyone who can\u2019t see the slides.' },
        { t: '"As you can see here..." and move quickly to save time.', fx: { i: -2 }, why: 'Not everyone can see the screen. Read out slide text and say when you change slides.' },
        { t: 'Let people talk over each other. It keeps things lively.', fx: { i: -1, r: -1 }, why: 'Captions and lip-reading can\u2019t keep up with several voices at once.' }
      ] },
      { q: 'The briefing is over. What now?', o: [
        { t: 'Send a short written recap: decisions, who does what, and by when.', fx: { i: 2, t: 1 }, why: 'Everyone gets the same version, including anyone who missed a word or lost the thread.', then: [{ s: 'huimin', t: 'Great. Wei Ling and I both like having it in writing.' }] },
        { t: 'Nothing. It was all said in the meeting.', fx: { i: -1 }, why: 'Spoken decisions are easy to miss. A written recap gives everyone the same version.' },
        { t: 'Send the recap only to Hui Min and Wei Ling.', fx: { r: -1 }, why: 'Singling people out isn\u2019t needed. A recap for everyone helps the whole team, and nobody has to ask.' }
      ] }
    ]
  },

  walkway: {
    title: 'Blocked in', key: 'Ask how to help, then help the way they ask. Keep walkways at least 90 cm clear.', guide: 'Manager-level \u00b7 Physical premises',
    nodes: [
      { n: 'Daniel is at the wheelchair-height workbench. Someone has stacked cartons in the walkway behind him.' },
      { s: 'daniel', t: 'Bad timing. My chair\u2019s battery just died, and I\u2019m boxed in.' },
      { q: 'What do you do?', o: [
        { t: '"How can I help? Tell me what works for you."', fx: { r: 2, t: 2 }, why: 'Ask how to help, then do it the way they ask.', then: [{ s: 'daniel', t: 'Thanks. Could you move the cartons, then push me out to the corridor? Slowly, please.' }] },
        { t: 'Grab the handles and start pushing him out.', fx: { r: -3, t: -2 }, why: 'Never push or move a wheelchair without being asked. It\u2019s part of his personal space.', then: [{ s: 'daniel', t: 'Whoa! Please ask first.' }, { s: 'daniel', t: '...Okay. Yes, I do need a push to the corridor. Slowly, please.' }] },
        { t: '"Wait for whoever left the cartons. They should sort it out."', fx: { i: -2, t: -1 }, why: 'Leaving him stuck to make a point helps nobody. Help now; raise it after.', then: [{ s: 'daniel', t: 'That could take an hour. Could you push me out to the corridor instead?' }] }
      ] },
      { n: 'You move the cartons aside and take the handles of Daniel\u2019s chair.' },
      { push: { npc: 'daniel', rect: [1, 8, 28, 10], hint: 'Push Daniel to the corridor. Move towards him to push, or away from him to pull.' } },
      { s: 'daniel', t: 'Perfect. I\u2019ll charge it by the lift. Thank you.' },
      { q: 'How do you stop the walkway getting blocked again?', o: [
        { t: 'Mark a "keep clear" zone on the floor and mention it at the next briefing.', fx: { i: 2, t: 1 }, why: 'Fix the system, not just today\u2019s cartons.' },
        { t: 'Move Daniel\u2019s workbench to the corner, out of everyone\u2019s way.', fx: { i: -2, r: -1 }, why: 'Moving him away from the team excludes him. Move the clutter, not the person.' },
        { t: 'Post in the group chat: "Whoever blocked Daniel, shame on you."', fx: { t: -1 }, why: 'Public shaming makes people defensive. A calm, general reminder works better.' }
      ] }
    ]
  },

  familyday: {
    title: 'Planning the team lunch', key: 'Check access first, put the plan in writing, offer more than one kind of get-together, and make "no thanks" easy.', guide: 'Practical accommodations \u00b7 Inclusive socialising',
    next: 'finale',
    nodes: [
      { s: 'priya', t: 'One last thing. Help me plan next week\u2019s team lunch. Three places, small budget.' },
      { q: 'Which place?', o: [
        { t: 'The popular shophouse restaurant on the second floor. The only way up is a steep staircase.', fx: { i: -3 }, why: 'Daniel, and anyone who can\u2019t manage stairs, would be shut out. Check access first: step-free entrance, lift, wide aisles and an accessible toilet.' },
        { t: 'The food hall downstairs: step-free entrance, a lift from the car park, an accessible toilet, and a quieter corner away from the music.', fx: { i: 3, r: 1 }, why: 'Choose the venue with access in mind. A quieter corner also helps colleagues who are Deaf or hard of hearing.' },
        { t: 'The trendy bar with loud music and one long table for everyone.', fx: { i: -1 }, why: 'Loud music and one long table make it hard to follow a conversation. Choose a quieter place and a table in a corner.' }
      ] },
      { q: 'How do you invite everyone?', o: [
        { t: 'A designed poster in the group chat.', fx: { i: -1 }, why: 'A poster on its own doesn\u2019t work with a screen reader. Type the details in the message too.' },
        { t: 'A typed message: what, where and when, how to get there, the step-free entrance and toilet, how noisy it is, the menu options, and "Come for 15 minutes or the whole hour. Message me privately if anything would help."', fx: { i: 3, t: 1 }, why: 'Put the plan in writing, say what the venue offers, and let people drop in and out. Nobody has to ask or explain.' },
        { t: 'Mention it at the briefing, and let people ask if they need anything.', fx: { i: -1 }, why: 'Spoken-only plans miss people, and many won\u2019t ask. Make access the default.' }
      ] },
      { q: 'Some people can\u2019t make lunches either. Anything else?', o: [
        { t: 'Add a low-key option too, like a regular Friday lunch at the same spot.', fx: { i: 2, t: 1 }, why: 'Offer more than one kind of get-together. Some people have therapy, caregiving or medical commitments, and familiar routines help people settle in.' },
        { t: 'Move everything to after-work drinks. That\u2019s when people relax.', fx: { i: -2 }, why: 'After-hours drinks leave out people with commitments after work, and people who don\u2019t drink.' },
        { t: 'Keep a list of who doesn\u2019t come.', fx: { r: -2 }, why: 'Make "no thanks" easy: no explanation needed, no pressure, and no comments about who wasn\u2019t there.' }
      ] }
    ]
  },

  tour: {
    title: 'Farid\u2019s first look', bonus: true, key: 'Help people use the access features themselves, so they can get around independently.', guide: 'Manager-level \u00b7 Physical premises',
    nodes: [
      { n: 'A new hire rolls out of the lift and looks around the floor.' },
      { s: 'farid', t: 'Hi! I\u2019m Farid. I start on Monday. Could you show me how I get to the storage area in my chair?' },
      { q: 'What do you say?', o: [
        { t: '"Sure. There\u2019s a ramp down into storage. Follow me."', fx: { i: 2, t: 1 }, why: 'Show him the step-free route so he can use it on his own from Monday.', then: [{ s: 'farid', t: 'Lead the way!' }] },
        { t: '"Just ask someone to bring stock up for you."', fx: { i: -2 }, why: 'That makes him depend on others when the floor already has step-free access.', then: [{ s: 'farid', t: 'I\u2019d rather get there myself. Can you show me?' }] },
        { t: '"Take the stairs at the back. Oh, wait..."', fx: { r: -2 }, why: 'Think about the person in front of you. The floor has a ramp for exactly this.', then: [{ s: 'farid', t: 'Ha. Not quite. Is there a ramp?' }] }
      ] },
      { escort: { npc: 'farid', rect: [3, 10, 7, 10], hint: 'Lead Farid to the storage doorway at the bottom left of the corridor. He\u2019ll follow you.' } },
      { n: 'The ramp is folded up against the wall to keep the corridor clear. There\u2019s a big button beside the doorway.' },
      { use: { rect: [4, 11, 6, 12], hint: 'Lower the ramp for Farid: face the storage doorway and {act}.' } },
      { n: 'The ramp unfolds with a soft click. It\u2019s at least 120 cm wide, with handrails on both sides.' },
      { s: 'farid', t: 'Brilliant. I can press that button myself from now on.' },
      { q: 'Farid: "One more thing. I\u2019m hard of hearing. How would I know if the fire alarm goes off?"', o: [
        { t: '"The alarm on this floor flashes as well as sounds. There\u2019s one in the briefing room."', fx: { i: 2, t: 2 }, why: 'Point to what the building provides, so he doesn\u2019t have to rely on someone remembering.' },
        { t: '"Don\u2019t worry, someone will tell you."', fx: { t: -1, i: -1 }, why: 'Hoping someone remembers isn\u2019t a plan. The floor has a visual fire alarm.' },
        { t: '"Just keep your hearing aid turned up."', fx: { r: -2 }, why: 'That puts the burden on him. The building already has a flashing alarm.' }
      ] },
      { s: 'farid', t: 'Great. See you on Monday!' }
    ]
  },

  fall: {
    title: 'A fall in the pantry', bonus: true, key: 'Stay calm, ask before you help, don\u2019t rush someone who may be hurt, and call 995 if it\u2019s serious.', guide: 'Everyday etiquette \u00b7 When to get help',
    nodes: [
      { n: 'A crash from the pantry. Siti has slipped on a wet patch by the sink and is on the floor.' },
      { s: 'siti', t: 'Ow... I think I\u2019m okay. My wrist hurts.' },
      { q: 'What do you do first?', o: [
        { t: 'Grab her under the arms and pull her up quickly.', fx: { r: -2, t: -2 }, why: 'Lifting someone who may be hurt can make an injury worse. Ask first, and let her lead.', then: [{ s: 'siti', t: 'Ah! Wait, wait. Slowly, please.' }] },
        { t: 'Kneel beside her: "Are you hurt anywhere? Do you want help getting up, or a moment first?"', fx: { r: 2, t: 2 }, why: 'Stay calm, ask what hurts, and let her decide how to get up.', then: [{ s: 'siti', t: 'A moment first. Then just let me hold your arm.' }] },
        { t: 'Call everyone over to help.', fx: { r: -1 }, why: 'A crowd adds pressure and embarrassment. One calm person, and more help only if it\u2019s needed.', then: [{ n: 'Six people crowd the pantry door. Siti looks mortified.' }] }
      ] },
      { n: 'Her wrist is swelling, and she says she feels faint.' },
      { q: 'What now?', o: [
        { t: 'Call 995, keep her still and comfortable, and stay with her until help arrives.', fx: { t: 2, r: 1 }, why: 'If someone is hurt or unwell and needs urgent care, call 995. Stay with them.' },
        { t: '"It\u2019s probably just a sprain. Try walking it off."', fx: { r: -2, t: -2 }, why: 'Don\u2019t judge an injury for someone. Feeling faint after a fall needs proper attention.' },
        { t: 'Post in the team chat asking if anyone knows first aid.', fx: { t: -1 }, why: 'Too slow. Call for help directly, and in an emergency, call 995.' }
      ] },
      { n: 'The paramedics check Siti\u2019s wrist. It\u2019s a sprain. She\u2019s glad someone stayed with her.' },
      { q: 'Afterwards, what do you do?', o: [
        { t: 'Put out a wet-floor sign, report the leak to facilities, and tell Priya what happened.', fx: { i: 2, t: 1 }, why: 'Fix the hazard and report it. Falls are a risk for everyone, and more so for people with balance or mobility needs.' },
        { t: 'Tell the team, "Siti fell because she walks unsteadily."', fx: { r: -3 }, why: 'She slipped on a wet floor. Don\u2019t blame her disability, and don\u2019t share details that are hers to share.' },
        { t: 'Mop it up yourself and say nothing.', fx: { e: -5 }, why: 'It helps today, but an unreported leak comes back. Report hazards so they get fixed.' }
      ] }
    ]
  },

  finale: {
    story: true,
    nodes: [
      { s: 'priya', t: 'The order shipped on time. Ben\u2019s earmuffs now live at his station. And Kelvin hasn\u2019t shouted all afternoon.' },
      { s: 'priya', t: 'None of today\u2019s fixes were expensive. Most of them help everyone.' },
      { s: 'priya', t: 'People are starting to come to you, {name}. Next comes the hard part: the difficult conversations.' },
      { set: 'complete' }
    ]
  }
};

export const LINES = {
  ben: s => [['ben', s.done.storm ? 'Earmuffs at my station now. Good.' : 'Cartons. Lots of cartons today.']],
  daniel: () => [['daniel', 'This bench was lowered for me. Now half the team uses it.']],
  kelvin: () => [['kelvin', 'Thanks for the cake earlier. Now, back to the order.']],
  marcus: s => [['marcus', s.done.overload ? 'Courier is booked. One note at a time now.' : 'So much to do...']],
  aisha: () => [['aisha', 'The quiet room is the best thing they built.']],
  huimin: () => [['huimin', 'The flashing fire alarm is new. I actually know when the drills happen now.']],
  ravi: () => [['ravi', 'Good to see you up here. I\u2019m checking the courier schedule.']],
  siti: s => [['siti', s.done.birthday ? 'There\u2019s still cake, if you want some!' : 'Do you know where the candles are?']],
  tan: () => [['tan', 'I visit Ben once a week now. He barely needs me.']],
  farah: () => [['farah', 'Earmuffs on, sorting done. The machines are loud, but I don\u2019t mind now.']],
  weiling: () => [['weiling', 'I follow the yellow path with my cane. Please don\u2019t leave boxes on it!']],
  raj: () => [['raj', 'Third trolley of cartons today. The ramp makes this so much easier.']],
  farid: () => [['farid', 'Monday, here I come.']],
  jun: () => [['jun', 'I come in here when the floor gets loud. Nobody asks why. I like that.']]
};

export const OBJECT_LINES = {
  aishanote: () => 'A card on Aisha\u2019s desk: "Loud, sudden noise is hard for me. A heads-up before anything loud really helps."'
};
export const OBJECT_FLAGS = { aishanote: 'aishanote' };
export const OBJECT_SCENES = {};
export const MARKERS = () => [];
export const ARRIVE = [
  'The lift opens on Level 7: the fulfilment and workshop floor.',
  'Your list (the List button or X) shows who needs you. The yellow tactile path leads from the lift to every area.',
  'Before anyone needs you, get to know the floor: look at all 10 accessibility features. Each has a blue ! above it. Face one and {act}.'
];
export const REPLAY = { ben: ['storm', 'ch3:late'], siti: ['birthday', 'fall'], kelvin: ['shout'], marcus: ['overload'], huimin: ['room'], daniel: ['walkway'], priya: ['familyday'] };

export function quest(id, ch, left, ctx) {
  const { flags, done } = ch;
  const c3 = ctx?.save?.ch3;
  if ((id === 'ben' || id === 'tan') && c3?.flags?.briefed && !c3.flags.complete && !c3.done?.late) return 'ch3:late';
  if (!flags.briefed) return null;
  if (id === 'siti' && fallActive(ch)) return 'fall';
  if (id === 'farid') return tourActive(ch) ? 'tour' : null;
  if (flags.complete) return null;
  const map = { ben: 'storm', siti: 'birthday', kelvin: 'shout', marcus: 'overload', huimin: 'room', daniel: 'walkway' };
  const s = map[id];
  return s && !done[s] ? s : null;
}

// Where each accessibility feature is marked on the full map.
export const FEATURE_SPOTS = {
  Q: { x: 4, y: 1, name: 'Quiet room' }, A: { x: 14, y: 5, name: 'Adjustable desk' }, U: { x: 10, y: 5, name: 'Wheelchair bench' },
  y: { x: 13, y: 14, name: 'Tactile path' }, r: { x: 5, y: 12, name: 'Ramp' }, Y: { x: 22, y: 7, name: 'Accessible toilet' },
  V: { x: 24, y: 1, name: 'Visual alarm' }, C: { x: 26, y: 7, name: 'Card reader' }, E: { x: 13, y: 1, name: 'Earmuffs' }, M: { x: 10, y: 1, name: 'Task board' }
};

// Everyday tips colleagues share when you chat to them.
export const TIPS = {
  ben: ['Earmuffs live at my station now. When a storm comes, I put them on.', 'Same steps every day helps me. Tell me early if something changes.'],
  daniel: ['Keep walkways clear. About 90 centimetres is enough for my chair.', 'Ask before helping. Sometimes I need it, sometimes I don\u2019t.'],
  kelvin: ['If you\u2019re covering someone\u2019s work, say so early. Doing it quietly just builds resentment.', 'Raise concerns privately with Priya, not in the group chat.'],
  marcus: ['One task at a time, in writing, in order. That\u2019s all I need.', 'When I\u2019m overwhelmed, five minutes in the quiet room resets me.'],
  aisha: ['A heads-up before anything loud lets me decide how to join in.', 'If I say no to an event, accept it kindly and keep inviting me. Sometimes I\u2019ll say yes.'],
  huimin: ['Captions on the screen help everyone in a noisy room, not just me.', 'Get my attention with a wave or a light tap, then face me.'],
  ravi: ['Offer other ways to contribute, like the team chat. Some ideas are easier to write down.', 'Give me time to finish. The idea is worth the wait.'],
  siti: ['If someone falls, ask before you lift them. Let them lead.', 'Report hazards like wet floors. Everyone benefits.'],
  tan: ['Job coaching is meant to fade. I step back a little more each week.', 'Coworkers aren\u2019t caregivers. Teach the job as you would anyone, and pass bigger issues to me.'],
  jun: ['Nobody asks why I come to the quiet room. That\u2019s exactly how it should be.', 'A quiet space helps anyone who needs a reset, disability or not.'],
  farah: ['If I don\u2019t hear you the first time, tap my shoulder. The earmuffs work well.', 'Warn me before a machine test cycle. Sudden noise is the hardest part.'],
  weiling: ['Say who you are when you walk up to me. I can\u2019t see your face.', 'Never leave boxes on the yellow path. I follow it with my cane.'],
  raj: ['The ramp helps trolleys and wheelchairs alike. Good design helps everyone.', 'If you see clutter in a walkway, move it. Someone may depend on that space.']
};
