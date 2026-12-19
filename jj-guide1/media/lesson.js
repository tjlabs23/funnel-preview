// GitHub transport splits the original fast-start MP4 into ordered binary parts.
// Keep one object URL so revisiting the welcome doesn't download the video twice.
const attachLesson = (() => {
  const sizes = [3000000, 3000000, 3000000, 3000000, 3000000, 3000000, 549744];
  const total = sizes.reduce((a, b) => a + b);
  let source, pending, current, received = 0;

  function progress() {
    if (!current?.isConnected) return;
    current.textContent = 'Loading lesson… ' + Math.floor(100 * received / total) + '%';
  }

  async function load() {
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), 120000);
    received = 0;
    progress();
    try {
      const parts = await Promise.all(sizes.map(async (expected, i) => {
        const response = await fetch('media/guide1-1fca38b4-' + i + '.bin', {signal: abort.signal});
        if (!response.ok) throw Error('Lesson unavailable');
        const bytes = await response.arrayBuffer();
        if (bytes.byteLength !== expected) throw Error('Incomplete video');
        received += bytes.byteLength;
        progress();
        return bytes;
      }));
      const file = new Blob(parts, {type: 'video/mp4'});
      source = URL.createObjectURL(file);
      return source;
    } finally {
      clearTimeout(timeout);
      abort.abort();
      pending = null;
    }
  }

  return async function attach(video) {
    const notice = video.nextElementSibling;
    current = notice;
    video.addEventListener('error', () => {
      if (!video.isConnected) return;
      notice.hidden = false;
      notice.textContent = 'Video couldn’t play. ';
      const open = document.createElement('a');
      open.href = source;
      open.textContent = 'Open video';
      open.style.color = 'white';
      notice.append(open);
    }, {once:true});
    try {
      progress();
      const path = source || await (pending ??= load());
      if (!video.isConnected) return;
      video.src = path;
      video.controls = true;
      notice.hidden = true;
    } catch {
      if (!video.isConnected) return;
      notice.textContent = '';
      const retry = document.createElement('button');
      retry.className = 'secondary';
      retry.textContent = 'Reload lesson';
      retry.onclick = () => attach(video);
      notice.append(retry);
    }
  };
})();
