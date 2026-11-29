// The chosen sidekick: the LED matrix dither blob, without the drips, with the agent layer on top.
Azurotec.register(Azurotec.ditherKit({
  id: 'sidekick', label: 'Sidekick', matrix: true, pixel: 1.3, glow: 0.55, speed: 80,
  pal: [[7, 24, 47], [16, 33, 61], [36, 76, 232], [141, 229, 239], [245, 247, 251]],
  plugin: (kit) => Azurotec.agentPlugin?.(kit) ?? null,
}));
