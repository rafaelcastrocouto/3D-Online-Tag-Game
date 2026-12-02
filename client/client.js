var devtoolsTestParams = new URLSearchParams(location.search);
var devtoolsTestOrigin = devtoolsTestParams.get('devtoolsTestOrigin');
var devtoolsTestEnabled = devtoolsTestParams.get('devtoolsTest') === '1';

if (devtoolsTestOrigin) {
  try {
    if (new URL(devtoolsTestOrigin).origin !== devtoolsTestOrigin) {
      devtoolsTestOrigin = null;
    }
  } catch (error) {
    devtoolsTestOrigin = null;
  }
}

devtoolsTestEnabled = devtoolsTestEnabled && Boolean(devtoolsTestOrigin);

function reportDevtoolsTest(stage, details) {
  if (!devtoolsTestEnabled || !window.opener) return;

  window.opener.postMessage({
    id: 'devtools_ai_game_result',
    test: 'camera-yaw',
    stage: stage,
    details: details
  }, devtoolsTestOrigin);
}

if (devtoolsTestEnabled) {
  window.__GAME_DEVTOOLS_REPORT__ = reportDevtoolsTest;
  window.addEventListener('error', function(event) {
    reportDevtoolsTest('runtime-error', {
      message: String(event.message || 'Unknown error').slice(0, 200),
      line: event.lineno,
      column: event.colno
    });
  });
  window.addEventListener('unhandledrejection', function(event) {
    reportDevtoolsTest('unhandled-rejection', {
      message: String(event.reason && event.reason.message || event.reason || 'Unknown rejection').slice(0, 200)
    });
  });
  reportDevtoolsTest('client-loaded', {});
}

var canvas = document.getElementById("canvas");
canvas.style.display = "block";
var ctx = canvas.getContext("2d");
var player = {
  stroke: 2,
  color: "white",
  it: 'red',
  others: 'blue'
};
var map = {
  scale: 1,
  color: 'rgba(32,16,22,0.3)'
};
var socket = io();
//^^Connect to server
socket.on('initialData',function(data){
  player.id = data.id;
  camera.position = data.position;
  camera.rotation = data.rotation;
  camera.lens = data.lens;
  camera.angle = data.angle;
  map.size = data.size;
  map.width = data.width;
  map.height = data.height;
  map.aspect = data.aspect;
  camera.resize();
  reportDevtoolsTest('initial-data', {
    hasPosition: Boolean(data.position),
    hasRotation: Boolean(data.rotation),
    mapSize: data.size
  });
});
var devtoolsYawTestStarted = false;
function runDevtoolsYawTest() {
  var currentPlayer = player.data && player.data.find(function(entry) {
    return entry.id === player.id;
  });
  if (!currentPlayer) {
    reportDevtoolsTest('horizontal-drag', { ok: false, reason: 'Player position unavailable' });
    return;
  }

  var beforeYaw = currentPlayer.z;
  try {
    document.dispatchEvent(new MouseEvent('mousedown', {
      bubbles: true,
      button: 0,
      buttons: 1,
      clientX: 100,
      clientY: 100
    }));
    document.dispatchEvent(new MouseEvent('mousemove', {
      bubbles: true,
      buttons: 1,
      clientX: 100,
      clientY: 100
    }));
    document.dispatchEvent(new MouseEvent('mousemove', {
      bubbles: true,
      buttons: 1,
      clientX: 150,
      clientY: 100
    }));
  } catch (error) {
    reportDevtoolsTest('horizontal-drag', {
      ok: false,
      reason: String(error.message || error).slice(0, 200)
    });
    return;
  }

  setTimeout(function() {
    document.dispatchEvent(new MouseEvent('mouseup', {
      bubbles: true,
      button: 0,
      buttons: 0,
      clientX: 150,
      clientY: 100
    }));
    var updatedPlayer = player.data && player.data.find(function(entry) {
      return entry.id === player.id;
    });
    var afterYaw = updatedPlayer && updatedPlayer.z;
    var cameraYaw = camera.rotation && camera.rotation.z;
    var changed = Number.isFinite(afterYaw) && Math.abs(afterYaw - beforeYaw) > 0.01;
    var cameraFollowed = changed && Number.isFinite(cameraYaw) && Math.abs(cameraYaw - afterYaw) < 0.02;
    reportDevtoolsTest('horizontal-drag', {
      ok: changed && cameraFollowed,
      serverYawChanged: changed,
      cameraFollowed: cameraFollowed,
      beforeYaw: beforeYaw,
      afterYaw: afterYaw,
      cameraYaw: cameraYaw
    });
  }, 300);
}

socket.on('newPositions',function(data){
  player.data = data;
  if (!camera.started) camera.render();
  if (devtoolsTestEnabled && !devtoolsYawTestStarted) {
    devtoolsYawTestStarted = true;
    reportDevtoolsTest('positions-ready', { playerCount: data.length });
    setTimeout(runDevtoolsYawTest, 100);
  }
});
socket.on('disconnect',function(){
  setTimeout(function () {
    location.reload();
  },3000);
});
