// The video gallery and presentation chapter 04 share the same host mapping.
(() => {
  'use strict';
  const assets = new URL('../assets/demo/internet/', document.currentScript.src);
  function backdrop(name) {
    const image = new Image();
    image.src = new URL('deployment-' + name + '.webp', assets);
    return image;
  }
  const topology = backdrop('topology');
  const map = backdrop('map');
  const hubs = [[365, 252], [605, 454], [854, 261]];
  const hosts = [[106, 66, 227, 160], [633, 626, 625, 575], [1161, 65, 991, 150]];
  const exchanges = [[635, 167], [635, 232], [635, 299], [886, 422], [954, 452], [306, 452], [374, 422]];
  function smooth(value) {
    const f = Math.max(0, Math.min(1, value));
    return f * f * (3 - 2 * f);
  }

  window.seedDeploymentScene = canvas => {
    const ctx = canvas.getContext('2d', { alpha: false });
    let lastTime = 0;
    function light(x, y, strength) {
      if (strength <= 0) return;
      ctx.save();
      ctx.globalAlpha *= strength;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, 34);
      glow.addColorStop(0, '#fff');
      glow.addColorStop(.25, '#6ae0ff');
      glow.addColorStop(1, 'rgba(53,151,255,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 34, y - 34, 68, 68);
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function draw(time) {
      lastTime = time;
      const collapse = smooth((time - .25) / .65);
      const spread = smooth((time - .75) / .85);
      ctx.fillStyle = '#082749';
      ctx.fillRect(0, 0, 1280, 720);
      if (map.naturalWidth && spread > 0) {
        ctx.globalAlpha = spread;
        ctx.drawImage(map, 0, 0);
        ctx.globalAlpha = 1;
      }
      if (topology.naturalWidth && collapse < 1) {
        ctx.save();
        ctx.translate(640, 360);
        ctx.scale(1 - .91 * collapse, 1 - .91 * collapse);
        ctx.globalAlpha = 1 - collapse * collapse;
        ctx.drawImage(topology, -640, -360);
        ctx.restore();
      }

      // Fan out from the topology to the three geographic partitions.
      hubs.forEach(([x, y], i) => {
        const angle = i * 2 * Math.PI / 3;
        const originX = 640 + Math.cos(angle) * 275 * (1 - collapse);
        const originY = 360 + Math.sin(angle) * 220 * (1 - collapse);
        light(originX + (x - originX) * spread, originY + (y - originY) * spread,
          smooth(time / .3) * (1 - smooth((time - 1.55) / .35)));
      });
      if (time < 2) return;
      ctx.lineWidth = 3;
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#49bdff';
      ctx.strokeStyle = '#d6f8ff';
      hosts.forEach(([x, y, endX, endY], i) => {
        const phase = time - 2 - i * .14;
        const distance = smooth(phase / .53);
        const px = x + (endX - x) * distance;
        const py = y + (endY - y) * distance;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(px, py);
        ctx.stroke();
        light(px, py, Math.sin(Math.PI * distance));
        light(...hubs[i], Math.sin(Math.PI * smooth((phase - .32) / .68)));
      });
      ctx.shadowBlur = 0;
      exchanges.forEach(([x, y], i) => {
        const pulse = smooth((time - 2.73 - .09 * i) / .72);
        light(x, y, Math.sin(pulse * Math.PI));
      });
    }
    for (const image of [topology, map]) {
      if (!image.complete) image.addEventListener('load', () => draw(lastTime), { once: true });
    }
    return draw;
  };
})();
