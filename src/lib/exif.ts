export function stripJpegExif(buffer: Buffer) {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) return buffer;
  const out: number[] = [0xff, 0xd8];
  let i = 2;
  while (i < buffer.length - 1) {
    if (buffer[i] !== 0xff) {
      out.push(...buffer.subarray(i));
      break;
    }
    const marker = buffer[i + 1];
    if (marker === 0xda) {
      out.push(...buffer.subarray(i));
      break;
    }
    if (marker === 0xd9) {
      out.push(0xff, 0xd9);
      break;
    }
    const size = (buffer[i + 2] << 8) + buffer[i + 3];
    const isApp1 = marker === 0xe1;
    if (!isApp1) {
      out.push(...buffer.subarray(i, i + 2 + size));
    }
    i += 2 + size;
  }
  return Buffer.from(out);
}
