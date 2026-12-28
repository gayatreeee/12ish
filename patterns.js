/* ------------------------------------------------------------------
   Cocktail cross-stitch patterns.
   Each cocktail is drawn as an original vector illustration (homage to the
   glam-gradient style of Matteo Marzagalli's "Glam Cocktails"), then
   rasterised onto a stitch grid and quantised to real DMC floss colours.
   Edit the draw() functions — never hand-edit cells.
------------------------------------------------------------------- */

const FLOSS = {
  'B5200': ['Snow White', '#FFFFFF'],
  '3865': ['Winter White', '#F9F7F1'],
  'Ecru': ['Ecru', '#F0EADA'],
  '762': ['Very Lt Pearl Gray', '#ECECEC'],
  '415': ['Pearl Gray', '#D3D3D6'],
  '318': ['Lt Steel Gray', '#ABABAB'],
  '3799': ['Very Dk Pewter Gray', '#424242'],
  'E168': ['Metallic Silver', '#C7CAD1'],
  '3371': ['Black Brown', '#1E1108'],
  '814': ['Dk Garnet', '#7B001B'],
  '816': ['Garnet', '#970B23'],
  '321': ['Red', '#C72B3B'],
  '666': ['Bright Red', '#E31D42'],
  '350': ['Md Coral', '#E04848'],
  '351': ['Coral', '#E96A67'],
  '352': ['Lt Coral', '#FD9C97'],
  '608': ['Bright Orange', '#FD5D35'],
  '740': ['Tangerine', '#FF8313'],
  '742': ['Lt Tangerine', '#FFBF57'],
  '743': ['Md Yellow', '#FED376'],
  '744': ['Pale Yellow', '#FFE793'],
  '745': ['Lt Pale Yellow', '#FFE9AD'],
  '725': ['Md Lt Topaz', '#FFC840'],
  '3821': ['Straw', '#F3CE75'],
  '3822': ['Lt Straw', '#F6DC98'],
  '307': ['Lemon', '#FDED54'],
  '973': ['Bright Canary', '#FFE300'],
  '3078': ['Very Lt Golden Yellow', '#FDF9CD'],
  '704': ['Bright Chartreuse', '#9ECF34'],
  '907': ['Lt Parrot Green', '#C7E666'],
  '906': ['Md Parrot Green', '#7FB335'],
  '772': ['Very Lt Yellow Green', '#E4ECD4'],
  '3348': ['Lt Yellow Green', '#CCD9B1'],
  '471': ['Very Lt Avocado', '#AEBF79'],
  '989': ['Forest Green', '#8DA675'],
  '987': ['Dk Forest Green', '#587141'],
  '3812': ['Very Dk Seagreen', '#2F8C84'],
  '958': ['Dk Seagreen', '#3EB6A1'],
  '959': ['Md Seagreen', '#59C7B4'],
  '964': ['Lt Seagreen', '#A9E2D8'],
  '3761': ['Lt Sky Blue', '#ACD8E2'],
  '939': ['Very Dk Navy Blue', '#1B2853'],
  '797': ['Royal Blue', '#13477D'],
  '798': ['Dk Delft Blue', '#4667A6'],
  '799': ['Md Delft Blue', '#7495CA'],
  '3325': ['Lt Baby Blue', '#B8D2E6'],
  '3753': ['Ultra Vy Lt Antique Blue', '#DBE2E9'],
  '3747': ['Very Lt Blue Violet', '#D3D7ED'],
  '340': ['Md Blue Violet', '#ADA7C7'],
  '3746': ['Dk Blue Violet', '#776B98'],
  '333': ['Very Dk Blue Violet', '#5C5478'],
  '550': ['Very Dk Violet', '#5C184E'],
  '3834': ['Dk Grape', '#72375D'],
  '3835': ['Md Grape', '#946083'],
  '3836': ['Lt Grape', '#BA91AA'],
  '554': ['Lt Violet', '#DBB3CB'],
  '915': ['Dk Plum', '#820043'],
  '3609': ['Ultra Lt Plum', '#F4AED5'],
  '3804': ['Dk Cyclamen Pink', '#E02876'],
  '3806': ['Lt Cyclamen Pink', '#FF8CAE'],
  '602': ['Md Cranberry', '#E24874'],
  '600': ['Very Dk Cranberry', '#CD2F63'],
  '3706': ['Md Melon', '#FFADBC'],
  '3708': ['Lt Melon', '#FFCBD5'],
  '3770': ['Very Lt Tawny', '#FFEEE3'],
  '945': ['Tawny', '#FBD5BB'],
  '951': ['Lt Tawny', '#FFE2CF'],
  '898': ['Very Dk Coffee Brown', '#492A13'],
  '801': ['Dk Coffee Brown', '#653919'],
  '434': ['Lt Brown', '#985E33'],
  '436': ['Tan', '#CB9051'],
  '437': ['Lt Tan', '#E4BB8E'],
  '738': ['Very Lt Tan', '#ECCC9E'],
  '739': ['Ultra Vy Lt Tan', '#F8E4C8'],
};

