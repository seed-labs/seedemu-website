(() => {
  'use strict';
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  chapters.forEach(link => {
    link.addEventListener('click', () => {
      chapters.forEach(other => other.removeAttribute('aria-current'));
      link.setAttribute('aria-current', 'true');
    });
  });

  const scenes = window.seedArchitectureScenes;
  const player = document.querySelector('[data-architecture-player]');
  if (player) {
    const rack = player.querySelector('[data-architecture-rack]');
    const topology = player.querySelector('[data-architecture-topology]');
    const drawRack = scenes.createRack(rack);
    const drawTopology = scenes.createTopology(topology);
    const networkStart = 2.038;
    const networkRate = 10 / (12 - networkStart - 0.13);
    window.seedClipPlayer(player, elapsed => {
      drawRack(elapsed);
      drawTopology(Math.max(0, (elapsed - networkStart) * networkRate));
    }, {
      autoplay: true,
      localizeScene(zh) {
        rack.querySelectorAll('[data-rack-label]').forEach(label => {
          label.textContent = zh ? label.dataset.rackZh : label.dataset.rackLabel;
          label.setAttribute('font-size', zh ? label.dataset.rackZhSize : label.dataset.rackEnSize);
        });
        rack.setAttribute('aria-label', zh ? 'SEED 仿真器分层结构和插件' : 'SEED Emulator layers and modules');
        topology.setAttribute('aria-label', zh ? '带应用服务的网络拓扑' : 'Network topology with application services');
      }
    });
  }

  const dns = document.querySelector('[data-clip="dns"]');
  if (dns) {
    const draw = scenes.createTopology(dns.querySelector('[data-clip-stage]'));
    window.seedClipPlayer(dns, draw);
  }
  const deployment = document.querySelector('[data-clip="kubernetes"]');
  if (deployment) {
    const draw = window.seedDeploymentScene(deployment.querySelector('canvas'));
    window.seedClipPlayer(deployment, draw);
  }
})();
