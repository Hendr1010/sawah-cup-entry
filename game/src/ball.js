// Sawah Cup ball: ground physics, lifted shots with a shadow, goals,
// goal kicks and the kickoff reset.
(function () {
  'use strict';
  var SAWAH = window.SAWAH || (window.SAWAH = {});

  function makeBall() {
    var P = SAWAH.PITCH;
    return { x: P.x + P.w / 2, y: P.y + P.h / 2, z: 0, vx: 0, vy: 0, vz: 0, owner: null, loose: 0 };
  }

  function ballSpeed(b) { return Math.sqrt(b.vx * b.vx + b.vy * b.vy); }

  function kickBall(b, tx, ty, power, lift) {
    var dx = tx - b.x, dy = ty - b.y;
    var d = Math.sqrt(dx * dx + dy * dy) || 1;
    var sp = 240 + power * 560;
    b.vx = dx / d * sp;
    b.vy = dy / d * sp;
    b.vz = lift ? 190 + power * 190 : 40;
    b.owner = null;
    b.loose = 0.35;
    SAWAH.audio.kick(Math.min(1, power));
  }

  // A pass leads the receiver: aim where they will be, not where they are.
  function passBall(b, from, to) {
    var lead = 0.35;
    var tx = to.x + (to.vx || 0) * lead;
    var ty = to.y + (to.vy || 0) * lead;
    var dx = tx - b.x, dy = ty - b.y;
    var d = Math.sqrt(dx * dx + dy * dy) || 1;
    var sp = Math.max(300, d * 2.4);
    b.vx = dx / d * sp;
    b.vy = dy / d * sp;
    b.vz = 30;
    b.owner = null;
    b.loose = 0.3;
    SAWAH.audio.kick(0.3);
    return to;
  }

  function updateBall(b, dt, match) {
    var P = SAWAH.PITCH;
    var cy = P.y + P.h / 2;
    if (b.owner) {
      // Dribble: the ball rides just ahead of its owner.
      var o = b.owner;
      var dx = o.x - o.px, dy = o.y - o.py;
      var d = Math.sqrt(dx * dx + dy * dy) || 1;
      b.x = o.x + dx / d * 24;
      b.y = o.y + dy / d * 24;
      b.z = 0; b.vx = 0; b.vy = 0; b.vz = 0;
      return null;
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt;
    if (b.z > 0) b.vz -= 620 * dt; else { b.z = 0; if (b.vz < 0) b.vz = -b.vz * 0.35; }
    var damp = Math.pow(0.35, dt); // ground friction
    b.vx *= damp; b.vy *= damp;
    if (b.loose > 0) b.loose -= dt;
    // Top / bottom touchlines: the ball bounces back in, play never stalls.
    if (b.y < P.y + SAWAH.BALL_R) { b.y = P.y + SAWAH.BALL_R; b.vy = Math.abs(b.vy) * 0.55; }
    if (b.y > P.y + P.h - SAWAH.BALL_R) { b.y = P.y + P.h - SAWAH.BALL_R; b.vy = -Math.abs(b.vy) * 0.55; }
    // Goal lines.
    var inMouth = Math.abs(b.y - cy) < SAWAH.GOAL_HALF;
    if (b.x < P.x - 4) {
      if (inMouth && b.z < 90) return 'goal-left';
      b.x = P.x - 4; b.vx = Math.abs(b.vx) * 0.5;
    }
    if (b.x > P.x + P.w + 4) {
      if (inMouth && b.z < 90) return 'goal-right';
      b.x = P.x + P.w + 4; b.vx = -Math.abs(b.vx) * 0.5;
    }
    return null;
  }

  function resetKickoff(b, dir) {
    var P = SAWAH.PITCH;
    b.x = P.x + P.w / 2; b.y = P.y + P.h / 2;
    b.z = 0; b.vx = 0; b.vy = 0; b.vz = 0;
    b.owner = null; b.loose = 0;
    if (typeof dir === 'number') { b.vx = dir * 60; }
  }

  SAWAH.ball = {
    makeBall: makeBall, ballSpeed: ballSpeed, kickBall: kickBall,
    passBall: passBall, updateBall: updateBall, resetKickoff: resetKickoff
  };
})();
