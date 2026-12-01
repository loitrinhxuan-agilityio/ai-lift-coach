import type { Equipment, Exercise, Muscle } from '../../domain/types'

function exercise(
  id: string, name: string, alias: string, equipment: Equipment, main: Muscle[], also: Muscle[], note: string,
): Exercise {
  return { id, name, aliases: [alias], equipment, main, also, notes: [note] }
}

export const exercises: Exercise[] = [
  exercise('back-squat', 'Back squat', 'squat', 'barbell', ['quads', 'glutes'], ['adductors', 'lowerBack'], 'Brace before you descend and keep the whole foot down.'),
  exercise('romanian-deadlift', 'Romanian deadlift', 'RDL', 'barbell', ['hamstrings', 'glutes'], ['lowerBack', 'forearms'], 'Push the hips back and keep the bar close.'),
  exercise('leg-press', 'Leg press', 'sled press', 'machine', ['quads', 'glutes'], ['adductors', 'hamstrings'], 'Stop before your lower back lifts off the pad.'),
  exercise('leg-curl', 'Leg curl', 'hamstring curl', 'machine', ['hamstrings'], ['calves'], 'Lower the weight slowly.'),
  exercise('leg-extension', 'Leg extension', 'quad extension', 'machine', ['quads'], [], 'Pause briefly at the top.'),
  exercise('calf-raise', 'Calf raise', 'standing calf raise', 'machine', ['calves'], [], 'Use the full range, with a stretch at the bottom.'),
  exercise('bulgarian-split-squat', 'Bulgarian split squat', 'rear-foot split squat', 'dumbbell', ['quads', 'glutes'], ['adductors', 'hamstrings'], 'Start with your weaker leg.'),
  exercise('bench-press', 'Bench press', 'flat bench', 'barbell', ['chest'], ['triceps', 'shoulders'], 'Keep your shoulder blades pulled back.'),
  exercise('overhead-press', 'Overhead press', 'OHP', 'barbell', ['shoulders'], ['triceps', 'upperBack', 'abs'], 'Squeeze your glutes and press in a straight line.'),
  exercise('dumbbell-bench-press', 'Dumbbell bench press', 'DB bench', 'dumbbell', ['chest'], ['triceps', 'shoulders'], 'Lower until your upper arms are level with the bench.'),
  exercise('dumbbell-shoulder-press', 'Dumbbell shoulder press', 'DB shoulder press', 'dumbbell', ['shoulders'], ['triceps'], 'Keep your ribs down.'),
  exercise('lateral-raise', 'Lateral raise', 'side raise', 'dumbbell', ['shoulders'], ['upperBack'], 'Lead with the elbows.'),
  exercise('barbell-row', 'Barbell row', 'bent-over row', 'barbell', ['lats', 'upperBack'], ['biceps', 'lowerBack'], 'Hold your back angle through the whole set.'),
  exercise('dumbbell-row', 'Dumbbell row', 'one-arm row', 'dumbbell', ['lats', 'upperBack'], ['biceps'], 'Pull toward your hip.'),
  exercise('lat-pulldown', 'Lat pulldown', 'pulldown', 'cable', ['lats'], ['biceps', 'upperBack'], 'Bring the bar to your upper chest.'),
  exercise('seated-cable-row', 'Seated cable row', 'cable row', 'cable', ['upperBack', 'lats'], ['biceps'], 'Do not rock your torso to move the weight.'),
  exercise('pull-up', 'Pull-up', 'chin over bar', 'bodyweight', ['lats'], ['biceps', 'upperBack', 'forearms'], 'Start each rep from straight arms.'),
  exercise('push-up', 'Push-up', 'press-up', 'bodyweight', ['chest'], ['triceps', 'shoulders', 'abs'], 'Move your body as one piece.'),
  exercise('barbell-curl', 'Barbell curl', 'bar curl', 'barbell', ['biceps'], ['forearms'], 'Keep your elbows by your sides.'),
  exercise('cable-curl', 'Cable curl', 'low cable curl', 'cable', ['biceps'], ['forearms'], 'Control the way down.'),
  exercise('triceps-pushdown', 'Triceps pushdown', 'pushdown', 'cable', ['triceps'], [], 'Finish each rep with straight arms.'),
  exercise('face-pull', 'Face pull', 'rope face pull', 'cable', ['shoulders', 'upperBack'], [], 'Pull the rope apart as it reaches your face.'),
  exercise('kettlebell-swing', 'Kettlebell swing', 'KB swing', 'kettlebell', ['glutes', 'hamstrings'], ['lowerBack', 'abs'], 'Snap the hips; the arms only guide.'),
  exercise('running', 'Running', 'run', 'cardio', ['quads', 'hamstrings', 'calves'], ['glutes'], 'Easy runs should let you hold a conversation.'),
  exercise('cycling', 'Cycling', 'bike ride', 'cardio', ['quads', 'glutes'], ['hamstrings', 'calves'], 'Keep a steady, comfortable cadence.'),
]
