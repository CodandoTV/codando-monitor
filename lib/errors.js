/** Preserve a readable diagnostic for any thrown value. */
export function messageOf(error) {
  return error instanceof Error ? error.message : String(error);
}
