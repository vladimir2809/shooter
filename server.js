// Зависимости
const { randomInt } = require('crypto');
var express = require('express');
var http = require('http');
var path = require('path');
var socketIO = require('socket.io');
var DB=require('./workDB');
var app = express();
//var func= require('function');
var server = http.Server(app);
var io = socketIO(server);
var countId = 0;
var quantityBot = 1; //8
var quantityBullet = 100;
var quantityWall =10 //100;
var pi = 3.1415926;
var mapSize=64;
var widthCeils=10;//=36;
var heightCeils=10;//32;
var screenWidth = mapSize*widthCeils//1800;
var screenHeight = mapSize*heightCeils//1600;
var radius = 22;
var distAttack = 300;
var timeIter = 0;
var flowEnergy=10//10;
var line = { x:null, y:null, x1:null, y1:null, numP:null };// линия для вычесления пересечений
var levelScoreArr=[];
var quantityBonus=4//200;
for (let i=0;i<35;i++)
{
    if (i<2)
    {
        levelScoreArr.push(1);
    }
    else
    {
        lengthArr=levelScoreArr.length;
        levelScoreArr.push(levelScoreArr[lengthArr-1] + levelScoreArr[lengthArr-2]);
    }
}
for (let i=0;i<35;i++)
{
    levelScoreArr[i] *= 100;
}
var map = {
    x: 0,
    y: 0,
    width: screenWidth ,
    height: screenHeight,
};
// levelScoreArr.splice(0,2);
// levelScoreArr.splice(1,1);
console.log('levelScoreArr',levelScoreArr);
console.log(__dirname);
app.set('port', 5000);
app.use('/static', express.static(__dirname + '/static'));
//app.use(express.static('static'))
// Маршруты
app.get('/', function(request, response) {
    response.sendFile(path.join(__dirname, 'index.html'));
   // response.sendFile(path.join(__dirname, '/static/'));
});
var Bonuses =function(){
    this.bonusArr=[];
    this.bonus={
        being: false,
        x: 0,
        y: 0,
        width: 64,
        height: 64,
        type: null,
    }
    this.quantityBonus=quantityBonus;
    this.timeNew = 50//250;
    this.countTimeNew = 0;
    this.init=function()
    {
        for (let i = 0; i < this.quantityBonus;i++)
        {
            let bonusOne = JSON.parse(JSON.stringify(this.bonus));
            this.bonusArr.push(bonusOne);
           // if (i<this.quantityBonusMin)  this.new();
        }
        
    }
    this.newOne=function(type=null)
    {
        for (let i = 0; i < this.bonusArr.length /*this.quantityBonus*/; i++)
        {
            if (this.bonusArr[i].being==false)
            {
                let x = null;
                let y = null;
                let obj = {};
                do {
                    x = randomInteger(map.x, map.x + map.width);
                    y = randomInteger(map.y, map.y + map.height);
                    // x=Math.round(x / widthCeils) * widthCeils;
                    // y=Math.round(y / heightCeils) * heightCeils;
                    let multWidth=this.bonus.width;
                    let multHeight=this.bonus.height;
                    x=Math.round(x / multWidth) * multWidth;
                    y=Math.round(y / multHeight) * multHeight;
                    obj = {
                        x:x,
                        y:y,
                        width: this.bonus.width,
                        height: this.bonus.height,
                    }
                } while (checkCollisionArr(obj,walls.wallArr)!=-1 ||
                        checkCollisionArr(obj,players)!=-1 ||
                        checkCollisionArr(obj,this.bonusArr)!=-1);
                this.bonusArr[i].being = true;
                this.bonusArr[i].x = x;
                this.bonusArr[i].y = y;
                this.bonusArr[i].type = randomInteger(0, 3);
                console.log(this.bonusArr[i]);
                io.sockets.emit('newBonus', this.bonusArr[i])
                break;
            }
        }
        
    }
    this.update = function()
    {
        this.countTimeNew+=timeIter;
        //console.log(this.countTimeNew);
        if (this.countTimeNew>=this.timeNew)
        {
            this.newOne();
            this.countTimeNew = 0;
        }
        for (let i=0;i<this.bonusArr.length;i++)
        {
            
            let bonus=this.bonusArr[i];    
            for (attr in players)
            {
                let playerOne=players[attr];
                // if (playerOne.x<bonus.x && playerOne.x+playerOne.width>bonus.x &&
                //     playerOne.y<bonus.y && playerOne.y+playerOne.height>bonus.y)
                // {   
                //     this.bonusArr[i].being=false;
                // }
                let objPlayer={
                    x: playerOne.x-20,
                    y: playerOne.y-20,
                    width: playerOne.width,
                    height: playerOne.height,
                    
                }
                if (this.bonusArr[i].being==true && 
                    checkCollision(bonus, objPlayer)==true)
                {
                    if (playerOne.type=='Player')
                    {
                        switch (this.bonusArr[i].type)
                        {
                            case 0: players[attr].countWhizzbang+=10; break;
                            case 1: players[attr].energy+=15; break;
                            case 2: players[attr].score+=10; break;
                            case 3: players[attr].countLaserAttack+=1; break;
                        }
                        if (players[attr].countWhizzbang>99)
                        {
                            players[attr].countWhizzbang=99;
                        }
                        if (players[attr].countLaserAttack>99)
                        {
                            players[attr].countLaserAttack=99;
                        }
                    }
                    this.bonusArr[i].being=false;
                }
            }
        }
    }
}
var Bullets = function () { 
   
    this.speed = 12 * 3;
    this.bullet = {
        being:false,
        type: null,
        x:null,
        y:null,
        xStart:null,
        yStart: null,
        angle:null,
        dist: 0,
        DMG:null,
        speed: 12*3,
    }
    
    this.bulletArr = [];
    this.init=function()
    {
        for (let i = 0; i < quantityBullet;i++)
        {
            let bullet = clone(this.bullet);
            bullet.being = false;
            this.bulletArr.push(bullet);
        }
    }
    this.shot=function(x,y,angle,DMG,authorId=null,type='gan')
    {
        for (let i = 0; i < quantityBullet;i++)
        if (this.bulletArr[i].being==false)
        {
            let bullet = clone(this.bullet);
            bullet.being = true;
            bullet.type=type;
            bullet.x = x;
            bullet.y = y;
            
            bullet.xStart=x,
            bullet.yStart=y,
            bullet.angle = angle;
            let mult = type=='gan' ? 0.2 : 1;
            bullet.y+=radius * mult * Math.sin(pi*(angle - 90) / 180) ;
            bullet.x+=radius * mult * Math.cos(pi * (angle - 90) / 180) ;
            bullet.DMG = DMG;
            bullet.author=authorId;
            this.bulletArr[i] = bullet;

            
            break;
        }
        //this.bulletArr.push(bullet);
    }
    this.update=function()
    {
        for (let i = 0; i < this.bulletArr.length;i++)
        {
            if (this.bulletArr[i].being==true && this.bulletArr[i].type=="gan")
            {
                let dx = 0;
                let dy = 0;
                dy = this.speed * Math.sin(pi*(this.bulletArr[i].angle - 90) / 180) ;
                dx = this.speed * Math.cos(pi * (this.bulletArr[i].angle - 90) / 180) ;
                this.bulletArr[i].x += dx;
                this.bulletArr[i].y += dy;
                this.bulletArr[i].dist += Math.sqrt(dx * dx + dy * dy);
                if (this.bulletArr[i].dist > distAttack) this.kill(i);
                
            }
          
        }
        let indexArr=[];
        for (let i=0;i < this.bulletArr.length;i++)
        {
            if (this.bulletArr[i].being==true && this.bulletArr[i].type=="laser")    
            {
                indexArr.push(i);
            }
        }
        if (indexArr.length>0)
        {
            
            for (let i=0;i<indexArr.length;i++)
            {
                let index=indexArr[i]
                let dx = 0;
                let dy = 0;
                dy = this.speed * Math.sin(pi*(this.bulletArr[index].angle - 90) / 180) / 10 ;
                dx = this.speed * Math.cos(pi * (this.bulletArr[index].angle - 90) / 180) / 10;
                this.bulletArr[index].x += dx;
                this.bulletArr[index].y += dy;
                this.bulletArr[index].dist += Math.sqrt(dx * dx + dy * dy);
                if (this.bulletArr[i].dist > distAttack) 
                {
                    if(this.bulletArr[i].type=='laser')
                    {
                        io.sockets.emit('newLaser',{
                            xStart:this.bulletArr[i].xStart,
                            yStart:this.bulletArr[i].yStart,
                            x:this.bulletArr[i].x,
                            y:this.bulletArr[i].y});

                        this.kill(i);
                    }
                }
                
            }
        }
    }
    this.kill =function(num)
    {
        if (this.bulletArr[num].being==true)
        {
            this.bulletArr[num].being = false;
        }
    }
    this.collisionWalls=function(walls)
    {
        for (let i = 0; i < walls.length;i++)
        {

            let wall = walls[i];
            for (let j = 0; j < this.bulletArr.length;j++)
            {
                let bullet = this.bulletArr[j];
                if (bullet.being==true )
                if (bullet.x>wall.x && bullet.x<wall.x+wall.width &&
                    bullet.y>wall.y && bullet.y<wall.y+wall.height)
                {
                    
                    //if (bullet.type=='gan')
                    if (bullet.type=='gan')
                    {
                        io.sockets.emit('newBurst',{x:bullet.x,y:bullet.y});
                        
                    }
                    if (bullet.type=='laser')
                    {
                         io.sockets.emit('newLaser',{
                            xStart:bullet.xStart,
                            yStart:bullet.yStart,
                            x:bullet.x,
                            y:bullet.y});
                    }
                    this.kill(j);
                }
                // if(bullet.being==true && this.bullet.type=='laser')
                // {
                //     io.sockets.emit('newLaser',{
                //             xStart:bullet.xStart,
                //             yStart:bullet.yStart,
                //             x:bullet.x,
                //             y:bullet.y});
                //     this.kill(j);
                // }
            }
        }
        for (let i = 0; i < this.bulletArr.length;i++)
        {
            let bullet = this.bulletArr[i];
            if (this.bullet.being==true)
            if (bullet.x>screenWidth || bullet.y>screenHeight ||  bullet.x<0 || bullet.y<0   )
            {
                if (bullet.type=='laser')
                    {
                        io.sockets.emit('newLaser',{
                            xStart:bullet.xStart,
                            yStart:bullet.yStart,
                            x:bullet.x,
                            y:bullet.y});

                        this.kill(i);
                    }
                this.kill(i);
            }
        }
    }

}
var Walls=function()
{
    this.quantity = quantityWall;
    this.wallArr = [];
    this.size = mapSize;
    this.wall = {
        being: false,
        type: 0,
        x:null,
        y:null,
        width: null,
        height:null,
        lineArr:[],
    }
    this.init= function()
    {
        for (let i = 0;i< this.quantity;i++)
        {
            let wall = clone(this.wall);
            wall.width = this.size;
            wall.height = this.size;
            wall.x = randomInteger(0, Math.trunc(screenWidth / this.size)) * this.size;
            wall.y = randomInteger(0, Math.trunc(screenHeight / this.size)) * this.size;
            wall.being = true;
            wall.lineArr = calcLineArr(wall);
           // console.log (wall.lineArr)
            this.wallArr.push(wall);
        }
    ///    console.log(this.wallArr[2].lineArr);
    }
}
var optionPlayer = function()
{
    this.standartEnergy = 100;
    this.delayAttack = 1250;
    this.accuracy = 5;
    this.damage = 25;
    this.speed = 2.5 ;//* 3;

}
var playerLevelParam={
    levelMaxHP: 1,
    levelDelayAttack: 1,
    levelAccuracy: 1,
    levelDamage: 1,
    levelSpeed: 1,
    countPlus: 10,
}

