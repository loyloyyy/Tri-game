// Chapter 4: Manager-level accommodations. Level 9, the leadership floor.
// Three managers in three rooms, each dealing with a colleague or candidate with a disability.
// Content sources: "Manager-level" section (hiring, accommodation requests, handovers, confidentiality, fairness).
// fx: t = trust, r = respect, i = inclusion, e = your energy. Points per answer = t + r + i.
export { CAST } from './ch1.js';

export const MAP = [
  '##############################',
  '#WWWNWWWW#WWWNWWWWW#WWBWWWWWW#',
  '#P......P#P.......P#J........#',
  '#..TTT...#..DD..AA.#.TTTTTT..#',
  '#..hhh...#..hh.....#.hhhhhh..#',
  '#........#.........#.........#',
  '#P.......#........P#P........#',
  '####.#########.#########.#####',
  '#............................#',
  '#yyyyyyyyyyyyyyyyyyyyyyyyyyyy#',
  '#............y...............#',
  '#P.DDD.......y......TT......Y#',
  '#............y......hh.......#',
  '#............y...............#',
  '#P...........y..........P...P#',
  '#............y...............#',
  '#............y...............#',
  '#P...........y..............P#',
  '############LL##LL############',
  '##############################'
];

export const START = { x: 13, y: 17, dir: 'up' };
export const CORE = ['interview', 'request', 'handover', 'raised', 'award'];
export const META = { n: 4, level: 9, floor: 'Leadership floor', title: 'Manager-level accommodations', rank: 'TRI Award winner', meet: 'Priya, Level 6', next: 'Your TRI Award, on the dashboard' };

export function FLOOR(x, y) {
  if (y >= 2 && y <= 6 && x >= 10 && x <= 18) return 'wood';
  if (y >= 2 && y <= 6) return 'carpet';
  return 'tile';
}

const coreDone = ch => ['interview', 'request', 'handover', 'raised'].filter(id => ch.done[id]).length;
function slipActive(ch) { return !!ch.flags.briefed && coreDone(ch) >= 2 && !ch.done.slip; }

export const NPCS = [
  { id: 'hassan', x: 4, y: 2, dir: 'down' },
  { id: 'arif', x: 4, y: 4, dir: 'up' },
  { id: 'meiling', x: 12, y: 4, dir: 'up', act: 'typing' },
  { id: 'nadia', x: 17, y: 5, dir: 'up' },
  { id: 'rahman', x: 27, y: 4, dir: 'left' },
  { id: 'kelvin', x: 22, y: 4, dir: 'up', when: ch => slipActive(ch) },
  { id: 'darren', x: 24, y: 4, dir: 'up', when: ch => slipActive(ch) },
  { id: 'siti', x: 4, y: 12, dir: 'down' },
  { id: 'raj', x: 17, y: 12, dir: 'left' },
  { id: 'daniel', x: 23, y: 12, dir: 'left' },
  { id: 'weiling', x: 16, y: 15, dir: 'right', path: ['right', 'right', 'right', 'wait', 'left', 'left', 'left', 'wait'] }
];

export const OBJECTS = [
  { x: 12, y: 18, id: 'lift' }, { x: 13, y: 18, id: 'lift' }, { x: 16, y: 18, id: 'lift' }, { x: 17, y: 18, id: 'lift' },
  { x: 13, y: 3, id: 'form' }
];

export const FEATURES = {
  A: { title: 'Large-monitor workstation', helps: 'Low-vision colleagues, anyone with neck or back pain', text: 'A height-adjustable desk with a large monitor on an arm and free screen magnifier software. Set up in a morning, for little cost.' },
  J: { title: 'Boardroom hearing loop', helps: 'Hearing aid users', text: 'A loop around the boardroom sends the speaker\u2019s voice straight to hearing aids. Managers book this room for team meetings, so nobody misses decisions.' },
  y: { title: 'Tactile guidance path', helps: 'Blind and low-vision colleagues', text: 'The raised path runs from the lift along the corridor to every meeting room door.' },
  Y: { title: 'Accessible toilet', helps: 'Wheelchair users, people with mobility needs, carers', text: 'In reception: a sliding door, grab bars, room to turn a wheelchair, and a call bell.' }
};
export const FEATURE_COUNT = 4;
export const FEATURE_SPOTS = {
  A: { x: 16, y: 3, name: 'Large-monitor desk' }, J: { x: 20, y: 2, name: 'Hearing loop' },
  y: { x: 13, y: 12, name: 'Tactile path' }, Y: { x: 28, y: 11, name: 'Accessible toilet' }
};

