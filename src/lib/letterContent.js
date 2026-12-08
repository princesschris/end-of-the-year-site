// A letter is stored as JSON text in letters.content: { greeting, message, signature }.
// An empty letter is stored as an empty string.

export function parseLetter(content) {
  if (!content) return { greeting: '', message: '', signature: '' };
  try {
    const data = JSON.parse(content);
    if (data && typeof data === 'object') {
      return {
        greeting: String(data.greeting ?? ''),
        message: String(data.message ?? ''),
        signature: String(data.signature ?? ''),
      };
    }
  } catch {
    /* plain text from an older save */
  }
  return { greeting: '', message: content, signature: '' };
}

export function serializeLetter({ greeting, message, signature }) {
  if (!message.trim()) return '';
  return JSON.stringify({
    greeting: greeting.trim(),
    message: message.replace(/\s+$/, ''),
    signature: signature.trim(),
  });
}
