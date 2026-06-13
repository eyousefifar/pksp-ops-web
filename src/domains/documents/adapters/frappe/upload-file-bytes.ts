const legacySingleByteMap = new Map<number, number>([
  [0x20ac, 0x80],
  [0x201a, 0x82],
  [0x0192, 0x83],
  [0x201e, 0x84],
  [0x2026, 0x85],
  [0x2020, 0x86],
  [0x2021, 0x87],
  [0x02c6, 0x88],
  [0x2030, 0x89],
  [0x0160, 0x8a],
  [0x2039, 0x8b],
  [0x0152, 0x8c],
  [0x017d, 0x8e],
  [0x2018, 0x91],
  [0x2019, 0x92],
  [0x201c, 0x93],
  [0x201d, 0x94],
  [0x2022, 0x95],
  [0x2013, 0x96],
  [0x2014, 0x97],
  [0x02dc, 0x98],
  [0x2122, 0x99],
  [0x0161, 0x9a],
  [0x203a, 0x9b],
  [0x0153, 0x9c],
  [0x017e, 0x9e],
  [0x0178, 0x9f],
]);

export async function toFrappeUploadBlob(file: File) {
  return new Blob([await readFrappeUploadBytes(file)], { type: file.type || "application/octet-stream" });
}

export async function readFrappeUploadBytes(file: File) {
  const raw = new Uint8Array(await readRawFileBytes(file));
  return toPlainArrayBuffer(repairTextifiedBinary(raw));
}

function toPlainArrayBuffer(bytes: Uint8Array) {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

async function readRawFileBytes(file: File) {
  if (typeof file.arrayBuffer === "function") {
    return file.arrayBuffer();
  }

  return new Response(file).arrayBuffer();
}

function repairTextifiedBinary(raw: Uint8Array) {
  if (hasKnownBinarySignature(raw)) {
    return raw;
  }

  const repaired = encodeLegacySingleByte(new TextDecoder().decode(raw));

  return repaired && hasKnownBinarySignature(repaired) ? repaired : raw;
}

function encodeLegacySingleByte(value: string) {
  const bytes: number[] = [];

  for (const char of value) {
    const code = char.codePointAt(0);
    if (code === undefined) {
      continue;
    }

    if (code <= 0xff) {
      bytes.push(code);
      continue;
    }

    const mapped = legacySingleByteMap.get(code);
    if (mapped === undefined) {
      return null;
    }
    bytes.push(mapped);
  }

  return Uint8Array.from(bytes);
}

function hasKnownBinarySignature(bytes: Uint8Array) {
  return (
    startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) ||
    startsWith(bytes, [0xff, 0xd8, 0xff]) ||
    startsWith(bytes, [0x25, 0x50, 0x44, 0x46]) ||
    startsWith(bytes, [0x50, 0x4b, 0x03, 0x04])
  );
}

function startsWith(bytes: Uint8Array, signature: number[]) {
  return signature.every((byte, index) => bytes[index] === byte);
}
