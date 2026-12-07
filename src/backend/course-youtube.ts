// Built-in course: the numbers behind a YouTube channel (faceless / automation channels included).
// Theory only: what the metrics mean and how they connect. Figures marked as examples are illustrative.
import type { Course } from './courses'

const retention = [100, 62, 55, 51, 48, 45, 43, 41, 38, 35, 31]

export const YOUTUBE: Course = {
  id: 'youtube-automation',
  focus: 'Content',
  keywords: ['youtube', 'automation', 'automação', 'automacao', 'faceless', 'canal', 'channel', 'ctr', 'thumbnail', 'miniatura', 'retention', 'retenção', 'rpm'],
  blurb: 'Click-through rate, retention, the hook, titles and thumbnails, RPM and niche choice: the numbers that decide whether a channel grows and pays.',
  roadmap: {
    title: 'YouTube automation: the numbers',
    summary: 'How YouTube decides who sees a video, and how views turn into money. Read your own analytics like a professional.',
    stages: [
      {
        title: 'How YouTube decides',
        goal: 'Read CTR, average view duration and the retention graph, and know what each says about a video.',
        concepts: [
          { id: 'ctr', label: 'Click-through rate (CTR)' },
          { id: 'retention', label: 'View duration and retention' },
          { id: 'hook', label: 'The hook: the first 30 seconds' },
        ],
        project:
          'Open YouTube Studio for your channel (no channel yet: pick 3 videos from a faceless channel you admire and estimate). For 3 videos write down impressions CTR, average view duration and where the retention graph drops most. Say which video is strongest and one change you would test.',
      },
      {
        title: 'Packaging and money',
        goal: 'Build titles and thumbnails that work together, and estimate what a channel earns.',
        concepts: [
          { id: 'packaging', label: 'Title and thumbnail together' },
          { id: 'rpm', label: 'RPM: earnings per 1,000 views' },
          { id: 'niche-rpm', label: 'Choosing a niche' },
        ],
        project:
          'For one video idea, make 3 title + thumbnail pairs (sketches or mockups are fine) and estimate the channel’s monthly earnings at 3 different RPMs. Share the pairs, the one you would test first and why, and your numbers.',
      },
    ],
  },
  lessons: [
    {
      conceptId: 'ctr',
      teach:
        'Every time YouTube shows your thumbnail to someone, that is an impression. If they click, it becomes a view. Click-through rate (CTR) is clicks ÷ impressions: how well your title and thumbnail turn a glance into a click.\n\nYouTube shows a new video to a small group first. If people click and keep watching, it shows it to more. Many channels sit somewhere between 2% and 10%. Compare a video with your own channel’s average, not with someone else’s.',
      canvas: {
        title: 'Click-through rate',
        blocks: [
          { type: 'flow', nodes: ['Impression', 'Click', 'View', 'Watch time'], icons: ['eye', 'click', 'play', 'clock'] },
          {
            type: 'funnel',
            title: 'One video, 20,000 impressions',
            stages: [
              { label: 'Saw the thumbnail', value: 20000, icon: 'eye' },
              { label: 'Clicked', value: 1300, icon: 'click' },
            ],
          },
          { type: 'pictogram', title: 'Out of every 100 people who saw it', icon: 'user', part: 1300, whole: 20000, caption: '6.5 clicked: a CTR of 6.5%.' },
          { type: 'formula', text: 'CTR = clicks ÷ impressions × 100' },
          {
            type: 'bars',
            title: 'Same 20,000 impressions, different packaging: views',
            items: [
              { label: 'CTR 3%', value: 600 },
              { label: 'CTR 6.5%', value: 1300 },
              { label: 'CTR 9%', value: 1800 },
            ],
          },
        ],
      },
      question: { prompt: 'A video got 10,000 impressions and 450 clicks. What is its CTR, in percent?', kind: 'number', answer: 4.5, tolerance: 0.05 },
      hint: 'Divide clicks by impressions, then multiply by 100.',
      why: '450 ÷ 10,000 = 0.045, which is 4.5%.',
      explainPrompt: 'In your own words: what does CTR tell you about a video?',
      keywords: ['click', 'thumbnail', 'title', 'packag', 'impression', 'clique', 'miniatura', 'título', 'titulo'],
      modelExplanation: 'CTR shows how often people who see the title and thumbnail choose to click: how good the packaging is.',
      test: { prompt: 'A video got 40,000 impressions and 2,800 clicks. What is its CTR, in percent?', kind: 'number', answer: 7, tolerance: 0.05, why: '2,800 ÷ 40,000 = 0.07, which is 7%.' },
    },
    {
      conceptId: 'retention',
      teach:
        'The click is a promise; retention shows whether the video keeps it. Average view duration (AVD) is total watch time ÷ views. Average percentage viewed is AVD ÷ the video’s length.\n\nYouTube earns when people stay on YouTube, so videos that hold viewers get shown more. The retention graph shows, second by second, what share of viewers is still watching: steep drops are the moments people leave.',
      canvas: {
        title: 'Retention',
        blocks: [
          {
            type: 'cards',
            items: [
              { icon: 'clock', label: 'Average view duration', note: 'Total watch time ÷ views' },
              { icon: 'percent', label: 'Average % viewed', note: 'Average view duration ÷ length' },
            ],
          },
          { type: 'gauge', label: 'Watched on average', value: 55, max: 100, caption: 'Example: 5.5 minutes of a 10-minute video.' },
          {
            type: 'chart',
            title: 'Audience retention of a 10-minute video (example)',
            xLabel: 'Minute',
            yLabel: '% still watching',
            series: [{ name: 'Still watching', points: retention.map((y, x) => ({ x, y })) }],
          },
          { type: 'cycle', title: 'Why it matters', nodes: [{ label: 'People keep watching', icon: 'clock' }, { label: 'YouTube shows it more', icon: 'up' }, { label: 'More impressions', icon: 'eye' }, { label: 'More viewers', icon: 'users' }] },
        ],
      },
      question: { prompt: 'A 10-minute video has an average view duration of 4 minutes. What is its average percentage viewed?', kind: 'number', answer: 40, tolerance: 0.5 },
      hint: 'Average view duration ÷ length, times 100.',
      why: '4 ÷ 10 = 0.4, so 40% of the video on average.',
      explainPrompt: 'In your own words: why does YouTube care how long people watch, not only whether they click?',
      keywords: ['stay', 'watch', 'longer', 'keep', 'time', 'platform', 'leave', 'ficar', 'tempo', 'assistir', 'plataforma'],
      modelExplanation: 'YouTube wants people to stay on YouTube. A video people keep watching proves the click was worth it, so it gets shown to more people.',
      test: {
        prompt: 'A 10-minute video got 2,000 views and 7,000 minutes of total watch time. What is its average percentage viewed?',
        kind: 'number',
        answer: 35,
        tolerance: 0.5,
        why: 'AVD = 7,000 ÷ 2,000 = 3.5 minutes, and 3.5 ÷ 10 = 35%.',
      },
    },
    {
      conceptId: 'hook',
      teach:
        'Most viewers who leave, leave in the first 30 seconds. They clicked for what the title promised; the opening has to confirm, fast, that they will get it.\n\nWhat kills openings: long intros, logos, “before we start, subscribe”, slow background. What works: say the promise again in one line, show a glimpse of the payoff, and open a question the video answers later.',
      canvas: {
        title: 'The first 30 seconds',
        blocks: [
          {
            type: 'compare',
            left: { title: 'Slow opening', icon: 'dislike', tone: 'bad', points: ['Long intro and logo', '“Before we start, subscribe”', 'Promise comes late'] },
            right: { title: 'Strong opening', icon: 'like', tone: 'good', points: ['The promise in one line', 'A glimpse of the payoff', 'A question answered later'] },
          },
          {
            type: 'flow',
            nodes: ['0–5 s: the promise', '5–15 s: the payoff', '15–30 s: open a question'],
            icons: ['target', 'eye', 'question'],
          },
          {
            type: 'bars',
            title: 'Still watching at 30 seconds (example)',
            items: [
              { label: 'Long intro + logo', value: 52 },
              { label: 'Straight to the promise', value: 76 },
            ],
          },
        ],
      },
      question: {
        prompt:
          'Your title is “I tried 5 faceless niches for 30 days”. Which opening keeps more viewers? A: “Hey guys, welcome back, before we start make sure you subscribe…” B: “One of these five niches made 14 times more than the others. Here is day one of niche number one.” Answer A or B.',
        kind: 'choice',
        options: ['A', 'B'],
        answer: 1,
      },
      hint: 'Which one gives the viewer what they clicked for straight away?',
      why: 'B repeats the promise and gives a reason to keep watching at once. A makes viewers wait for what they came for, and many leave.',
      explainPrompt: 'In your own words: what is the job of the first 30 seconds?',
      keywords: ['promise', 'title', 'clicked', 'reason', 'keep', 'stay', 'fast', 'quick', 'confirm', 'promessa', 'ficar', 'rápido', 'rapido'],
      modelExplanation: 'The opening confirms the viewer will get what the title promised, quickly, and gives them a reason to stay.',
      test: {
        prompt: 'A retention graph falls from 100% to 45% in the first 20 seconds, then stays almost flat. What do you fix first? A: the ending. B: the opening.',
        kind: 'choice',
        options: ['ending', 'opening'],
        answer: 1,
        why: 'The loss happens in the first 20 seconds; after that people stay. The opening is where the video breaks its promise.',
      },
    },
    {
      conceptId: 'packaging',
      teach:
        'Title and thumbnail are one package, judged together in a second. The thumbnail catches the eye: one clear subject, strong contrast, three words at most, readable on a phone. The title adds the context and the curiosity.\n\nDo not repeat the title in the thumbnail text: let each say something the other does not. YouTube Studio can test up to three thumbnails against each other.',
      canvas: {
        title: 'One package',
        blocks: [
          {
            type: 'compare',
            left: { title: 'Repeats itself', icon: 'text', tone: 'bad', points: ['Thumbnail: “5 NICHES”', 'Title: “I tried 5 niches”', 'Says the same thing twice'] },
            right: { title: 'Works together', icon: 'image', tone: 'good', points: ['Thumbnail: earnings chart, one bar circled', 'Title: “I tried 5 faceless niches for 30 days”', 'Each adds something'] },
          },
          {
            type: 'cards',
            items: [
              { icon: 'target', label: 'One subject', note: 'Big and clear' },
              { icon: 'phone', label: 'Phone-sized', note: 'High contrast, readable small' },
              { icon: 'text', label: '0–3 words', note: 'Never the title again' },
              { icon: 'idea', label: 'Title', note: 'The context and the curiosity' },
            ],
          },
        ],
      },
      question: {
        prompt:
          'Which package is stronger? A: thumbnail text “HOW I MADE $1,000” and title “How I made $1,000”. B: thumbnail of a payout screen with $1,000 circled, and title “My first faceless video made this in 30 days”. Answer A or B.',
        kind: 'choice',
        options: ['A', 'B'],
        answer: 1,
      },
      hint: 'In which one do the title and the thumbnail each add something?',
      why: 'In B the picture shows the result and the title adds the story. In A both say the same thing, so half the package is wasted.',
      explainPrompt: 'In your own words: how should a title and a thumbnail work together?',
      keywords: ['together', 'complement', 'different', 'repeat', 'each', 'add', 'context', 'curiosity', 'juntos', 'complement', 'repetir', 'curiosidade'],
      modelExplanation: 'They work as one: the thumbnail catches the eye with one clear image, and the title adds what the image does not say.',
      test: {
        prompt: 'On a phone, a thumbnail is small. Which is better? A: one big subject and up to three words. B: a full sentence and four small pictures.',
        kind: 'choice',
        options: ['one big', 'full sentence'],
        answer: 0,
        why: 'At phone size only one big subject and a few words can be read in a glance.',
      },
    },
    {
      conceptId: 'rpm',
      teach:
        'RPM is what you earn per 1,000 views, after YouTube’s share. To estimate earnings: views ÷ 1,000 × RPM.\n\nCPM is what advertisers pay per 1,000 ad impressions; RPM is what reaches you, and it is lower. RPM changes with the niche, the viewers’ countries, video length (videos over 8 minutes can carry more ads) and the season (the end of the year pays more).',
      canvas: {
        title: 'From views to money',
        blocks: [
          { type: 'flow', nodes: ['Advertiser pays (CPM)', 'YouTube keeps a share', 'You get RPM'], icons: ['store', 'bank', 'wallet'] },
          { type: 'formula', text: 'Earnings = views ÷ 1,000 × RPM' },
          {
            type: 'bars',
            title: '100,000 views at different RPMs',
            items: [
              { label: 'RPM 1', value: 100 },
              { label: 'RPM 4', value: 400 },
              { label: 'RPM 10', value: 1000 },
            ],
          },
        ],
      },
      question: { prompt: 'A video gets 200,000 views and the channel’s RPM is 4. Roughly how much does it earn?', kind: 'number', answer: 800, tolerance: 1 },
      hint: 'Divide the views by 1,000, then multiply by the RPM.',
      why: '200,000 ÷ 1,000 = 200, and 200 × 4 = 800.',
      explainPrompt: 'In your own words: what is RPM, and why is it not the same as CPM?',
      keywords: ['1,000', '1000', 'thousand', 'per', 'after', 'share', 'cut', 'advertiser', 'mil', 'depois', 'anunciante'],
      modelExplanation: 'RPM is what you earn per 1,000 views after YouTube’s share; CPM is what advertisers pay, before that share.',
      test: {
        prompt: 'You want to earn 1,500 a month from a channel with an RPM of 3. How many views a month do you need?',
        kind: 'number',
        answer: 500000,
        tolerance: 1,
        why: '1,500 ÷ 3 = 500 thousands of views, so 500,000 views a month.',
      },
    },
    {
      conceptId: 'niche-rpm',
      teach:
        'The same views pay very differently by niche, because advertisers pay more to reach some audiences (money, software, business) than others (gaming, entertainment).\n\nBut RPM alone does not choose a niche. A high-RPM niche nobody clicks on earns less than a lower-RPM niche people love. Weigh three things: RPM, the views you can realistically get, and whether you can keep making videos on it for years.',
      canvas: {
        title: 'Niche and RPM',
        blocks: [
          {
            type: 'bars',
            title: 'Example RPMs by niche (they vary by country and season)',
            items: [
              { label: 'Personal finance', value: 12 },
              { label: 'Tech reviews', value: 6 },
              { label: 'Education', value: 5 },
              { label: 'Entertainment', value: 2 },
              { label: 'Gaming', value: 1.5 },
            ],
          },
          {
            type: 'cards',
            items: [
              { icon: 'coins', label: 'RPM', note: 'What the niche pays per 1,000 views' },
              { icon: 'eye', label: 'Realistic views', note: 'Will people click on it?' },
              { icon: 'calendar', label: 'Years of ideas', note: 'Can you keep making videos?' },
            ],
          },
          { type: 'highlight', text: 'Check your own analytics: real RPMs differ a lot from these examples.' },
        ],
      },
      question: {
        prompt: 'Two videos get 100,000 views each: one in finance at RPM 12, one in entertainment at RPM 2. How much more does the finance video earn?',
        kind: 'number',
        answer: 1000,
        tolerance: 1,
      },
      hint: 'Work out each one: views ÷ 1,000 × RPM. Then subtract.',
      why: 'Finance: 100 × 12 = 1,200. Entertainment: 100 × 2 = 200. The difference is 1,000.',
      explainPrompt: 'In your own words: why is the niche with the highest RPM not always the best choice?',
      keywords: ['views', 'click', 'people', 'interest', 'love', 'realistic', 'keep', 'years', 'audience', 'visualiza', 'público', 'publico', 'gostar'],
      modelExplanation: 'Earnings are RPM times views. A niche with high RPM but few views, or one you cannot keep up, earns less than a lower-RPM niche people watch a lot.',
      test: {
        prompt: 'Channel A: finance, RPM 12, 20,000 views a month. Channel B: entertainment, RPM 2, 300,000 views a month. Who earns more? Answer A or B.',
        kind: 'choice',
        options: ['A', 'B'],
        answer: 1,
        why: 'A: 20 × 12 = 240. B: 300 × 2 = 600. Views beat RPM here.',
      },
    },
  ],
}