export const OBJECTIVES = [
  { id: 'interview', label: 'Hassan\u2019s interview', where: 'Interview room, left' },
  { id: 'request', label: 'A stalled request', where: 'HR office, middle' },
  { id: 'handover', label: 'Rahman\u2019s handover', where: 'Boardroom, right' },
  { id: 'raised', label: 'Raj has a concern', where: 'Reception' },
  { id: 'award', label: 'The townhall with Priya', where: 'Her office', level: 6, after: 'all' },
  { id: 'slip', label: 'Urgent: a careless comment', where: 'Boardroom', bonus: true, urgent: true, npc: 'rahman', show: ch => slipActive(ch) || !!ch.done.slip }
];

export const NOTES = {
  interview: { title: 'Assess the job, not the voice', text: 'Judge candidates on the skills the role needs, give them time, and offer the same pay as peers.' },
  request: { title: 'Act on requests quickly', text: 'Ask what someone needs to do the job. Most adjustments cost little. Keep health details private.' },
  handover: { title: 'Hand over the support', text: 'When supervisors change, pass on the handover notes, then meet each person one to one so routines stay unbroken.' },
  raised: { title: 'Listen, separate, solve, follow up', text: 'Listen in private, focus on the work rather than guesses, fix the setup, and agree a date to check back.' },
  slip: { title: 'Their story to tell', text: 'Don\u2019t share a colleague\u2019s health information without their consent, even to help them.' },
  award: { title: 'Fair isn\u2019t identical', text: 'Everyone gets what they need to do the job well. Explain the idea, and never name people.' }
};

const MGR = 'Manager-level accommodations';

