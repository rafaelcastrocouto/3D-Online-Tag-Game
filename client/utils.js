var utils = {
  pi2: Math.PI*2,
  pih: Math.PI/2,
  line2d: function (color,start,end) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(start.x,canvas.height-start.y);
    ctx.lineTo(end.x,canvas.height-end.y);
    ctx.stroke();
    ctx.closePath();
  },
  line3d: function (color,start,end) {
    if (camera.clamp(start) && 
        camera.clamp(end)) {
      var start2d = utils.project3d(start,camera);
      var end2d = utils.project3d(end,camera);
      utils.line2d(color,start2d,end2d);
    }
  },
  grid: function (s) {
    ctx.lineWidth = 1;
    var color = '#444';
    for(var i=0; i<11; i++) {
      var x = i * s;
      for(var j=0; j<10; j++) {
        var y = j * s;
        utils.line3d(color,{x:x,y:y,z:0},{x:x,y:y+s,z:0});
      }
    }
    for(var i=0; i<11; i++) {
      var y = i * s;
      for(var j=0; j<10; j++) {
        var x = j * s;
        utils.line3d(color,{x:x,y:y,z:0},{x:x+s,y:y,z:0});
      }
    }
  },
  gizmo: function (s) {
    utils.line3d('red',{x:0,y:0,z:0},{x:1*s,y:0,z:0});
    utils.line3d('green',{x:0,y:0,z:0},{x:0,y:1*s,z:0});
    utils.line3d('blue',{x:0,y:0,z:0},{x:0,y:0,z:1*s});
    utils.grid(s);
  },
  box: function (color,x,y,z,w,h,d) {
    if (!h) h = w;
    if (!d) d = w;
    var p1 = {x:x,y:y,z:z},
        p2 = {x:x+w,y:y,z:z},
        p3 = {x:x+w,y:y+h,z:z},
        p4 = {x:x,y:y+h,z:z},
        p5 = {x:x,y:y,z:z+d},
        p6 = {x:x+w,y:y,z:z+d},
        p7 = {x:x+w,y:y+h,z:z+d},
        p8 = {x:x,y:y+h,z:z+d};
    utils.line3d(color,p1,p2);
    utils.line3d(color,p2,p3);
    utils.line3d(color,p3,p4);
    utils.line3d(color,p4,p1);
    utils.line3d(color,p5,p6);
    utils.line3d(color,p6,p7);
    utils.line3d(color,p7,p8);
    utils.line3d(color,p8,p5);
    utils.line3d(color,p1,p5);
    utils.line3d(color,p2,p6);
    utils.line3d(color,p3,p7);
    utils.line3d(color,p4,p8);
  },
  project3d: function (p,c) {
    //https://en.wikipedia.org/wiki/3D_projection
    var cos = {
      x: Math.cos(c.rotation.x),
      y: Math.cos(c.rotation.y),
      z: Math.cos(c.rotation.z),
    };
    var sin = {
      x: Math.sin(c.rotation.x),
      y: Math.sin(c.rotation.y),
      z: Math.sin(c.rotation.z),
    };
    var a = {
      x: p.x - c.position.x,
      y: p.y - c.position.y,
      z: p.z - c.position.z,
    };
    var szx = sin.z*a.x,
        szy = sin.z*a.y,
        czx = cos.z*a.x,
        cyz = cos.y*a.z,
        czx = cos.z*a.x,
        czy = cos.z*a.y,
        szyczx = szy+czx,
        czyszx = czy-szx;
    var d = {
      x: (cos.y*(szyczx))-(sin.y*a.z),
      y: (sin.x*(cyz+(sin.y*(szyczx)))+(cos.x*(czyszx))),
      z: (cos.x*(cyz+(sin.y*(szyczx)))-(sin.x*(czyszx))),
    };
    var cz = c.lens.z/d.z;
    if (d.z == 0) cz = 0;
    var d2 = {
      x: (cz*d.x)+c.lens.x,
      y: (cz*d.y)+c.lens.y
    };
    return d2;
  },
  mod: function(x,n) {
    return ((x%n)+n)%n;
  },
  constrainer: function (min, max) {
    return function(n) {
      return Math.max(min, Math.min(n, max));
    };
  }
};