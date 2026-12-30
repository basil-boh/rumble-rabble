// Player names are seen by strangers, so rude ones become "Player".
const ANYWHERE = ['fuck', 'shit', 'cunt', 'nigg', 'fagg', 'bitch', 'whore', 'penis', 'vagina', 'pussy', 'hitler', 'nazi', 'rapist', 'asshole', 'dickhead', 'wank', 'retard', 'kkk', 'porn', 'tranny', 'bastard'];
const WHOLE = ['ass', 'arse', 'cock', 'dick', 'cum', 'fag', 'rape', 'slut', 'tit', 'tits', 'anal', 'sex', 'twat', 'spic', 'kike', 'chink', 'coon', 'paki', 'niga', 'niger', 'nigar']; // fine inside other words, such as Cassie
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's', '!': 'i', '|': 'i' };
function rude(text) {
  const plain = [...text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')].map((c) => LEET[c] ?? c).join(''), letters = plain.replace(/[^a-z]/g, ''), single = letters.replace(/(.)\1+/g, '$1');
  return ANYWHERE.some((w) => letters.includes(w) || single.includes(w.replace(/(.)\1+/g, '$1')) && w.length > 4) || WHOLE.some((w) => letters === w || single === w || plain.split(/[^a-z]+/).includes(w)) || /f+u+c+k+|s+h+i+t+/.test(letters);
}
// Chat between strangers: rude words, links, email addresses and phone numbers become stars.
export function cleanChat(raw) {
  const text = [...String(raw).normalize('NFKC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, 120).join('');
  const safe = text.replace(/\S+@\S+|https?:\S*|www\.\S+|\b[\w-]+(\.|\s?\(?dot\)?\s?)(com|net|org|gg|io|me|tv|xyz|app|link|ly|co)\b\S*/gi, '***').replace(/\+?\d[\d\s().-]{6,}\d/g, '***').split(' ').map((w) => (rude(w) ? '***' : w)).join(' ');
  return safe.replace(/(?:(?<=^|\s)\S[.,!?]*(?:\s|$)){3,}/g, (run) => (rude(run.replace(/\s/g, '')) ? '*** ' : run)).trim(); // l i k e  t h i s
}
export function cleanName(raw) {
  const name = [...String(raw ?? '').normalize('NFKC').replace(/[\p{C}\p{Zl}\p{Zp}#]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 12).join('').trim(); if (!name) return 'Player';
  return rude(name) ? 'Player' : name;
}
