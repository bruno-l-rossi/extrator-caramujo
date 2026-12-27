// Peças compartilhadas entre o popup, o service worker e a página de opções.

export const SERVIDOR = 'http://127.0.0.1:8765';
// Tem que ser igual ao BUILD do servidor (tests/test_servidor.py confere).
export const BUILD_ESPERADO = '2026-12-27.7';
export const ATIVOS = ['preparando', 'atualizando', 'baixando', 'convertendo'];
export const CMD_INSTALAR =
  'bash "/Users/bruno-l-rossi/Documents/Claude Cowork/OUTPUTS/caramujo/extrator-caramujo/servidor/instalar.sh"';

// Mesma lista do servidor (SITES em servidor_caramujo.py). O teste confere se concordam.
// [site, rótulo, host sem www, host canônico, caminho]. O grupo 1 é o ID.
const SITES = [
  ['instagram', 'Instagram', 'instagram.com', 'www.instagram.com', /^\/(?:[\w.]+\/)?(?:p|reels?|tv)\/(?!audio\/)([\w-]+)/],
  ['tiktok', 'TikTok', 'tiktok.com', 'www.tiktok.com', /^\/@[\w.-]+\/video\/(\d+)/],
  ['tiktok', 'TikTok', 'tiktok.com', 'www.tiktok.com', /^\/t\/(\w+)/],
  ['tiktok', 'TikTok', 'vm.tiktok.com', 'vm.tiktok.com', /^\/(\w+)/],
  ['tiktok', 'TikTok', 'vt.tiktok.com', 'vt.tiktok.com', /^\/(\w+)/],
  ['x', 'X', 'x.com', 'x.com', /^\/\w+\/status\/(\d+)/],
  ['x', 'X', 'twitter.com', 'x.com', /^\/\w+\/status\/(\d+)/],
  ['soundcloud', 'SoundCloud', 'soundcloud.com', 'soundcloud.com',
    /^\/(?!(?:discover|search|you|stream|upload|charts|stations|pages|settings|messages|notifications|people)\/)([\w-]+\/(?!(?:sets|tracks|albums|reposts|likes|popular-tracks|comments|followers|following)\/?$)[\w-]+(?:\/s-\w+)?)\/?$/],
  ['vimeo', 'Vimeo', 'vimeo.com', 'vimeo.com', /^\/(?:channels\/[\w-]+\/|groups\/[\w-]+\/videos\/)?(\d+(?:\/[0-9a-f]{8,})?)/],
  ['facebook', 'Facebook', 'facebook.com', 'www.facebook.com', /^\/reel\/(\d+)/],
  ['facebook', 'Facebook', 'facebook.com', 'www.facebook.com', /^\/[\w.-]+\/videos\/(?:[\w.-]+\/)?(\d+)/],
  ['twitch', 'Twitch', 'twitch.tv', 'www.twitch.tv', /^\/videos\/(\d+)/],
  ['twitch', 'Twitch', 'twitch.tv', 'www.twitch.tv', /^\/\w+\/clip\/([\w-]+)/],
  ['twitch', 'Twitch', 'clips.twitch.tv', 'clips.twitch.tv', /^\/([\w-]+)/],
  ['reddit', 'Reddit', 'reddit.com', 'www.reddit.com', /^\/(?:r|user)\/[\w-]+\/comments\/(\w+)/]
];
export const SO_AUDIO = ['soundcloud'];

// {site, rotulo, id, url limpa} ou null.
export function lerLink(url) {
  if (!url || url.length > 2000) return null;
  const yt = idDoVideo(url);
  if (yt) return { site: 'youtube', rotulo: 'YouTube', id: yt, url: 'https://www.youtube.com/watch?v=' + yt };
  let u;
  try { u = new URL(url); } catch { return null; }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
  const host = u.hostname.replace(/^(www|m|mobile|old|web)\./, '');
  if (host === 'facebook.com' && /^\/watch\/?$/.test(u.pathname)) {
    const v = u.searchParams.get('v') || '';
    if (/^\d+$/.test(v)) {
      return { site: 'facebook', rotulo: 'Facebook', id: 'facebook:' + v, url: 'https://www.facebook.com/watch/?v=' + v };
    }
  }
  for (const [site, rotulo, h, canonico, rx] of SITES) {
    const m = h === host ? u.pathname.match(rx) : null;
    if (!m) continue;
    const resto = u.pathname.slice(m[0].length);
    if (resto === '' || resto[0] === '/' || m[0].endsWith('/')) {
      return { site, rotulo, id: site + ':' + m[1], url: 'https://' + canonico + m[0] };
    }
  }
  return null;
}

// Aceita watch, shorts, live, embed e youtu.be. Devolve o ID de 11 caracteres ou null.
export function idDoVideo(url) {
  try {
    const u = new URL(url);
    let id = null;
    if (u.hostname === 'youtu.be') id = u.pathname.slice(1, 12);
    else if (u.hostname === 'youtube.com' || u.hostname.endsWith('.youtube.com')) {
      if (u.pathname === '/watch') id = u.searchParams.get('v');
      else {
        const m = u.pathname.match(/^\/(shorts|live|embed)\/([\w-]{11})/);
        if (m) id = m[2];
      }
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

// Tira lista, índice, tempo e rastreio: sobra só o endereço do vídeo.
export function urlLimpa(url) {
  const l = lerLink(url);
  return l ? l.url : null;
}

export function limparTitulo(t) {
  return (t || '').replace(/^\(\d+\)\s*/, '').replace(/ - YouTube( Music)?$/, '').trim();
}

// null = o servidor não respondeu. Resposta com erro HTTP volta como {ok:false, ...}.
export async function pegar(rota, ms = 2500) {
  try {
    const r = await fetch(SERVIDOR + rota, { signal: AbortSignal.timeout(ms) });
    const dados = await r.json().catch(() => null);
    if (!r.ok) return Object.assign({ ok: false, http: r.status }, dados || {});
    return dados;
  } catch {
    return null;
  }
}

// null = o servidor não respondeu. Senão {ok, status, dados}.
export async function enviar(rota, corpo = {}, ms = 8000) {
  try {
    const r = await fetch(SERVIDOR + rota, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(ms)
    });
    const dados = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, dados };
  } catch {
    return null;
  }
}

export function fmtVelocidade(bps) {
  if (!bps || bps <= 0) return '';
  if (bps >= 1048576) return (bps / 1048576).toFixed(1).replace('.', ',') + ' MB/s';
  return Math.round(bps / 1024) + ' KB/s';
}

export function fmtTamanho(bytes) {
  if (!bytes || bytes <= 0) return '';
  const mb = bytes / 1048576;
  if (mb >= 1024) return (mb / 1024).toFixed(1).replace('.', ',') + ' GB';
  if (mb >= 10) return Math.round(mb) + ' MB';
  return Math.max(0.1, mb).toFixed(1).replace('.', ',') + ' MB';
}

export function fmtTempo(seg) {
  if (seg == null || !isFinite(seg)) return '';
  seg = Math.round(seg);
  const h = Math.floor(seg / 3600);
  const m = Math.floor((seg % 3600) / 60);
  const s = String(seg % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}
