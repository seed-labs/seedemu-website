// Adapted from the supplied SkySEED presentation, act two (00:25.0 to 00:32.8).
(() => {
  'use strict';
  const player = document.querySelector('[data-clip="link-selection"]');
  const canvas = player.querySelector('canvas');
  const c = canvas.getContext('2d', { alpha: false });
  const templateBrand = [
    player.querySelector('[data-brand="skyseed"]'),
    player.querySelector('[data-brand="lab"]'),
  ];
  let english = true;
  const W = 1280,
    H = 720,
    paper = '#FAFAF7',
    ink = '#242927',
    sub = '#5C6561',
    line = '#C9D2D5',
    white = '#FFFFFF',
    teal = '#087C75',
    amber = '#A85C20',
    blue = '#385686',
    mono = '"DejaVu Sans Mono", monospace',
    sans = '"MiSans","Noto Sans CJK SC","Microsoft YaHei",Arial,sans-serif';
  const clamp = (x) => Math.max(0, Math.min(1, x)),
    mix = (a, b, q) => a + (b - a) * q,
    S = (t, a, b) => {
      let q = clamp((t - a) / (b - a));
      return q * q * (3 - 2 * q);
    };
  function box(x, y, w, h, color, edge = null, width = 1) {
    if (color) {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    }
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = width;
      c.strokeRect(x, y, w, h);
    }
  }
  function poly(points, color, edge, w = 1) {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    if (color) {
      c.fillStyle = color;
      c.fill();
    }
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function ln(pts, col = line, w = 1, dash = []) {
    c.beginPath();
    c.setLineDash(dash);
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
    c.setLineDash([]);
  }
  function circle(x, y, r, col, edge, w = 1) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    if (col) {
      c.fillStyle = col;
      c.fill();
    }
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = w;
      c.stroke();
    }
  }

  const englishLabels = {
    '怎样运行一座天地网络？': ['How a satellite network runs', 900],
    卫星网络场景: ['Scene', 118],
    '星座  /  地面网  /  软件': ['Orbits / Ground / Software', 171],
    'SEED 基座': ['SEED Emulator', 218],
    卫星与地面站: ['Satellites and ground stations', 185],
    地面路由器与服务器: ['Ground routers and servers', 185],
    'P&C 规划器': ['P&C planner', 218],
    链路计划: ['Link plan', 185],
    预计算路由计划: ['Precomputed routes', 185],
    构建节点: ['Build nodes', 108],
    执行计划: ['Apply plan', 108],
    天地一体的容器网络: ['Container network', 164],
    '每星 4 条激光链路': ['4 laser links per satellite', 147],
    '每星 3 条激光链路': ['3 laser links per satellite', 147],
    星地无线链路中断: ['Ground links interrupted', 147],
    终端: ['Terminal', 68],
    网关: ['Gateway', 68],
    服务器: ['Server', 52],
    卫星: ['Satellite', 110],
    三层规划器: ['Three-layer planner', 320],
    物理层: ['Physical layer', 96],
    轨道与可见性: ['Orbits & visibility', 96],
    链路层: ['Link layer', 96],
    选择与属性: ['Links & properties', 96],
    网络层: ['Network layer', 96],
    选路与交付: ['Routing & delivery', 96],
    轨道位置模型: ['Orbit model', 146],
    候选链路模型: ['Link candidates', 165],
    星间连接: ['Neighbor links', 84],
    属性调整: ['Link settings', 80],
    '扰动 Hook': ['Fault hook', 81],
    路由模型: ['Routing model', 87],
    规则交付: ['Apply rules', 80],
    'Zone 服务分配': ['Zone assignment', 91],
    四邻连接模型: ['4-neighbor model', 90],
    三邻连接模型: ['3-neighbor model', 90],
    电磁干扰模型: ['Interference model', 105],
    可替换模型: ['Swappable model', 100],
    '扩展接口 Hook': ['Extension hook', 174],
    读入场景: ['Load scene', 113],
    替换连接模型: ['Switch link model', 113],
    插入干扰模型: ['Insert interference', 113],
    模型已锁定: ['Model locked', 113],
  };
  function txt(t, x, y, size = 18, color = ink, weight = 500, align = 'left', font = sans) {
    if (english) {
      const label = englishLabels[t];
      if (label) {
        t = label[0];
        c.font = weight + ' ' + size + 'px ' + font;
        if (c.measureText(t).width > label[1]) size *= label[1] / c.measureText(t).width;
      }
    }
    c.fillStyle = color;
    c.font = weight + ' ' + size + 'px ' + font;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillText(t, x, y);
  }
  function draw(q, fn) {
    if (q <= 0) return;
    c.save();
    c.globalAlpha *= clamp(q);
    fn();
    c.restore();
  }
  function clip(x, y, w, h, fn) {
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    fn();
    c.restore();
  }
  function image(src, x, y, w, h) {
    if (src.naturalWidth) c.drawImage(src, x, y, w, h);
  }
  function arr(path, q, col = teal, w = 2) {
    if (q <= 0) return;
    let lens = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
    let left = q * lens.reduce((a, b) => a + b, 0);
    let points = [path[0]],
      theta = 0;
    for (let i = 0; i < lens.length; i++) {
      const a = path[i],
        b = path[i + 1],
        k = Math.min(1, left / lens[i]);
      theta = Math.atan2(b[1] - a[1], b[0] - a[0]);
      points.push([mix(a[0], b[0], k), mix(a[1], b[1], k)]);
      left -= lens[i];
      if (left <= 0.001) break;
    }
    ln(points, col, w);
    let [x, y] = points.at(-1);
    if (q > 0.07)
      poly(
        [
          [x, y],
          [x - 6 * Math.cos(theta) + 3 * Math.sin(theta), y - 6 * Math.sin(theta) - 3 * Math.cos(theta)],
          [x - 6 * Math.cos(theta) - 3 * Math.sin(theta), y - 6 * Math.sin(theta) + 3 * Math.cos(theta)],
        ],
        col,
      );
  }
  function brandBar() {
    if (english) {
      clip(80, 24, 92, 45.3, () => image(templateBrand[1], 80, 24, 280, 45.3));
      txt('ZHEJIANG UNIVERSITY', 177, 37, 15, '#164b71', 700);
      txt('State Key Laboratory of', 177, 52, 11, '#164b71', 600);
      txt('Blockchain and Data Security', 177, 65, 11, '#164b71', 600);
    } else {
      image(templateBrand[1], 80, 24, 280, 45.3);
    }
    image(templateBrand[0], 920, 23, 200, 42.7);
  }
  function dotAlong(points, f, r, color) {
    const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
    let d = clamp(f) * lengths.reduce((a, b) => a + b, 0);
    for (let i = 0; i < lengths.length; i++) {
      if (d <= lengths[i] || i === lengths.length - 1) {
        const q = clamp(d / lengths[i]);
        circle(mix(points[i][0], points[i + 1][0], q), mix(points[i][1], points[i + 1][1], q), r, color);
        break;
      }
      d -= lengths[i];
    }
  }
  function scenarioCard(x, y, w, h) {
    const scale = h / 64;
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    const width = w / scale;
    poly(
      [
        [0, 0],
        [width - 13, 0],
        [width, 13],
        [width, 64],
        [0, 64],
      ],
      '#E3EFEA',
      '#6D988D',
      1.3,
    );
    const net = [
      [12, 42],
      [27, 17],
      [43, 27],
      [34, 45],
    ];
    ln([net[0], net[1], net[2], net[3], net[0]], teal, 1);
    ln([net[0], net[2]], teal);
    for (const [i, p] of net.entries()) circle(...p, i === 0 ? 3.4 : 2.6, teal);
    txt('卫星网络场景', 60, 25, 19, ink, 650);
    txt('星座  /  地面网  /  软件', 60, 46, 13, sub);
    for (let i = 0; i < 6; i++) box(width - 50 + i * 6, 57, 3, 7, '#AB874A');
    c.restore();
  }
  function drawerBay(x, y, w, label = '') {
    const h = 37;
    box(x, y, w, h, '#CBD6CF', '#728781');
    box(x + 3, y + 3, w - 6, h - 6, '#293E38');
    for (const offset of [7, h - 7])
      ln(
        [
          [x + 6, y + offset],
          [x + w - 6, y + offset],
        ],
        '#697F73',
        1.1,
      );
    for (let j = 0; j < 5; j++) box(x + w - 25 + j * 3, y + 12, 1.3, 11, '#87967D');
    if (label) txt(label, x + w / 2, y + 18, 14, '#C4D5CA', 550, 'center');
  }
  function cartridge(x, y, w, label, depth, color) {
    const d = clamp(depth),
      travel = 1 - d,
      dx = 36 * travel,
      dy = 15 * travel;
    draw(S(d, 0, 0.38), () => {
      c.translate(dx, dy);
      const bevel = '#6E8476',
        fill = color === amber ? '#EEDDC1' : '#CFE3D8';
      if (travel > 0.001) {
        poly(
          [
            [x + 5, y + 5],
            [x + 5 - dx, y + 5 - dy],
            [x + w - 8 - dx, y + 5 - dy],
            [x + w - 8, y + 5],
          ],
          '#829D8D',
          bevel,
        );
        for (let k = 0; k < 6; k++) {
          const u = x + 19 + k * 13;
          ln(
            [
              [u, y + 3],
              [u - dx * 0.86, y + 3 - dy * 0.86],
            ],
            '#DCC895',
            1.4,
          );
        }
        poly(
          [
            [x + w - 8, y + 5],
            [x + w - 8 - dx, y + 5 - dy],
            [x + w - 8 - dx, y + 29 - dy],
            [x + w - 8, y + 29],
          ],
          '#617B6B',
          bevel,
        );
      }
      poly(
        [
          [x + 3, y + 5],
          [x + 8, y + 1],
          [x + w - 6, y + 1],
          [x + w - 10, y + 5],
        ],
        '#EBF1E8',
        bevel,
      );
      box(x + 3, y + 5, w - 13, 27, fill, bevel);
      box(x + 9, y + 9, 3, 18, color);
      txt(label, x + w / 2 - 2, y + 18, 15, color, 650, 'center');
      const latch = S(d, 0.76, 0.99);
      box(x + w - 19, y + 9, 6, 18, '#96A599');
      box(x + w - 19, y + 10 + 10 * latch, 6, 4, '#485F51');
      draw(latch, () => box(x + w - 19, y + 20, 6, 4, '#377964'));
    });
  }
  function rackDrawer(x, y, w, label, depth, color, empty = false) {
    drawerBay(x, y, w, empty ? label : '');
    if (!empty) cartridge(x, y, w, label, depth, color);
  }
  function zoneSocket(x, y, w) {
    const h = 37;
    // A keyed, side-entry connector with a recessed metal rim and a shaped aperture.
    const outline = [
      [x + 1, y + 7],
      [x + 9, y],
      [x + w - 9, y],
      [x + w - 1, y + 8],
      [x + w - 1, y + h - 9],
      [x + w - 10, y + h - 1],
      [x + 22, y + h - 1],
      [x + 16, y + h - 6],
      [x + 1, y + h - 6],
    ];
    poly(outline, '#ADBBB4', '#64796C', 1.2);
    poly(
      outline.map(([px, py]) => [x + (px - x) * 0.94 + 3, y + (py - y) * 0.75 + 4]),
      '#334B45',
      '#EDF2EB',
      0.9,
    );
    for (let j = 0; j < 4; j++)
      ln(
        [
          [x + 12 + j * 5, y + 26],
          [x + 15 + j * 5, y + 26],
        ],
        '#D6BA79',
        1.3,
      );
    txt('Zone 服务分配', x + w * 0.53, y + 16, 13.6, '#D7E6DE', 600, 'center');
    ln(
      [
        [x + w - 10, y + 11],
        [x + w - 10, y + 25],
      ],
      '#89A18F',
      2.1,
    );
  }
  function screw(x, y) {
    circle(x, y, 2.2, '#9CAD9F');
    ln(
      [
        [x - 1, y + 0.8],
        [x + 1, y - 0.8],
      ],
      '#63776E',
      0.6,
    );
  }
  function sceneSocket(t, x, y) {
    const slide = S(t, 10.84, 12.24),
      lock = S(t, 12.21, 12.52),
      alpha = S(t, 9.62, 10.35);
    // The recessed mouth and its rear lip are behind the cartridge. The front lip masks the gold pins.
    const a = x + 143,
      b = x + 425,
      front = y - 8,
      back = y - 29;
    poly(
      [
        [a - 11, front + 3],
        [a + 15, back - 4],
        [b + 27, back - 4],
        [b + 2, front + 3],
      ],
      '#C4D1CB',
      '#6E867C',
      1.2,
    );
    poly(
      [
        [a - 3, front],
        [a + 18, back],
        [b + 17, back],
        [b - 2, front],
      ],
      '#203933',
      '#57776D',
      1.15,
    );
    for (let k = 0; k < 15; k++)
      ln(
        [
          [a + 12 + k * 18, front - 2],
          [a + 18 + k * 18, front - 7],
        ],
        '#8A9374',
        1.2,
      );
    draw(alpha, () => {
      const bx = a + 21,
        by = y - 119 - 25 * (1 - S(t, 9.65, 10.63)) + 90 * slide,
        w = 245,
        h = 77,
        dx = 12,
        dy = -10;
      c.save();
      c.beginPath();
      c.rect(a - 7, y - 155, b - a + 40, 146);
      c.clip();
      poly(
        [
          [bx, by],
          [bx + dx, by + dy],
          [bx + w + dx, by + dy],
          [bx + w, by],
        ],
        '#ECF3EF',
        '#4C6C60',
      );
      poly(
        [
          [bx + w, by],
          [bx + w + dx, by + dy],
          [bx + w + dx, by + h + dy],
          [bx + w, by + h],
        ],
        '#608073',
        '#476658',
      );
      poly(
        [
          [bx, by],
          [bx + w, by],
          [bx + w, by + h],
          [bx + 13, by + h],
          [bx, by + h - 12],
        ],
        '#BDD2C4',
        '#4B6C5E',
        1.55,
      );
      box(bx + 9, by + 8, w - 18, 10, '#789587');
      box(bx + 12, by + 23, 123, 33, '#E5EEE5', '#86A793');
      txt('卫星网络场景', bx + 73, by + 39, 17, '#254D40', 650, 'center');
      for (let k = 0; k < 4; k++) {
        ln(
          [
            [bx + 147, by + 22 + k * 7],
            [bx + 161 + k * 4, by + 22 + k * 7],
            [bx + 169 + k * 4, by + 30 + k * 7],
            [bx + 205, by + 30 + k * 7],
          ],
          '#678D7C',
          1,
        );
        circle(bx + 206, by + 30 + k * 7, 1.8, '#507968');
      }
      for (let k = 0; k < 19; k++) box(bx + 12 + k * 12, by + h - 10, 6, 10, '#D6B36C', '#96814E', 0.45);
      [bx + 17, bx + w - 16].forEach((xx) => screw(xx, by + 12));
      c.restore();
    });
    poly(
      [
        [a - 8, front],
        [b, front],
        [b - 3, front + 6],
        [a - 10, front + 6],
      ],
      '#90A597',
      '#647E70',
    );
    [a + 2, b - 15].forEach((xx) => {
      box(xx, front - 4, 13, 7, '#385B4C');
      box(xx + 3 + 3 * lock, front - 3, 4, 4, lock > 0.8 ? '#9BD6A2' : '#BBAC76');
    });
  }
  function rack(t) {
    const x = 650,
      y = 251,
      w = 557,
      h = 298;
    const feed = S(t, 10.84, 12.24);
    poly(
      [
        [x, y],
        [x + 33, y - 34],
        [x + w + 22, y - 34],
        [x + w, y],
      ],
      '#E1E9E4',
      '#839990',
      1.3,
    );
    poly(
      [
        [x + w, y],
        [x + w + 22, y - 34],
        [x + w + 22, y + h - 24],
        [x + w, y + h],
      ],
      '#C5D4CA',
      '#7B9084',
      1.2,
    );
    for (let i = 0; i < 5; i++)
      ln(
        [
          [x + 33 + i * 9, y - 9],
          [x + 47 + i * 9, y - 23],
        ],
        '#879F90',
        2.2,
      );
    sceneSocket(t, x, y);
    box(x, y, w, h, '#EAF0EB', '#83988B', 1.6);
    box(x + 7, y + 7, w - 14, 34, '#244743');
    txt('P&C', x + 20, y + 25, 21, '#EBF7EF', 700, 'left', mono);
    txt('三层规划器', x + 89, y + 25, 17, '#E8F0EA', 600);
    for (let i = 0; i < 8; i++)
      ln(
        [
          [x + w - 102 + i * 8, y + 14],
          [x + w - 106 + i * 8, y + 29],
        ],
        '#6E8980',
        2,
      );
    circle(x + w - 20, y + 24, 3, feed > 0.98 ? '#9DE7CB' : '#57746B');
    for (const [i, [name, caption]] of [
      ['物理层', '轨道与可见性'],
      ['链路层', '选择与属性'],
      ['网络层', '选路与交付'],
    ].entries()) {
      const yy = y + 50 + i * 77;
      box(x + 9, yy, w - 18, 67, i === 1 ? '#F2F5EE' : '#FBFCF8', '#C5CFC9');
      txt(name, x + 24, yy + 25, 20, ink, 650);
      txt(caption, x + 24, yy + 48, 13, sub);
    }
    const old = S(t, 12.54, 13.4),
      next = S(t, 13.42, 14.55),
      insert = S(t, 15.45, 16.9);
    const A = x + 127,
      Y = y + 65;
    rackDrawer(A, Y, 189, '轨道位置模型', 1, teal);
    rackDrawer(A + 201, Y, 208, '候选链路模型', 1, teal);
    drawerBay(A, Y + 77, 130, '星间连接');
    rackDrawer(A + 138, Y + 77, 130, '属性调整', 1, amber, true);
    drawerBay(A + 277, Y + 77, 132, '扰动 Hook');
    rackDrawer(A, Y + 154, 130, '路由模型', 1, teal);
    rackDrawer(A + 138, Y + 154, 130, '规则交付', 1, amber, true);
    zoneSocket(A + 277, Y + 154, 132);
    cartridge(A, Y + 77, 130, '四邻连接模型', 1 - old, teal);
    cartridge(A, Y + 77, 130, '三邻连接模型', next, teal);
    cartridge(A + 277, Y + 77, 132, '电磁干扰模型', insert, amber);
    for (const [xx, yy] of [
      [x + 5, y + 5],
      [x + w - 5, y + 5],
      [x + 5, y + h - 5],
      [x + w - 5, y + h - 5],
    ])
      screw(xx, yy);
    const labels = [
      [x + 12, '可替换模型', '#D1E7DD', '#799788', teal],
      [x + 144, '扩展接口 Hook', '#EFDFC8', '#A48455', amber],
    ];
    for (const [sx, name, bg, fg, tc] of labels) {
      box(sx, 575, 12, 12, bg, fg);
      txt(name, sx + 20, 581, 15, tc, 600);
    }
    draw(S(t, 10.0, 10.45), () => {
      const bx = 1057;
      box(bx, 565, 149, 33, '#EFF3EF', '#CCD6CD');
      circle(bx + 13, 581.5, 3.3, teal);
      draw(insert, () => circle(bx + 13, 581.5, 3.3, amber));
      const states = [
        [9.95, '读入场景'],
        [12.48, '替换连接模型'],
        [15.4, '插入干扰模型'],
        [16.9, '模型已锁定'],
      ];
      clip(bx + 21, 571, 123, 22, () => {
        for (let i = 0; i < states.length; i++) {
          const [start, label] = states[i],
            end = states[i + 1]?.[0] ?? 100;
          const q = S(t, start, start + 0.33),
            out = S(t, end, end + 0.33);
          draw(q * (1 - out), () =>
            txt(label, bx + 25, 581.5 + 12 * (1 - q) - 12 * out, 15, i === 3 ? amber : teal, 650),
          );
        }
      });
    });
  }
  function movingArrow(path, t, start, end, color) {
    const f = S(t, start, end);
    if (f <= 0) return;
    arr(path, f, color, 1.6);
    if (f < 1) {
      dotAlong(path, f, 5.1, '#DCE6E0');
      dotAlong(path, f, 2.8, color);
    }
  }
  function mesh(t, show, activate) {
    if (show <= 0) return;
    draw(show, () => {
      const x = 56,
        y = 427;
      box(x, y, 524, 165, '#F5F8F5', '#C7D6CC');
      txt('天地一体的容器网络', x + 13, y + 18, 15, teal, 650);
      const sky = [
        [245, 449],
        [394, 481],
        [245, 512],
        [96, 481],
        [277, 466],
        [300, 490],
        [215, 494],
        [191, 472],
      ];
      const land = [
        [83, 553],
        [191, 550],
        [272, 536],
        [349, 550],
        [406, 533],
        [455, 553],
        [517, 536],
        [548, 561],
      ];
      // Two four-node cycles plus a perfect matching give every satellite three neighbours.
      // A second matching adds exactly one neighbour to every satellite.
      const laser = [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 0],
        [4, 5],
        [5, 6],
        [6, 7],
        [7, 4],
        [0, 4],
        [1, 5],
        [2, 6],
        [3, 7],
      ];
      const fourthPort = [
        [0, 7],
        [1, 4],
        [2, 5],
        [3, 6],
      ];
      const earthEdges = [
        [1, 2],
        [2, 3],
        [2, 4],
        [3, 4],
        [3, 5],
        [4, 6],
        [4, 5],
        [5, 6],
        [5, 7],
        [6, 7],
      ];
      const swapped = S(t, 14.72, 15.25),
        disturb = S(t, 17.08, 17.75);
      poly(
        [
          [73, 545],
          [264, 514],
          [561, 544],
          [367, 575],
        ],
        '#EAF0EA',
      );
      for (const [a, b] of earthEdges) ln([land[a], land[b]], '#91AA9A', 1.1);
      draw(activate, () => {
        for (const [a, b] of laser) ln([sky[a], sky[b]], '#7595A3', 1.25);
        draw(1 - swapped, () => {
          for (const [a, b] of fourthPort) ln([sky[a], sky[b]], '#7893A4', 1.25);
        });
        for (const [a, b] of [
          [0, 3],
          [1, 6],
          [2, 2],
          [3, 1],
          [4, 5],
        ]) {
          const hit = a === 3 || a === 4,
            ls = land[a],
            ss = sky[b];
          draw(hit ? 1 - disturb : 1, () => ln([ls, ss], '#94A9A4', 1.2, [3, 3]));
          if (hit)
            draw(disturb, () => {
              const xx = mix(ls[0], ss[0], 0.48),
                yy = mix(ls[1], ss[1], 0.48);
              for (const [p, r] of [
                [ls, 0.19],
                [ss, 0.19],
              ])
                ln([p, [mix(p[0], xx, r), mix(p[1], yy, r)]], '#BB7F50', 1, [2, 3]);
              circle(xx, yy, 5.4, '#F5EADD');
              ln(
                [
                  [xx - 3, yy - 3],
                  [xx + 3, yy + 3],
                ],
                '#9F5C34',
                1.5,
              );
              ln(
                [
                  [xx - 3, yy + 3],
                  [xx + 3, yy - 3],
                ],
                '#9F5C34',
                1.5,
              );
            });
        }
      });
      const route = [land[0], sky[3], sky[7], sky[4], sky[5], sky[1], land[3], land[5], land[6], land[7]],
        f = S(t, 6.8, 8.28);
      draw(S(t, 6.72, 7.04) * (1 - S(t, 11.85, 12.63)), () => {
        arr(route, f, '#BC894D', 1.6);
        dotAlong(route, f, 4.4, '#D39142');
      });
      for (const p of sky) circle(...p, 3.8, '#547E94', '#FAFBF6', 0.9);
      draw(S(t, 11.85, 12.4), () => {
        draw(1 - swapped, () => txt('每星 4 条激光链路', 427, 485, 13, blue, 600));
        draw(swapped, () => txt('每星 3 条激光链路', 427, 485, 13, blue, 600));
        draw(disturb, () => txt('星地无线链路中断', 427, 509, 13, amber, 600));
      });
      for (const [i, [xx, yy]] of land.entries()) {
        if (i === 0 || i === 7) {
          box(xx - 6, yy - 5, 12, 9, '#DDE9E1', '#4D7C68');
          ln(
            [
              [xx - 3, yy + 6],
              [xx + 4, yy + 6],
            ],
            '#4D7C68',
          );
        } else {
          poly(
            [
              [xx, yy - 4],
              [xx + 5, yy],
              [xx, yy + 4],
              [xx - 5, yy],
            ],
            '#65987F',
            '#487B63',
            0.8,
          );
        }
      }
      txt('终端', 84, 575, 13, sub, 500, 'center');
      txt('网关', 350, 573, 13, sub, 500, 'center');
      txt('服务器', 545, 581, 13, sub, 500, 'center');
      txt('卫星', 427, 461, 13, blue, 500);
      ln(
        [
          [418, 461],
          [398, 476],
        ],
        '#95ACBA',
        1,
      );
    });
  }
  // This excerpt starts 13 seconds into the second act of the original timeline.
  function architectureClock(seconds) {
    const keys = [
      [12.72, 8.57],
      [15.15, 12.3],
      [15.65, 12.54],
      [17.7, 14.55],
      [18.1, 14.72],
      [18.8, 15.25],
      [20.6, 15.25],
      [20.8, 15.45],
    ];
    for (let i = 1; i < keys.length; i++) {
      const [end, phase] = keys[i],
        [start, previous] = keys[i - 1];
      if (seconds <= end) return mix(previous, phase, clamp((seconds - start) / (end - start)));
    }
    return keys[keys.length - 1][1];
  }
  function render(elapsed) {
    const actual = elapsed + 13;
    c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const t = architectureClock(actual);
    box(0, 0, W, H, paper);
    brandBar();
    txt('SkySEED', 80, 109, 38, '#162B34', 750);
    txt('怎样运行一座天地网络？', 279, 109, 39, ink, 700);
    ln(
      [
        [80, 139],
        [133, 139],
      ],
      '#D74438',
      2.2,
    );
    const scene = S(t, 1.03, 1.83);
    draw(scene, () => {
      c.translate(0, 9 * (1 - scene));
      scenarioCard(184, 153, 246, 64);
    });
    const top = [
        [307, 217],
        [307, 239],
      ],
      stem = S(t, 1.7, 1.99);
    if (stem) arr(top, stem, '#74968B', 1.3);
    const fork = [
      {
        x: 56,
        end: 2.48,
        start: 1.9,
        tone: teal,
        title: 'SEED 基座',
        lines: ['卫星与地面站', '地面路由器与服务器'],
      },
      {
        x: 335,
        start: 4.36,
        end: 5.07,
        tone: blue,
        title: 'P&C 规划器',
        lines: ['链路计划', '预计算路由计划'],
      },
    ];
    for (const d of fork) {
      const center = d.x + 122;
      movingArrow(
        [
          [307, 239],
          [center, 239],
          [center, 267],
        ],
        t,
        d.start,
        d.end,
        d.tone,
      );
      const enter = S(t, d.end - 0.06, d.end + 0.42);
      draw(enter, () => {
        box(d.x, 273, 245, 97, white, line);
        box(d.x, 273, 245, 3, d.tone);
        txt(d.title, d.x + 14, 297, 22, ink, 650);
        d.lines.forEach((l, j) => {
          const y = 326 + j * 23;
          ln(
            [
              [d.x + 15, y],
              [d.x + 35, y],
            ],
            d.tone,
            1,
          );
          if (d.x > 100) {
            for (const k of [3, 13]) box(d.x + 15 + k, y - 3, 3, 6, d.tone);
          } else {
            circle(d.x + 15, y, 2.5, d.tone);
            circle(d.x + 34, y, 2.5, d.tone);
          }
          txt(l, d.x + 47, y, 15, sub, 550);
        });
      });
    }
    movingArrow(
      [
        [178, 370],
        [178, 423],
      ],
      t,
      2.96,
      3.55,
      teal,
    );
    draw(S(t, 3.09, 3.55), () => txt('构建节点', 188, 398, 13, sub));
    movingArrow(
      [
        [457, 370],
        [457, 423],
      ],
      t,
      5.57,
      6.28,
      blue,
    );
    draw(S(t, 5.72, 6.28), () => txt('执行计划', 468, 398, 13, sub));
    mesh(t, S(t, 3.54, 4.05), S(t, 6.27, 6.77));
    const grow = S(t, 8.04, 9.62);
    draw(S(t, 8.43, 9.52), () =>
      ln(
        [
          [580, 319],
          [611, 319],
          [647, 294],
        ],
        '#98ADA4',
        1,
        [4, 4],
      ),
    );
    draw(S(t, 8.04, 8.59), () => {
      const x = mix(344, 650, grow),
        y = mix(277, 251, grow),
        scale = mix(0.39, 1, grow);
      c.translate(x, y);
      c.scale(scale, scale);
      c.translate(-650, -251);
      rack(t);
    });
  }
  window.seedClipPlayer(player, render, {
    localizeScene(zh) {
      english = !zh;
    },
  });
  for (const logo of templateBrand) {
    if (!logo.complete)
      logo.addEventListener('load', () => render(Number(player.querySelector('[data-clip-seek]').value)), {
        once: true,
      });
  }
})();