var Player = function(type='Player'){
    var opt= new optionPlayer();
    this.id = countId;
    this.being = false;
    this.type = type;
    this.standartEnergy = opt.standartEnergy;
    this.energy = opt.standartEnergy; 
    this.vector = 1; 
    this.speed = opt.speed; 
    this.speedStandart=opt.speed;
    this.damage = opt.damage;
    this.delayAttack = opt.delayAttack; 
    this.accuracy = opt.accuracy;
    this.maxWhizzbang=99;
    this.countLaserAttack=3;
    this.countWhizzbang = this.maxWhizzbang;
    this.levelParam = playerLevelParam;
    this.level=1;
    this.score = 0;
    this.countUpdate=10;
    this.vector = null;
    this.direction=1;
    this.x = 300;
    this.y = 300;
    this.x1 = 0;
    this.y1 = 0;
    this.width=40;
    this.height=40;
    this.color = '';
    this.timeAttack = 0;
    this.energyLaser=0;
    this.chargeLaser=false;
    this.angle = 0;
    this.takeAim = false;
    this.camera = {},
    this.lineArr = [];
    this.bufferXY={x:0, y: 0, x1:0, y1: 0}
    this.pause=false;
}
// 64 bit * (16 + 5*4)=36 param * 8 bot * 60 fps 
var bullets = new Bullets();
bullets.init();
var walls = new Walls();;
var bonuses=new Bonuses();
bonuses.init();
// Запуск сервера
server.listen(5000, function() {
    console.log('Start server by port 5000');
    walls.init();
    playerBotInit(quantityBot);
});
// Обработчик веб-сокетов
io.on('connection', function(socket) {
    socket.on('disconnect', function() {
        // удаляем отключившегося игрока
        delete players[socket.id];
  });
});
setInterval(function () {
    io.sockets.emit('message', 'hi!');
}, 1000);
var players = {};
io.on('connection', function(socket) {
    socket.on('new player', function() {
        let color="rgb("+randomInteger(0,155)+","+randomInteger(0,255)+","+randomInteger(0,255)+")";
        console.log(color);
        var player = new Player();
        player.socketId = socket.id;
        player.being=true;
        player.id = countId;
        player.type = 'Player';
        player.standartEnergy = player.standartEnergy;
        player.energy = player.standartEnergy;
        player.x = 0;
        player.y = 0;
        player.x1 = 0;
        player.y1 = 0;
        player.color = color;
        player.angle = 0;
        player.accuracy = player.accuracy;
        player.delayAttack = player.delayAttack;
        
        players[socket.id] = player;
        
        //players[socket.id] = {
        //    id: countId,
        //    standartEnergy:100,
        //    energy:100,
        //    x: 300,
        //    y: 300,
        //    x1:0,
        //    y1:0,
        //    color: color,
        //    angle: 0,
        //};
        let coordXY = calcNewCoordinates();
        players[socket.id].x = coordXY.x;
        players[socket.id].y = coordXY.y;
        players[socket.id].bufferXY.x=coordXY.x;
        players[socket.id].bufferXY.y=coordXY.y;
        io.to(socket.id).emit('getId', {id: countId, mw:screenWidth, mh:screenHeight });
        io.to(socket.id).emit('walls', walls.wallArr);
        console.log(socket.id);
        countId++; 
        console.log(memorySizeOf(players, true));
    });
    // let optCurrent = [
    //     {name: 'Броня',key:'standartEnergy',value: 100,level:1},
    //     {name: 'Урон',key:'damage',value: 100,level:1},
    //     {name: 'Скорострельность',key:'delayAttack',value: 100,level:1},
    //     {name: 'Точность',key:'accuracy',value: 100,level:1},
    //     {name: 'Скорость',key:'speed',value: 100,level:1},
    // ]
    socket.on('upgradePlayer', function(data){
        console.log(data);
        for (attr in players)
        {
            
            if (players[attr].socketId==socket.id)
            {
                players[attr].levelParam.countPlus--;
                switch(data)
                {
                    case "levelMaxHP": 
                    {
                        players[attr].standartEnergy*=1.1;
                        players[attr].energy = players[attr].standartEnergy;
                        players[attr].levelParam.levelMaxHP++;
                        break;
                    }
                    case "levelDelayAttack": 
                    {
                        players[attr].delayAttack /= 1.1;
                        players[attr].levelParam.levelDelayAttack++;
                        break;
                    }
                    case "levelAccuracy": 
                    {
                        players[attr].accuracy /= 1.1;
                        players[attr].levelParam.levelAccuracy++;
                        break;
                    }
                    case "levelDamage": 
                    {
                        players[attr].damage *= 1.1;
                        players[attr].levelParam.levelDamage++;
                        break;
                    }
                    case "levelSpeed": 
                    {
                        players[attr].speed *= 1.1;
                        players[attr].levelParam.levelSpeed++;
                        break;
                    }
                    // levelSpeed: 1,
                }
            }
        }
    });
    socket.on('upgradeStart', function(data){  
        console.log(338, socket.id);
        for (attr in players)
        {
            
            if (players[attr].socketId==socket.id)
            {
                    // if (data.noAddPlus!=undefined)
                io.to(socket.id).emit('optUp', players[attr].levelParam);  
            }
                        
        //io.socket.emit('optUP', optionPlayer);            
        }

        
    })
    socket.on('movement', function(data) {
        if (players.length==0)
        {
            return 0;
        }
        let player = players[socket.id] || {};
        let dx = 0;
        let dy = 0;
        let speed = 3;
        if (data.left) {
            dx -= player.speed;
            players[socket.id].vector=4;  
        }
        else if (data.up) {
            dy -= player.speed;
            players[socket.id].vector=1;
        }
        else if (data.right) {
            dx += player.speed;
            players[socket.id].vector=2;
        }
        else if (data.down) {
            dy += player.speed;
            players[socket.id].vector=3;
        }
        if (data.left || data.up || data.right || data.down)
        {
            for (var attr in players)
            {
                if (players[attr].id==data.id)
                {
                    players[attr].chargeLaser=false;
                    players[attr].energyLaser = 0;
                }
            }
        }
        if (data.laser)
        {
            for (var attr in players)
            {
                if (players[attr].id==data.id && players[attr].countLaserAttack>0)
                {
                    mult=2;
                    if (players[attr].energyLaser<50  && players[attr].energy>50)
                    {
                        players[attr].energyLaser+=(flowEnergy * mult) / (1000 / timeIter);
                        players[attr].energy-=(flowEnergy * mult) / (1000 / timeIter);
                        players[attr].chargeLaser=true;
                    }
                    else if (players[attr].energyLaser>10)
                    {
                        laserAttack(attr);
                        // let accuracy = players[attr].accuracy;
                        // let DMG = players[attr].damage * players[attr].energyLaser / 10;
                        // //var timeAttack = players[attr].timeAttack;
                        // //var delayAttack= players[attr].delayAttack;
                        // let author=players[attr].id;
                        // bullets.shot(data.x,data.y,
                        //             data.angle/*+accuracy-randomInteger(0,accuracy*2)*/,
                        //                 DMG, author,'laser');
                        // players[attr].energyLaser = 0;
                        // players[attr].chargeLaser=false;
                        // console.log("laser");
                    }

                }
            }

        }
        for (var attr in players)
            {
                if (players[attr].id==data.id)
                {
                    if (data.laser == false && players[attr].chargeLaser==true)
                    {
                        laserAttack(attr);
                    }
                }
            }
        function laserAttack(attr)
        {
 
            let accuracy = players[attr].accuracy;
            let DMG = players[attr].damage * players[attr].energyLaser / 10;
            //var timeAttack = players[attr].timeAttack;
            //var delayAttack= players[attr].delayAttack;
            let author=players[attr].id;
            bullets.shot(data.x,data.y,
                        data.angle/*+accuracy-randomInteger(0,accuracy*2)*/,
                            DMG, author,'laser');
            players[attr].countLaserAttack--;
            players[attr].energyLaser = 0;
            players[attr].chargeLaser=false;
            console.log("laser");
        }
        // console.log(player)
        // console.log(player.bufferXY)
        // console.log(data)
        if (player.being==true)
        {
            player.bufferXY.x=player.x;
            player.bufferXY.y=player.y;
        }
        player.x += dx;
        player.y += dy;
        if (collisionPlayerWalls(player)==true || collisionPlayerToPlayer(player)==true)
        {
            player.x -= dx;
            player.y -= dy;
        }
        if (dx!=0 || dy!=0)
        {
            
            player.energy-=(flowEnergy/3) / (1000 / timeIter);
        }
        player.angle = data.angle;
        player.camera = data.camera;
        //console.log(player.camera);
  }); 
  socket.on('shot', function (data) {
        for (var attr in players)
        {
            if (players[attr].id==data.id)
            {
                var accuracy = players[attr].accuracy;
                var DMG = players[attr].damage;
                var timeAttack = players[attr].timeAttack;
                var delayAttack= players[attr].delayAttack;
                var author=players[attr].id;
                //break;
            
        
                if (delayAttack <= timeAttack && players[attr].energy>60 &&
                    players[attr].countWhizzbang>0
                )
                {

                    bullets.shot(data.x,data.y,
                        data.angle+accuracy-randomInteger(0,accuracy*2),
                            DMG, author);
                    players[attr].timeAttack = 0;
                    players[attr].energy-=10;
                    players[attr].countWhizzbang--;
                            //  console.log('shot');
                }
                break;
            }
        }
        console.log (timeAttack, ' ', delayAttack)
    });
    socket.on('pauseStart', function(data){
        console.log (data);
        for(attr in players)
        {
            if (players[attr].socketId == socket.id)
            {
                players[attr].pause = true;
            }
        }
    });
    socket.on('pauseEnd', function(data){
        console.log (data);
        for(attr in players)
        {
            if (players[attr].socketId == socket.id)
            {
                players[attr].pause = false;
            }
        }
    });
    socket.on('registrationUser', function(data){
        console.log(data);
        let dataParams={};
        for (var attr in players)
        {
            // if(players[attr].id==data.idPlayer)
            if (players[attr].socketId == socket.id)
            {
                 dataParams={
                    standartEnergy:players[attr].standartEnergy,
                    delayAttack:players[attr].delayAttack,
                    accuracy:players[attr].accuracy,
                    damage:players[attr].damage,
                    speed:players[attr].speed,
                    levelParam: players[attr].levelParam,
                }
            }
        }
        console.log(dataParams);
        DB.regNewUser(data.login, data.password, data.ticket, dataParams);
        // var optionPlayer = function()
        // {
        //     this.standartEnergy = 100;
        //     this.delayAttack = 1250;
        //     this.accuracy = 5;
        //     this.damage = 25;
        //     this.speed = 2.5 ;//* 3;

        // }
        // var playerLevelParam={
        //     levelMaxHP: 1,
        //     levelDelayAttack: 1,
        //     levelAccuracy: 1,
        //     levelDamage: 1,
        //     levelSpeed: 1,
        //     countPlus: 10,
        // }
    });

});
function calcNewCoordinates()
{
    let x = 0;
    let y = 0;
    let flag = false;
    do {
        flag = false;
        x = randomInteger(0, Math.trunc(screenWidth / mapSize)-1) * mapSize + mapSize / 2;
        y = randomInteger(0, Math.trunc(screenHeight / mapSize)-1) * mapSize + mapSize / 2;
        for (let i = 0; i<walls.wallArr.length;i++)
        {

            wall = walls.wallArr[i];
            if (x+radius>wall.x && x-radius<wall.x+wall.width &&
                y+radius>wall.y && y-radius<wall.y+wall.height)
            {
                flag = true;
            }
        }
        for (var attr in players)
        {
            //if (players[attr].id!=id)
            {
                if (calcDist(x,y,players[attr].x,players[attr].y)<radius*2)
                {
                    flag=true;
                }
            }
        }
    } while (flag==true);
    return { x: x, y: y };
}
function playerBotInit(quantity)
{
    quantityBot = quantity;
    for (let i = 0; i < quantity;i++)
    {
        player = new Player();
        player.id = countId;
        player.being = true;
        player.type = 'Bot';
        player.typePower='easy'
        player.standartEnergy = 100;
        player.energy = player.standartEnergy;
        let coordXY = calcNewCoordinates();
        player.x = coordXY.x;
        player.y = coordXY.y;
        player.x1 = 0;
        player.y1 = 0;
        player.speed *= 3; 
        player.color = "red";
        player.angle = 0;
        players[countId] = player;
        countId++;
    }
}
function playerBotMoving(timeIter)
{
    var time1 = new Date().getTime();
    for (var attr in players)
    {
        if (players[attr].type=='Bot')
        {
            if (players[attr].vector==null)
            {
                players[attr].vector = randomInteger(0, 3);
            }
            let dx = 0;
            let dy = 0;
            let ang = 0;
            let direction=1;
            if (players[attr].takeAim==false)
            {
                let speed=players[attr].speed;
                switch (players[attr].vector)
                {
                    case 0: dy-=speed; ang = 0;  direction=1; break;
                    case 1: dx+=speed; ang = 90; direction=2; break;
                    case 2: dy+=speed; ang = 180;direction=3; break;
                    case 3: dx-=speed; ang = 270;direction=4; break;
                }
                players[attr].x += dx;
                players[attr].y += dy;
                players[attr].angle = ang;
                
            
                if (collisionPlayerWalls(players[attr])==true || collisionPlayerToPlayer(players[attr])==true)
                {
                    players[attr].vector = null;
                    players[attr].x -= dx;
                    players[attr].y -= dy;
                    players[attr].energy-=flowEnergy / (1000 / timeIter);
                }
                players[attr].direction=direction;
            }
          //  players[attr].angle = 0;
            //console.log('STEPBOT: '+players[attr].id);
            let attackId = null;
            let minHP = 1000000;
            for (var attr2 in players)
            {        
                //var accuracy = 5;
               // bullets.shot(players[attr].x1,players[attr].y1,
             //               players[attr].angle+accuracy-randomInteger(0,accuracy*2),20);
                if (players[attr].type=='Bot' && players[attr2].type=='Player' &&
                        players[attr2].pause==false
                    )
                {       
                    let dist = calcDist(players[attr].x,players[attr].y,
                                            players[attr2].x,players[attr2].y);
                    if (dist<distAttack && crossingTwoPoint(players[attr].x,players[attr].y,
                        players[attr2].x,players[attr2].y)==false &&
                        crossLinePlayer(players[attr],players[attr2])==false)
                    {
                        
                        if (minHP>players[attr2].energy )
                        {
                            attackId = attr2;
                            minHP = players[attr2].energy;
                        }
                        
                    }
                }
            }
            if (attackId==null) players[attr].takeAim = false;
            if (attackId!=null)
            {
                players[attr].takeAim = true;
                let angle = angleIm(players[attr].x,players[attr].y,
                            players[attackId].x,players[attackId].y);
                players[attr].angle = movingToAngle(players[attr].angle,angle, 50);
                //players[attr].y1 =  20* Math.sin(pi*(players[attr].angle - 90) / 180)+players[attr].y ;
                //players[attr].x1 =  20 * Math.cos(pi * (players[attr].angle - 90) / 180)+players[attr].x ;
                if (Math.abs(players[attr].angle-angle)<1)
                {
                    //players[attr].timeAttack += timeIter;
                    if (players[attr].delayAttack < players[attr].timeAttack &&
                        players[attr].energy>60
                       )
                    {
                        console.log('SHOT BOT ',players[attr].timeAttack)
                        players[attr].timeAttack = 0;
                        players[attr].energy-=10;
                        var accuracy = 5;
                        bullets.shot(players[attr].x1,players[attr].y1,
                                    players[attr].angle+accuracy-randomInteger(0,accuracy*2),
                                    players[attr].damage, players[attr].id);
                       // console.log('SHOTBOT: '+players[attackId].id);
                    }
                }       
            }
            
               
            players[attr].y1 =  25* Math.sin(pi*(players[attr].angle - 90) / 180)+players[attr].y ;
            players[attr].x1 =  25 * Math.cos(pi * (players[attr].angle - 90) / 180)+players[attr].x ;
          //  if (crossingTwoPoint(x1,y1,x2,y2))
        }

        
    }
   
    //console.log(timeIter);
}
function collisionPlayerBullets(player)
{
    for (var attr in players)
    {
        let player = players[attr];
        for (let i = 0; i < bullets.bulletArr.length;i++)
        {
            let bullet = bullets.bulletArr[i];
            if (bullet.being==true && bullet.type=='gan')
            {
                // bullet.x-50;
                // bullet.y-50;
                bullet.y -= bullet.speed* Math.sin(pi*(bullet.angle - 90) / 180) ;
                bullet.x -= bullet.speed* Math.cos(pi * (bullet.angle - 90) / 180) ;

                for (let j=0;j<100; j++)
                {
                    let dx = 0;
                    let dy = 0;
                    dy = bullet.speed / 100 * Math.sin(pi*(bullet.angle - 90) / 180) ;
                    dx = bullet.speed / 100 * Math.cos(pi * (bullet.angle - 90) / 180) ;
                    bullet.x += dx;
                    bullet.y += dy;
                    // bullet.dist += Math.sqrt(dx * dx + dy * dy);
                    
                    if (player.pause==false &&
                        calcDist(player.x,player.y,bullet.x,bullet.y)<radius+2)
                    {
                        collisionPlayer(i,attr, bullet);
                        bullets.kill(i);
                        break;
                    }
                }
                // bullets.bulletArr[i]=bullet;

            }   
         
        }
    }
    for (let i = 0; i < bullets.bulletArr.length;i++)
    {
        let bullet = bullets.bulletArr[i];
        if (bullet.being==true && bullet.type=='laser')
        {
            for(let j=0;j<250;j++)
            {
                bullets.update();
                bullets.collisionWalls(walls.wallArr);
                let flagBreak=false;
                for (var attr in players)
                {
                    let player = players[attr];
                    if (player.pause==false && 
                        calcDist(player.x,player.y,bullet.x,bullet.y)<radius)
                    {
                        collisionPlayer(i,attr, bullet);
                        console.log(bullet);
                        io.sockets.emit('newLaser',{
                            xStart:bullet.xStart,
                            yStart:bullet.yStart,
                            x:bullet.x,
                            y:bullet.y
                        });
                        bullets.kill(i);

                        flagBreak=true;
                        break;
                    }
                }
                if (flagBreak==true)
                {
                    break;
                    

                }
                console.log(bullet)
            }
}
    }
    function collisionPlayer(i,attr, bullet)
    {
        if (bullet.being==true) players[attr].energy -= bullet.DMG;
        if (players[attr].energy<=0)
        {
            let coordXY = calcNewCoordinates();
            players[attr].x = coordXY.x;
            players[attr].y = coordXY.y;
            players[attr].energy = players[attr].standartEnergy;
            for (var attr2 in players)
            {
                if (players[attr2].id==bullet.author)
                {
                    players[attr2].score+=100;
            //     console.log()
                    console.log(attr2, players[attr2].score)
                    // bullets.kill(i);
                }
            }
        }
        // 
        //if (bullet.type=='gan')
        {
            io.sockets.emit('newBurst',{x:bullet.x,y:bullet.y});
        }
    }
}
function collisionPlayerToPlayer(player)
{
    let id = player.id;
    for (var attr in players)
    {
        if (players[attr].id!=id)
        {
            //if (calcDist(player.x,player.y,players[attr].x,players[attr].y)<radius*2)
            let obj1={
                x:player.x-22,
                y:player.y-22,
                width: 48,
                height: 48,
            }
            let obj2={
                x:players[attr].x-22,
                y:players[attr].y-22,
                width: 48,
                height: 48,
            }
            if (checkCollision(obj1, obj2)==true)
            {
                return true;
            }
        }
    }
    return false;
}
function collisionPlayerWalls(player)
{
    for (let i = 0; i < walls.wallArr.length;i++)
    {

        let wall = walls.wallArr[i];
        if (player.x+radius>wall.x && player.x-radius<wall.x+wall.width &&
            player.y+radius>wall.y && player.y-radius<wall.y+wall.height)
        {
            return true;
        }
    }
    if (player.x+radius>screenWidth || player.y+radius>screenHeight ||
        player.x-radius<0 || player.y-radius<0   )
    {
        return true;
    }
    return false;
}
var timeOld = 0;
setInterval(function() {
    
    var timeNow = new Date().getTime();
    timeIter = timeNow - timeOld;
    timeOld = new Date().getTime();
    bullets.update();
    bullets.collisionWalls(walls.wallArr);
    bonuses.update();
    collisionPlayerBullets();
    for (var attr in players)
    {
        players[attr].timeAttack += timeIter;
    }
    for (var attr in players)
    {
        players[attr].lineArr = calcLineArr(players[attr], 'Player', players[attr].id);
        if ( players[attr].type == 'Player')
        {
  
            if (players[attr].score>=levelScoreArr[players[attr].level-1])
            {
                players[attr].level++;
                players[attr].levelParam.countPlus++;
                // if (players[attr].socketId==socket.id)
                // {
                    
                io.to(players[attr].socketId).emit('optUp', players[attr].levelParam);  
                // }
            }
        }
        
        if (players[attr].pause==false && players[attr].energy<players[attr].standartEnergy)
        {
            players[attr].energy+=flowEnergy / (1000 / timeIter);
            if(players[attr].energy>=players[attr].standartEnergy)
            {
                players[attr].energy=players[attr].standartEnergy;
            }
        }
        players[attr].speed=players[attr].speedStandart * (0.5+players[attr].energy / 200);
        //console.log(timeIter);
    }
    playerBotMoving(timeIter);
  //  bullets.shot(10,10,0,20);
    let bulletsTrue = [];
    for (let i = 0; i < quantityBullet;i++)
    {
        if (bullets.bulletArr[i].being==true)
        {
            let bullet = {
                x: bullets.bulletArr[i].x,
                y: bullets.bulletArr[i].y,
                xStart: bullets.bulletArr[i].xStart,
                yStart: bullets.bulletArr[i].yStart,
                type:bullets.bulletArr[i].type,
                being: bullets.bulletArr[i].being,
            }
            bulletsTrue.push(bullet);
        }
    }
    let bonusesTrue= [];
    for (var attr in players)
    {
        for (let i=0;i<bonuses.bonusArr.length;i++)
        {
            let bonus=bonuses.bonusArr[i];
            if (bonus.being==true &&
                checkInCamera(players[attr].camera,bonus)
            )
            {

                let bonusOne={
                    x:bonus.x,
                    y:bonus.y,
                    type: bonus.type,
                }
                bonusesTrue.push(bonusOne);
            }
        }
    }
    let playersTrue = [];
    //for (let i = 0; io.sockets.length;i++)
    {    
        for (var attr in players)
        {
            playersTrue = [];
            if (players[attr].being==true)
            //if (players[attr].socketId==io.socket[i].id)
            {
                
                for (var attr2 in players)
                {         
                    if (players[attr2].being==true)
                    if (checkInCamera(players[attr].camera,players[attr2]) || players[attr].id==players[attr2].id)
                    {
                        let player = {
                            being: players[attr2].being,
                            id: players[attr2].id,
                            type: players[attr2].type,
                            vector: players[attr2].type=='Bot' ? 
                                    players[attr2].direction :
                                    players[attr2].vector,
                            x: players[attr2].x,
                            y: players[attr2].y,
                            bufferXY: players[attr2].bufferXY,
                            /*  x1: players[attr2].x1,
                            y1: players[attr2].y1,*/
                            energy: players[attr2].energy,
                            energyLaser: players[attr2].energyLaser,
                            chargeLaser: players[attr2].chargeLaser,
                            standartEnergy: players[attr2].standartEnergy,
                            angle: players[attr2].angle,
                            countWhizzbang: players[attr2].countWhizzbang,
                            countLaserAttack: players[attr2].countLaserAttack,
                            color:players[attr2].color,
                            delayAttack:players[attr2].delayAttack,
                            score: players[attr2].score,
                            level: players[attr2].level,
                            scoreNextLevel: levelScoreArr[players[attr2].level-1],
                            pause: players[attr2].pause,
                        }
                        playersTrue.push(player);
                    }
                }
               
               //io.to(players[attr].socketId).emit('statePlayers', playersTrue);
            } 
            //io.to(players[attr].socketId).emit('statePlayers', [playersTrue,players[attr].id]);
            io.to(players[attr].socketId).emit('statePlayers', playersTrue);
            //io.sockets.emit('statePlayers', playersTrue);
        }
    }
    io.sockets.emit('stateBullets', bulletsTrue);
    io.sockets.emit('stateBonuses', bonusesTrue);

  
  //  io.sockets.emit('statePlayers', playersTrue);
    //timeOld = new Date().getTime();
}, 1000 / 20);
function checkInCamera(camera,obj) 
{
    camera.x-=mapSize;
    camera.y-=mapSize;
    camera.width+=mapSize;
    camera.height+=mapSize;
    if (camera.x<obj.x && camera.x+camera.width>obj.x &&
        camera.y<obj.y && camera.y+camera.height>obj.y)
    {
        return true;
    }
    
    return false;
}
//setInterval(function() {
  
