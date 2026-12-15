const pause = ['Take a break', 'Look away from your work. Stretch, get some water or sit quietly.'];

export const intentions = [
  {
    name: 'Review notes',
    steps: [
      ['Pick a topic', 'Choose one section of your notes. Turn its heading into a question.'],
      [
        'Recall the main ideas',
        'Close your notes and answer from memory. Reopen them to fill in any gaps.',
      ],
      pause,
      [
        'Explain it aloud',
        'Put the notes away. Explain the topic in your own words and mark one thing to revisit.',
      ],
    ],
  },
  {
    name: 'Work on an assignment',
    steps: [
      [
        'Set a small goal',
        'Read the brief and choose one piece to finish, such as an outline or a paragraph.',
      ],
      [
        'Make a first draft',
        'Start with the easiest part. Leave a marker wherever you need to check a fact later.',
      ],
      pause,
      [
        'Check the brief',
        'Compare your work with the instructions. Save your draft and note where to begin next time.',
      ],
    ],
  },
  {
    name: 'Practise questions',
    steps: [
      [
        'Choose a question',
        'Pick a question on a topic you find tricky. Keep the answer key out of sight.',
      ],
      [
        'Work it out',
        'Show each step on paper. If you get stuck, mark the exact step and try another question.',
      ],
      pause,
      [
        'Check your method',
        'Compare your steps with a worked answer. Redo the first step where they differ.',
      ],
    ],
  },
];

export const lengths = [10, 25, 45] as const;
export type Length = (typeof lengths)[number];

const minutes = { 10: [1, 6, 1, 2], 25: [2, 16, 3, 4], 45: [3, 30, 5, 7] };

export function makePlan(choice: number, length: Length) {
  let end = 0;
  return intentions[choice].steps.map(([title, prompt], index) => {
    const duration = minutes[length][index];
    end += duration * 60000;
    return { title, prompt, duration, end };
  });
}

type Session = {
  status: 'ready' | 'running' | 'paused' | 'finished';
  updatedAt: number;
  position: number;
  elapsed: number;
  skipped: number[];
};

export const initial: Session = {
  status: 'ready',
  position: 0,
  elapsed: 0,
  updatedAt: 0,
  skipped: [],
};
export type Action = 'start' | 'pause' | 'resume' | 'skip' | 'finish' | 'reset' | 'tick';

export function update(
  session: Session,
  action: Action,
  now: number,
  plan: ReturnType<typeof makePlan>
): Session {
  if (action === 'reset') return initial;
  if (session.status === 'ready')
    return action === 'start' ? { ...initial, status: 'running', updatedAt: now } : session;
  if (session.status === 'finished') return session;

  // The clock measures time between updates, including time spent in a background tab.
  // Skipping moves the plan forward without adding to the time actually studied.
  const end = plan[plan.length - 1].end;
  const elapsed =
    session.status === 'paused'
      ? 0
      : Math.min(end - session.position, Math.max(0, now - session.updatedAt));
  const current = {
    ...session,
    position: session.position + elapsed,
    elapsed: session.elapsed + elapsed,
    updatedAt: now,
  };
  if (action === 'finish' || current.position >= end) return { ...current, status: 'finished' };
  if (action === 'pause') return { ...current, status: 'paused' };
  if (action === 'resume') return { ...current, status: 'running' };
  if (action === 'skip') {
    const index = plan.findIndex((step) => step.end > current.position);
    return {
      ...current,
      position: plan[index].end,
      skipped: [...session.skipped, index],
      status: plan[index].end === end ? 'finished' : current.status,
    };
  }
  return current;
}

export function clock(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60]
    .map((value) => String(value).padStart(2, '0'))
    .join(':');
}
