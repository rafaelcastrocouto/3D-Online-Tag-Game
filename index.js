var express = require('express');
var app = express();
var server = require('http').Server(app);
var Map = require('./server/map.js');
var Player = require('./server/player.js');
var Events = require('./server/events.js');
var AI = require('./server/ai.js');
var AIID = 'AIID';

Player.list[AIID] = Player.create(AIID);
Player.list[AIID].it = true;
Player.list[AIID].randomTime = 0;

app.get('/',function(req, res) {
	res.sendFile(__dirname + '/client/index.html');
});
//When the page is requested it sends the index.html file
app.use('/client',express.static(__dirname + '/client'));
app.use('/server',express.static(__dirname + '/server'));
//^^Routing for files
server.listen(process.env.PORT);

var io = require('socket.io')(server,{});
io.sockets.on('connection', function(socket){
	var player = Player.create(socket.id);
	console.log("Player id "+player.id+" has joined");
  socket.emit('initialData',{
    id: socket.id,
    size: Map.size,
    width: Map.width,
    height: Map.height,
    position: player.position,
    rotation: player.rotation,
    lens: player.lens,
    angle: player.angle,
    aspect: Map.width / Map.height,
    scale: 1
  });
  //send initial data
  player.socket = socket;
	Player.list[socket.id] = player;
	//add the player to the list
	socket.on('disconnect',function(){
    console.log("Player id "+player.id+" has left");
		delete Player.list[socket.id];
		//removed from the list
		if(Object.keys(Player.list).length === 1){
			Player.list[AIID].it = true;
		}
		else{
			var anyBody = false;
			for(var i in Player.list){
				if(Player.list[i].it){
					anyBody = true;
          break;
				}
			}
			if(!anyBody){
        Player.list[AIID].it = true;
			}
		}
	});
	socket.on('keyPress', Events.keyPress.bind(player));
  socket.on('mousePress', Events.mousePress.bind(player));
  socket.on('mouseMove', Events.mouseMove.bind(player));
	//^^Once the keys that the client is pressing are sent to the server the server saves that information
});
setInterval(function(){
  var pack = [];
	for(var i in Player.list){
		var player = Player.list[i];
    if (i == AIID) AI.randomMove(player);
    player.updatePosition(Player.list);
    pack.push({
      x:player.position.x,
      y:player.position.y,
      z:player.rotation.z,
      id:player.id,
      it:player.it
    });
  }
	for(var i in Player.list){
    if (i !== AIID) {
		  var player = Player.list[i];
		  player.socket.emit('newPositions', pack);
    }
	}
	//^^sends them the positions of all the players
}, 16);

console.log("Server started");