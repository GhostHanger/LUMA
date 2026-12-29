// Original one-bit scenes. The phases of all moving parts close on a whole loop.
(() => {
  const { sin, cos, PI, floor, round, abs, max, min } = Math;
  const tau = 2 * PI;
  const mod = (x, n) => ((x % n) + n) % n;

  globalThis.drawNature = kit => {
    const { w, h, cx, cy, loop, dot, line, sprite, spark } = kit;
    const ground = h - 1;
    const animal = (id, name, speed, n, draw) => loop(id, name, speed, n, draw, 'Tiere');
    const scene = (id, name, speed, n, draw) => loop(id, name, speed, n, draw, 'Natur');
    const sides = [-1, 1];
    // The left half of a sprite, reflected about the gap before column x.
    function mirror(x, y, rows) {
      rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) if (row[k] === '#') {
          dot(x - row.length + k, y + j);
          dot(x + row.length - k - 1, y + j);
        }
      });
    }
    function hill(x, y, radius) {
      line(x - radius, y + radius, x, y);
      line(x, y, x + radius, y + radius);
    }
    function pine(x, y, n) {
      for (let i = 0; i < n; i++) {
        const d = floor((i + 1) / 2) - Number(n >= 5 && (i === 2 || i === 4));
        line(x - d, y - n + i, x + d, y - n + i);
      }
      dot(x, y);
    }

    const wing = [
      ['...##........', '.#####.......', '#######...#..', '##...####.###', '#....########', '......###.##.', '......#...###', '...........##'],
      ['..........#..', '..####....###', '#########.###', '#############', '#...#######.#', '....#...#####', '........#..##'],
      ['..........#..', '..........###', '......###.###', '..###########', '###########.#', '#...#########', '....#...#####', '........#..##'],
      ['..........#..', '..........###', '..........###', '........#####', '......#####.#', '.....########', '....####.####', '....##...#.##', '....#........']
    ];
    animal('fledermaus', 'Fledermaus', 8, 24, (i, t) => {
      sprite(1, 0, ['..###', '.##', '##', '##...#', '.####']);
      const x = cx + 1 + round(2 * sin(t));
      const flap = [0, 1, 2, 3, 3, 2, 1, 0][i % 8];
      const y = 2 - Number(sin(3 * t) < -.5);
      mirror(x, y - (flap === 0 ? 2 : 0), wing[flap]);
      spark(w - 5, 2, 1 + Number(i % 12 < 3));
      dot(6, h - 2); dot(w - 2, h - 4); dot(12, 0);
    });

    animal('qualle', 'Tiefseequalle', 7, 24, (i, t) => {
      const x = cx + round(2 * sin(t)), y = 1 - round(cos(2 * t));
      const radius = 6 + round(cos(2 * t));
      for (let row = 0; row <= 4; row++) {
        const d = radius - [4, 2, 1, 0, 0][row];
        line(x - d, y + row, x + d - 1, y + row);
      }
      dot(x - 3, y + 1, 0); dot(x - 4, y + 2, 0);
      for (let j = -2; j <= 2; j++) {
        const root = x + j * 2.4 - .5;
        let px = root;
        for (let k = 1; k <= 6 - abs(j); k++) {
          const a = root + 1.1 * sin(2 * t + k * 1.15 + j * .65);
          line(px, y + k + 3, a, y + k + 4);
          px = a;
        }
      }
      for (let j = 0; j < 5; j++) {
        const a = (i + 5 * j) % 24;
        const bx = [4, 9, w - 9, w - 5, 7][j] + sin(t + j);
        const by = h - round(a * (h + 3) / 24);
        if (j % 2) sprite(bx - 1, by, ['.#.', '#.#', '.#.']);
        else dot(bx, by);
      }
    });

    const wings = [
      ['####...#..', '#####...#.', '##..##...#', '.#######.#', '..########', '.....#####', '...#######', '..##..####', '..#######.', '...####...'],
      ['.##..#..', '####..#.', '##.##..#', '.#####.#', '..######', '....####', '...#####', '..##.###', '..#####.', '...##...'],
      ['.#.#..', '###.#.', '.##..#', '.###.#', '..####', '...###', '..####', '..####', '..###.', '...#..'],
      ['#..', '.#.', '..#', '.##', '.##', '.##', '.##', '.##', '.#.', '...']
    ];
    animal('falter', 'Schmetterling', 8, 24, (i, t) => {
      const x = cx + round(5 * sin(t)), y = Number(cos(2 * t) < 0);
      mirror(x, y, wings[[0, 1, 2, 3, 3, 2, 1, 0][i % 8]]);
      for (const a of [3, w - 4]) {
        const bend = round(sin(t + a));
        line(a, ground, a + bend, ground - 3);
        spark(a + bend, ground - 4, 2);
        dot(a + 2, ground - 1);
      }
    });

    // The dolphin crosses the entire badge with a short submerged interval.
    const dolphin = [
      '.......###.....', '........###....', '......######...',
      '#...##########.', '.#######.##.###', '..###....###...', '.#........#....'
    ];
    animal('delfin', 'Delfinsprung', 8, 28, (i, t) => {
      const x = round(cx - 8 + (mod(i + 14, 28) - 14) * (w + 16) / 28);
      const y = round(5.3 - 5.2 * cos(t));
      const bird = round(6 - 4 * cos(t));
      sprite(bird, 1 + round(sin(2 * t)),
        i % 4 < 2 ? ['#...#', '.#.#.', '..#..'] : ['##.##', '..#..']);
      for (let j = 0; j < dolphin.length; j++) for (let k = 0; k < dolphin[j].length; k++) {
        const py = y + j + round(.4 * (k - 7) * sin(t));
        if (dolphin[j][k] === '#' && py < ground - 1) dot(x + k, py);
      }
      for (let u = 0; u < w; u++) {
        const v = sin(u * .78 + 2 * t);
        if (v > -.8) dot(u, ground - 1 + v);
      }
      for (const s of sides) {
        const a = s === 1 ? i - 5 : i - 16;
        if (a < 0 || a > 9) continue;
        for (let k = 0; k < 5; k++) dot(cx + s * (cx - 6) + (k - 2) * a / 2,
          ground - 2 - (3 + k % 3) * sin(a * PI / 9));
      }
    });

    animal('krabbe', 'Krabbentanz', 7, 20, (i, t) => {
      const x = cx + round(4 * sin(t)), y = ground - 8 - Number(sin(3 * t) > .3);
      mirror(x, y, ['...##..', '...##..', '.######', '####.##', '#######', '.####..', '..#####']);
      for (const s of sides) {
        const left = s < 0;
        const a = x + s * 10, b = 1 + round(s * cos(3 * t));
        line(x + s * 5, y + 3, a, y + 4);
        line(a, y + 4, a, b + 3);
        sprite(a - 2, b, b < 2 ? ['#...#', '##.##', '#####', '.###.'] : ['.###.', '##.##', '#####', '.###.']);
        for (let k = 0; k < 3; k++) {
          const leg = x + s * (6 + k * 2) - Number(!left);
          const step = (k + floor(i / 2) + Number(left)) % 2;
          line(x + s * (3 + k), y + 5, leg, ground - step - 1);
          dot(leg, ground - step);
        }
      }
    });

    animal('stego', 'Dino-Sprint', 8, 24, (i, t) => {
      const x = cx - 10 + round(2 * sin(t)), y = ground - 9 - Number(i % 6 < 2);
      sprite(x, y, [
        '.......#...#', '...#..###.###..#', '..###.###.###.###',
        '..##############', '.#####.###.#####..#####', '###################.####',
        '.###.########.##########', '..#############....###'
      ]);
      sprite(x + 19, y + 3, ['###']);
      line(x, y + 5, x - 5, y + 3 + round(sin(2 * t)));
      line(x + 2, y + 6, x - 4, y + 4 + round(sin(2 * t)));
      for (let j = 0; j < 4; j++) {
        const a = t * 3 + j * PI + (j < 2 ? .5 : 0);
        const hip = x + [3, 6, 11, 14][j], step = round(1.7 * cos(a));
        line(hip, y + 7, hip + step, ground - Number(sin(a) > .3));
      }
      for (let j = 0; j < 3; j++) {
        const age = (i + 2 * j) % 6;
        dot(x - 1 - age * 1.6, ground - j * .4 * age);
      }
    });

    animal('eule', 'Nachteule', 7, 24, (i, t) => {
      const x = cx - 7 + round(1.5 * sin(t)), y = ground - 10;
      sprite(x, y, [
        '#............#', '###..####..###', '.############.', '.#....##....#.',
        '.#....##....#.', '.#....##....#.', '.############.', '..####..####..',
        '...########...', '....##..##....'
      ]);
      const look = round(sin(t));
      for (const a of [x + 4, x + 10]) {
        if (i === 8 || i === 9 || i === 19) line(a - 2, y + 4, a + 1, y + 4);
        else {
          line(a - 1 + look, y + 4, a + look, y + 4);
          dot(a + look, y + 5);
        }
      }
      line(5, ground, w - 6, ground);
      sprite(4, ground - 3, ['##', '.##', '...#']);
      sprite(w - 10, ground - 3, ['...##', '..##', '.#']);
      const moth = cx + (sin(t) < 0 ? -1 : 1) * (cx + 2 - 12 * abs(sin(t)));
      const my = 2 + round(1.8 * cos(3 * t));
      sprite(moth - 1, my, i % 2 ? ['.#.', '###'] : ['#.#', '.#.']);
      dot(i < 12 ? 2 : w - 3, 3);
    });

    animal('hund', 'Wachhund', 7, 16, (i, t) => {
      const x = cx - 10 + round(1.2 * sin(2 * t)), y = ground - 9;
      sprite(x, y + 1, ['............####', '...........##.###', '..........###.#.####',
        '...##########.#####', '..###########.###', '..#############',
        '..############', '..###......###', '..##.......##']);
      line(x + 2, y + 6, x - 1, y + 4);
      line(x - 1, y + 4, x - 2 + 3 * sin(3 * t), y + 1 + abs(sin(3 * t)));
      sprite(x + 2, ground, ['###......###']);
      if (i < 6 || (i >= 8 && i < 12)) {
        line(x + 15, y + 6, x + 17, y + 6);
        for (let k = 0; k < 3; k++) {
          const d = 2 + i % 8;
          line(x + 19 + d, y + 4 + 2 * (k - 1), x + 21 + d, y + 4 + 3 * (k - 1));
        }
      }
    });

    animal('schlange', 'Wüstenschlange', 8, 24, (i, t) => {
      const head = w - 11 + round(2 * sin(t)), top = 1 + round(cos(2 * t));
      sprite(head - 3, top, ['.#####.', '####.##', '#######', '###....', '##.....']);
      if (i % 6 < 4) {
        const length = i % 6 < 2 ? 3 : 1;
        line(head + 4, top + 2, head + 4 + length, top + 2);
        dot(head + 5 + length, top + 1); dot(head + 5 + length, top + 3);
      }
      for (let x = 1; x <= head - 2; x++) {
        const f = min((head - 2 - x) / 6, 1);
        const y = round((ground - 3 + 2.2 * sin(x * .54 - 2 * t)) * f + (top + 4) * (1 - f));
        dot(x, y);
        if (x > 5) dot(x, y + 1);
      }
      for (let x = 4; x < head - 5; x += 8) dot(x, 1 + ((x + floor(i / 4)) % 3));
    });

    animal('pinguin', 'Eistanz', 8, 24, (i, t) => {
      const x = cx + round(5 * sin(t)), y = ground - 10;
      mirror(x, y, ['..###', '.####', '.##.#', '#####', '###..', '##...', '##...', '##...', '.##..', '..###']);
      for (const s of sides) {
        const shoulder = x + (s === 1 ? 4 : -5);
        line(shoulder, y + 4, shoulder + 3 * s, y + 4 + 2.5 * s * sin(3 * t));
        const foot = x + s * 2 - Number(s === 1);
        const step = round(s * sin(4 * t));
        line(foot, ground - max(0, step), foot + 2 * s, ground - max(0, step));
      }
      for (let j = 0; j < 6; j++) {
        const x = [2, 6, 9, w - 10, w - 6, w - 3][j];
        const y = (i + 3 * j) % 12;
        spark(x + sin(t + j), y, j % 3 ? 1 : 2);
      }
    });

    scene('polarlicht', 'Nordlichter', 7, 24, (i, t) => {
      for (let x = 0; x < w; x++) {
        const a = x * tau / w;
        const y = 2.8 + 1.6 * sin(1.7 * a + t) + 1.15 * sin(3 * a - 2 * t);
        dot(x, y);
        const length = 2.7 + 1.8 * cos(4 * a + 2 * t);
        if (x % 2) for (let j = 1; j < length; j++) dot(x, y - j + 1);
        else dot(x, y - length);
      }
      for (let x = -1; x < w + 2; x += 5) pine(x, ground, 2 + ((x + 2) % 3));
      dot(cx - 2, 0); dot(w - 8, 1);
    });

    scene('alpengluehen', 'Alpenglühen', 7, 28, (i, t) => {
      const sunX = cx + round(5 * sin(t)), sunY = round(6.6 - 4.2 * cos(t));
      for (let x = 0; x < w; x++) {
        const y = min(ground - 2, 1 + .85 * abs(x - 8), 4 + .67 * abs(x - 15),
          2 + .75 * abs(x - w + 8), 4 + abs(x - w + 14));
        dot(x, y);
        if (x < 15 && y < 5) {
          line(x, y, x, 5 - Number(x % 3 === 0));
        } else if (x > w - 13 && y < 5) dot(x, y + 1);
        for (let j = 0; j < round(y) - 1; j++)
          if ((x - sunX) ** 2 + (j - sunY) ** 2 <= 6.25) dot(x, j);
      }
      for (let j = 0; j < 8; j++) {
        const a = j * PI / 4 + t;
        if (sunY + 4 * sin(a) < ground - 3 && sunY < 7) dot(sunX + 4 * cos(a), sunY + 4 * sin(a));
      }
      const ripple = round(2 * sin(4 * t));
      line(sunX - 4 + ripple, ground - 1, sunX + 3 + ripple, ground - 1);
      line(sunX - ripple - 1, ground, sunX - ripple + 1, ground);
      for (const x of [1, 5, w - 10, w - 5, w - 1]) pine(x, ground, x % 2 ? 3 : 2);
    });

    scene('gewitter', 'Gewitternacht', 8, 24, (i, t) => {
      const x = cx + round(2 * sin(t));
      sprite(x - 12, 0, ['........#######..###', '...###################', '.#######################', '######....##########']);
      for (let k = 0; k < 10; k++) {
        const a = (i + 3 * k) % 8;
        const u = (k * 17 + 2) % w;
        if (abs(u - cx) > 6 && a < 6) line(u, a + 1, u - 1, a + 3);
      }
      for (let u = 0; u < w; u += 4) {
        const tall = abs(u - cx) < 7 ? 1 : 2 + ((u * 47) % 3);
        for (let j = 0; j < tall; j++) line(u, ground - j, u + 2, ground - j);
        if (tall > 2) dot(u + 1, ground - tall + 2, 0);
      }
      const age = i % 12, side = i < 12 ? 1 : -1;
      if (age < 4 || age === 5) {
        const d = x + side;
        for (let j = 0; j < (age === 5 ? 1 : 2); j++) {
          const a = d + j;
          line(a, 3, a - 3 * side, 6);
          line(a - 3 * side, 6, a + 2 * side, 6);
          if (age !== 3) line(a + 2 * side, 6, a - 2 * side, ground);
        }
      }
    });

    scene('vulkan', 'Vulkan', 8, 24, (i, t) => {
      const rim = ground - 5;
      for (const s of sides) {
        line(cx + 2 * s, rim, cx + 7 * s, ground - 1);
        line(cx + 7 * s, ground - 1, cx + 13 * s, ground);
        hill(cx + 14 * s, ground - 4, 4);
        for (let j = 0; j < 5; j++) {
          const u = (i + 3 * j + s) / 12;
          const p = u - floor(u), a = 1 + p * (4 + 2 * j);
          dot(cx + s * a, rim + 3 * p - (4.8 + cos(j * 3)) * sin(p * PI));
        }
      }
      line(cx - 2, rim, cx + 2, rim);
      for (let j = 0; j < 6; j++) {
        const dx = [0, -1, 0, 0, 1, 0][j] + round(sin(t * 3));
        if ((i - j) % 3) dot(cx + dx, rim + j);
      }
      spark(cx - 1, rim - 1, i % 6 < 3 ? 2 : 1);
    });

    scene('lagerfeuer', 'Lagerfeuer', 8, 24, (i, t) => {
      const y = ground - 2;
      for (let d = -7; d <= 7; d++) {
        const taper = 1 - abs(d) / 8;
        const high = 1 + taper * (5.8 + 1.3 * cos(4 * t + d * 1.3)) + sin(2 * t + d);
        const low = max(0, 3 + cos(3 * t + d) - .8 * abs(d));
        for (let j = round(low); j < high; j++) {
          const wind = round(j * .17 * sin(t * 2 - j * .8));
          dot(cx + d + wind, y - j);
        }
      }
      for (const s of sides) {
        line(cx - 8 * s, y + 1, cx + 8 * s, ground);
        line(cx - 8 * s, y + 1, cx - 10 * s, y);
        for (let j = 0; j < 4; j++) {
          const k = (i + j * 2 + s) % 8;
          if (k >= 0 && k < 7) dot(cx + s * (7 + j + k / 2) + sin(t + j), y - k);
        }
      }
      pine(3, ground, 6); pine(w - 4, ground, 5);
    });

    scene('wind', 'Herbstwind', 8, 24, (i, t) => {
      const shift = round(sin(2 * t));
      sprite(3 + shift, 1, ['............###', '...........#...#', '..............#', '##############']);
      sprite(8 + shift, 6, ['#################', '.................#', '.............#...#', '..............###']);
      for (let j = 0; j < 3; j++) {
        const u = (i + 8 * j) % 24;
        const x = round((w + 8) * u / 24) - 6, y = round(cy - 2 + 3 * sin(2 * t + 2 * j));
        const spriteIndex = floor(u / 3) % 4;
        const leaves = [
          ['...###', '..####', '.###..', '#.....'],
          ['...#', '..##', '..##', '.##.', '.#..'],
          ['###...', '####..', '..###.', '.....#'],
          ['.#####', '#####.', '...#..']
        ];
        sprite(x, y, leaves[spriteIndex]);
        dot(x - 2, y + 3);
      }
      line(cx + 2, 1 + shift, w - 7, 1 + shift);
    });

    scene('bluete', 'Blütenmeer', 7, 24, (i, t) => {
      for (let j = 0; j < 5; j++) {
        const x = cx + (j - 2) * 9, f = cos(t - j * 1.2);
        const tall = round(4.5 + 2.6 * f);
        const y = ground - tall;
        const bloom = x + round(sin(t - j * 1.2));
        line(x, ground, bloom, y);
        for (const s of sides) {
          const v = ground - Number(s === -1);
          line(x, v, x + s * 3, v - 2);
          dot(x + s * 2, v - 2);
        }
        if (f < -.45) sprite(bloom - 1, y - 2, ['.#.', '###', '.#.']);
        else {
          const large = f > .3;
          for (let n = 0; n < 6; n++) {
            const a = n * tau / 6 + t;
            const r = large ? 2.7 : 1.7;
            line(bloom + cos(a), y + sin(a), bloom + r * cos(a), y + r * sin(a));
          }
          dot(bloom, y, 0);
        }
      }
    });

    scene('winter', 'Winterhütte', 7, 24, (i, t) => {
      const base = ground - 8;
      sprite(cx - 6, base, [
        '.....##..##.', '....####.##.', '...########.', '..##########', '.############',
        '..##....####', '..##....#..#', '..#######..#', '..#######..#'
      ]);
      for (let x = 0; x < w; x++) {
        if (abs(x - cx) < 7) continue;
        dot(x, ground - (cos(.38 * x) > .3 ? 1 : 0));
      }
      for (const x of [3, 10, w - 10, w - 4]) pine(x, ground - 1, x % 2 ? 7 : 4);
      for (let j = 0; j < 14; j++) {
        const x = round((j * 17 + .5) % w + sin(t * 2 + j)), y = (i * (j % 4 === 1 ? 2 : 1) + j * 5) % 12;
        if (abs(x - cx) >= 7 || y < base) dot(x, y);
      }
      const smoke = (i % 8) / 8;
      dot(cx + 4 + round(3 * smoke), base - round(smoke) - 1);
      dot(cx + 9 + round(3 * smoke), base - 2);
      // Firelight flickers behind the window while snow slides off the roof.
      for(let j=0;j<4;j++)if(sin(2*t+j)>.15)line(cx-2+j,base+6,cx-2+j,base+5);
      for(const s of [-1,1]){
        const q=(i+6+6*s)%24/24;
        dot(cx+s*(2+5*q),base+q*7);
        dot(cx+s*7,base+4+4*q);
      }
    });

    scene('wueste', 'Wüstenwind', 7, 24, (i, t) => {
      const sunX = w - 9;
      sprite(sunX - 2, 0, ['.###.', '#####', '#####', '#####', '.###.']);
      for (let j = 0; j < 8; j++) {
        const a = j * PI / 4 + t;
        dot(sunX + 4.2 * cos(a), 2 + 4.2 * sin(a));
      }
      sprite(4, ground - 9, ['...##...', '...##...', '#..##...', '#..##..#',
        '#####..#', '.####..#', '...#####', '...####.', '...##...', '...##...']);
      for (let x = 0; x < w; x++) {
        const y = ground - 1.7 + 1.2 * cos(x * .24) + .4 * sin(x * .48 + 2 * t);
        if (x < 3 || x > 10) dot(x, y);
        if ((x + i * 2) % 8 < 3 && x > 11) dot(x, ground);
      }
      const x = round((i * (w + 10) / 24) - 6);
      if (x < 3 || x > 10) {
        const y = ground - 4 - abs(sin(2 * t));
        for (let j = 0; j < 5; j++) {
          const a = j * tau / 5 + t * 3;
          line(x, y, x + 2 * cos(a), y + 2 * sin(a));
        }
      }
    });

    scene('leuchtturm', 'Leuchtturm', 7, 24, (i, t) => {
      const y = ground - 10;
      sprite(cx - 4, y, [
        '...###...', '..#####..', '...#.#...', '..#####..', '...###...',
        '...#.#...', '..#####..', '..##.##..', '..#####..', '.#######.', '#########'
      ]);
      const beam = round(cx * cos(t));
      if (abs(beam) > 4) {
        const d = beam < 0 ? -1 : 1;
        const spread = abs(beam) / 8;
        for (const s of sides) line(cx + 3 * d, y + 2, cx + beam, y + 2 + spread * s);
        if (sin(t) > 0) line(cx + 4 * d, y + 2, cx + beam, y + 2);
      } else if (sin(t) > 0) spark(cx, y + 2, 3);
      for (let x = 0; x < w; x++) {
        if (abs(x - cx) <= 5) continue;
        dot(x, ground - 2 + sin(x * .87 - 2 * t));
        if (sin(x * .87 - 2 * t) < -.2) dot(x, ground);
      }
    });
  };
})();
