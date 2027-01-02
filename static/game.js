var pi = 3.1415926;

var screenWidth = 560;
var screenHeight = 560;
var windowWidth=document.documentElement.clientWidth;
var windowHeight=document.documentElement.clientHeight;
console.log (windowWidth, windowHeight)
var canvasWidth = 560;
var canvasHeight = 560;
var canvasWidthMore = true;
var mouseMultX = 1;
var mouseMultY = 1;

var timeIter = 0;
var socket = io();
var mouseLeftPress=false;
var mouseX = null;
var mouseY = null;
var mouseOffsetX = 0;
var mouseOffsetY = 0;

var upgrWin = null;
var timerCongrats = null;

var laserTimer=0;
var laserBulletNum=null;
var bulletLaser=null;
var pause=false;
var sprite={
    name: '',
    x: 0,
    y: 0,
    w: 0,
    h: 0,
}
var labelGunXY={x:435,y:40};
var spritesPanzer=[];
var bonusArr=[];
socket.on('message', function(data) {
    console.log(data);
});
var map = {
    width: 1800,
    height: 1600,
};
function Camera(){
    this.x=0;
    this.y=0;
    this.width=560;
    this.height=560;
    this.focus = function (x, y) {
        this. x = x - this.width / 2;
        this.y = y - this.height / 2;
        if (x < this.width / 2) this.x = 0;  
        if (y < this.height / 2) this.y = 0;
        if (x > map.width - this.width/2 ) this.x = map.width - this.width;
        if (y > map.height - this.height/2 ) this.y = map.height - this.height
      
    }

}
function setOffsetMousePosXY(x,y)// устонавить смешения координаат для прицелевания так как экран начинается не в 0 0
{
    mouseOffsetX = x;
    mouseOffsetY = y;
}
var movement = {
  id:null,
  up: false,
  down: false,
  left: false,
  right: false,
  x:0,
  y:0,
  x1:0,
  y1:0,
  angle:0,
  delayAttack:null,
  timeAttack: 0,
}
var Bullets = function () {
    this.bullet = {
      //  being:false,
        x:null,
        y:null,
      //  angle:null,
      //  DMG:null,
    }
    this.speed = 20;
    this.bulletArr = [];
    this.drawBullets=function(context)
    {
        for (let i = 0; i < this.bulletArr.length;i++)
        {
            if (this.bulletArr[i].being==true && this.bulletArr[i].type=='gan')
            {
                context.beginPath();
                context.fillStyle = "#FFFF00";
	            context.arc(this.bulletArr[i].x-camera.x,this.bulletArr[i].y-camera.y, 2, 2*Math.PI, false);
	            context.fill();
	            context.lineWidth = 1;
	            context.strokeStyle = 'red';
	            context.stroke();
            }
            // if (this.bulletArr[i].being==true && this.bulletArr[i].type=='laser' 
            //     //&&   laserTimer<=0
            // )
            // {
            //     laserTimer=1500;
            //     laserBulletNum=i;
            //     bulletLaser=JSON.parse(JSON.stringify(this.bulletArr[i]));
            //     break;
            //     // alert(2);
            // }
            
        }
        // if (laserTimer<=0)
        // {
        //     laserBulletNum=null;
        // }

        if (laserTimer>0)
        {
            // let bullet =this.bulletArr[laserBulletNum];
            //context.strokeStyle='red';
            context.beginPath();       // начинаем новый путь
            context.moveTo(bulletLaser.xStart-camera.x, bulletLaser.yStart-camera.y);    // ставим «перо» в начальную точку (x, y)
            context.lineTo(bulletLaser.x-camera.x, bulletLaser.y-camera.y);  // проводим линию до конечной точки (x, y)
            context.strokeStyle = '#ff5733'; // цвет линии
            // context.lineWidth = 4;     // толщина в пикселях
            context.stroke();          // отрисовываем линию
            // context.restore();
            // alert(1);
            laserTimer-=timeIter;

        }
        //console.log(laserTimer)
    }
}
var imageArr = new Map();
var imageLoad = false;
var nameImageArr = ['Explosion','star','tanks','bonuses', 'gunIcon','spritesAtlas'];
var countLoadImage = 0;
var radius = 10;
var camera = new Camera();
for (let i=1;i<=16;i++) //////////////////// count do 10
{
    if (i<10)nameImageArr.push('tanks-0'+i); else nameImageArr.push('tanks-'+i);
}
console.log(nameImageArr);
function loadImageArr()// загрузить массив изображений
{
    // заполняем массив изображений именами
    for (let value of nameImageArr  )
    {
        let image=new Image();
        image.src="/static/img/"+value+".png";       
        imageArr.set(value,image);
    }
    // проверяем загружены ли все изображения
    for (let pair of imageArr  )
    {
             imageArr.get(pair[0]).onload = function() {
                   countLoadImage++;
                   //console.log(imageArr);
                   console.log(countLoadImage);
                   if (countLoadImage==imageArr.size) 
                   {
                       imageLoad=true;
                    //  console.log(imageArr);
                   } // если загруженны все ищображения
             }
             imageArr.get(pair[0]).onerror = function() {   
                   alert("во время загрузки произошла ошибка");
                   //alert(pair[0].name);
                   
             }
     }  
   
     calcSpritesPanzers();
     //alert(JSON.stringify(spritesPanzer));
     console.log(spritesPanzer);
   // console.log(imageArr);
}
function calcSpritesPanzers()
{
let metrix=512;
for (let i=0;i<4;i++)
{
    for (let j=0;j<4;j++)
    {
        let newSprite=JSON.parse(JSON.stringify(sprite));
        newSprite.x=j * (metrix/4);
        newSprite.y=i * (metrix/4);
        newSprite.w=newSprite.h=metrix/4;
        spritesPanzer.push(newSprite);
        
    }
}
}
function updateSize()// изменить размер изображений для адаптивность, вызавается при изменении размеров экрана
{
    windowWidth=document.documentElement.clientWidth;
    windowHeight=document.documentElement.clientHeight;
    console.log (windowWidth, windowHeight)
    let mult =1;
    if (windowWidth>=windowHeight)
    {
        canvasWidth = /*canvas.width = */windowHeight;//*screenWidth/screenHeight;
        canvasHeight = /*canvas.height = */windowHeight;

        // if (canvasWidth>windowWidth)
        // {
        //    mult = windowWidth/canvasWidth;
        //   // canvas.width =
        //        canvasWidth *= mult;
        //    //canvas.height =
        //        canvasHeight *= mult;
        // }


        canvasWidthMore = true;
    }
    else
    {
        canvasWidthMore = false;
        canvasWidth = /*canvas.width*/  windowWidth;
        canvasHeight = /*canvas.height*/  windowWidth;//*screenHeight/screenWidth;
    }

    console.log (canvasWidth, canvasHeight)

    canvas.setAttribute('width',canvasWidth);
    canvas.setAttribute('height',canvasHeight);
    canvas.style.setProperty('left', (window.innerWidth - canvas.width)/2 + 'px'); 
    canvas.style.setProperty('top', (window.innerHeight - canvas.height) / 2 + 'px'); 
    if (canvasWidthMore==true)
    {
        context.scale(windowHeight / screenHeight * mult, windowHeight / screenHeight * mult);   
        mouseMultX = windowHeight / screenHeight * mult;
        mouseMultY = windowHeight / screenHeight * mult;
    }
    else
    {
       context.scale(windowWidth/screenWidth,windowWidth/screenWidth);
        mouseMultX = windowWidth / screenWidth;
        mouseMultY = windowWidth / screenWidth;
    }
    setOffsetMousePosXY((window.innerWidth - canvas.width)/2,
                           (window.innerHeight - canvas.height)/2);
    // camera.width = canvasWidth;
    // camera.height = canvasHeight;
    //  camera.focus(movement.x,movement.y);
}
var bullets = new Bullets();
document.addEventListener('keydown', function(event) {
  switch (event.keyCode) {
    case 65: // A
      movement.left = true;
      break;
    case 87: // W
      movement.up = true;
      break;
    case 68: // D
      movement.right = true;
      break;
    case 83: // S
      movement.down = true;
      break;
  }
  
});
document.addEventListener('keyup', function(event) {
  switch (event.keyCode) {
    case 65: // A
      movement.left = false;
      break;
    case 87: // W
      movement.up = false;
      break;
    case 68: // D
      movement.right = false;
      break;
    case 83: // S
      movement.down = false;
      break;
  }
});
window.onblur = function()  {
     // A
      movement.left = false;
            // W
      movement.up = false;
     // D
      movement.right = false;
     // W
      movement.down = false;
     // E
      movement.laser = false;

  // Снижение активности, если пользователь перешел на другую вкладку
};
var players = [];
var wallArr = [];
var burstArr = [];
for (let i = 0; i < 20;i++)
{
    let burst = new Burst();
    burst.init();
    burstArr.push(burst);
}
var countShot = 0;
window.onresize = function(){
    updateSize();
}
function drawAll() 
{
    
    context.clearRect(0, 0, 800, 600);
    context.fillStyle='#F5F5DC';
    context.fillRect(0, 0, 800, 600)
    for (var id in players) 
    {
        var player = players[id];
    
        // context.beginPath();
        // context.strokeStyle ="#000000"
        // context.moveTo(player.x-camera.x,player.y-camera.y); //передвигаем перо
        // context.lineTo(player.x1-camera.x, player.y1-camera.y); //рисуем линию
        // context.stroke();

        // context.beginPath();
        // context.fillStyle = player.color;
        // context.arc(player.x-camera.x, player.y-camera.y, radius, 0, 2 * Math.PI);
        // context.fill();
        // context.stroke();

        drawPanzer(player);
     
    }
    for (let i=0;i<bonusArr.length;i++)
    {
        // if (bonusArr[i].type==0)
        // {
        // }
        let typeX=bonusArr[i].type*64;
            context.drawImage(imageArr.get('bonuses'), 
                    typeX, 1, 64, 64, 
                    bonusArr[i].x-camera.x, bonusArr[i].y-camera.y,64,64)
                // context.fillStyle = "#AAAAff";
        // context.fillRect(bonusArr[i].x-camera.x,bonusArr[i].y-camera.y, 
        //                 bonusArr[i].width,bonusArr[i].height   )
    }
    bullets.drawBullets(context);
    for (let i = 0; i < wallArr.length;i++)
    {
        // context.fillStyle = "#AAAAAA";
        // context.fillRect(wallArr[i].x-camera.x,wallArr[i].y-camera.y,wallArr[i].width,wallArr[i].height);
        context.drawImage(imageArr.get("spritesAtlas"), 384, 128, 128, 128,
                            wallArr[i].x-camera.x,wallArr[i].y-camera.y, 64, 64)
    }
    for (let i = 0; i < burstArr.length;i++)
    {
        burstArr[i].draw(context,camera);
    }
    for (var id in players) 
    {
        var player = players[id];
        if (player.energy>0)
        {
            drawNums(Math.ceil(player.energy),
                        player.x-radius-camera.x,
                        player.y-radius - 19-camera.y);
            // context.font = "14px Arial"
            // context.fillStyle = 'blue';
            // let ofsX=0;
            // if (Math.ceil(player.energy) == 100)
            // {
            //     ofsX=3;
            // }
            // else if(Math.ceil(player.energy) < 100)
            // {
            //     ofsX=-2;
            // }
            // context.fillText(''+Math.ceil(player.energy),
            //                     player.x-radius-camera.x-ofsX, 
            //                     player.y-radius - 17-camera.y);
            // context.fillStyle= 'red';
            // context.fillRect(player.x-radius-camera.x, player.y-radius - 7-camera.y, radius*2,4);
            // context.fillStyle= 'green';
            // context.fillRect(player.x-radius-camera.x, player.y-radius - 7-camera.y, radius*2*player.HP/player.maxHP,4);
        }
        if (player.energyLaser>0 && movement.id==player.id && 
            player.chargeLaser==true
        )
        {
            drawNums(Math.ceil(player.energyLaser),
                        player.x-radius-camera.x,
                        player.y-radius - 29-camera.y, 'red');
            // context.font = "14px Arial"
            // context.fillStyle = 'red';
            // context.fillText(''+Math.ceil(player.energyLaser),
            //                     player.x-radius-camera.x-2, 
            //                     player.y-radius - 27-camera.y);    
        }
        if (movement.id==player.id)
        {
            context.font = "18px Arial"
            context.fillStyle = 'blue';
            context.fillText('level '+player.level,30, 470);
            context.fillStyle = 'green';
            context.fillText('Score '+player.score,30, 500);
            context.fillStyle = 'red';
            context.fillText('nextLevel '+player.scoreNextLevel,30, 530);
        }
    }
    // for (let i=1;i<9;i++)
    // {
    //     context.drawImage(imageArr.get('tanks-0'+i), i*64, 1, 64,64);
    // }
    if (pause==true)
    {
        context.font = "28px Arial"
        context.fillStyle = 'green';//800, 600)
        context.fillText('Pause',560/2-30, 560/2-70); 
    }
    if (timerCongrats!=null && timerCongrats>0)
    {
        context.font = "28px Arial"
        context.fillStyle = 'red';
        context.fillText('Поздравляем с новым уровнем!', 75, camera.height/2-20);
    }
    upgrWin.draw(context);
    drawIconGun(0);
    context.font = "18px Arial"
    context.fillStyle = 'red';
    context.fillText(''+player.countWhizzbang,labelGunXY.x+30, labelGunXY.y+32);
    labelGunXY.x += 65;
    drawIconGun(2, false);
    context.fillStyle = 'red';
    context.fillText(''+player.countLaserAttack,labelGunXY.x+30, labelGunXY.y+32);
    labelGunXY.x -= 65;   

}
function drawIconGun(numGun, rectVis=true)
{
    if(!context || !imageArr.get('gunIcon')) return;
    context.save();
    //context.scale(scale,scale);
    context.drawImage(imageArr.get('gunIcon'),1+30*numGun,1,30,30,
                labelGunXY.x,labelGunXY.y,30,30);
    context.restore();
 
    if (rectVis==true)
    {  
        context.fillStyle="#FF0000";
        context.fillRect(labelGunXY.x,labelGunXY.y+30,30,4);
        context.fillStyle="#00FF00";
        rectWidth=movement.timeAttack<movement.delayAttack ?
        movement.timeAttack/movement.delayAttack * 30 : 30;
        context.fillRect(labelGunXY.x,labelGunXY.y+30,rectWidth,4);
    }
}
function drawNums(value, x, y,color='blue')
{
    context.font = "14px Arial"
    context.fillStyle = color;
    let ofsX=0;
    if (value == 100)
    {
        ofsX=3;
    }
    else if(value < 100)
    {
        ofsX=-2;
    }
    context.fillText(''+value, x-ofsX, y);
}
function drawPanzer(player)
{
    let x=0;
    let y=0;
    let offsetY=0;
    let offsetX=0;
    let num=0;
    let nameBody=null;
    let nameTower=null;
    x=spritesPanzer[num].x;
    y=spritesPanzer[num].y;
    if (player.type=='Player')
    {
        nameBody='tanks-11';
        nameTower='tanks-12';    
    }
    else if (player.type=='Bot')
    {
        nameBody='tanks-05';
        nameTower='tanks-06';    
    }
    

// Пример: поворот танка/спрайта на 45 градусов
    // let angle =0.1;//= (45 * Math.PI) / 180;
    let angle=player.angle;
    let angleBody=360;
    switch (player.vector)
    {
        case 1: angleBody=180; break;
        case 2: angleBody=270; break;
        case 3: angleBody=360; break;
        case 4: angleBody=90; break;
    }
    // console.log(player.vector)
    if (player.id==movement.id)
    {
        player.x = player.x - (player.bufferXY.x-player.x) * (timeIter/50);
        player.y = player.y - (player.bufferXY.y-player.y) * (timeIter/50);
    }
    drawRotatedSprite(context, imageArr.get(nameBody),
                    player.x-camera.x+offsetX, 
                    player.y-camera.y+offsetY, 128, 128, angleBody);
    drawRotatedSprite(context, imageArr.get(nameTower),
                    player.x-camera.x+offsetX, 
                    player.y-camera.y+offsetY, 128, 128, angle);
    // context.drawImage(imageArr.get('tanks'), x, y,
    //                                     spritesPanzer[num].w, spritesPanzer[num].h, 
    //                                     player.x-camera.x+offsetX,
    //                                     player.y-camera.y+offsetY, 64,64);
    if (player.pause == true)
    {
        context.fillStyle= "#AAAAAAAA";
        let offsetX=-26;
        let offsetY=-26
        context.fillRect(player.x-camera.x+offsetX, 
                    player.y-camera.y+offsetY, 52, 52, )
    }
    function drawRotatedSprite(context, image, x, y, width, height, angle) {
        context.save();
        // Переносим центр координат в центр спрайта
        context.translate(x, y);
        context.rotate(angle*pi/180);
        context.scale(0.5,0.5);
        // Рисуем со смещением на половину размера, чтобы вращение шло вокруг центра
        context.drawImage(image, -width / 2, -height / 2, width, height);
        context.restore();
    }
}
// setInterval(drawAll, 16);

