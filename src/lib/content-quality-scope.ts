// Los 14 temas anteriores al piloto, que conservan sus controles previos.
// Todo tema que no esté en esta lista recibe automáticamente los controles nuevos.
export const LEGACY_CONTENT_QUALITY_TOPICS: readonly string[] = [
  "MAT-08-U3-T2",
  "MAT-09-U2-T4",
  "MAT-10-U3-T1",
  "MAT-07-U2-T2",
  "MAT-07-U3-T1",
  "MAT-08-U1-T2",
  "MAT-08-U2-T1",
  "MAT-09-U2-T2",
  "MAT-10-U2-T1",
  "MAT-10-U2-T2",
  "MAT-11-U1-T3",
  "MAT-11-U2-T3",
  "MAT-12-U4-T1",
  "MAT-12-U4-T2",
];

export function usesContentQualityChecks(topicId: string): boolean {
  return !LEGACY_CONTENT_QUALITY_TOPICS.includes(topicId);
}
