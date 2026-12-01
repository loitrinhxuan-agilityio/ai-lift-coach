/** The coaching rules in words, shown on the front page and in the docs. See `domain/coaching.ts`. */
export const RULES: [happened: string, next: string][] = [
  ['All target sets and reps hit', '+2.5 kg for barbell, machine, cable and kettlebell; +2 kg per dumbbell; +1 rep for bodyweight'],
  ['First miss: any set or rep short', 'Same weight and reps'],
  ['Second miss in a row', 'About 10% less (a deload)'],
  ['Warm-up sets', 'Ignored'],
]
