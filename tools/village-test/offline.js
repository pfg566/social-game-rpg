// A fresh profile on every open. No school account, stored options, or server writes.
const vbtStore = (() => {
  const memory = new Map([['gsd-q', 'medium']]);
  return {getItem: k => memory.get(k) ?? null,
    setItem: (k, v) => memory.set(k, String(v)), removeItem: k => memory.delete(k)};
})();

// Keep original glTF paths until THREE has resolved their relative buffers and textures.
const vbtURL = (() => {
  const assets = /* ASSET_MAP */ null;
  const urls = new Map();
  return url => {
    if (/^(blob:|data:)/.test(url)) return url;
    const key = new URL(url, 'https://offline.invalid/').pathname.slice(1);
    if (urls.has(key)) return urls.get(key);
    if (!Object.hasOwn(assets, key)) throw new Error('모델 파일 누락 · ' + key);
    const [type, encoded] = assets[key];
    const data = atob(encoded);
    const bytes = new Uint8Array(data.length);
    for (let i=0; i<data.length; i++) bytes[i] = data.charCodeAt(i);
    const result = URL.createObjectURL(new Blob([bytes], {type}));
    urls.set(key, result);
    delete assets[key];
    return result;
  };
})();
THREE.DefaultLoadingManager.setURLModifier(vbtURL);
