// Revalidate deployment metadata, including when an installed web app resumes.
// Never reload an in-progress exercise without an explicit button press.
const currentVersion = '__MY_STUDY_BUILD_VERSION__';
const endpoint = new URL('../version.json', import.meta.url);
const control = document.querySelector('#app-update-check');
const status = document.querySelector('#app-update-status');
let checking = false, lastCheck = 0, availableVersion = null;
let banner;

function applyUpdate() {
  if (!availableVersion) return;
  const url = new URL(location.href);
  url.searchParams.set('_app', availableVersion);
  // A new HTML URL bypasses the old document cache while preserving the route.
  // Device keys and personal settings stay in their existing browser stores.
  location.replace(url.href);
}

function announce(version) {
  availableVersion = version;
  if (status) status.textContent = '새 버전이 있습니다. 업데이트 적용을 눌러 주세요.';
  if (control) control.textContent = '업데이트 적용';
  if (banner) return;
  banner = document.createElement('aside');
  banner.className = 'app-update-banner';
  banner.setAttribute('role', 'status');
  const text = document.createElement('span'); text.textContent = '새 버전이 있습니다.';
  const button = document.createElement('button'); button.type = 'button';
  button.className = 'settings-action primary'; button.textContent = '업데이트';
  button.addEventListener('click', applyUpdate);
  banner.append(text, button); document.body.append(banner);
}

async function check(manual = false) {
  if (!/^[a-f0-9]{16}$/.test(currentVersion) || checking ||
      (!manual && Date.now() - lastCheck < 15000)) return;
  checking = true; lastCheck = Date.now();
  if (manual && status) status.textContent = '앱 업데이트를 확인하는 중입니다…';
  if (control) control.disabled = true;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const url = new URL(endpoint);
    url.searchParams.set('_check', String(Date.now()));
    const response = await fetch(url, {cache:'no-store', signal:controller.signal});
    if (!response.ok) throw new Error('Version unavailable');
    const {version} = await response.json();
    if (typeof version !== 'string' || !/^[a-f0-9]{16}$/.test(version)) throw new Error('Invalid version');
    if (version !== currentVersion) announce(version);
    else {
      availableVersion = null; banner?.remove(); banner = null;
      if (control) control.textContent = '앱 업데이트 확인';
      if (manual && status) status.textContent = '최신 버전입니다.';
    }
  } catch {
    if (manual && status) status.textContent = '업데이트를 확인하지 못했습니다. 연결 후 다시 시도해 주세요.';
  } finally {
    clearTimeout(timeout);
    checking = false;
    if (control) control.disabled = false;
  }
}

control?.addEventListener('click', () => availableVersion ? applyUpdate() : check(true));
window.addEventListener('pageshow', () => check());
window.addEventListener('focus', () => check());
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
check();
