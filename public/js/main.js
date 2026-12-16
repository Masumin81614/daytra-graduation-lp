// =========================================
// サイトの動き（素のJavaScript＋GSAP＋Swiper）
// 機能ごとに関数を作り、いちばん下でまとめて動かす
// =========================================

// 動きを減らす設定かどうか（true ならアニメーションをしない）
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// スマホのメニューを開く・閉じる（ボタン・メニューのリンク・Escキー・PC幅への切りかえで閉じる）
function initHeaderMenu() {
  const header = document.querySelector('.js-header');
  const toggle = document.querySelector('.js-menu-toggle');
  if (!header || !toggle) return;

  const pcQuery = window.matchMedia('(min-width: 1024px)');

  const setOpen = (isOpen) => {
    header.classList.toggle('is-open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'メニューを閉じる' : 'メニューを開く');
    document.body.style.overflow = isOpen ? 'hidden' : ''; // 開いているあいだは後ろの画面をスクロールさせない
  };

  toggle.addEventListener('click', () => {
    setOpen(!header.classList.contains('is-open'));
  });

  header.querySelectorAll('.l-header__menu a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  pcQuery.addEventListener('change', (event) => {
    if (event.matches) setOpen(false);
  });
}

// ファーストビューの写真を、5秒ごとに横へスライドさせる（最後まで行ったら1枚目に戻る）
function initFvSlider() {
  const slider = document.querySelector('.js-fv-slider');
  if (!slider || typeof Swiper === 'undefined') return;

  new Swiper(slider, {
    loop: true,
    speed: prefersReducedMotion ? 0 : 1000, // スライドにかかる時間（1000 = 1秒）
    // 動きを減らす設定の人には、自動で動かさない（指でのスライドはできる）
    autoplay: prefersReducedMotion ? false : { delay: 5000, disableOnInteraction: false },
    a11y: { slideLabelMessage: '{{slidesLength}}枚中{{index}}枚目' }, // 読み上げソフト用の説明
  });
}

// ページを読み込んだら、各機能を動かす
document.addEventListener('DOMContentLoaded', () => {
  initHeaderMenu();
  initFvSlider();
});