document.addEventListener('mousemove', function (event) {
    mouseX = event.x;
    mouseY = event.y;
   
    //console.log(movement.x+' '+ movement.y+' '+ event.x+' '+ event.y);
});
//function angleIm(x1,y1, x2,y2)
//{
//}
socket.emit('new player');
var timeOld = null;
setInterval(function() {
    var timeNow = new Date().getTime();
    timeIter = timeNow - timeOld;
    timeOld = new Date().getTime();
    movement.timeAttack += timeIter;
    if (timerCongrats!=null)
    {
        timerCongrats-=timeIter;
        if (timerCongrats<=0 )
        {
        
            upgrWin.visible=true;
            timerCongrats=null;
            // upgrWin.visible=true;
            //pause=false;
        }
        else
        {
            
            
        }

    }
    // if (keyUpDuration('KeyE',200)==true)
    if (keyUpDuration('Space',300))
    {
        pause=!pause;
        statePause(pause);
    
    }
    if (pause==false)
    {
        if (checkPressKey('KeyE'))
        {
            movement.laser=true;
        }
        else
        {
            movement.laser=false;      
        }
    }

    if (mouseLeftPress==true)
    {
        
        if (movement.timeAttack>movement.delayAttack && pause==false)
        {
            movement.timeAttack = 0;
            socket.emit('shot',{x:movement.x1,y:movement.y1,angle:movement.angle,id:movement.id});
            countShot = 0;
        }
    }
    //burstArr[0].start(300,300);
    if (burstArr[0].being==true)   burstArr[0].update();
    if (upgrWin.visible == true)   upgrWin.update((mouseX - mouseOffsetX) / mouseMultX,
                                                    (mouseY - mouseOffsetY) / mouseMultY,
                                                    mouseLeftPress);
    //)
    // console.log(camera);


    movement.x=movement.x + (bufferXY.x1 - movement.x ) * (timeIter/50);
    movement.y=movement.y + (bufferXY.y1- movement.y ) * (timeIter/50);
    camera.focus(movement.x,movement.y);
    
    movement.camera = camera;
    drawAll();

    // for (attr in players)
    // {

    //     if (players[attr].id==movement.id && players[attr].pause==false)
    //     {
    //         socket.emit('movement', movement);
            
    //     }
    // }
    if (pause==false)
    {
        socket.emit('movement', movement);
    }
        

}, 1000 / 60);
function statePause(flag)
{
    for (attr in players)
    {   
        if (players[attr].id==movement.id)
        {
            //pause = !pause;
            pause=flag;
            if (pause==true)
            {
                socket.emit('pauseStart', players[attr].id);
            }
            else
            {
                socket.emit('pauseEnd', players[attr].id);
            }
            //  alert(888);
        }
    }
}
var canvas = document.getElementById('canvas');
canvas.width = canvasWidth;
canvas.height = canvasHeight;
var context = canvas.getContext('2d');
let y1 = null;
let x1 = null;
var bufferXY={x:null, y: null, x1:null, y1: null}
socket.on('statePlayers', function(data) {
    //context.clearRect(0, 0, 800, 600);
    //context.fillStyle = 'green';
    for (var id in data) 
    {
        var player = data[id];
        if (movement.id==player.id)
        {
          
            bufferXY.x= player.bufferXY.x;
            bufferXY.y= player.bufferXY.y;
            bufferXY.x1=player.x;
            bufferXY.y1=player.y;
           
            movement.angle = angleIm((movement.x+radius / 2-camera.x) /** mouseMultX*/, 
                                        (movement.y+radius / 2-camera.y) /*** mouseMultY*/, 
                                        (mouseX - mouseOffsetX) / mouseMultX,
                                        (mouseY - mouseOffsetY) / mouseMultY);
            movement.y1 = 25 * Math.sin(pi * (player.angle - 90) / 180) + player.y;
            movement.x1 = 25 * Math.cos(pi * (player.angle - 90) / 180) + player.x;
            movement.delayAttack = player.delayAttack;
        }
        
        data[id].y1 = 25 * Math.sin(pi * (player.angle - 90) / 180) + player.y;
        data[id].x1 = 25 * Math.cos(pi * (player.angle - 90) / 180) + player.x;
        // camera.focus(movement.x,movement.y);
        //context.beginPath();
        //context.strokeStyle ="#000000"
        //context.moveTo(player.x,player.y); //передвигаем перо
        //context.lineTo(x1, y1); //рисуем линию
        //context.stroke();

        //context.beginPath();
        //context.fillStyle = player.color;
        //context.arc(player.x, player.y, 10, 0, 2 * Math.PI);
        //context.fill();
        //context.stroke();
//        context.closePath();
      
    }
    players = data;
  //  console.log(data);
});
document.addEventListener('keydown', function(event){
    if (upgrWin.visible==true && event.key=="Enter")
    {
        event.preventDefault();
        upgrWin.visible=false;
        pause=false;
        statePause(false);
    }
    else  if (upgrWin.visible==false && event.key=="Enter")
    {
        event.preventDefault()
        socket.emit('upgradeStart');
    }

})
// socket.on('optUpNoPlus', function(data){
//     //alert(123);
//     console.log(data);
//     upgrWin.optUp(data,false);
//     upgrWin.visible=true;
// })
socket.on('optUp', function(data){
    //alert(123);
    console.log(data);
    upgrWin.optUp(data);
    timerCongrats=3000;
    pause=true;
    statePause(true);
    //pause=true;
    //upgrWin.visible=true;
})
socket.on('newBurst', function (data) {
    burstArr[0].start(data.x-camera.x,data.y-camera.y);
});
socket.on('newLaser',function(data){
    laserTimer=65;
    // laserBulletNum=i;
    bulletLaser=JSON.parse(JSON.stringify(data));
    // alert(2);
});
socket.on('stateBonuses',function(data){
    // for (let i=0;i<data.length;i++)
    // {
    //     bonusArr.push(data[i]);
    // }
    bonusArr=data;
})
socket.on('stateBullets', function (data) {
   // console.log(data);
    bullets.bulletArr = data;
   
});
socket.on('getId', function (data) {
    movement.id = data.id;
    map = {
        width: data.mw,
        height: data.mh,
    };
    updateSize();
    loadImageArr();
    upgrWin = new upgradeWindow();
    initKeyboardAndMouse(['KeyE','Space'])
    //upgrWin.optUp();
});
socket.on('walls', function (data) {
    wallArr = data;
   // console.log(wallArr)
})
window.addEventListener('mousedown', function () {
    if (event.which==1) mouseLeftPress=true;
});
window.addEventListener('mouseup', function () {
    if (event.which==1)
    {
        mouseLeftPress=false;
        //mouseClick=true;
        //setTimeout(function () {
        //    if (mouseClick == true) mouseClick = false;
        //}, 100);
    } 
});
window.addEventListener('load', function(){
    let formRegistration=document.getElementById('formRegistration');
    console.log (formRegistration);
    formRegistration.addEventListener("submit",function(event){
        event.preventDefault();
        let  dataForm = new FormData(formRegistration);
        console.log(Object.fromEntries(dataForm));
        dataForm=Object.fromEntries(dataForm);
        data={
            login: dataForm.loginReg,
            password: dataForm.passwordReg,
            ticket: 'kkkkmk',
        }
        socket.emit('registrationUser', data);
    });
});
//// функция расчета угла между 2 точками
//function angleIm(x1,y1, x2,y2){
//  res=Math.atan2(y1-y2,x1-x2)*(180/3.14)-90;
//  if (res >= 180) res -= 360;
//  if (res <= -180) res += 360;
//  return res;
//}