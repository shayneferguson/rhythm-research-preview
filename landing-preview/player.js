"use strict";
const audio = document.querySelector('#audio');
const play = document.querySelector('#play');
const seek = document.querySelector('#seek');
const status = document.querySelector('#status');
let tracks = [], selected = -1;
const time = seconds => `${Math.floor((seconds || 0) / 60)}:${String(Math.floor((seconds || 0) % 60)).padStart(2, '0')}`;
function sync() {
  play.textContent = audio.paused ? '▶' : 'Ⅱ';
  play.setAttribute('aria-label', audio.paused ? 'Play preview' : 'Pause preview');
}
async function start() {
  try { await audio.play(); status.textContent = ''; }
  catch { status.textContent = 'Playback could not start. Please try again.'; sync(); }
}
function select(index) {
  audio.pause(); selected = index;
  audio.src = tracks[index].src;
  document.querySelector('#title').textContent = tracks[index].title;
  seek.value = 0; seek.disabled = true;
  document.querySelector('#elapsed').textContent = '0:00';
  document.querySelector('#duration').textContent = time(tracks[index].duration);
  document.querySelectorAll('#tracks button').forEach((button, i) => button.setAttribute('aria-current', String(i === index)));
  play.disabled = false; status.textContent = ''; sync();
}
play.addEventListener('click', () => audio.paused ? start() : audio.pause());
audio.addEventListener('play', sync); audio.addEventListener('pause', sync);
audio.addEventListener('ended', sync);
audio.addEventListener('loadedmetadata', () => {
  if (!Number.isFinite(audio.duration)) return;
  seek.max = audio.duration; seek.disabled = false;
  document.querySelector('#duration').textContent = time(audio.duration);
});
audio.addEventListener('timeupdate', () => { seek.value = audio.currentTime; document.querySelector('#elapsed').textContent = time(audio.currentTime); });
seek.addEventListener('input', () => { if (Number.isFinite(audio.duration)) audio.currentTime = Number(seek.value); });
audio.addEventListener('error', () => { status.textContent = 'This preview is unavailable. Please try another selection.'; sync(); });
fetch('previews.json').then(response => { if (!response.ok) throw Error(); return response.json(); }).then(data => {
  tracks = data.filter(track => typeof track.title === 'string' && /^previews\/[a-z0-9-]+\.mp3$/.test(track.src) && track.duration > 0 && track.duration <= 35);
  tracks.forEach((track, index) => {
    const li = document.createElement('li'), button = document.createElement('button');
    const title = document.createElement('span'), length = document.createElement('span');
    title.textContent = track.title; length.textContent = time(track.duration);
    button.append(title, length); button.addEventListener('click', () => { if (selected !== index) select(index); start(); });
    li.append(button); document.querySelector('#tracks').append(li);
  });
  if (tracks.length) { document.querySelector('main').classList.add('has-tracks'); document.querySelector('.timeline').hidden = false; select(0); }
  for (const [id, offset] of [['previous', -1], ['next', 1]]) { const button = document.getElementById(id); button.disabled = tracks.length < 2; button.addEventListener('click', () => { select((selected + offset + tracks.length) % tracks.length); start(); }); }
}).catch(() => { status.textContent = 'Previews are temporarily unavailable.'; });
