/* Background decoration. One entry per element, so each can be replaced,
   moved, resized or removed without touching the layout.

   s     section the element belongs to: hero, s1, s2, s3, s4, end
   kind  img | bubble | flip
   side  l or r: which side gutter it sits in (physical side, same in both languages)
   x     distance from that side's edge, in % of the page width
   y     distance from the top of the section, in % of the section height
   w     width, in % of the page width (capped on very wide screens)
   r     rotation in degrees
   float 1, 2 or 3 picks a slow drifting motion, 0 keeps it still
   m     true shows it on phones, in the strip under the section
   anim  sway (a held mic) or wave (a hand waving a sign), instead of float
   edge  true lets it touch or pass the side of the page (arms, the bride)
   by    on a bubble: who said the quote, with a small icon, shown in the bottom corner
   flip with front and back images: a card that turns over, ar is its width / height
   To swap an image, keep the file name in assets/ or change src here. */
window.WP_DECOR = [
  /* ---------- top of the page ---------- */
  { s: 'hero', kind: 'img', src: 'mic-branded.webp', side: 'l', x: 8, y: 4, w: 5.6, r: -14, anim: 'sway', m: true },
  { s: 'hero', kind: 'img', src: 'doodles/note.svg', side: 'l', x: 19, y: 14, w: 2.6, r: 10, float: 2 },
  { s: 'hero', kind: 'img', src: 'doodles/sparkle-orange.svg', side: 'l', x: 3, y: 58, w: 1.6, r: 0, float: 3 },
  { s: 'hero', kind: 'bubble', side: 'l', x: 6, y: 76, r: -5, tone: 'line', tail: 'br', m: true,
    text: { ar: 'مين بيحب التاني أكتر؟', en: 'Who loves the other more?' } },
  { s: 'hero', kind: 'flip', side: 'r', x: 5, y: 24, w: 15, r: 7, m: true,
    back: { to: { ar: 'إلى: مريم، صاحبة العروسة', en: 'To: Mariam, bridesmaid' },
            text: { ar: 'إمتى عرفتي إن الاتنين دول هيكملوا مع بعض؟', en: 'When did you know these two would end up together?' } } },
  { s: 'hero', kind: 'img', src: 'doodles/sparkle.svg', side: 'r', x: 23, y: 8, w: 1.8, r: 12, float: 2 },
  { s: 'hero', kind: 'img', src: 'doodles/swoosh-a.svg', side: 'r', x: 4, y: 84, w: 15, r: -8, float: 1 },

  /* ---------- 1. you and the wedding ---------- */
  { s: 's1', kind: 'img', src: 'doodles/tie.svg', side: 'l', x: 15, y: 3, w: 3.4, r: 18, float: 3, m: true },
  { s: 's1', kind: 'img', src: 'doodles/rings.svg', side: 'l', x: 5, y: 9, w: 4.6, r: -8, float: 1 },
  { s: 's1', kind: 'img', src: 'char-interview.webp', side: 'l', x: 3, y: 22, w: 17, r: -3, float: 1, m: true },
  { s: 's1', kind: 'img', src: 'doodles/note-single.svg', side: 'l', x: 3, y: 19, w: 1.8, r: -14, float: 2 },
  { s: 's1', kind: 'bubble', side: 'l', x: 6, y: 49, r: 4, tone: 'line', tail: 'bl', m: true,
    text: { ar: 'أنا أسعد إنسان في العالم', en: 'I am the happiest man alive' },
    by: { ar: 'عريس مبسوط', en: 'a happy groom', icon: 'doodles/bowtie.svg' } },
  { s: 's1', kind: 'flip', side: 'l', x: 6, y: 66, w: 13, r: -9, ar: 0.78, m: true,
    front: 'game-deck.webp', backImg: 'game-card.webp' },
  { s: 's1', kind: 'img', src: 'doodles/sparkle.svg', side: 'l', x: 21, y: 62, w: 1.5, r: 0, float: 3 },
  { s: 's1', kind: 'img', src: 'doodles/swoosh-b.svg', side: 'l', x: 2, y: 93, w: 16, r: 6, float: 2 },

  { s: 's1', kind: 'img', src: 'announcer-cards.webp', side: 'r', x: 3, y: 0, w: 17, r: 5, float: 1 },
  { s: 's1', kind: 'img', src: 'doodles/megaphone.svg', side: 'r', x: 14, y: 29, w: 5, r: 10, float: 3 },
  { s: 's1', kind: 'img', src: 'doodles/note.svg', side: 'r', x: 5, y: 40, w: 2.2, r: -6, float: 1 },
  { s: 's1', kind: 'img', src: 'chair.webp', side: 'r', x: 3, y: 52, w: 17, r: 2, float: 2, m: true },
  { s: 's1', kind: 'img', src: 'doodles/sparkle-orange.svg', side: 'r', x: 21, y: 50, w: 1.5, r: 0, float: 3 },

  /* ---------- 2. photos ---------- */
  { s: 's2', kind: 'img', src: 'game-box.webp', side: 'l', x: 5, y: 2, w: 15, r: -7, float: 1, m: true },
  { s: 's2', kind: 'img', src: 'doodles/camera.svg', side: 'l', x: 12, y: 66, w: 6, r: -11, float: 2 },
  { s: 's2', kind: 'img', src: 'char-couple.webp', side: 'r', x: 3, y: 2, w: 17, r: 3, float: 2, m: true },
  { s: 's2', kind: 'bubble', side: 'r', x: 6, y: 56, r: 5, tone: 'line', tail: 'bl', m: true,
    text: { ar: 'اضحكوا، الصورة هتطلع حلوة', en: 'Smile, this one is a keeper' } },
  { s: 's2', kind: 'img', src: 'doodles/leaf.svg', side: 'r', x: 19, y: 76, w: 3.2, r: 20, float: 1 },
  { s: 's2', kind: 'img', src: 'doodles/sparkle.svg', side: 'r', x: 5, y: 84, w: 2, r: 0, float: 3 },

  /* ---------- 3. friends and family ---------- */
  { s: 's3', kind: 'img', src: 'char-friends.webp', side: 'l', x: 3, y: 1, w: 18, r: 2, float: 1, m: true },
  { s: 's3', kind: 'bubble', side: 'l', x: 5, y: 25, r: -4, tone: 'line', tail: 'br',
    text: { ar: 'فاكر أول مرة اتقابلتوا؟', en: 'Remember the first time you met?' } },
  { s: 's3', kind: 'img', src: 'doodles/headphones.svg', side: 'l', x: 16, y: 35, w: 5, r: 12, float: 2 },
  { s: 's3', kind: 'img', src: 'story-box.webp', side: 'l', x: 6, y: 45, w: 13, r: -8, float: 1, m: true },
  { s: 's3', kind: 'img', src: 'doodles/sparkle-orange.svg', side: 'l', x: 21, y: 44, w: 1.6, r: 0, float: 3 },
  { s: 's3', kind: 'img', src: 'doodles/clink.svg', side: 'l', x: 15, y: 73, w: 4.6, r: 14, float: 2 },
  { s: 's3', kind: 'bubble', side: 'l', x: 4, y: 84, r: 5, tone: 'green', tail: 'bl',
    text: { ar: 'صاحبي وعِشرة عمري', en: 'My friend of a lifetime' },
    by: { ar: 'صاحب العمر', en: 'a best friend', icon: 'doodles/heart.svg' } },

  { s: 's3', kind: 'flip', side: 'r', x: 6, y: 2, w: 12, r: 8, ar: 0.98, m: true,
    front: 'story-deck.webp', backImg: 'story-card.webp' },
  { s: 's3', kind: 'img', src: 'doodles/heart.svg', side: 'r', x: 20, y: 24, w: 3, r: 14, float: 3 },
  { s: 's3', kind: 'img', src: 'bride.webp', side: 'r', x: 0, y: 30, w: 17, r: 0, float: 0, edge: true, m: true },
  { s: 's3', kind: 'bubble', side: 'r', x: 3, y: 70, r: -4, tone: 'line', tail: 'bl', wide: true, m: true,
    text: { ar: 'بنتي دي حتة من قلبي، حافظ عليها ومتزعلهاش', en: 'She is a piece of my heart. Look after her.' },
    by: { ar: 'أب حنيّن', en: 'a lovely father', icon: 'quote-father.webp' } },
  { s: 's3', kind: 'img', src: 'doodles/note.svg', side: 'r', x: 6, y: 92, w: 2.4, r: 8, float: 3 },

  /* ---------- 4. games and mood ---------- */
  { s: 's4', kind: 'img', src: 'sign-no.webp', side: 'l', x: 0, y: 3, w: 15, r: 0, anim: 'wave', edge: true, m: true },
  { s: 's4', kind: 'bubble', side: 'l', x: 6, y: 44, r: 4, tone: 'white', tail: 'br', m: true,
    text: { ar: 'اللي مش عايزينه، مش هيتقال', en: 'What you do not want is never said' } },
  { s: 's4', kind: 'flip', side: 'l', x: 6, y: 60, w: 13, r: -7, ar: 1.16, m: true,
    front: 'scene-deck.webp', backImg: 'scene-card.webp' },
  { s: 's4', kind: 'img', src: 'doodles/sparkle.svg', side: 'l', x: 21, y: 56, w: 1.6, r: 0, float: 3 },
  { s: 's4', kind: 'img', src: 'doodles/leaf.svg', side: 'l', x: 4, y: 90, w: 3.4, r: -24, float: 2 },

  { s: 's4', kind: 'img', src: 'sign-yes.webp', side: 'r', x: 0, y: 3, w: 15, r: 0, anim: 'wave', edge: true, m: true },
  { s: 's4', kind: 'img', src: 'scene-box.webp', side: 'r', x: 6, y: 42, w: 13, r: 6, float: 1, m: true },
  { s: 's4', kind: 'img', src: 'doodles/envelope.svg', side: 'r', x: 14, y: 72, w: 6, r: -10, float: 2 },
  { s: 's4', kind: 'bubble', side: 'r', x: 4, y: 84, r: -5, tone: 'line', tail: 'bl', m: true,
    text: { ar: 'يتفتح يوم الفرح', en: 'Open on the wedding day' } },
  { s: 's4', kind: 'img', src: 'doodles/sparkle-orange.svg', side: 'r', x: 22, y: 40, w: 1.8, r: 0, float: 3 },

  /* ---------- end ---------- */
  { s: 'end', kind: 'img', src: 'char-family.webp', side: 'l', x: 3, y: 8, w: 18, r: -2, float: 1, m: true },
  { s: 'end', kind: 'img', src: 'doodles/swoosh-b.svg', side: 'l', x: 3, y: 78, w: 15, r: 0, float: 2 },
  { s: 'end', kind: 'img', src: 'mic-branded.webp', side: 'r', x: 14, y: 0, w: 4.6, r: 16, anim: 'sway' },
  { s: 'end', kind: 'bubble', side: 'r', x: 4, y: 66, r: 5, tone: 'orange', tail: 'bl', m: true,
    text: { ar: 'مبروك يا عرسان', en: 'Congratulations, you two' } },
  { s: 'end', kind: 'img', src: 'doodles/sparkle.svg', side: 'r', x: 4, y: 30, w: 1.8, r: 0, float: 3 }
];
