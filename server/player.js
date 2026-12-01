var Map = typeof module !== 'undefined' && module.exports
  ? require('./map.js')
  : window.GameMap;

var GamePlayer = {
  list: {},
  create: function(id){
    var self = {
      //Map.randomGridPosition(Map.width),//Map.randomGridPosition(Map.height),
      position: {
        x: 2+Math.random()*6,
        y: 2+Math.random()*6,
        z: 1.8
      },
      rotation: {x:-1.3,y:0,z:0},
      lens: {x:150, y:75, z:400},//pan XY zoom Z
      width:0.5,
      height:0.5,
      id:id,
      pressingRight:false,
      pressingLeft:false,
      pressingUp:false,
      pressingDown:false,	
      pressingMouse: false,
      speed:0.1,
      angle: 0.004,
      it:false,
      canBeIt:true,
      canMove:true,
      delay: 100
    };

    self.updatePosition = function(PLAYER_LIST){
      if (self.canMove) {
        var sin = Math.sin(-self.rotation.z)*self.speed,
        cos = Math.cos(-self.rotation.z)*self.speed;
        if(self.pressingRight){
          self.position.x -= cos;
          self.position.y += sin;
        }
        if(self.pressingLeft){
          self.position.x += cos;
          self.position.y -= sin;
        }
        if(self.pressingUp){
          self.position.x -= sin;
          self.position.y -= cos;
        }
        if(self.pressingDown){
          self.position.x += sin;
          self.position.y += cos;
        }
      }
      //^^If any of the keys are pressed down it moves the player in a direction
      //
      //Collisions
      var w = 10;
      var h = 10;
      if(self.position.x > w){
        self.position.x = w;
      }
      if(self.position.x < 0){
        self.position.x = 0;
      }
      if(self.position.y > h){
        self.position.y = h;
      }
      if(self.position.y < 0){
        self.position.y = 0;
      }
      //^^If the player is out of bounds set him to the bounds
      if(self.it){
        self.canBeIt = false;
        self.position.right = self.position.x+self.width;
        self.position.bottom = self.position.y+self.height;
        //^^The top and left values are just self.x and self.y
        for(var i in PLAYER_LIST){
          var p = PLAYER_LIST[i];
          if(p.id !== self.id){
            var other = {
              x:p.position.x,
              y:p.position.y,
              right:p.position.x+p.width,
              bottom:p.position.y+p.height
            };
            if(self.position.right>other.x && 
               self.position.x<other.right && 
               self.position.bottom>other.y && 
               self.position.y<other.bottom){
              if(p.canBeIt){
                p.it = true;
                p.canMove = false;
                p.setCanMove(800);
                self.it = false;
                self.canBeIt = false;
                self.setCan(1600);
              }
            }
          }
        }
      }
    };

    self.setCan = (time)=>{
      setTimeout(()=>{
        self.canBeIt = true;
      }, time);
    };
    self.setCanMove = (time)=>{
      setTimeout(()=>{
        self.canMove = true;
      }, time);
    };
    return self;
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = GamePlayer;
} else {
  window.GamePlayer = GamePlayer;
}