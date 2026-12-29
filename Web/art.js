// Original monochrome loops for the badge. Each frame is a row-major bit string.
(() => {
  const { sin, cos, PI, floor, round, abs } = Math;
  const tau = 2 * PI;
  const mod = (x, n) => ((x % n) + n) % n;

  // Keep the original collections and IDs for favorites and old projects.
  // A template can also appear in several subjects without copying its frames.
  const collections = new Set(['Motive', 'Studio', 'Klassiker']);
  const subjects = {
    Abstrakt: ['welle', 'tunnel', 'cube', 'infinity', 'kaleido'],
    Technik: ['dna', 'ladebalken', 'oszi', 'takt', 'cable', 'lens', 'bot', 'wifi', 'cyber-chip', 'cyber-robot'],
    Liebe: ['herz', 'puls', 'neujahr-herz', 'face-love'],
    Musik: ['beats', 'disk', 'phones', 'party-dj', 'party-boombox', 'party-mikro', 'party-noten'],
    Weltraum: ['rakete', 'meteor', 'c3-chaos'],
    Grusel: ['geist', 'skull', 'fledermaus'],
    Feuerwerk: ['feuerwerk', 'neujahr-herz', 'neujahr-skyline', 'neujahr-goldregen', 'neujahr-fontaene',
      'neujahr-bengalrad', 'neujahr-raketenstart', 'neujahr-wunderkerze', 'neujahr-komet', 'neujahr-wasserfall'],
    Gesichter: ['smiley', 'iris', 'eye'],
    Katzen: ['katze', 'cat-silhouette', 'cat', 'hexe-katze', 'love-katzen', 'face-cat'],
    Unterwasser: ['fisch', 'qualle', 'delfin', 'krabbe', 'uboot', 'mil-uboot'],
    Cyber: ['regen', 'bot', 'wifi', 'cable', 'ladebalken'],
    Gaming: ['wuerfel', 'raster', 'pad'],
    Dinosaurier: ['dino-track', 'stego'],
    Fliegerei: ['paper-plane', 'ballon', 'helikopter', 'flugzeug', 'mil-jet', 'mil-staffel', 'rescue-heli'],
    Werkstatt: ['wrench', 'bau-hammer', 'bau-saege', 'bau-schweissen'],
    Fantasy: ['crown', 'gem', 'castle'],
    'Food & Drinks': ['coffee', 'pizza', 'c3-mate', 'party-torte', 'neujahr-sekt'],
    Natur: ['bolt', 'cactus', 'flower', 'love-rose'],
    Tiere: ['paw', 'katze', 'fisch', 'cat', 'cat-silhouette', 'hexe-katze', 'hexe-frosch', 'pirat-papagei'],
    Piraten: ['anchor', 'piratenschiff', 'skull'],
    Sport: ['kickflip', 'radtour'],
    Motorsport: ['sportwagen', 'raster'],
    Symbole: ['peace', 'paw', 'bolt', 'anchor', 'crown', 'gem', 'skull', 'wifi', 'eye', 'flower']
  };
  const extraTopics = new Map();
  for (const [topic, ids] of Object.entries(subjects)) {
    for (const id of ids) {
      if (!extraTopics.has(id)) extraTopics.set(id, []);
      extraTopics.get(id).push(topic);
    }
  }

  // Films share the same drawing primitives, but only generate their shots
  // when selected. Keep these out of the list of standalone templates.
  globalThis.drawFilm = (w, h, draw) => {
    const art = [];
    const cx = w / 2, cy = floor((h - 1) / 2);
    let pixels;
    function loop(id, name, speed, n, draw, category='Klassiker') {
      const frames = Array.from({ length: n }, (_, i) => {
        pixels = Array(w * h).fill(0);
        draw(i, tau * i / n);
        return pixels.join('');
      });
      art.push({ id, name, speed, frames, category });
    }
    function dot(x, y, value = 1) {
      x = round(x); y = round(y);
      if (x >= 0 && x < w && y >= 0 && y < h) pixels[y * w + x] = value;
    }
    function line(x, y, a, b) {
      const n = Math.max(1, Math.ceil(abs(a - x)), Math.ceil(abs(b - y)));
      for (let i = 0; i <= n; i++) dot(x + (a - x) * i / n, y + (b - y) * i / n);
    }
    function sprite(x, y, rows) {
      for (let j = 0; j < rows.length; j++)
        for (let i = 0; i < rows[j].length; i++)
          if (rows[j][i] === '#') dot(x + i, y + j);
    }
    function spark(x, y, r) {
      if (!r) return;
      dot(x, y);
      if (r >= 2) {
        dot(x - 1, y); dot(x + 1, y); dot(x, y - 1); dot(x, y + 1);
      }
      if (r >= 3) {
        dot(x - 2, y); dot(x + 2, y); dot(x, y - 2); dot(x, y + 2);
      }
    }

    draw({ w,h,cx,cy,loop,dot,line,sprite,spark });
    return art;
  };

  function drawGallery(kit) {
    const {w,h,cx,cy,loop,dot,line,sprite,spark}=kit;
    const hearts = [
      ['.##..##.', '########', '########', '.######.', '..####..', '...##...'],
      ['.###..###.', '##.#######', '#.########', '##########', '.########.', '..######..', '...####...', '....##....'],
      ['..##....##..', '.####..####.', '##..########', '#.##########', '############', '.##########.', '..########..', '...######...', '....####....', '.....##.....'],
      ['..###....###..', '.#####..#####.', '###..#########', '##.###########', '##############', '##############', '.############.', '..##########..', '...########...', '....######....', '.....####.....', '......##......']
    ];
    // Keep the tip of the largest heart visible on the 11-row panel.
    if (h === 11) hearts[3].splice(5, 1);
    const pulse = [2, 3, 2, 1, 1, 2, 2, 1, 1, 0, 0, 0, 0, 1];
    loop('herz', 'Herzfunkeln', 7, pulse.length, i => {
      const rows = hearts[pulse[i]];
      sprite(cx - rows[0].length / 2, floor((h - rows.length) / 2), rows);
      for (const [x, y, offset] of [[5, 3, 2], [11, h - 3, 4], [w - 6, h - 4, 0], [w - 12, 2, 5]]) {
        spark(x, y, [1, 2, 3, 2, 1, 0, 0][(i + offset) % 7]);
      }
    });

    loop('beats', 'Equalizer', 8, 24, (_, t) => {
      const count = floor((w + 1) / 3), start = floor((w - count * 3 + 1) / 2);
      for (let j = 0; j < count; j++) {
        const x = start + j * 3;
        const z = .5 + .27 * sin(j * .85 + 2 * t - .8)
          + .15 * cos(j * 2.4 - 3 * t) + .08 * sin(j * 3.3 + 4 * t);
        const top = h - round(1 + (h - 3) * z);
        for (let y = top; y < h; y++) { dot(x, y); dot(x + 1, y); }
        dot(x, top - 2); dot(x + 1, top - 2);
      }
    });

    const rocket = [
      '##..............',
      '.####...........',
      '..##########....',
      '.##.####..####..',
      '.##.###....####.',
      '.##.####..####..',
      '..##########....',
      '.####...........',
      '##..............'
    ];
    loop('rakete', 'Raketenflug', 8, w / 2, (i, t) => {
      const x = cx - 6 + round(2 * cos(t)), y = cy - 4 + round(.9 * sin(2 * t));
      for (const [start, row, r] of [[4, 2, 2], [12, 8, 1], [29, 1, 1], [38, h - 3, 2], [0, 6, 1], [33, 4, 1]]) {
        const sx = mod(start - i * 2, w);
        if (sx < x - 8 || sx > x + 17) spark(sx, row, r);
      }
      sprite(x, y, rocket);
      const f = i % 2;
      line(x - 2 - f, y + 3, x - 1, y + 3);
      line(x - 5 + f, y + 4, x - 2, y + 4);
      line(x - 2 - f, y + 5, x - 1, y + 5);
      dot(x - 7 + f, y + 4);
    });

    loop('geist', 'Hüpfgeist', 8, 24, (i, t) => {
      const x = cx - 7 + round(8 * sin(t));
      const lift = round((h - 9) * abs(cos(2 * t)));
      const y = h - 9 - lift, look = cos(t) >= 0 ? 1 : -1;
      sprite(x, y, [
        '.....####.....',
        '...########...',
        '..##########..',
        '..##########..',
        lift ? '##############' : '.############.',
        lift ? '##############' : '##############',
        '..##########..',
        i % 4 < 2 ? '..##..##..##..' : '....##..##....'
      ]);
      for (const dx of [4, 8]) {
        dot(x + dx + look, y + 3, 0); dot(x + dx + look, y + 4, 0);
      }
      const shadow = 4 - lift;
      line(x + 7 - shadow, h - 1, x + 6 + shadow, h - 1);
      for (let j = 0; j < 3; j++) {
        const p = (i + j) % 4;
        spark(x + 6 - look * (10 + 3 * j), y + 5 - p, [1, 2, 1, 0][p]);
      }
    });

    loop('puls', 'Herzschlag', 8, w / 2, i => {
      const trace = [[-11, 0], [-9, -1], [-7, 0], [-4, 0], [-3, 2],
        [-1, -5], [1, h - 1 - cy], [3, 0], [6, 0], [8, -2], [11, 0]];
      for (const offset of [0, w]) {
        const x = cx + offset - i * 2;
        line(x - cx, cy, x - 11, cy);
        for (let k = 1; k < trace.length; k++) {
          const [a, b] = trace[k - 1], [c, d] = trace[k];
          line(x + a, cy + b, x + c, cy + d);
        }
        line(x + 11, cy, x + cx, cy);
      }
    });

    loop('feuerwerk', 'Feuerwerk', 8, 24, i => {
      // Embers from the previous salvo drift down between launches.
      for (let j = 0; j < 11; j++) {
        const age = (i + j * 7) % 12;
        if (age < 10) dot((j * 17 + 3) % w + sin(age * .45 + j), age);
      }
      for (const [x, y, phase] of [[7, 5, 18], [cx, 5, 11], [w - 8, 5, 4]]) {
        const k = (i + phase) % 24;
        if (k < 5) line(x, h - 1 - k, x, h - k);
        else if (k < 8) spark(x, y, k - 4);
        else if (k <= 20) {
          const age = k - 8, r = 2.5 + age * .52;
          for (let j = 0; j < 12; j++) {
            if (age >= 8 && (j + age) % 3 === 0) continue;
            const a = j * tau / 12;
            const d = j % 2 ? r : r * .9, fall = Math.max(0, age - 3) ** 2 / 13;
            const length = age < 7 ? 1.6 : 0;
            line(x + d * cos(a), y + d * sin(a) + fall,
              x + (d - length) * cos(a), y + (d - length) * sin(a) + fall);
          }
          if (age <= 4) dot(x, y);
        }
      }
    });

    loop('smiley', 'Zwinkern', 7, 16, (i,t) => {
      const x = cx - 6 + round(2*sin(t));
      sprite(x, 0, [
        '....####....',
        '..##....##..',
        '.#........#.',
        '.#..#.....#.',
        '#...#......#',
        '#..........#',
        '#..#....#..#',
        '.#..####..#.',
        '.#........#.',
        '..##....##..',
        '....####....'
      ]);
      if (i < 3) line(x + 6, 4, x + 8, 4);
      else line(x + 7, 3, x + 7, 4);
      const radius = 8 + round(1.5 * (1 - cos(tau * i / 8)));
      for (const sign of [-1, 1]) {
        const a = cx + sign * radius - (sign === 1 ? 1 : 0);
        line(a + sign, cy, a + 4 * sign, cy);
        for (const dy of [-1, 1]) line(a, cy + 2 * dy, a + 2 * sign, cy + 4 * dy);
        spark(cx+18*sign,cy+3*sin(i*tau/16+sign),i%8<3?2:1);
      }
    });

    loop('welle', 'Wellen', 7, 12, (_, t) => {
      let prev = 0;
      for (let x = 0; x < w; x++) {
        const a = x * tau / w;
          const d = sin(a * 2 - t / 2 + .5) * (3.5 + 1.1 * cos(a + t));
        if (x === 0) prev = d;
        for (const s of [1, -1]) line(x ? x - 1 : 0, (h - 1) / 2 + s * prev, x, (h - 1) / 2 + s * d);
        prev = d;
      }
    });

    loop('meteor', 'Sternschnuppen', 8, 20, i => {
      for (const [x, y, phase] of [[4, 1, 1], [8, 8, 0], [19, 3, 2], [27, 9, 6], [w - 3, 2, 4]]) {
        spark(x, y, [0, 1, 1, 1, 2, 1, 1, 0, 0, 0][(i + phase) % 10]);
      }
      for (const [start, offset] of [[15, 7], [cx + 9, 2], [w + 4, 10], [cx + 2, 15]]) {
        const y = (i + offset) % 20 - 2, x = start - y * 1.6;
        spark(x, y, 2);
        line(x + 1, y - 1, x + 7, y - 4);
        line(x + 9, y - 5, x + 11, y - 6);
      }
    });

    loop('katze', 'Schlafmütze', 7, 24, (i, t) => {
      const x = cx - 14, y = h - 8;
      sprite(x + 10, y + (sin(t) > .3 ? 0 : 1), [
        '...######...',
        '.##########.',
        '############',
        '############',
        '############',
        '############',
        '############'
      ]);
      sprite(x, y, [
        i === 9 ? '.........#.' : '.#.......#.',
        '.##.....##.',
        '.#########.',
        '###########',
        '#..#####..#',
        '#####.#####',
        '.#########.',
        '..##################'
      ]);
      const tip = round(2 * sin(2 * t));
      line(x + 20, y + 7, x + 24, y + 7);
      line(x + 24, y + 7, x + 26, y + 5);
      line(x + 26, y + 5, x + 26 + tip, y + 3);
      line(x + 26 + tip, y + 3, x + 25 + tip, y + 2 + cos(t));
      // A dream of a fish in the empty corner above the pillow.
      const fx = x - 3 + round(4 * sin(t)), fy = round(.5 + .5 * cos(2 * t));
      sprite(fx, fy, ['#..###', '####.##', '#..###']);
      dot(x + 7, y - 1);
      const z = (i + 13) % 24;
      if (z < 21) sprite(x + 22 + floor(z / 3), Math.max(0, 3 - floor(z / 4)),
        z < 9 ? ['###', '.#.', '###'] : ['#####', '...#.', '..#..', '.#...', '#####']);
    });

    loop('fisch', 'Aquarium', 7, 20, (i, t) => {
      const x = cx - 9 + round(3 * sin(t)), y = cy - 4 + round(sin(2 * t));
      sprite(x, y, [
        '.......###..',
        '...########.',
        '.#####.#####',
        '##..##.#####',
        '##..##.#####',
        '.#####.#####',
        '..#########.',
        '......###...'
      ]);
      sprite(x + 12, y + 1, cos(5 * t) > 0 ?
        ['...#', '..##', '####', '####', '..##', '...#'] :
        ['..#', '.##', '###', '###', '.##', '..#']);
      for (const k of [i, (i + 10) % 20]) {
        const bx = cx - 13 + round(sin(k * .4)), by = h - 3 - floor(k * .65);
        if (k < 6) dot(bx, by);
        else sprite(bx - 1, by, ['.#.', '#.#', '.#.']);
      }
      for (const a of [3, w - 5]) {
        for (let j = 0; j < 5; j++) {
          dot(a + sin(t + j), h - j - 1);
          if (j < 3) dot(a + 3 + sin(t - j), h - j - 1);
        }
      }
    });

    loop('regen', 'Pixelregen', 8, 12, i => {
      for (let x = 1; x < w; x += 2) {
        const seed = floor(8191 * (1 + sin(x * 13.31)));
        const y = mod(seed + i * (x % 3 ? 1 : 2), 12);
        const len = 1 + floor(seed / 12) % 4;
        for (let j = 0; j < len; j++) dot(x, mod(y - j, 12));
        dot(x, mod(y - len - 1, 12));
      }
    });
    drawCongress(kit);
    drawNature(kit);
    drawWorlds(kit);
    drawStudio(kit);
    drawGaming(kit);
    drawArcade(kit);
    drawWitches(kit);
    drawSilvester(kit);
    drawQuest(kit);
    drawParty(kit);
    drawMilitary(kit);
    drawCyber(kit);
    drawFaces(kit);
    drawSport(kit);
    drawMotors(kit);
    drawRescue(kit);
    drawMachines(kit);
    drawOcean(kit);
    drawWild(kit);
    drawSpooky(kit);
    drawPirates(kit);
    drawFood(kit);
    drawLove(kit);
    drawHolidays(kit);
    drawBand(kit);
    drawFlight(kit);
    drawDinos(kit);
    drawCats(kit);
    drawWorkshop(kit);
    drawHabitats(kit);
    drawJourneys(kit);
    drawShowtime(kit);
    drawDiscovery(kit);
    drawRobots(kit);
    drawGarden(kit);
  }
  globalThis.makeArt = (w, h) => {
    const art = drawFilm(w,h,drawGallery);
    for (const a of art) {
      const extra = extraTopics.get(a.id) || [];
      a.topics = collections.has(a.category) ? [...extra, a.category] : [a.category, ...extra];
    }
    return art;
  };
})();
