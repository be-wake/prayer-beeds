export const SCALES = [
  { id: 'c', label: 'C', source: require('../../assets/sounds/tanpura-c.wav') },
  { id: 'cs', label: 'C#', source: require('../../assets/sounds/tanpura-cs.wav') },
  { id: 'd', label: 'D', source: require('../../assets/sounds/tanpura-d.wav') },
  { id: 'ds', label: 'E♭', source: require('../../assets/sounds/tanpura-ds.wav') },
  { id: 'e', label: 'E', source: require('../../assets/sounds/tanpura-e.wav') },
  { id: 'f', label: 'F', source: require('../../assets/sounds/tanpura-f.wav') },
  { id: 'fs', label: 'F#', source: require('../../assets/sounds/tanpura-fs.wav') },
  { id: 'g', label: 'G', source: require('../../assets/sounds/tanpura-g.wav') },
  { id: 'gs', label: 'A♭', source: require('../../assets/sounds/tanpura-gs.wav') },
  { id: 'a', label: 'A', source: require('../../assets/sounds/tanpura-a.wav') },
  { id: 'as', label: 'B♭', source: require('../../assets/sounds/tanpura-as.wav') },
  { id: 'b', label: 'B', source: require('../../assets/sounds/tanpura-b.wav') },
] as const;
export type Scale = (typeof SCALES)[number]['id'];
export const scaleLabel = (id: Scale) => SCALES.find((s) => s.id === id)!.label;
