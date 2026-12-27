export function download(filename: string, type: string, content: string) {
  // The byte order mark makes Excel read accented characters in a CSV correctly.
  const parts = type === 'text/csv' ? ['\uFEFF', content] : [content];
  const url = URL.createObjectURL(new Blob(parts, { type: `${type};charset=utf-8` }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  // Some browsers have not started reading the file by the time this function returns.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const datedFilename = (name: string, extension: string) =>
  `${name}-${new Date().toISOString().slice(0, 10)}.${extension}`;