//}, 1000 / 60);

function checkCollision(obj1,obj2)// проверка столкновений двух прямоугольных обьектов
{
   ////console.log(obj1.x);
    x=obj1.x;//-dx;
    y=obj1.y;//-dy;
    x1=obj2.x;//-dx1;
    y1=obj2.y;//-dy1;
    ////console.log('x '+x+' y '+y+'  x1'+x1+'  y1'+y1+'  Dx1'+dx1+'  Dy1'+dy1);
    if (x<x1+obj2.width && x+obj1.width>x1 &&
        y<y1+obj2.height && y+obj1.height>y1)
    {
        return true;
    }
    else
    {
        return false;
    }
    
}
function checkCollisionArr(obj,arr)// сталкновение обьекта с массивом обьектов
{
    for (let i=0;i<arr.length;i++)
    {   
        if (arr[i].being==true)
        if (checkCollision(obj,arr[i]))
        {
            return i;
            break;
        }
    }
    return -1;
}
//функция получения случайного числа от мин да макс
function randomInteger(min, max) {
  // получить случайное число от (min-0.5) до (max+0.5)
  let rand = min - 0.5 +/* Math.random()*/MyRandom() * (max - min + 1);
  return Math.round(rand);
}
var XR =15152;
function MyRandom()// моя функция генерации псевдо случайных чисел
{
    let a = 1664525;
    let c = 1013904223;
    let m = Math.pow(2, 32);
    XR=(a*XR+c) % m;
    return XR *(1/ Math.pow(2, 32));
}
function clone(obj) {
    if (null == obj || "object" != typeof obj) return obj;
    var copy = obj.constructor();
    for (var attr in obj) {
        if (obj.hasOwnProperty(attr)) copy[attr] = obj[attr];
    }
    return copy;
}
function calcDist(x,y,x1,y1)// посчитать дистанцию между 2 точками
{
    let dx=x-x1;
    let dy=y-y1;
    return Math.sqrt(dx*dx+dy*dy);
}
function angleIm(x1,y1, x2,y2){
    res=Math.atan2(y1-y2,x1-x2)*(180/3.14)-90;
    if (res >= 180) res -= 360;
    if (res <= -180) res += 360;
    return res;
}
function movingToAngle(angle,  angle1, speedRotation=1)// функция плавного изменеия угла (нужна для того что бы прицел был плавным) 
{
	let vector = 0;
        //speedRotation=100;
        //angle1+=90;
	//if (vector==0)
       // angle=+90;
	{
		if (Math.abs(angle1 - angle) >= 180)
		{
			if (angle1 >= angle) vector = 2;
			if (angle1 < angle) vector = 1;
		}
		else
		{
			if (angle1 >= angle) vector = 1;
			if (angle1 < angle) vector = 2;
		}
	}
        //angle=-90;
	if (angle > 180) angle -= 360;
	if (angle < -180) angle += 360;
	//double speedRotation = 1;
        mult=0.1;
        if (Math.abs(angle1 - angle) >= 40) speedRotation *= mult;
        else if (Math.abs(angle1 - angle) >= 20) speedRotation *= mult/2;
        else if (Math.abs(angle1 - angle) >= 10) speedRotation *= mult/4;
         else if (Math.abs(angle1 - angle) >= 5 && Math.abs(angle1 - angle) <= 10) speedRotation *= mult/8;
        else if (Math.abs(angle1 - angle) <= 5) speedRotation *= mult/16;

        
        //angle=-90;
       // console.log ("A0: "+angle+" A1 "+Math.trunc(angle1));
	if (angle <= angle1 + speedRotation && angle >= angle1 - speedRotation) { vector = 0; return angle; };
	if (vector == 1) return angle + speedRotation;
	// unit[n].f++;
	if (vector == 2) return angle - speedRotation;
        
	//unit[n].f--;


}
function crossLinePlayer(P1,P2)
{
    for (var attr in players)
    {
        for (let j = 0; j < players[attr].lineArr.length;j++)
        {
            if (players[attr].being==true)
            {
                let line = players[attr].lineArr[j];
                //let panz1 = panzerArr[numPanz1];
                //let panz2 = panzerArr[numPanz2];
                if (line.numP!=P1.id && line.numP!=P2.id)
                {
                    if (IsCrossing(P1.x,P1.y,P2.x, P2.y,line.x,line.y,line.x1,line.y1)==true)
                    {
                        return true;
                    }
                }
            }
        }
    }
    return false;
}
function crossingTwoPoint(x1,y1,x2,y2)// проверяет могут ли 2 точки соединиться по прямой без препятсвий стен
{
    for (let i = 0; i < walls.wallArr.length;i++)
    {
        if (walls.wallArr[i].type==0)
        {
          //alert(55);
            for (let j = 0; j < walls.wallArr[i].lineArr.length;j++)
            {
            
                let line = walls.wallArr[i].lineArr[j];
                if (IsCrossing(x1, y1, x2, y2,line.x,line.y,line.x1,line.y1)==true)
                {
                    return true;
                }
            }

        }
    }
    return false;
}
function   IsCrossing( x1,  y1,  x2,  y2,  x3,  y3,  x4,  y4)// функция расчета пересечния двух прямых
{
    var a_dx = x2 - x1;
    var a_dy = y2 - y1;
    var b_dx = x4 - x3;
    var b_dy = y4 - y3;
    var s = (-a_dy * (x1 - x3) + a_dx * (y1 - y3)) / (-b_dx * a_dy + a_dx * b_dy);
    var t = (+b_dx * (y1 - y3) - b_dy * (x1 - x3)) / (-b_dx * a_dy + a_dx * b_dy);
    return (s >= 0 && s <= 1 && t >= 0 && t <= 1);
}
function calcLineArr(objOrigin,type="wall",numP=null)// расчитать массив линий для обьекта
{
   let lineArr=[];
   let obj=JSON.parse(JSON.stringify(objOrigin))
   if (type=='Player')
   {
       obj.x = obj.x - radius ;//Math.trunc(obj.x / mapSize) * mapSize;
       obj.y = obj.y - radius ;//Math.trunc(obj.y / mapSize) * mapSize;
       obj.width = radius * 2;
       obj.height = radius * 2;
   }
   for (let j=0;j<4;j++)
    {
        lineArr[j]=JSON.parse(JSON.stringify(line));//clone(line);
            
        if (j==0) lineArr[j]={
            x:obj.x,
            y:obj.y,
            x1:obj.x+obj.width,
            y1:obj.y,
        }
        if (j==1) lineArr[j]={
            x:obj.x+obj.width,
            y:obj.y,
            x1:obj.x+obj.width,
            y1:obj.y+obj.height,
        }
        if (j==2) lineArr[j]={
            x:obj.x+obj.width,
            y:obj.y+obj.height,
            x1:obj.x,
            y1:obj.y+obj.height,
        }
        if (j==3) lineArr[j]={
            x:obj.x,
            y:obj.y+obj.height,
            x1:obj.x,
            y1:obj.y,
        }
       if (type!='wall') 
       {
           lineArr[j].numP = numP;
       }
        ////console.log(wallArr[i].lineArr[j].x);      
    }
    return lineArr;
}
function memorySizeOf( object,format=false ) // посчитать сколько памяти занимает обьект
 {

    var objectList = [];
    var stack = [ object ];
    var bytes = 0;

    while ( stack.length ) {
        var value = stack.pop();

        if ( typeof value === 'boolean' ) {
            bytes += 4;
        }
        else if ( typeof value === 'string' ) {
            bytes += value.length * 2;
        }
        else if ( typeof value === 'number' ) {
            bytes += 8;
        }
        else if
        (
            typeof value === 'object'
            && objectList.indexOf( value ) === -1
        )
        {
            objectList.push( value );

            for( var i in value ) {
                stack.push( value[ i ] );
            }
        }
    }
    return format==false?bytes:formatByteSize(bytes);
}
function formatByteSize(bytes) // перевод значения памяти в человека понятный вид
{
    if(bytes < 1024) return bytes + " bytes";
    else if(bytes < 1048576) return(bytes / 1024).toFixed(3) + " KiB";
    else if(bytes < 1073741824) return(bytes / 1048576).toFixed(3) + " MiB";
    else return(bytes / 1073741824).toFixed(3) + " GiB";
};