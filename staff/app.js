const $ = id => document.getElementById(id), APP = self.APP;
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
const inApp = /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent);
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const canPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
let prompt = null, reg = null, sub = null;
const say = m => { $('msg').textContent = m; $('msg').hidden = !m; };
// 두 앱이 같은 주소의 저장 공간을 함께 쓰므로 이름을 나눕니다.
const LINK = 'linked-staff', same = () => sub && localStorage.getItem(LINK) === sub.endpoint;

function draw() {
  const inst = installed(), step = (id, done, text, action) => { $(id).className = done ? 'step done' : 'step'; $(id + 'State').textContent = !done ? '' : id === 's3' ? '앱에서 확인' : '완료'; $(id + 'Text').innerHTML = text; const b = $(id + 'Go'); b.hidden = !action; if (action) b.textContent = action; };
  $('open').hidden = !APP.url;
  step('s1', inst, inst ? '홈 화면에서 열었습니다.' : inApp ? '메신저 안에서는 설치할 수 없습니다. 오른쪽 메뉴에서 <b>다른 브라우저로 열기</b>를 눌러 주세요.' : iOS ? '사파리 아래쪽의 <b>공유 버튼</b>을 누르고 <b>홈 화면에 추가</b>를 고르세요. 그다음 홈 화면의 아이콘으로 다시 열어 주세요.' : prompt ? '버튼을 누르면 홈 화면에 아이콘이 생깁니다.' : '크롬 오른쪽 위 <b>점 3개 메뉴</b>에서 <b>홈 화면에 추가</b>를 고르세요. 이미 설치했다면 홈 화면의 아이콘으로 열어 주세요.', !inst && prompt ? '홈 화면에 설치' : '');
  if (!APP.key) { $('s2').hidden = $('s3').hidden = true; $('mail').hidden = false; return; }
  const ready = iOS ? inst && canPush() : canPush(), denied = ready && Notification.permission === 'denied';
  step('s2', !!sub, sub ? '이 휴대전화에서 알림이 켜져 있습니다.' : denied ? '알림이 차단되어 있습니다. 휴대전화 설정에서 이 앱이나 크롬의 알림을 허용한 뒤 다시 열어 주세요.' : ready ? '버튼을 누르고 <b>허용</b>을 고르세요.' : iOS ? '먼저 홈 화면에 추가한 뒤 그 아이콘으로 열어야 합니다. iOS 16.4 이상이 필요합니다.' : '이 브라우저는 알림을 지원하지 않습니다. 크롬에서 열어 주세요.', ready && !sub && !denied ? '알림 켜기' : '');
  step('s3', same(), same() ? '앱에서 <b>알림 연결하기</b>까지 눌렀다면 끝났습니다. 앱의 종 모양 버튼에서 연결된 휴대전화 수를 확인하고 시험 알림을 보내 보세요. 연결되어 있지 않으면 아래의 <b>다시 연결하기</b>를 누르세요.' : sub ? '앱이 열리면 <b>알림 연결하기</b>를 누르세요. 학교 계정(goedu.kr)으로 로그인해야 합니다.' : '알림을 켠 다음에 할 수 있습니다.', sub && !same() ? '앱과 연결하기' : '');
  $('off').hidden = !sub; $('again').hidden = !same();
}
const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; draw(); });
addEventListener('appinstalled', () => { prompt = null; say('설치했습니다. 홈 화면의 아이콘으로 열어 주세요.'); draw(); });
$('open').onclick = () => { location.href = APP.url; };
$('s1Go').onclick = async () => { if (!prompt) return; prompt.prompt(); await prompt.userChoice; prompt = null; draw(); };
$('s2Go').onclick = async () => {
  say('');
  try {
    if (await Notification.requestPermission() !== 'granted') { draw(); return say('알림을 허용하지 않아 켜지 못했습니다.'); }
    await navigator.serviceWorker.ready;
    sub = await reg.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:bytes(APP.key) });
  } catch (err) { say('알림을 켜지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요. (' + err.name + ')'); }
  draw();
};
$('s3Go').onclick = () => { localStorage.setItem(LINK, sub.endpoint); location.href = APP.url + '#push=' + encodeURIComponent(sub.endpoint); };
$('off').onclick = async () => { await sub.unsubscribe(); sub = null; localStorage.removeItem(LINK); draw(); say('이 휴대전화의 알림을 껐습니다.'); };
$('again').onclick = () => { localStorage.removeItem(LINK); draw(); };
(async () => {
  draw();
  if ('serviceWorker' in navigator) try { reg = await navigator.serviceWorker.register('sw.js'); if (canPush()) sub = await reg.pushManager.getSubscription(); } catch (err) { say('설치 준비를 마치지 못했습니다. 새로고침해 주세요.'); }
  draw();
  // 준비를 마친 안드로이드에서는 아이콘이나 알림을 누르면 바로 앱을 엽니다.
  if (!iOS && installed() && APP.url && (same() || !APP.key) && !sessionStorage.getItem('opened')) { sessionStorage.setItem('opened', 1); location.href = APP.url; }
})();