const METALLIC = new Set(['E168']);

const SYMBOLS = ['●', '▲', '■', '◆', '★', '✚', '○', '△', '□', '◇', '♥', '✕', '◐', '▼', '☾', '✿', '♠', '◒'];

const GRID_W = 41, GRID_H = 51, CX = 20.5;

/* Build a closed, mirror-symmetric glass silhouette.
   segs describe the RIGHT half, starting at (CX, top) and ending on the centre line. */
function glassPath(ctx, top, segs) {
  ctx.moveTo(CX, top);
  let cur = [CX, top];
  const hist = [];
  for (const s of segs) {
    if (s[0] === 'L') { ctx.lineTo(s[1], s[2]); hist.push({ t: 'L', from: cur }); cur = [s[1], s[2]]; }
    else if (s[0] === 'Q') { ctx.quadraticCurveTo(s[1], s[2], s[3], s[4]); hist.push({ t: 'Q', from: cur, c: [s[1], s[2]] }); cur = [s[3], s[4]]; }
    else if (s[0] === 'C') { ctx.bezierCurveTo(s[1], s[2], s[3], s[4], s[5], s[6]); hist.push({ t: 'C', from: cur, c1: [s[1], s[2]], c2: [s[3], s[4]] }); cur = [s[5], s[6]]; }
  }
  const m = p => [2 * CX - p[0], p[1]];
  ctx.lineTo(...m(cur));
  for (let k = hist.length - 1; k >= 0; k--) {
    const h = hist[k];
    if (h.t === 'L') ctx.lineTo(...m(h.from));
    else if (h.t === 'Q') ctx.quadraticCurveTo(...m(h.c), ...m(h.from));
    else ctx.bezierCurveTo(...m(h.c2), ...m(h.c1), ...m(h.from));
  }
  ctx.closePath();
}

