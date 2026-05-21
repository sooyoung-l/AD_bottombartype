const phoneFrame       = document.getElementById('phoneFrame');
const adWrapper        = document.getElementById('adWrapper');
const adSet            = document.getElementById('adSet');
const closeBtn         = document.getElementById('closeBtn');
const videoSet         = document.getElementById('videoSet');
const adVideo          = document.getElementById('adVideo');
const dim              = document.getElementById('dim');
const seekbarPlay      = document.getElementById('seekbarPlay');
const videoShadow      = document.getElementById('videoShadow');
const videoSeekbar     = document.getElementById('videoSeekbar');
const videoSeekbarPlay = document.getElementById('videoSeekbarPlay');
const videoCloseBtn    = document.getElementById('videoCloseBtn');
const bottomUi         = document.getElementById('bottomUi');
const soundBtn         = document.getElementById('soundBtn');

let isExpanded = false;
let seekInterval = null;
let expandSeekInterval = null;

/* ── 미니 seekbar ── */
adVideo.addEventListener('loadedmetadata', () => { startMiniSeek(); });
adVideo.addEventListener('canplay', () => {
  adVideo.play().catch(() => {});
  if (!seekInterval) startMiniSeek();
});

function startMiniSeek() {
  if (seekInterval) clearInterval(seekInterval);
  seekInterval = setInterval(() => {
    if (!adVideo.duration) return;
    seekbarPlay.style.width = (adVideo.currentTime / adVideo.duration * 100) + '%';
  }, 100);
}

/* ── 클릭 트리거 ── */
/* adWrapper 전체 클릭 → 확장 (close_btn은 stopPropagation으로 차단) */
adWrapper.addEventListener('click', () => { if (!isExpanded) expandVideo(); });
videoSet.addEventListener('click',  () => { if (!isExpanded) expandVideo(); });

function expandVideo() {
  if (isExpanded) return;
  isExpanded = true;

  /* ① AD_set 텍스트·close_btn → 0.1s fade out */
  adSet.style.transition = 'opacity 0.1s ease';
  adSet.style.opacity = '0';
  closeBtn.style.transition = 'opacity 0.1s ease';
  closeBtn.style.opacity = '0';

  /* ② dim fade in */
  dim.style.transition = 'opacity 0.3s cubic-bezier(0.2,0,0.2,1)';
  dim.style.opacity = '1';
  dim.style.pointerEvents = 'auto';

  /* ③ Hero: video_set을 phone-frame으로 reparent하여 z-index 독립 확보 */
  const frameRect  = phoneFrame.getBoundingClientRect();
  const videoRect  = videoSet.getBoundingClientRect();
  const startLeft  = videoRect.left - frameRect.left;
  const startTop   = videoRect.top  - frameRect.top;
  const startW     = videoRect.width;
  const startH     = videoRect.height;

  /* phone-frame 자식으로 이동 — 좌표 기준이 phone-frame이 됨 */
  phoneFrame.appendChild(videoSet);

  /* transition 끄고 현재 위치로 고정 */
  videoSet.style.transition   = 'none';
  videoSet.style.position     = 'absolute';
  videoSet.style.right        = 'auto';
  videoSet.style.left         = startLeft + 'px';
  videoSet.style.top          = startTop  + 'px';
  videoSet.style.width        = startW    + 'px';
  videoSet.style.height       = startH    + 'px';
  videoSet.style.borderRadius = '8px';
  videoSet.style.zIndex       = '115';

  /* 다음 프레임에 목표 위치로 트랜지션 — 좌우 16px 여백, 중앙 배치 */
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const easing = 'cubic-bezier(0.2,0,0.2,1)';
      videoSet.style.transition =
        `left .3s ${easing}, top .3s ${easing}, width .3s ${easing}, height .3s ${easing}, border-radius .3s ${easing}`;
      videoSet.style.left         = '16px';
      videoSet.style.top          = '102px';
      videoSet.style.width        = '343px';
      videoSet.style.height       = '610px';
      videoSet.style.borderRadius = '10px';
    });
  });

  /* ④ 영상 이어 재생 */
  adVideo.loop = false;
  adVideo.play().catch(() => {});

  /* ⑤ expansion 시작과 동시에 seekbar·shadow는 바로 표시 */
  videoSeekbar.style.opacity = '1';
  videoShadow.style.opacity  = '1';
  clearInterval(seekInterval);
  startExpandSeek();

  /* 트랜지션 완료 후(0.3s) close·bottom-ui 등장 */
  setTimeout(() => {
    videoCloseBtn.style.opacity       = '1';
    videoCloseBtn.style.pointerEvents = 'auto';
    bottomUi.classList.add('visible');
    soundBtn.classList.add('visible');
  }, 300);
}

function startExpandSeek() {
  if (expandSeekInterval) clearInterval(expandSeekInterval);
  expandSeekInterval = setInterval(() => {
    if (!adVideo.duration) return;
    const pct = (adVideo.currentTime / adVideo.duration * 100) + '%';
    videoSeekbarPlay.style.width = pct;
    seekbarPlay.style.width      = pct;
  }, 100);
}

/* ── collapse ── */
videoCloseBtn.addEventListener('click', (e) => { e.stopPropagation(); collapseVideo(); });

function collapseVideo() {
  if (!isExpanded) return;
  isExpanded = false;

  clearInterval(expandSeekInterval);

  /* is-closing 클래스로 adWrapper 애니메이션 즉시 억제 */
  phoneFrame.classList.add('is-closing');

  /* 풀스크린 요소 페이드 아웃 */
  const fadeT = 'opacity 0.1s ease';
  videoSet.style.transition         = fadeT;
  videoSet.style.opacity            = '0';
  dim.style.transition              = fadeT;
  dim.style.opacity                 = '0';
  dim.style.pointerEvents           = 'none';
  bottomUi.style.transition         = fadeT;
  bottomUi.classList.remove('visible');
  soundBtn.style.transition         = fadeT;
  soundBtn.classList.remove('visible');
  videoShadow.style.opacity         = '0';
  videoSeekbar.style.opacity        = '0';
  videoCloseBtn.style.opacity       = '0';
  videoCloseBtn.style.pointerEvents = 'none';

  /* 페이드 완료 후 display:none으로 완전 제거 — reparent 없음 */
  setTimeout(() => {
    adWrapper.style.display = 'none';
    videoSet.style.display  = 'none';
    phoneFrame.classList.remove('is-closing');
  }, 150);
}

/* ── 어포던스 close_btn ── */
closeBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  adWrapper.style.transition = 'opacity 0.3s ease';
  adWrapper.style.opacity    = '0';
  setTimeout(() => { adWrapper.style.display = 'none'; }, 300);
});

/* ── 영상 끝 처리 ── */
adVideo.addEventListener('ended', () => {
  if (isExpanded) {
    adVideo.currentTime = 0;
    adVideo.play().catch(() => {});
  }
});
