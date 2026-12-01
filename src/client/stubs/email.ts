/**
 * The client build's stand-in for background/email.ts (scripts/client.mjs): it has no Send to
 * ClickUp (background/client.ts turns those messages away), so none of its routing ships in it.
 */
const OFF = "This Pointer doesn't do that.";

export async function prepareEmail(_email: unknown) {
  return { ok: false as const, stage: 'task' as const, error: OFF };
}
export async function publishEmail(_publish: unknown) {
  return { ok: false as const, stage: 'task' as const, error: OFF };
}
export async function attachEmailFile(_taskId: string, _name: string, _dataUrl: string) {
  return { ok: false as const, error: OFF };
}
export async function undoEmail(_taskIds: string[], _messageIds: string[]) {
  return { ok: false as const, error: OFF };
}
export async function fetchFile(_url: string, _cookies = false) {
  return { error: OFF };
}
