// The sample people and posts behind the "Try the demo" button.
// Times are fixed, so the ids made from them stay the same every time the server starts.

export const DEMO_USERNAME = 'demo';

export const people = [
  {
    username: DEMO_USERNAME,
    bio: 'This is the demo account. Post, like, comment and follow as much as you want.',
    city: 'Bengaluru',
    stamp: 'rocket',
    joined: '2026-12-20T04:30:00Z',
    follows: ['arjun_dev', 'priya', 'meera'],
    saves: ['launch', 'monitor'],
  },
  {
    username: 'arjun_dev',
    bio: 'Building small things for the web.',
    city: 'Hyderabad',
    stamp: 'satellite',
    joined: '2026-12-20T06:10:00Z',
    follows: ['demo', 'neha.k'],
  },
  {
    username: 'priya',
    bio: 'Hackathons and filter coffee.',
    city: 'Kochi',
    stamp: 'sun',
    joined: '2026-12-20T09:45:00Z',
    follows: ['demo', 'arjun_dev', 'meera'],
  },
  {
    username: 'neha.k',
    bio: 'Reads the manual. Eventually.',
    city: 'Pune',
    stamp: 'comet',
    joined: '2026-12-21T05:20:00Z',
    follows: ['arjun_dev'],
  },
  {
    username: 'meera',
    bio: 'Sketches, chai, repeat.',
    city: 'Jaipur',
    stamp: 'planet',
    joined: '2026-12-21T11:05:00Z',
    follows: ['demo', 'priya'],
  },
  {
    username: 'kabir',
    bio: 'Always planning the next trek.',
    city: 'Delhi',
    stamp: 'peaks',
    joined: '2026-12-22T07:30:00Z',
    follows: ['arjun_dev', 'demo'],
  },
];

// Newest last. `likes` lists usernames, and each comment is [username, text].
export const posts = [
  { key: 'run', by: 'kabir', at: '2026-12-22T01:40:00Z', design: 'sunset', text: 'Morning run done. 5 km before the sun came up.', likes: ['meera'] },
  { key: 'bracket', by: 'arjun_dev', at: '2026-12-22T18:35:00Z', design: 'space', text: 'Anyone else still looking for a missing bracket at midnight? #code', likes: ['neha.k', 'demo', 'priya'], comments: [['neha.k', 'Line 42. It is always line 42.']] },
  { key: 'book', by: 'neha.k', at: '2026-12-23T08:15:00Z', design: 'paper', text: 'Finished the last chapter today. No spoilers, but wow. #books', likes: ['meera'] },
  { key: 'opensource', by: 'demo', at: '2026-12-23T12:20:00Z', design: 'airmail', text: 'Small win: my first open source pull request got merged. #code', likes: ['arjun_dev', 'priya', 'kabir', 'neha.k'], comments: [['arjun_dev', 'The first of many. Congratulations!'], ['priya', 'Treat is on you now.']] },
  { key: 'chai', by: 'meera', at: '2026-12-24T04:50:00Z', design: 'mint', print: 'coffee', text: 'Sunday mood on a Thursday. #coffee', likes: ['demo', 'priya'] },
  { key: 'stars', by: 'kabir', at: '2026-12-24T17:30:00Z', design: 'space', print: 'deep-space', text: 'No signal, no traffic, just this. #space #trek', likes: ['arjun_dev', 'meera', 'demo'], comments: [['meera', 'Take me on the next one!']] },
  { key: 'cat', by: 'demo', at: '2026-12-25T06:10:00Z', design: 'sunset', print: 'cat', text: 'My code reviewer has some concerns. #code', likes: ['meera', 'priya', 'neha.k'], comments: [['meera', 'That is the face of a rejected pull request.'], ['kabir', 'Give the reviewer a treat and ask again.']] },
  { key: 'hackathon', by: 'priya', at: '2026-12-25T13:00:00Z', design: 'airmail', text: 'Three hours into the hackathon. We have a name, a logo and zero working code. Going great. #hackathon #code', likes: ['arjun_dev', 'demo'] },
  { key: 'launch', by: 'arjun_dev', at: '2026-12-25T18:45:00Z', design: 'paper', print: 'rocket', text: 'Stayed up for the launch. My neighbours now know my countdown voice. #space', likes: ['neha.k', 'priya', 'kabir', 'meera', 'demo'], comments: [['priya', 'Worth it. Did you see the booster land too?'], ['arjun_dev', 'Yes! Screamed again.']] },
  { key: 'monitor', by: 'neha.k', at: '2026-12-26T04:20:00Z', design: 'paper', text: 'What is one tool you started using this year and now cannot work without?', likes: ['priya'], comments: [['kabir', 'A second monitor. No going back.'], ['demo', 'Keyboard shortcuts. All of them.']] },
];
