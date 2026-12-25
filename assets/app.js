/* Get the app: offer the real install button where the phone has one, clear steps where it does not. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) { $('haveApp').hidden = false; $('ways').hidden = true; return; }
  if (/Instagram|FBAN|FBAV|Telegram|TikTok|musical_ly/.test(ua)) $('inApp').hidden = false;
  if (ios || android) document.querySelector('[data-os=' + (ios ? 'android' : 'ios') + ']').hidden = true;
  let ask; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; $('installApp').hidden = false; });
  $('installApp').addEventListener('click', async () => { if (!ask) return; ask.prompt(); const r = await ask.userChoice; if (r.outcome === 'accepted') $('installApp').hidden = true; ask = null; });
})();
