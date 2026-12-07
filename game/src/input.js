// Sawah Cup input: keyboard (WASD/arrows, X pass, Space shoot, Shift sprint,
// Q switch, P pause, Enter kick off) plus mouse click to shoot toward the click.
(function () {
  'use strict';
  var SAWAH = window.SAWAH || (window.SAWAH = {});

  var keys = {};
  var pressed = {}; // edge-triggered keys, consumed once per frame
  var click = null; // {x, y} in canvas pixels, consumed once per frame

  function keyName(e) {
    var k = e.key;
    if (k === ' ') return 'space';
    return (k || '').toLowerCase();
  }

  function onKeyDown(e) {
    var k = keyName(e);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].indexOf(e.key === ' ' ? ' ' : k) >= 0) e.preventDefault();
    if (!keys[k]) pressed[k] = true;
    keys[k] = true;
  }

  function onKeyUp(e) { keys[e.key === ' ' ? 'space' : (e.key || '').toLowerCase()] = false; }

  function onClick(e) {
    var canvas = document.getElementById('game');
    if (!canvas) return;
    var r = canvas.getBoundingClientRect();
    click = {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height)
    };
  }

  function moveVector() {
    var x = 0, y = 0;
    if (keys['a'] || keys['arrowleft']) x -= 1;
    if (keys['d'] || keys['arrowright']) x += 1;
    if (keys['w'] || keys['arrowup']) y -= 1;
    if (keys['s'] || keys['arrowdown']) y += 1;
    if (x !== 0 && y !== 0) { x *= 0.7071; y *= 0.7071; }
    return { x: x, y: y };
  }

  function attachInput() {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    var canvas = document.getElementById('game');
    if (canvas) canvas.addEventListener('click', onClick);
  }

  function endFrame() { pressed = {}; click = null; }

  SAWAH.input = {
    keys: keys, pressed: pressed, moveVector: moveVector,
    attach: attachInput, endFrame: endFrame,
    takeClick: function () { var c = click; click = null; return c; },
    sprinting: function () { return !!keys['shift']; },
    wasPressed: function (k) { return !!pressed[k]; }
  };
})();
