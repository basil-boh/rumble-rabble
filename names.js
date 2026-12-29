// Player names are seen by strangers, so rude ones become "Player".
const ANYWHERE = ['fuck', 'shit', 'cunt', 'nigg', 'fagg', 'bitch', 'whore', 'penis', 'vagina', 'pussy', 'hitler', 'nazi', 'rapist', 'asshole', 'dickhead', 'wank', 'retard', 'kkk', 'porn', 'tranny', 'bastard'];
const WHOLE = ['ass', 'arse', 'cock', 'dick', 'cum', 'fag', 'rape', 'slut', 'tit', 'tits', 'anal', 'sex', 'twat', 'spic', 'kike', 'chink', 'coon', 'paki', 'niga', 'niger', 'nigar']; // fine inside other words, such as Cassie
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's', '!': 'i', '|': 'i' };
export function cleanName(raw) {
  const name = [...String(raw ?? '').normalize('NFKC').replace(/[\p{C}\p{Zl}\p{Zp}#]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 12).join('').trim(); if (!name) return 'Player';
  const plain = [...name.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')].map((c) => LEET[c] ?? c).join(''), letters = plain.replace(/[^a-z]/g, ''), single = letters.replace(/(.)\1+/g, '$1');
  const rude = ANYWHERE.some((w) => letters.includes(w) || single.includes(w.replace(/(.)\1+/g, '$1')) && w.length > 4) || WHOLE.some((w) => letters === w || single === w || plain.split(/[^a-z]+/).includes(w)) || /f+u+c+k+|s+h+i+t+/.test(letters);
  return rude ? 'Player' : name;
}
