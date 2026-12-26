// "Rainy day #Chai #monsoon" gives ['chai', 'monsoon']. Works in any alphabet.
export function findTags(text) {
  const found = text.matchAll(/(?<![\p{L}\p{M}\p{N}_&/])#([\p{L}\p{M}\p{N}_]{2,30})/gu);
  return [...new Set([...found].map((match) => match[1].toLowerCase()))].slice(0, 10);
}

// So that a search for "c++" looks for those characters and is not read as a pattern.
export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