const COCKTAILS = [
  {
    id: 'negroni-twist', name: 'Negroni Twist', glass: 'Bucket coupe',
    blurb: 'Bitter-sweet sunset with an orange peel slinking over the rim.',
    recipe: ['30 ml gin', '30 ml Campari', '30 ml sweet vermouth', 'Orange peel twist'],
    draw(d) {
      const { ctx } = d;
      const glass = c => glassPath(c, 13, [['L', 34, 13], ['L', 34, 27], ['Q', 34, 32, 29, 32], ['L', CX, 32]]);
      d.clip(glass, () => {
        ctx.fillStyle = d.vg([[14, '3371'], [17, '816'], [21, '321'], [25, '608'], [29, '740'], [32, '742']]);
        ctx.fillRect(0, 13.6, GRID_W, 20);
        ctx.fillStyle = 'rgba(255,255,255,0.42)';
        ctx.fillRect(28, 15, 1.6, 14);
      });
      ctx.lineCap = 'round';
      ctx.strokeStyle = d.hex('350'); ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(4.5, 6.5);
      ctx.bezierCurveTo(4, 3.8, 7.6, 3.4, 8.2, 6.2);
      ctx.bezierCurveTo(8.7, 9, 9.6, 11, 10.6, 13.4);
      ctx.bezierCurveTo(11.6, 16.5, 12.2, 19.5, 13.4, 19.5);
      ctx.bezierCurveTo(14.6, 19.5, 14.4, 15.3, 16, 15.3);
      ctx.bezierCurveTo(17.6, 15.3, 17.6, 19.4, 19.2, 20.6);
      ctx.stroke();
      d.hline(7, 33, 13, '415');
      d.vline(20, 33, 35, '740'); d.vline(20, 36, 45, '415');
      d.hline(18, 22, 45, '415'); d.hline(13, 27, 46, '415');
      d.sparkle(35, 12, 'E168'); d.sparkle(29, 47, 'E168');
    },
  },
  {
    id: 'emerald-martini', name: 'Emerald Martini', glass: 'Martini',
    blurb: 'Ice-cold and electric, a single olive keeping watch.',
    recipe: ['60 ml gin', '10 ml dry vermouth', 'Dash of green chartreuse', 'Olive'],
    draw(d) {
      const { ctx } = d;
      const glass = c => glassPath(c, 10, [['L', 36, 10], ['L', CX, 28.5]]);
      d.clip(glass, () => {
        ctx.fillStyle = d.vg([[11, '3812'], [15, '958'], [20, '959'], [24, '964'], [28, 'B5200']]);
        ctx.fillRect(0, 10.6, GRID_W, 20);
      });
      ctx.fillStyle = d.hex('471'); ctx.beginPath(); ctx.arc(27.6, 8.4, 2.5, 0, 7); ctx.fill();
      ctx.fillStyle = d.hex('3348'); ctx.beginPath(); ctx.arc(26.9, 7.6, 1.0, 0, 7); ctx.fill();
      d.line(23, 14, 31, 3, '437');
      d.hline(5, 35, 10, '798');
      d.vline(20, 28, 44, '964');
      d.hline(18, 22, 45, '964'); d.hline(13, 27, 46, '798');
      d.sparkle(4, 9, 'E168'); d.sparkle(30, 47, 'E168');
    },
  },
  {
    id: 'pink-rocks', name: 'Pink on the Rocks', glass: 'Rocks',
    blurb: 'Hibiscus and grapefruit poured over two glassy cubes.',
    recipe: ['50 ml tequila', '30 ml pink grapefruit', '15 ml hibiscus syrup', 'Big ice'],
    draw(d) {
      const { ctx } = d;
      const glass = c => glassPath(c, 15, [['L', 32, 15], ['L', 32, 35], ['Q', 32, 38.5, 28.5, 38.5], ['L', CX, 38.5]]);
      d.clip(glass, () => {
        ctx.fillStyle = d.vg([[16, '550'], [19, '915'], [22, '3804'], [26, '3706'], [30, '3708'], [33, '3770'], [36, 'Ecru']]);
        ctx.fillRect(0, 15.6, GRID_W, 25);
        const cube = (x, y, r) => {
          ctx.save(); ctx.translate(x, y); ctx.rotate(r);
          ctx.fillStyle = 'rgba(255,255,255,0.34)'; ctx.fillRect(-3.5, -3.5, 7, 7);
          ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-3.5, -3.5, 7, 1.6);
          ctx.restore();
        };
        cube(15, 25, -0.28); cube(25.5, 24, 0.22);
      });
      d.hline(9, 31, 15, '415');
      d.hline(12, 28, 38, '762');
      d.sparkle(32, 14, 'E168');
    },
  },
  {
    id: 'old-fashioned', name: 'Ember Old Fashioned', glass: 'Tapered rocks',
    blurb: 'Smoky bourbon glowing from ember-red to honey-pale.',
    recipe: ['60 ml bourbon', '1 sugar cube', '3 dashes Angostura', 'Cherry-wood stirrer'],
    draw(d) {
      const { ctx } = d;
      const glass = c => glassPath(c, 14, [['L', 31, 14], ['L', 30, 35.2], ['L', CX, 35.2]]);
      d.clip(glass, () => {
        ctx.fillStyle = d.vg([[15, '814'], [19, '321'], [23, '608'], [27, '742'], [31, '3770'], [35, 'B5200']]);
        ctx.fillRect(0, 14.6, GRID_W, 22);
        ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(12, 16, 1.8, 17);
      });
      ctx.fillStyle = d.lg(13, 0, 28, 0, [[0, '799'], [0.45, '3747'], [1, 'B5200']]);
      ctx.fillRect(13, 35.2, 15, 3.6);
      d.line(25, 17, 29, 7, '350'); d.line(26, 17, 30, 7, '352');
      d.hline(10, 30, 14, '415');
      d.hline(13, 27, 38, '762');
    },
  },
  {
    id: 'bordeaux', name: 'Velvet Bordeaux', glass: 'Wine',
    blurb: 'Deep cherry-to-plum, the colour of a late dinner.',
    recipe: ['150 ml Bordeaux', 'Decanted 20 min', 'Served 16 °C'],
    draw(d) {
      const { ctx } = d;
      const glass = c => glassPath(c, 8, [['L', 27, 8], ['C', 28.5, 12, 31, 15.5, 31, 21], ['C', 31, 27, 25.5, 31, 21.5, 32], ['L', CX, 32]]);
      d.clip(glass, () => {
        ctx.fillStyle = d.vg([[9, '3804'], [13, '602'], [17, '600'], [21, '816'], [26, '814'], [30, '550']]);
        ctx.fillRect(0, 8.6, GRID_W, 25);
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.beginPath(); ctx.ellipse(13.8, 18, 1.1, 6, 0, 0, 7); ctx.fill();
      });
      d.hline(14, 26, 8, '3806');
      d.vline(20, 32, 44, '3706');
      d.hline(19, 21, 45, '3706'); d.hline(14, 26, 46, '3708');
      d.put(14, 46, '3746'); d.put(26, 46, '3746');
      d.sparkle(28, 7, 'E168'); d.sparkle(27, 47, 'E168');
    },
  },
  {
    id: 'aviation', name: 'Midnight Aviation', glass: 'Goblet',
    blurb: 'Violet night sky melting into clouds, a sprig of rosemary aloft.',
    recipe: ['45 ml gin', '15 ml maraschino', '10 ml crème de violette', '20 ml lemon', 'Rosemary'],
    draw(d) {
      const { ctx } = d;
      const glass = c => glassPath(c, 10, [['L', 32, 10], ['C', 32.6, 19, 28, 27.5, 21.5, 29], ['L', CX, 29]]);
      d.clip(glass, () => {
        ctx.fillStyle = d.vg([[11, '939'], [14, '797'], [17, '799'], [20, '3325'], [23, '3753'], [27, '3865']]);
        ctx.fillRect(0, 10.6, GRID_W, 20);
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        [[12, 20, 2.2], [15.5, 19, 2.6], [19.5, 20, 2], [23.5, 19.4, 2.5], [27.5, 20, 2.2], [30.5, 19.6, 1.6]]
          .forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); });
      });
      d.line(23, 10, 31, 2, '987');
      for (let k = 1; k <= 7; k++) {
        const bx = 23 + k, by = 10 - k;
        if (k % 2) d.put(bx, by - 1, '989'); else d.put(bx + 1, by, '989');
      }
      d.hline(9, 31, 10, '415');
      d.vline(20, 29, 43, '3865');
      d.hline(19, 21, 44, '3865'); d.hline(14, 26, 45, '799');
      d.sparkle(8, 9, 'E168'); d.sparkle(28, 46, 'E168');
    },
  },
  {
    id: 'manhattan-rose', name: 'Manhattan Rose', glass: 'Coupe',
    blurb: 'Dusky mauve silk with a cherry perched on the edge.',
    recipe: ['50 ml rye', '25 ml rosso vermouth', '2 dashes rose bitters', 'Cherry'],
    draw(d) {
      const { ctx } = d;
      const glass = c => glassPath(c, 12, [['L', 34, 12], ['C', 34, 17, 27, 20.6, 21.5, 21.2], ['L', CX, 21.2]]);
      d.clip(glass, () => {
        ctx.fillStyle = d.vg([[13, '3834'], [15, '3835'], [17, '3836'], [19, '554'], [21, '3348']]);
        ctx.fillRect(0, 12.6, GRID_W, 10);
      });
      ctx.fillStyle = d.hex('666'); ctx.beginPath(); ctx.arc(28.5, 10.4, 1.9, 0, 7); ctx.fill();
      d.put(28, 10, '3708');
      d.line(29, 8, 31, 5, '987'); d.put(32, 5, '987');
      d.hline(7, 33, 12, '415');
      d.vline(20, 21, 33, '3348'); d.vline(20, 34, 44, '3747');
      d.hline(18, 22, 45, '3747'); d.hline(13, 27, 46, '340');
      d.sparkle(5, 11, 'E168'); d.sparkle(31, 47, 'E168');
    },
  },
  {
    id: 'midori-sour', name: 'Midori Sour', glass: 'Hurricane',
    blurb: 'Melon-bright and fizzing, lemon wedge riding the rim.',
    recipe: ['40 ml melon liqueur', '20 ml vodka', '25 ml lemon', 'Soda top', 'Lemon wedge'],
    draw(d) {
      const { ctx } = d;
      const glass = c => glassPath(c, 9, [['L', 29, 9], ['C', 29.5, 14, 28.6, 18, 27.6, 22], ['C', 26.8, 25.5, 28.8, 29, 27.8, 33.5], ['C', 25.6, 36, 23, 37, 21.5, 37], ['L', CX, 37]]);
      d.clip(glass, () => {
        ctx.fillStyle = d.vg([[11, '3078'], [14, '307'], [19, '704'], [26, '906'], [32, '958'], [36, '959']]);
        ctx.fillRect(0, 11.6, GRID_W, 27);
      });
      d.outline(glass, '762', true);
      ctx.save(); ctx.translate(27.6, 8.6); ctx.rotate(-0.55);
      ctx.fillStyle = d.hex('973'); ctx.beginPath(); ctx.arc(0, 0, 4.4, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = d.hex('744'); ctx.beginPath(); ctx.arc(0, 0, 3.3, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.55;
      [-2.4, -1.57, -0.75].forEach(a => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 3.2, Math.sin(a) * 3.2); ctx.stroke(); });
      ctx.restore();
      d.hline(12, 28, 9, '415');
      d.vline(20, 37, 40, '958');
      d.hline(18, 22, 41, '958'); d.hline(14, 26, 42, '964');
      d.sparkle(10, 8, 'E168');
    },
  },
  {
    id: 'sunset-fizz', name: 'Sunset Fizz', glass: 'Tulip',
    blurb: 'Dusk in a tall glass — violet up top, peach at the bottom.',
    recipe: ['30 ml aperitivo', '15 ml peach liqueur', 'Prosecco top', 'Paper straw'],
    draw(d) {
      const { ctx } = d;
      const glass = c => glassPath(c, 6, [['L', 27, 6], ['L', 27, 33], ['C', 27, 37.5, 23, 39.6, 21.5, 40], ['L', CX, 40]]);
      d.clip(glass, () => {
        ctx.fillStyle = d.vg([[7, '3371'], [10, '333'], [14, '340'], [19, '3609'], [24, '3706'], [29, '352'], [34, '945'], [38, '951']]);
        ctx.fillRect(0, 6.6, GRID_W, 35);
      });
      d.line(24, 24, 26, 5, '415'); d.line(26, 5, 29, 2, '415');
      d.hline(14, 26, 6, '415');
      d.vline(20, 40, 43, '951');
      d.hline(19, 21, 44, '951'); d.hline(15, 25, 45, '340');
      d.sparkle(28, 46, 'E168');
    },
  },
  {
    id: 'golden-lager', name: 'Golden Hour Lager', glass: 'Pint',
    blurb: 'Honey-gold and cloud-capped, poured slow.',
    recipe: ['500 ml cold lager', 'Tilted pour', 'Two-finger head'],
    draw(d) {
      const { ctx } = d;
      const glass = c => glassPath(c, 12, [['L', 30, 12], ['L', 29.4, 38.5], ['Q', 29.4, 41.5, 26.4, 41.5], ['L', CX, 41.5]]);
      d.clip(glass, () => {
        ctx.fillStyle = d.vg([[13, '3822'], [17, '725'], [22, '742'], [27, '743'], [32, '3821'], [36, '745'], [38, '3770']]);
        ctx.fillRect(0, 12, GRID_W, 30);
        ctx.fillStyle = d.lg(11, 0, 30, 0, [[0, '352'], [0.5, 'B5200'], [1, '3761']]);
        ctx.fillRect(0, 38.6, GRID_W, 4);
      });
      ctx.fillStyle = d.hex('3865');
      [[12.6, 11, 2.2], [16, 9.5, 2.8], [20.5, 10, 2.6], [24.6, 9, 2.6], [28.2, 10.6, 2.3]]
        .forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); });
      ctx.fillRect(11, 10, 19, 3);
      d.hline(11, 29, 13, '762');
      [[15, 25], [24, 30], [18, 33], [26, 20], [14, 18]].forEach(([x, y]) => d.put(x, y, '3865'));
      d.sparkle(31, 9, 'E168');
    },
  },
  {
    id: 'cuba-libre', name: 'Cuba Libre', glass: 'Highball',
    blurb: 'Cola-dark at the top, fading to light, two straws standing tall.',
    recipe: ['50 ml aged rum', '120 ml cola', 'Half a lime, squeezed', 'Two straws'],
    draw(d) {
      const { ctx } = d;
      const glass = c => glassPath(c, 6, [['L', 27, 6], ['L', 27, 43], ['Q', 27, 45.5, 24.5, 45.5], ['L', CX, 45.5]]);
      d.clip(glass, () => {
        ctx.fillStyle = d.vg([[7, '3371'], [11, '898'], [16, '801'], [21, '434'], [26, '436'], [31, '738'], [36, '739'], [40, '3770'], [42, 'B5200']]);
        ctx.fillRect(0, 6.6, GRID_W, 40);
        ctx.fillStyle = d.hex('666'); ctx.fillRect(23, 42.6, 5, 4);
      });
      d.line(17, 1, 18, 18, '318'); d.line(19, 0, 20, 17, '318');
      d.hline(14, 26, 6, '415'); d.put(14, 6, '666');
      d.hline(15, 22, 45, '762');
      d.sparkle(28, 5, 'E168'); d.sparkle(12, 44, 'E168');
    },
  },
  {
    id: 'lime-kamikaze', name: 'Lime Kamikaze', glass: 'Shot',
    blurb: 'One sharp, glowing sip with a lime wedge for courage.',
    recipe: ['20 ml vodka', '10 ml triple sec', '10 ml lime', 'Lime wedge'],
    draw(d) {
      const { ctx } = d;
      const glass = c => glassPath(c, 20, [['L', 28, 20], ['L', 27, 37.2], ['Q', 27, 39.6, 24.6, 39.6], ['L', CX, 39.6]]);
      d.clip(glass, () => {
        ctx.fillStyle = d.vg([[21, '3746'], [24, '3747'], [27, '772'], [31, '3348'], [35, '907'], [39, '704']]);
        ctx.fillRect(0, 20.6, GRID_W, 20);
      });
      ctx.save(); ctx.translate(26.4, 19.6); ctx.rotate(-0.85);
      ctx.fillStyle = d.hex('906'); ctx.beginPath(); ctx.arc(0, 0, 5.2, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = d.hex('907'); ctx.beginPath(); ctx.arc(0, 0, 4.1, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = d.hex('772'); ctx.lineWidth = 0.6;
      [-2.5, -1.57, -0.65].forEach(a => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 4, Math.sin(a) * 4); ctx.stroke(); });
      ctx.restore();
      d.hline(13, 27, 20, '415');
      d.sparkle(11, 19, 'E168');
    },
  },
];

