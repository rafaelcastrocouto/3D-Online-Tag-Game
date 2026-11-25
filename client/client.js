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
});
socket.on('newPositions',function(data){
  player.data = data;
  if (!camera.started) camera.render();
});
socket.on('disconnect',function(){
  setTimeout(function () {
    location.reload();
  },3000);
});
