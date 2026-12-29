// Original, silent silhouettes for the little monochrome stage.
(() => {
  globalThis.drawParty = ({ w, h, cx, cy, loop, dot, line, sprite, spark }) => {
    const { sin, cos, round, floor, PI } = Math
    const party = (id, name, n, draw, speed = 7) =>
      loop('party-' + id, name, speed, n, draw, 'Party')
    const sides = [-1, 1]
    // Distance from the centre seam, so a pair stays symmetrical on either display.
    const side = (s, x) => s < 0 ? cx - 1 - x : cx + x
    const glint = (x, y, t) => spark(x, y, 1 + round(cos(t)))
    const wave = (s, x, y, r) => {
      for (let k = -r; k <= r; k++)
        dot(side(s, x + round(r * .55 * cos(k * PI / (2 * r)))), y + k)
    }

    party('disco', 'Discokugel', 24, (i, t) => {
      line(cx, 0, cx, 1)
      const widths = [2, 4, 5, 5, 5, 5, 5, 5, 4, 2]
      for (let y = 0; y < widths.length; y++) {
        const radius = widths[y]
        for (let x = -radius; x < radius; x++) {
          const facet = floor(8 * Math.asin((x + .5) / radius) / PI + i / 3)
          if (y === 0 || y === 9 || x === -radius || x === radius - 1 ||
              (facet + floor((y - 1) / 2)) % 2 === 0) dot(cx + x, y + 1)
        }
      }
      for (const s of sides) {
        const a = round(1.7 * sin(t * 2 + s))
        for (const dir of sides)
          line(side(s, 7), cy + dir * 2, side(s, 12), cy + dir * 3 + a)
        glint(side(s, 16), cy - 2 * s, t + s)
        glint(side(s, 19), cy + 2 * s, t * 2 - s)
      }
    })

    party('prost', 'Zum Wohl!', 24, (i, t) => {
      const travel = round(4 * (1 - cos(t)) / 2)
      const lift = round((1 - cos(t)) / 2)
      for (const s of sides) {
        const x = d => side(s, d + travel)
        const y = 1 + lift
        // The feet lag the rims as the glasses tilt inwards.
        const tilt = travel === 0 ? 2 : travel <= 2 ? 1 : 0
        for (let row = 0; row < 8; row++) {
          const a = round(row * tilt / 7)
          for (let k = 0; k < 7; k++) {
            if (row === 0 && k % 3 === 0) continue
            if (row < 2 || row === 7 || k === 0 || k === 6 ||
                (row > 2 && row < 6 && (k === 2 || k === 4))) dot(x(k + a), y + row)
          }
          if (row === 2 || row === 5) line(x(6 + a), y + row, x(8 + a), y + row)
          if (row === 3 || row === 4) dot(x(9 + a), y + row)
        }
        const k = (i + 2) % 24
        if (k < 7) spark(x(9 + k), 2 + floor(k / 3), k < 4 ? 2 : 1)
        glint(side(s, 18), 6, t - s)
      }
    }, 6)

    party('konfetti', 'Konfettikanonen', 28, i => {
      for (const s of sides) {
        const cone = ['..#......','..##.....','.####....','.##.##...','.###.##..','###.#.##.','##.#.###.','####.....','##.......']
        cone.forEach((row,b) => [...row].forEach((v,a) => {
          if (v === '#') dot(side(s,20-a), h-9+b)
        }))
        // Three overlapping bursts follow parabolas with different launch angles.
        for (let j = 0; j < 11; j++) {
          const age = (i + (j % 3) * 9 + (s > 0 ? 4 : 0)) % 28
          const v = 1.15 + (j * 7 % 11) * .065
          const x = side(s, 15 - age * (.5 + j % 4 * .42))
          const y = h - 6 - age * v + .102 * age * age
          dot(x, y)
          if (j % 3 === 1) dot(x + sin(age), y + cos(age))
        }
      }
    })

    party('tanz', 'Tanzcrew', 24, (_, t) => {
      for (let j = -1; j <= 1; j++) {
        const a = t * 2 + j * 1.15
        const base = cx + j * 14
        const lean = round(1.3 * sin(a)), bob = round(.5 + .48 * cos(2 * a))
        const x = base + lean, y = bob
        sprite(x - 1, y, ['###', '###'])
        line(x, y + 2, base, 6)
        line(x - 1, y + 3, x + 1, y + 3)
        for (const s of sides) {
          const reach = round(2.5 * s * cos(a))
          const knee = 7 + (s * sin(a) > .3 ? 0 : 1)
          line(x + s, y + 3, base + 3 * s, y + 4)
          line(base + 3 * s, y + 4, base + 5 * s, y + 3 + reach)
          line(base, 6, base + s * 2, knee)
          line(base + s * 2, knee, base + 3 * s, knee + 2)
          dot(base + 4 * s, knee + 2)
        }
      }
    }, 6)

    party('laser', 'Lasernacht', 28, (_, t) => {
      const right = w - 1
      for (const s of sides) {
        const start = s === 1 ? 2 : right - 2
        sprite(start - 2, h - 3, ['.###.', '#####', '#####'])
        for (let b = -1; b <= 1; b++) {
          const target = round(cx + 7 * b + 10 * cos(t)) - (s > 0 ? 1 : 0)
          line(start, h - 4, target, 0)
        }
      }
      // A tiny audience against the light.
      for (let x = 7; x < right - 5; x += 4) {
        const y = h - 2 - round(.5 + .5 * sin(x + t * 4))
        line(x, y, x, h - 1)
        line(x, h - 1, x - 1, h - 1)
        dot(x + 1, h - 1)
      }
    })

    party('ola', 'La-Ola-Welle', 28, (_, t) => {
      for (let j = 0; j < 6; j++) {
        const x = cx - 18 + j * 7
        const lift = Math.max(0, cos(t - j * 2 * PI / 6))
        const y = h - 6 - round(3 * lift)
        sprite(x - 1, y, ['###', '###', '.#.', '###'])
        for (const s of sides) {
          line(x + s, y + 3, x + 3 * s, y + 3)
          line(x + 3 * s, y + 3, x + 3 * s, y + 5 - round(7 * lift))
          line(x + s, y + 4, x + s, h - 1)
        }
        line(x, y + 4, x, h - 1)
      }
    })

    party('dj', 'DJ-Pult', 24, (i, t) => {
      const nod = round(.6 * sin(t * 2))
      const face = cx - 4 + round(sin(t))
      sprite(face, 1 + nod, ['..####..', '.#....#.', '#..##..#', '##.##.##', '##....##', '..####..'])
      line(cx - 16, 8, cx + 15, 8)
      for (const s of sides) {
        const x = side(s, 9)
        const offset = round(2 * cos(2 * t + s))
        line(side(s, 2), 6 + nod, x + offset, 7)
        line(x - 3, 10, x + 3, 10)
        dot(x + round(2 * sin(t * 3)), 9)
        for (let j = 0; j < 3; j++) {
          const height = 1 + round(2 * (1 + sin(3 * t + j * 2.2 + s)))
          const bar = side(s, 13 + 3 * j)
          line(bar, 5, bar, 6 - height)
        }
      }
      for (let j = 0; j < 3; j++) dot(cx - 2 + j * 2, 9 + ((floor(i / 4) + j) % 2))
    })

    const glasses = [
      '#########################',
      '.##########...##########.',
      '..########.....########..',
      '...######.......######...',
      '....####.........####....'
    ]
    party('brille', 'Sonnenbrille', 24, (i, t) => {
      const x = cx - 12, y = 2 + round(sin(t))
      sprite(x, y, glasses)
      // Diagonal glints stay inside the lens outlines.
      for (const start of [1, 14]) for (let k = 1; k < 4; k++) {
        const a = start + i % 12 - k
        if (glasses[k][a - 1] === '#' && glasses[k][a + 1] === '#') dot(x + a, y + k, 0)
      }
      for (const s of sides) glint(side(s, 17), cy + s, t * 2 - s)
      sprite(cx - 3, y + 6, ['#.....#', '.#####.'])
    }, 6)

    party('daumen', 'Daumen hoch', 20, (_, t) => {
      const y = round(.5 - .48 * cos(t))
      sprite(cx - 7, y, ['......##......','......###.....','......###.....','.....###......','###.##########','###.##########','###.#########.','###.#########.','#.#.########..','###..#######..'])
      for (const s of sides) {
        const p = round(1.7 * sin(t * 2 + s * .55))
        for (let j = -1; j <= 1; j++)
          line(side(s, 11 + p), cy + 2 * j, side(s, 15 + p), cy + 4 * j)
        glint(side(s,19),cy+3*sin(t+s),t+s)
      }
    }, 6)

    party('rock', 'Rockzeichen', 16, (_, t) => {
      const x = cx - 5 + round(1.4 * sin(t))
      sprite(x, 0, ['##.........','##......##.','##......##.','##......##.','##.##.####.','##.##.####.','##.##....##','###...#####','.#########.','..#######..','..#######..'])
      for (const s of sides) {
        const y = 1 + round(sin(t * 2 + s))
        const left = side(s, 14)
        sprite(left - 3, y, ['...###.', '..###..', '.###...', '#######', '...###.', '..###..', '..##...', '.#.....'])
      }
    })

    party('boombox', 'Ghettoblaster', 24, (_, t) => {
      const y = h - 9
      sprite(cx - 5, y - 2, ['##########', '#........#'])
      line(cx - 13, y, cx + 12, y)
      line(cx - 13, h - 1, cx + 12, h - 1)
      for (const s of sides) {
        line(side(s, 12), y, side(s, 12), h - 1)
        const x = side(s, 8)
        sprite(x - 2, y + 2, ['.###.','#...#','#...#','#...#','.###.'])
        const pulse = round(.5 + .48 * cos(t * 3 + s))
        line(x - pulse, y + 4, x + pulse, y + 4)
        // The outside ring follows the speaker cone with a slight delay.
        wave(s, 14 + pulse, y + 4, 2)
        wave(s, 17 + round(1.5*cos(3*t+s-.9)), y + 4, 4)
        dot(x+cos(t*3),y+4+sin(t*3))
      }
      sprite(cx - 3, y + 2, ['######','......','######','#....#','######'])
      dot(cx - 2 + round(1.5 * (1 + sin(t))), y + 1)
    })

    party('mikro', 'Karaoke', 24, (i, t) => {
      const x = cx - 4, y = cy - 5
      sprite(x, y, ['...###...', '..#.#.#..', '..#####..', '#.#.#.#.#', '#.#####.#', '#..###..#', '.#.....#.', '..#####..', '....#....', '....#....', '.#######.'])
      for (const s of sides) {
        const p = i % 8
        for (let j = 0; j < 3; j++) {
          const d = 5 + j * 4 + floor(p / 2)
          wave(s, d, cy - 1, 1 + round(d / 5))
        }
        glint(side(s,20),cy,s+t*2)
      }
    })

    party('noten', 'Notenwirbel', 28, (_, t) => {
      for (let j = -2; j <= 2; j++) {
        const x = cx + j * 9 - 3 + round(sin(t + j))
        const y = 2 + round(1.9 * sin(t * 2 + j * 1.2))
        sprite(x, y, j % 2 ? ['..#####','..#####','..#...#','..#...#','.##..##','###.###','##..##.'] :
          ['..##...', '..###..', '..#.##.', '..#..#.', '.##....','###....','##.....'])
      }
    })

    party('torte', 'Geburtstag', 24, (i, t) => {
      const y = h - 5
      sprite(cx - 9, y, ['.################.', '##..##..##..##..##', '#.##..##..##..##.#', '##################', '#................#'])
      line(cx - 12, h - 1, cx + 11, h - 1)
      for (const a of [-5, 0, 5]) {
        const x = cx + a
        line(x, y - 3, x, y - 1)
        // A gust blows out the row of candles, then they relight in turn.
        const k=(i+24-a/5*2)%24
        if(k<15){
          dot(x, y - 5)
          dot(x + sin(i * PI / 3 + a), y - 6)
        }else{
          dot(x+(k-15)*.6,y-4-(k-15)*.35)
        }
      }
      for (const s of sides) {
        for(let j=0;j<4;j++){
          const k=(i+6*j+3*s+24)%24
          const x=side(s,14+j*2)+sin(t*2+j)
          glint(x,k*h/24,t*2+j)
        }
      }
    }, 6)

    party('ballons', 'Luftballons', 32, (i, t) => {
      for (let j = -1; j <= 1; j++) {
        const x = cx + j * 14 + round(1.5 * sin(t + j * 2))
        // Let each balloon drift through the top edge and back from below.
        const y = h - floor(((i + (j + 1) * 11) % 32) * (h + 11) / 32)
        sprite(x - 3, y, ['..###..', '.#.###.', '#.#####', '#######', '.#####.', '..###..', '...#...'])
        for (let k = 0; k < 4; k++) dot(x + sin(t * 2 + k), y + 7 + k)
      }
      for (const s of sides) glint(side(s, 7), cy + s * 2, t - s)
    })

    party('foto', 'Sofortbild', 32, i => {
      const t = (i + 7) % 32
      const x = cx - 11, y = cy - 4
      sprite(x - 5, y, ['...####...', '.########.', '#........#', '#..####..#', '#.#.##.#.#', '#..####..#', '#........#', '.########.'])
      const length = Math.min(7, t, 32 - t)
      line(x + 7, cy, x + 7 + length, cy)
      dot(x + 6 + length, cy - 1); dot(x + 6 + length, cy + 1)
      const dy = Math.max(0, 10 - length * 2)
      sprite(cx + 6, y + dy, ['##########','#........#','#..#...#.#','#.#.#....#','##...##..#','#.....####','##########','##########'])
      // The film develops from a moving glint to a crisp landscape.
      if (t >= 7 && t <= 24) {
        const shine=t-7
        for(let j=1;j<=5;j++){
          const u=shine-j
          if(u>=1&&u<=8)dot(cx+6+u,y+j)
        }
        spark(cx+18,cy+3*sin(shine*.4),t%6<3?2:1)
      }
      if (t < 6) spark(x + 5, y, t < 3 ? 3 : 2)
    }, 6)
  }
})()
