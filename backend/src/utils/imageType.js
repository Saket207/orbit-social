// Works out the real image type from the first bytes of the file.
// The type sent by the browser can be faked, so it is not trusted.
export function detectImageType(buffer) {
  const hex = buffer.subarray(0, 4).toString('hex');
  if (hex.startsWith('ffd8ff')) return 'image/jpeg';
  if (hex === '89504e47') return 'image/png';
  if (hex === '47494638') return 'image/gif';
  const isWebp =
    buffer.toString('latin1', 0, 4) === 'RIFF' && buffer.toString('latin1', 8, 12) === 'WEBP';
  return isWebp ? 'image/webp' : null;
}
