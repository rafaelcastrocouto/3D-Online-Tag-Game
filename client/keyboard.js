var keys = {
  'KeyD': 'right',  'ArrowRight': 'right',
  'KeyS': 'down' ,  'ArrowDown' : 'down',
  'KeyA': 'left' ,  'ArrowLeft' : 'left',
  'KeyW': 'up'   ,  'ArrowUp'   : 'up'
};
document.addEventListener('keydown', function(event){
	if(keys[event.code]) {
    socket.emit('keyPress',{
      inputId: keys[event.code],
      state: true
    });
  }
});
//^^When a key is pressed it sends this information to the server
document.onkeyup = function(event){
	if(keys[event.code]) {
    socket.emit('keyPress',{
      inputId: keys[event.code],
      state: false
    });
  }
//^^When a key is released it sends this information to the server
};