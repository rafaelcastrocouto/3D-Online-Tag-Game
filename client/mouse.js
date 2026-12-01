var mouse = {
  state: false,
  point: {x:0,y:0},
  lastpoint: false
};
document.addEventListener('mousedown', function() {
  mouse.state = true;
  socket.emit('mousePress', {state: true});
  return false;
});
document.addEventListener('mouseup', function() {
  mouse.state = false;
  socket.emit('mousePress', {state: false});
  return false;
});
document.addEventListener('mousemove', function(event) {
  mouse.point = {
    x: event.clientX,
    y: event.clientY
  };
  if (!mouse.lastpoint) mouse.lastpoint = mouse.point;
  var data = {
    x: mouse.lastpoint.x-mouse.point.x,
    y: mouse.lastpoint.y-mouse.point.y
  }
  if (mouse.state && camera.rotation) {
    camera.rotation.x -= camera.angle*(data.y);
    camera.rotation.x = Math.max(-1.8, Math.min(camera.rotation.x, -0.8));
  }
  socket.emit('mouseMove', data);
  mouse.lastpoint = mouse.point;
  return false;
});
