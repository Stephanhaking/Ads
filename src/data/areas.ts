// The areas members grow in. Plain words, so anyone finds theirs: school and university,
// code and business as much as body and mind. A member picks one or several.

export const FOCUS_AREAS = [
  'Study',
  'University',
  'Coding',
  'Business',
  'Career',
  'Money',
  'Content',
  'Languages',
  'Creative',
  'Fitness',
  'Health',
  'Mind',
  'Networking',
] as const

export type FocusArea = (typeof FOCUS_AREAS)[number]

export const AREA_HINT: Record<FocusArea, string> = {
  Study: 'School, exams, homework',
  University: 'Courses, thesis, grades',
  Coding: 'Programming, projects',
  Business: 'Start, sell, grow',
  Career: 'Skills, deep work, a better job',
  Money: 'Saving, investing, debt',
  Content: 'YouTube, social media',
  Languages: 'Learn to speak another',
  Creative: 'Art, music, writing',
  Fitness: 'Training, sport, body',
  Health: 'Sleep, food, energy',
  Mind: 'Focus, habits, calm',
  Networking: 'Real relationships',
}

/** Most areas one member can pick. */
export const MAX_AREAS = 5