export const SCENES = {
  intro: {
    story: true,
    nodes: [
      { s: 'priya', t: 'Three floors, done. You\u2019re acting team lead now, {name}, and other managers have started asking for you.' },
      { s: 'priya', t: 'Chapter 4 is about leading: hiring fairly, acting on requests, keeping support going when managers change, and handling concerns when colleagues bring them to you.' },
      { s: 'priya', t: 'Take the lift to Level 9. Hassan, Mei Ling and Rahman are each in a room off the corridor, and Raj from Stores wants a word in reception. Then come back to me for the townhall.' },
      { set: 'briefed' }
    ]
  },

  interview: {
    title: 'Hassan\u2019s interview', key: 'Judge the skills the job needs, give people time, and offer adjustments to every candidate.', guide: MGR + ' \u00b7 Hiring',
    nodes: [
      { n: 'In the interview room, Hassan is interviewing Arif for a data analyst job. Arif stammers on some words.' },
      { s: 'arif', t: 'In my last job I built the... the s-sales dashboard for\u2014' },
      { s: 'hassan', t: 'For the regional team, right? Great. Next question.' },
      { n: 'Arif stops. Hassan asks for a short break and steps aside with you.' },
      { s: 'hassan', t: 'Strong CV. But this job means talking to clients. Should I just move on to the next candidate?' },
      { q: 'What do you tell Hassan?', o: [
        { t: '"Judge him on the skills in the job description. Did his answers show he can do the work?"', fx: { r: 2, i: 2, t: 1 }, why: 'A stammer affects how someone speaks, not what they know. Assess what the job really needs.', then: [{ s: 'hassan', t: 'Honestly, his dashboard answer was the best I\u2019ve heard all week.' }] },
        { t: '"Client work matters. Moving on is the safe choice."', fx: { i: -2, r: -1 }, why: 'Turning someone down for how they speak, when they can do the job, is unfair, and can be discrimination.' },
        { t: '"Offer him a different job with no client contact."', fx: { r: -2 }, why: 'Don\u2019t decide for him what he can handle. Assess him for the job he applied for.' }
      ] },
      { s: 'hassan', t: 'Fair. And I kept finishing his sentences, didn\u2019t I?' },
      { q: 'What do you suggest for the rest of the interview?', o: [
        { t: '"Let him finish, and offer him the questions in writing. HR has copies."', fx: { r: 2, t: 2 }, why: 'Waiting, and giving the questions in writing, are simple adjustments that help any candidate do their best.' },
        { t: '"Tell him to relax and take a deep breath."', fx: { r: -1 }, why: 'Telling someone to relax puts the focus on the stammer. Give time instead.' },
        { t: '"Skip the last few questions, so it\u2019s less stressful for him."', fx: { i: -2 }, why: 'A shorter interview gives him less chance to show his skills. Same questions, more time.' }
      ] },
      { use: { npc: 'meiling', hint: 'Get a printed copy of the questions from Mei Ling in the HR office (the middle room). Face her and {act}.' } },
      { n: 'Mei Ling prints the questions.' },
      { use: { npc: 'arif', hint: 'Take the questions to Arif in the interview room (left). Face him and {act}.' } },
      { s: 'arif', t: 'Thanks. Having them in writing helps me plan my answers.' },
      { s: 'hassan', t: 'Let\u2019s pick up where we left off. Take your time.' },
      { n: 'After the interview, Hassan is impressed.' },
      { s: 'hassan', t: 'If we hire him, should we offer a bit less while he settles in?' },
      { q: 'What do you say?', o: [
        { t: '"Offer the same package as his peers. He can do all the critical parts of the job."', fx: { r: 2, i: 2, t: 1 }, why: 'Fair offer and pay: the same remuneration as peers when all critical job functions can be fulfilled.' },
        { t: '"Yes. It\u2019s less of a risk."', fx: { r: -3 }, why: 'Paying someone less for the same job because of a disability is unfair, and can be discrimination.' },
        { t: '"Let\u2019s hire him, then brief the other interviewers on how today went."', fx: { r: -1 }, why: 'Briefing interviewers is good practice, but do it before the interview with practical tips, not about one candidate afterwards. Pay should match his peers.' }
      ] },
      { s: 'hassan', t: 'Same package, then. And next time I\u2019ll send every candidate the questions in advance.' }
    ]
  },

  request: {
    title: 'A stalled request', key: 'Focus on what the person needs to do the job, act quickly, and keep their details confidential.', guide: MGR + ' \u00b7 Requests',
    clue: { flag: 'form', who: 'meiling', line: 'Before we talk, please read Nadia\u2019s request form. It\u2019s on my desk.', hint: 'Read Nadia\u2019s request form on Mei Ling\u2019s desk (gold ?), then talk to Mei Ling.' },
    nodes: [
      { n: 'Mei Ling from HR waves you over. Nadia asked for a larger monitor and screen magnifier six weeks ago.' },
      { s: 'meiling', t: 'I\u2019m holding the request until she sends a full medical report. We have to be careful with costs.' },
      { q: 'What do you suggest?', o: [
        { t: '"Her form says what she needs and why: bigger text to read spreadsheets. That\u2019s enough to approve a monitor and free software."', needs: 'form', fx: { t: 2, r: 2, i: 1 }, why: 'You used what she\u2019d already written. Ask only for what you need to know for the job, not a full diagnosis.', then: [{ s: 'meiling', t: 'You\u2019re right. It\u2019s one monitor and a free download.' }] },
        { t: '"Ask her what would help her work, and approve what\u2019s reasonable. Most adjustments cost very little."', fx: { t: 2, r: 1, i: 1 }, why: 'Focus on what she needs to do the job. Most adjustments cost little, and SG Enable\u2019s Job Redesign Grant can cover up to 90% of bigger costs.', then: [{ s: 'meiling', t: 'Fair. I\u2019ll sort it today.' }] },
        { t: '"Wait for the report. Rules are rules."', fx: { t: -2, i: -1 }, why: 'Six weeks without the right tools is six weeks of struggling. Ask only for what you need, and act quickly.' },
        { t: '"Tell her team she\u2019s waiting on medical paperwork, so they go easy on her."', fx: { r: -3 }, why: 'Health information is confidential. Share only what\u2019s needed, and only with her permission.' }
      ] },
      { use: { tile: 'A', hint: 'Help set up Nadia\u2019s new workstation: face the adjustable desk with the large monitor (right side of the HR office) and {act}.' } },
      { n: 'You raise the monitor to eye level and switch on the screen magnifier.' },
      { use: { npc: 'nadia', hint: 'Tell Nadia her workstation is ready. Face her and {act}.' } },
      { s: 'nadia', t: 'That\u2019s much easier on my eyes. Thank you.' },
      { s: 'meiling', t: 'Should I follow up with her?' },
      { q: 'What do you say?', o: [
        { t: '"Yes. Check in with her in two weeks to see if it\u2019s working."', fx: { t: 2, i: 1 }, why: 'Needs change. A quick check-in keeps the support working.' },
        { t: '"No need. It\u2019s sorted now."', fx: { t: -1 }, why: 'Support isn\u2019t a one-off. Check that it works.' },
        { t: '"Ask her colleagues to keep an eye on her."', fx: { r: -2 }, why: 'That\u2019s monitoring, not support. Ask Nadia herself.' }
      ] }
    ]
  },

  handover: {
    title: 'Rahman\u2019s handover', key: 'Pass on the support people use, with their consent, so it doesn\u2019t stop when managers change.', guide: MGR + ' \u00b7 Handovers',
    nodes: [
      { n: 'Rahman takes over the packing team from Priya next month. He\u2019s in the boardroom, reading the team list.' },
      { s: 'rahman', t: 'Photo checklists for Ben, quiet-room breaks for Marcus... I\u2019d rather run one system for everyone. No special treatment.' },
      { q: 'What do you say?', o: [
        { t: '"Each of those was agreed with the person, and they\u2019re why the work gets done. Keep them unless the person wants a change."', fx: { t: 2, r: 2, i: 1 }, why: 'Adjustments aren\u2019t favours. Keeping them through a handover means nobody has to start over.' },
        { t: '"Fine. They\u2019ll adapt."', fx: { t: -2, i: -2 }, why: 'Handovers are where support most often gets lost. People shouldn\u2019t have to fight for it again.' },
        { t: '"Let HR decide."', fx: { t: -1 }, why: 'HR can help, but day-to-day support is the manager\u2019s job. Talk to the people involved.' }
      ] },
      { use: { tile: 'B', hint: 'Get the team\u2019s handover file from the bookshelf on the boardroom\u2019s back wall. Face it and {act}.' } },
      { n: 'The file has a one-page support plan for each person, written with them.' },
      { use: { npc: 'rahman', hint: 'Bring the file to Rahman at the head of the table. Face him and {act}.' } },
      { s: 'rahman', t: 'One page each. Easy enough. Do I just read them and carry on?' },
      { q: 'What else should Rahman do?', o: [
        { t: '"Meet each person one to one. Ask what\u2019s working, and update the plan together."', fx: { t: 2, i: 2 }, why: 'A short one-to-one shows the support will continue, and lets people say what has changed.' },
        { t: '"Go through everyone\u2019s plan at the first team meeting, so it\u2019s all in the open."', fx: { r: -3 }, why: 'Support plans can include private health details. Discuss them one to one.' },
        { t: '"Just read them. If there\u2019s a problem, people will tell you."', fx: { t: -1 }, why: 'Many people won\u2019t raise it with a new manager. Ask them first.' }
      ] },
      { s: 'rahman', t: 'One-to-ones it is. I\u2019ll start with Ben and Marcus.' }
    ]
  },

  raised: {
    title: 'A colleague comes to you', key: 'Listen without judgement, separate facts from assumptions, solve with concrete actions, then follow up.', guide: MGR + ' \u00b7 Handling conversations',
    nodes: [
      { n: 'Raj from Stores catches you in reception.' },
      { s: 'raj', t: 'Can I talk to you? Ben keeps making the same mistakes on the stock labels, and I end up fixing them. Is it because of his condition?' },
      { q: 'How do you start?', stage: 'Listen', o: [
        { t: 'Move somewhere private: "Thanks for flagging this privately. Walk me through what\u2019s been happening day to day."', fx: { t: 2, r: 1 }, why: 'Listen without judgement. Thank them for raising it early, and let them explain in concrete terms.' },
        { t: '"Ben\u2019s doing his best. Try to be more patient."', fx: { t: -2 }, why: 'Jumping straight to defending your colleague shuts the conversation down. Listen first.' },
        { t: '"Let\u2019s talk about it at the team meeting."', fx: { r: -2 }, why: 'Concerns about a colleague are discussed in private.' }
      ] },
      { s: 'raj', t: 'Every Monday the new stock gets the wrong label. I relabel it before the audit.' },
      { q: 'Raj asks again if it\u2019s because of Ben\u2019s condition.', stage: 'Separate', o: [
        { t: '"Let\u2019s focus on the task steps and where things get stuck, rather than guessing at what\u2019s causing it."', fx: { r: 2, t: 1 }, why: 'Steer away from diagnoses and labels, towards specific work impacts you can see.' },
        { t: '"Yes, it probably is."', fx: { r: -3 }, why: 'Don\u2019t guess at a diagnosis, and never disclose one without consent.' },
        { t: '"I can\u2019t talk about that."', fx: { t: -1 }, why: 'Protecting privacy is right, but steer to the work issue so Raj still gets help.' }
      ] },
      { q: 'What do you do about it?', stage: 'Solve', o: [
        { t: '"I\u2019ll check whether the label steps were only explained out loud, or differently by each supervisor. Then I\u2019ll add a visual guide at his station and talk to Ben privately. Please stop relabelling quietly."', fx: { t: 2, i: 2 }, why: 'Fix the setup, not the person: clear steps, shown one way. Quietly redoing work helps no one.' },
        { t: '"Just redo it quietly this time."', fx: { t: -1, i: -1 }, why: 'Quietly absorbing mistakes hides the problem, and Ben never gets the chance to fix it.' },
        { t: '"We all need to look after Ben."', fx: { r: -2 }, why: 'Colleagues are teammates and mentors for technical tasks, not caregivers.' }
      ] },
      { q: 'Before Raj goes back to work?', stage: 'Follow up', o: [
        { t: '"Let\u2019s check back in two weeks, or sooner if anything is unsafe. I can\u2019t share private details about Ben, but I\u2019ll keep you updated on changes that affect your work. Keep treating him as you always have."', fx: { t: 2, r: 1, i: 1 }, why: 'Agree a date to check back, explain what you can and can\u2019t share, and keep everyday interactions normal.' },
        { t: '"I\u2019ll sort it. No need to come back."', fx: { t: -1 }, why: 'Close the loop: agree a date to check back in.' },
        { t: '"Keep an eye on him and report back to me."', fx: { r: -2 }, why: 'Don\u2019t ask colleagues to monitor someone. Ask them to keep treating the person normally.' }
      ] },
      { s: 'raj', t: 'Two weeks. Thanks for not making it awkward.' }
    ]
  },

  slip: {
    title: 'A careless comment', bonus: true, key: 'Stop a privacy slip calmly and quickly, then deal with it in private.', guide: MGR + ' \u00b7 Confidentiality',
    nodes: [
      { n: 'Raised voices from the boardroom. Rahman is briefing Kelvin and Darren.' },
      { s: 'rahman', t: '...and go easy on Nadia\u2019s workload. Her eyes are going, so give her the small accounts.' },
      { n: 'Kelvin and Darren look at each other.' },
      { q: 'What do you do?', o: [
        { t: 'Step in calmly: "Rahman, can I borrow you for a minute? Kelvin, Darren, workloads stay as they are for now."', fx: { r: 2, t: 2 }, why: 'You stopped it without a scene, and kept the decision from going any further.' },
        { t: 'Say nothing now, and mention it to him later.', fx: { r: -1 }, why: 'Every extra sentence shares more of Nadia\u2019s private information. Step in now, calmly.' },
        { t: '"Rahman! That\u2019s confidential. You can\u2019t say that!"', fx: { r: 1, t: -1 }, why: 'You\u2019re right, but telling him off in front of others draws more attention to Nadia\u2019s health.' }
      ] },
      { n: 'Outside the boardroom.' },
      { s: 'rahman', t: 'I was only trying to help her.' },
      { q: 'What do you tell him?', o: [
        { t: '"Her health is hers to share, and she hasn\u2019t asked for less work. Ask her privately what she needs."', fx: { r: 2, i: 2 }, why: 'Don\u2019t share someone\u2019s health details, or cut their work, without asking them. Assumptions like that can stall a career.' },
        { t: '"Next time, put it in an email instead."', fx: { r: -2 }, why: 'The problem isn\u2019t how he said it. Her health shouldn\u2019t be shared at all without her consent.' },
        { t: '"Don\u2019t worry, they\u2019ll forget it."', fx: { r: -2, t: -1 }, why: 'It needs fixing. He should tell Nadia what happened and ask how she\u2019d like it handled.' }
      ] },
      { s: 'rahman', t: 'You\u2019re right. I\u2019ll talk to Nadia today and apologise.' }
    ]
  },

  award: {
    title: 'The townhall', key: 'Fair doesn\u2019t mean identical. Explain the idea without naming anyone.', guide: MGR + ' \u00b7 Explaining fairness', next: 'finale',
    nodes: [
      { n: 'The whole office gathers on Level 6 for the townhall. Priya hands you the microphone.' },
      { s: 'priya', t: 'One anonymous question came in before we started.' },
      { s: 'priya', t: '"Why do some people get special equipment and extra breaks? Isn\u2019t that unfair to the rest of us?"' },
      { q: 'How do you answer?', o: [
        { t: '"Fair doesn\u2019t mean identical. Everyone should have what they need to do the job well. If you need something, ask your manager too."', fx: { i: 2, r: 2, t: 1 }, why: 'Adjustments exist so people can take part on an equal basis, and they often make work easier for the whole team. You kept everyone\u2019s details private and made it clear anyone can ask.' },
        { t: '"Some colleagues, like Nadia and Marcus, have disabilities, so they need extra help."', fx: { r: -3 }, why: 'Never name people or share their disabilities to explain an adjustment.' },
        { t: '"It\u2019s company policy, so there\u2019s nothing to discuss."', fx: { i: -1, t: -1 }, why: 'Shutting the question down leaves resentment. Explain the idea briefly.' }
      ] },
      { n: 'A few people nod. Someone at the back asks how to request a standing desk.' }
    ]
  },

  finale: {
    story: true,
    nodes: [
      { s: 'priya', t: 'Four floors. You started as a buddy for two new hires, and today you coached three managers and handled a colleague\u2019s concern.' },
      { s: 'priya', t: 'Hiring fairly, acting on requests, handing over support, keeping things private, and listening before you solve. That\u2019s what inclusive leadership looks like.' },
      { s: 'priya', t: '{name}, this year\u2019s TRI Award goes to you.' },
      { n: 'The room breaks into applause.' },
      { set: 'complete' },
      { award: true },
      { s: 'priya', t: 'Your certificate is on your dashboard too. Congratulations, {name}.' }
    ]
  }
};