/* ------------------------- rasteriser ------------------------- */

const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);

function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function cdist(a, b) { // "redmean" perceptual-ish distance²
  const rm = (a[0] + b[0]) / 2, dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2];
  return (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db;
}

function buildPattern(cocktail) {
  const S = 8, W = GRID_W, H = GRID_H;
  const cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.scale(S, S);
  const overrides = [];
  const outlines = [];
  const used = new Set();
  const hex = code => { used.add(code); return FLOSS[code][1]; };
  const api = {
    ctx, hex,
    vg(stops) {
      const y0 = stops[0][0], y1 = stops[stops.length - 1][0];
      const g = ctx.createLinearGradient(0, y0, 0, y1);
      stops.forEach(([y, c]) => g.addColorStop((y - y0) / (y1 - y0), hex(c)));
      return g;
    },
    lg(x0, y0, x1, y1, stops) {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      stops.forEach(([t, c]) => g.addColorStop(t, hex(c)));
      return g;
    },
    clip(pathFn, inner) { ctx.save(); ctx.beginPath(); pathFn(ctx); ctx.clip(); inner(); ctx.restore(); },
    put(x, y, code) { if (code) used.add(code); overrides.push([x, y, code]); },
    hline(x0, x1, y, code) { for (let x = x0; x <= x1; x++) api.put(x, y, code); },
    vline(x, y0, y1, code) { for (let y = y0; y <= y1; y++) api.put(x, y, code); },
    line(x0, y0, x1, y1, code) {
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let err = dx + dy, x = x0, y = y0;
      for (;;) { api.put(x, y, code); if (x === x1 && y === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x += sx; } if (e2 <= dx) { err += dx; y += sy; } }
    },
    sparkle(x, y, code) { api.put(x, y, code); api.put(x - 1, y, code); api.put(x + 1, y, code); api.put(x, y - 1, code); api.put(x, y + 1, code); },
    outline(pathFn, code, onlyEmpty) { used.add(code); outlines.push({ pathFn, code, onlyEmpty }); },
  };
  cocktail.draw(api);

  const palette = [...used].map(code => ({ code, name: FLOSS[code][0], hex: FLOSS[code][1], rgb: hexToRgb(FLOSS[code][1]) }));
  const index = Object.fromEntries(palette.map((p, i) => [p.code, i]));
  const nearest2 = c => {
    let b1 = -1, d1 = Infinity, b2 = -1, d2 = Infinity;
    for (let i = 0; i < palette.length; i++) {
      const dd = cdist(c, palette[i].rgb);
      if (dd < d1) { b2 = b1; d2 = d1; b1 = i; d1 = dd; } else if (dd < d2) { b2 = i; d2 = dd; }
    }
    return [b1, b2];
  };

  const img = ctx.getImageData(0, 0, W * S, H * S).data;
  const cells = new Int16Array(W * H).fill(-1);
  for (let gy = 0; gy < H; gy++) for (let gx = 0; gx < W; gx++) {
    let n = 0, r = 0, g = 0, b = 0; const samples = [];
    for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
      const o = ((gy * S + sy) * W * S + gx * S + sx) * 4;
      if (img[o + 3] >= 128) { n++; r += img[o]; g += img[o + 1]; b += img[o + 2]; if (((sx + sy) & 1) === 0) samples.push([img[o], img[o + 1], img[o + 2]]); }
    }
    if (n < S * S * 0.45) continue;
    const mean = [r / n, g / n, b / n];
    let spread = 0; for (const s of samples) spread = Math.max(spread, cdist(s, mean));
    if (spread < 9000) {
      const [p1, p2] = nearest2(mean);
      let pick = p1;
      if (p2 >= 0) {
        const a = palette[p1].rgb, bb = palette[p2].rgb;
        const v = [bb[0] - a[0], bb[1] - a[1], bb[2] - a[2]];
        const len = v[0] * v[0] + v[1] * v[1] + v[2] * v[2] || 1;
        let t = ((mean[0] - a[0]) * v[0] + (mean[1] - a[1]) * v[1] + (mean[2] - a[2]) * v[2]) / len;
        t = Math.min(0.5, Math.max(0, (t - 0.22) * 1.8));
        if (t > BAYER4[(gy & 3) * 4 + (gx & 3)]) pick = p2;
      }
      cells[gy * W + gx] = pick;
    } else {
      const votes = new Map();
      for (const s of samples) { const k = nearest2(s)[0]; votes.set(k, (votes.get(k) || 0) + 1); }
      let best = -1, bc = -1; votes.forEach((c, k) => { if (c > bc) { bc = c; best = k; } });
      cells[gy * W + gx] = best;
    }
  }

  for (const o of outlines) {
    const mc = document.createElement('canvas'); mc.width = W * S; mc.height = H * S;
    const m = mc.getContext('2d', { willReadFrequently: true }); m.scale(S, S);
    m.beginPath(); o.pathFn(m); m.fillStyle = '#000'; m.fill();
    const md = m.getImageData(0, 0, W * S, H * S).data;
    const inside = new Uint8Array(W * H);
    for (let gy = 0; gy < H; gy++) for (let gx = 0; gx < W; gx++) {
      let n = 0;
      for (let sy = 0; sy < S; sy += 2) for (let sx = 0; sx < S; sx += 2) if (md[((gy * S + sy) * W * S + gx * S + sx) * 4 + 3] >= 128) n++;
      inside[gy * W + gx] = n >= (S * S / 4) * 0.45 ? 1 : 0;
    }
    for (let gy = 0; gy < H; gy++) for (let gx = 0; gx < W; gx++) {
      const i = gy * W + gx; if (!inside[i]) continue;
      const edge = gx === 0 || gy === 0 || gx === W - 1 || gy === H - 1 || !inside[i - 1] || !inside[i + 1] || !inside[i - W] || !inside[i + W];
      if (edge && (!o.onlyEmpty || cells[i] === -1)) cells[i] = index[o.code];
    }
  }

  for (const [x, y, code] of overrides) {
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    cells[y * W + x] = code ? index[code] : -1;
  }

  // drop palette entries that ended up unused, keep order dark → light
  const counts = new Array(palette.length).fill(0);
  cells.forEach(c => { if (c >= 0) counts[c]++; });
  const lum = p => 0.299 * p.rgb[0] + 0.587 * p.rgb[1] + 0.114 * p.rgb[2];
  const order = palette.map((p, i) => i).filter(i => counts[i] > 0).sort((a, b) => lum(palette[a]) - lum(palette[b]));
  const remap = new Int16Array(palette.length).fill(-1);
  order.forEach((old, ni) => { remap[old] = ni; });
  const finalPalette = order.map((old, ni) => ({ ...palette[old], symbol: SYMBOLS[ni % SYMBOLS.length], count: counts[old], metallic: METALLIC.has(palette[old].code) }));
  for (let i = 0; i < cells.length; i++) if (cells[i] >= 0) cells[i] = remap[cells[i]];

  const total = finalPalette.reduce((s, p) => s + p.count, 0);
  return { W, H, cells, palette: finalPalette, total };
}
