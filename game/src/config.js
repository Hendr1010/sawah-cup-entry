// Sawah Cup configuration: pitch size, teams, match rules. No external data.
(function () {
  'use strict';
  var SAWAH = window.SAWAH || (window.SAWAH = {});

  SAWAH.W = 1280;
  SAWAH.H = 720;

  // Pitch rectangle (crowd stands sit above and below it).
  SAWAH.PITCH = { x: 70, y: 108, w: 1140, h: 532 };
  SAWAH.GOAL_HALF = 58;      // half height of the goal mouth
  SAWAH.GOAL_DEPTH = 26;     // how far the net sticks out past the line
  SAWAH.MATCH_SECONDS = 180; // 3:00 match
  SAWAH.PLAYER_R = 17;
  SAWAH.BALL_R = 9;

  // Team colours are bright and far apart so kits read at a glance.
  SAWAH.TEAMS = [
    {
      key: 'padi', name: 'PADI FC', short: 'PADI', shirt: '#d92626', shorts: '#ffffff',
      trim: '#7d1010', attackDir: 1,
      squad: [
        { name: 'Budi', num: 1, role: 'gk' },
        { name: 'Agus', num: 4, role: 'df' },
        { name: 'Slamet', num: 7, role: 'mf' },
        { name: 'Joko', num: 9, role: 'fw' },
        { name: 'Rian', num: 10, role: 'fw' }
      ]
    },
    {
      key: 'laut', name: 'LAUT FC', short: 'LAUT', shirt: '#1c6fd9', shorts: '#ffe14d',
      trim: '#0b3a7d', attackDir: -1,
      squad: [
        { name: 'Dewa', num: 1, role: 'gk' },
        { name: 'Made', num: 3, role: 'df' },
        { name: 'Putu', num: 6, role: 'mf' },
        { name: 'Komang', num: 8, role: 'fw' },
        { name: 'Wayan', num: 11, role: 'fw' }
      ]
    }
  ];

  SAWAH.ADS = ['SAWAH CUP', 'PADI FC', 'BERAS CAP KANCIL', 'LAUT FC', 'DERBY DESA'];
})();