export const LINES = {
  raj: s => [['raj', s.done.raised ? 'The visual guide at Ben\u2019s station is working. Two weeks, no relabelling.' : 'Got a minute? Something\u2019s been bugging me.']],
  hassan: s => [['hassan', s.done.interview ? 'Arif starts next month. Best hire I\u2019ve made this year.' : 'Interviews all day.']],
  arif: s => [['arif', s.done.interview ? 'I got the job! Thanks for the written questions.' : 'I\u2019m a bit nervous.']],
  meiling: s => [['meiling', s.done.request ? 'I\u2019ve cleared every request that was waiting. Most cost nothing.' : 'So much paperwork today.']],
  nadia: s => [['nadia', s.done.request ? 'The magnifier makes spreadsheets so much easier.' : 'Still squinting at tiny spreadsheet cells.']],
  rahman: s => [['rahman', s.done.handover ? 'I\u2019ve booked one-to-ones with the whole team.' : 'New team, new manager. Lots to learn.']],
  kelvin: () => [['kelvin', 'Team briefing in the boardroom.']],
  darren: () => [['darren', 'Briefing time.']],
  siti: () => [['siti', 'Level 9 reception today. Visitors for the interviews sign in here.']],
  daniel: () => [['daniel', 'Every room on this floor has step-free access. I can make every meeting.']],
  weiling: () => [['weiling', 'The tactile path goes right to each meeting room door.']]
};

