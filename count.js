/* 곳간링크 방문 수 세기(외부 분석 도구 없음).
   넣는 법: <script src="https://gotganlink.com/count.js" data-app="앱이름" defer></script>
   보내는 것: 앱 이름, 종류(visit·return·use), 들어온 곳 분류, 우리 시험인지. 서버는 날짜별 합계만 남깁니다.
   보내지 않는 것: 기기 번호, 주소 전체, 검색어, 계정, 날짜. 손님 기기에는 마지막으로 연 날짜 하나만 둡니다.
   '추적 안 함'이나 GPC를 켠 브라우저에서는 보내지도 저장하지도 않습니다.
   저장 안 하는 방식: data-nostore="1" 을 붙이면 기기에 저장하지도, 저장된 값을 읽지도 않습니다(쿠키 포함).
     열 때 visit 한 번과 use만 보내고, 들어온 곳은 utm_source만, 시험은 주소의 ?nocount만 봅니다.
     니얼미는 이 파일의 지문(integrity)을 적어 두므로, 이 파일을 고치면 니얼미의 integrity와 ?v= 도 함께 바꿔야 합니다.
   우리 기기 표시: https://gotganlink.com/our.html  /  한 번만 시험으로: 주소에 ?nocount */
(function () {
  'use strict';
  if (window.gg && window.gg.use) return;
  var URL_ = 'https://klelhueyneigfkmankcn.supabase.co/rest/v1/rpc/gg_count';
  var KEY = 'sb_publishable_hhkxVSZ6nx06vwa-WFswoQ_6QlCIQ5w'; // 공개용 키(다른 앱 화면에도 있는 값)
  var APPS = ['home', 'radar', 'bid', 'jiwon', 'data', 'note', 'study', 'asset', 'near'];
  var USE_MAX = 30, used = 0; // 화면을 한 번 열어 둔 동안 보내는 '사용' 상한(기기에 적지 않음)
  var me = document.currentScript, app = me && me.getAttribute('data-app');
  var nostore = !!me && me.getAttribute('data-nostore') === '1';
  var gg = window.gg = { use: function () {}, isOur: function () { return false; } };
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true) return;
  if (APPS.indexOf(app) < 0) return;
  // 실제 주소에서만 셉니다(개발용 localhost·미리보기 제외). 앱 안에 담긴 화면은 data-native="1"
  if (!/(^|\.)gotganlink\.com$/.test(location.hostname) && me.getAttribute('data-native') !== '1') return;
  var ua = navigator.userAgent || '';
  if (/bot\b|bot\/|crawl|spider|slurp|yeti|daum\/|facebookexternalhit|kakaotalk-scrap|embedly|preview|lighthouse|uptime|monitor/i.test(ua)) return;

  function get(s, k) { try { return window[s].getItem(k); } catch (e) { return null; } }
  function set(s, k, v) { try { window[s].setItem(k, v); return true; } catch (e) { return false; } }
  function day() { return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); }

  /* 우리 기기: 쿠키 gg_our(1=우리, 0=해제)를 이 앱에도 적어 둡니다.
     아이폰은 이런 쿠키를 7일 뒤 지우므로, 열 때마다 기한을 늘립니다. */
  function our() {
    var m = /(?:^|;\s*)gg_our=([01])/.exec(document.cookie || '');
    if (m) {
      set('localStorage', 'gg_our', m[1]);
      if (m[1] === '1') { try { document.cookie = 'gg_our=1; domain=.gotganlink.com; path=/; max-age=34560000; secure; samesite=lax'; } catch (e) {} }
      return m[1] === '1';
    }
    return get('localStorage', 'gg_our') === '1';
  }
  if (!nostore && /[?&]nocount\b/.test(location.search)) set('sessionStorage', 'gg_nocount', '1');
  var once = /[?&]nocount\b/.test(location.search);
  function test() { if (nostore) return once; return !!(navigator.webdriver || /HeadlessChrome/.test(ua) || once || get('sessionStorage', 'gg_nocount') || our()); }

  function name(s) {
    s = (s || '').toLowerCase();
    if (/(^|[^a-z])(youtube|youtu|yt)([^a-z]|$)/.test(s)) return 'youtube';
    if (/(^|[^a-z])threads([^a-z]|$)/.test(s)) return 'threads';
    if (/(^|[^a-z])(facebook|fb)([^a-z]|$)/.test(s)) return 'facebook';
    return '';
  }
  function src() {
    var u = '', h = '';
    try { u = new URLSearchParams(location.search).get('utm_source') || ''; } catch (e) {}
    if (u) return name(u) || (/^(google|naver|daum|bing)$/i.test(u) ? 'search' : /^(home|gotganlink)$/i.test(u) ? 'home' : 'other');
    if (nostore) return 'direct';
    var r = document.referrer || '';
    if (!r) return 'direct';
    var a = /^android-app:\/\/([^\/]+)/.exec(r);
    if (a) return /^(kr\.gotganlink|com\.sanjifresh)\./.test(a[1]) ? 'direct' : /googlequicksearchbox|nhn\.android\.search/.test(a[1]) ? 'search' : name(a[1]) || (/com\.facebook\./.test(a[1]) ? 'facebook' : 'other');
    try { h = new URL(r).hostname.toLowerCase(); } catch (e) { return 'other'; }
    if (h === location.hostname) return 'direct';
    if (/^(www\.)?gotganlink\.com$/.test(h)) return 'home';
    if (/(^|\.)google\.[a-z.]+$|^(m\.)?search\.naver\.com$|^(www\.|m\.)?naver\.com$|(^|\.)search\.daum\.net$|(^|\.)(bing|duckduckgo)\.com$|(^|\.)search\.yahoo\.[a-z.]+$/.test(h) && !/^(mail|docs|drive|accounts)\./.test(h)) return 'search';
    if (/(^|\.)threads\.(net|com)$/.test(h)) return 'threads';
    if (/(^|\.)(facebook\.com|fb\.me|fb\.com)$/.test(h)) return 'facebook';
    if (/(^|\.)(youtube\.com|youtu\.be)$/.test(h)) return 'youtube';
    return 'other';
  }
  var from = src();

  function send(kind) {
    try {
      fetch(URL_, {
        method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/json', apikey: KEY },
        body: JSON.stringify({ p_app: app, p_kind: kind, p_src: from, p_test: test() })
      }).catch(function () {});
    } catch (e) {}
  }
  function visit() {
    var d = day(), k = 'gg_day_' + app, last = get('localStorage', k);
    if (last === d) return;
    if (!set('localStorage', k, d)) return; // 저장이 막힌 브라우저는 열 때마다 세게 되므로 세지 않음
    send('visit');
    if (last) send('return');
  }
  if (!nostore) gg.isOur = our;
  gg.use = function () {
    if (used++ < USE_MAX) send('use');
  };
  var sel = me.getAttribute('data-use');
  if (sel) document.addEventListener('click', function (e) {
    try { if (e.target.closest && e.target.closest(sel)) gg.use(); } catch (x) {}
  }, true);
  if (nostore) { send('visit'); return; } // 한 화면에서 한 번, 저장 없음
  // 화면을 닫지 않고 다음 날 다시 볼 때도 셉니다
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') visit(); });
  if (window.requestIdleCallback) requestIdleCallback(visit, { timeout: 3000 }); else setTimeout(visit, 300);
})();