export const TIPS = {
  raj: ['If something about a colleague\u2019s work worries you, raise it with your manager privately. It\u2019s a work concern, not gossip.', 'Don\u2019t quietly fix someone\u2019s work. It hides the problem from the person who can solve it.'],
  hassan: ['Ask every candidate: "Is there anything that would help you in this interview?"', 'Sending the questions in advance costs nothing and helps everyone.'],
  arif: ['Please don\u2019t finish my sentences. I know what I want to say.', 'Written questions let me plan my answers.'],
  meiling: ['Most adjustments don\u2019t need a diagnosis. Ask what helps.', 'Write down what\u2019s agreed, and keep it confidential.'],
  nadia: ['Ask me what helps. I know my eyesight best.', 'Send documents I can zoom into, not scanned images.'],
  rahman: ['Support plans belong in a handover, like project files.', 'In your first week as a new manager, ask each person what helps them work well.'],
  siti: ['Clear signs in reception save visitors a lot of stress.', 'Ask visitors if they need anything before their interview.'],
  daniel: ['Check the room is step-free before you send the invite.', 'Ask me where I\u2019d like to sit. Don\u2019t just take a chair away.'],
  weiling: ['Keep bags off the yellow path in the corridor.', 'Say who you are when you come up to me.']
};

export const OBJECT_LINES = {
  form: () => 'Nadia\u2019s request form: "I have low vision. I need a larger monitor and screen magnifier software to read spreadsheets. My work is otherwise unchanged."'
};
export const OBJECT_FLAGS = { form: 'form' };
export const OBJECT_SCENES = {};
export const MARKERS = () => [];
export const ARRIVE = [
  'The lift opens on Level 9, the leadership floor. Three rooms line the corridor.',
  'Hassan is in the interview room on the left, Mei Ling in the HR office in the middle, and Rahman in the boardroom on the right.',
  'Before the managers need you, look at all 4 accessibility features on this floor. Each has a blue ! above it.'
];
export const REPLAY = { raj: ['raised'], hassan: ['interview'], arif: ['interview'], meiling: ['request'], nadia: ['request'], rahman: ['handover', 'slip'], kelvin: ['slip'], darren: ['slip'] };

export function quest(id, ch) {
  const { flags, done } = ch;
  if (!flags.briefed) return null;
  if (slipActive(ch) && ['rahman', 'kelvin', 'darren'].includes(id)) return 'slip';
  if (flags.complete) return null;
  const map = { hassan: 'interview', arif: 'interview', meiling: 'request', nadia: 'request', rahman: 'handover', raj: 'raised' };
  const s = map[id];
  return s && !done[s] ? s : null;
}
