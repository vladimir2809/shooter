var upgradeWindow = function (params) 
{
    this.visible = false;
    this.x = 100;
    this.y = 100;
    this.width=350;
    this.height= 300;
    this.optCurrent=null;
    this.imageArr = [];
    this.starsNameImage=["star",'starContur'];
    this.selectPosition=2;
    this.beingUpgrade=true;
    this.flagMouse=true;
    this.countPlus=10;// количество дуступных разов пркачки.
    this.init = function ()
    {
        this.imageArr[0]=new Image();
        this.imageArr[0].src="/static/img/"+this.starsNameImage[0]+".png"; 

        this.imageArr[1]=new Image();
        this.imageArr[1].src="/static/img/"+this.starsNameImage[1]+".png"; 
    }
    this.init();
    this.optUp = function(data/*, addPlus=false*/)
    {
        
        // this.maxHP = options.maxHP;
        // this.delayAttack = options.delayAttack;
        // this.accuracy = options.accuracy;
        // this.damage = options.damage;
        // this.speed = options.speed;
        // this.levels = options.levels;
        let options=data//.optPlayer;
        console.log(options)
        this.optCurrent = [
            {name: 'Броня',key:'levelMaxHP',value: 100,level:1},
            {name: 'Урон',key:'levelDamage',value: 100,level:1},
            {name: 'Скорострельность',key:'levelDelayAttack',value: 100,level:1},
            {name: 'Точность',key:'levelAccuracy',value: 100,level:1},
            {name: 'Скорость',key:'levelSpeed',value: 100,level:1},
        ]
        for (let i=0; i<this.optCurrent.length;i++)
        {
            for (attr in options)
            {
                if (this.optCurrent[i].key == attr)
                {
                    this.optCurrent[i].level=options[attr];
                }
            }
        }      
        this.countPlus = options.countPlus;
        //countPlus
        // if (addPlus==true)    
        // {
        //     this.countPlus += options.countPlus;
        // }
        console.log(this.optCurrent)
        // var levelParam=data.levelParam;
        // // var playerLevelParam={
        // //     levelMaxHP: 1,
        // //     levelDelayAttack: 1,
        // //     levelAccuracy: 1,
        // //     levelDamage: 1,
        // //     levelSpeed: 1,
        // // }
        // this.optCurrent[0].level=levelParam.levelMaxHP;
        // this.optCurrent[1].level=levelParam.levelDamage;
        // this.optCurrent[2].level=levelParam.levelDelayAttack;
        // this.optCurrent[3].level=levelParam.levelAccuracy;
        // this.optCurrent[4].level=levelParam.levelSpeed;



        console.log(this.optCurrent)

    }

    this.draw = function(context)
    {
        if (this.visible==true)
        {

            
            context.fillStyle='black'
            context.fillRect(this.x, this.y, this.width, this.height);
            context.font = "30px Arial"
            context.fillStyle = 'white';
            context.fillText('Прокачай себя',this.x+68, this.y+25)

            context.font = "16px Arial"
            context.fillStyle = 'white';
            context.fillText('Можно улучшить: '+this.countPlus,this.x+5, this.y+65)


            context.font = "16px Arial"
            context.fillStyle = 'red';

            for (let i=0; i<this.optCurrent.length;i++)
            {
                context.strokeStyle="white";
                context.strokeRect(this.x+5, this.y+50+27+40*i, this.width-10, 35);
                if (this.selectPosition == i)
                {
                    context.fillStyle='gray';
                    context.fillRect(this.x+5, this.y+50+27+40*i, this.width-10, 35);
                }
                context.fillStyle="white";
                context.fillText(this.optCurrent[i].name,
                        this.x+10, this.y+50+50+40*i) ;
                for (let j=0;j<7;j++)
                {
                    if (this.optCurrent[i].level < j+1)
                    {
                        context.drawImage(this.imageArr[1], this.x+170+25*j, this.y+50+35+40*i);

                    }
                    else
                    {
                        context.drawImage(this.imageArr[0], this.x+170+25*j, this.y+50+35+40*i);

                    }
                }
            }
        }

    }
    this.update = function(mouseX, mouseY, mouseLeftPress)
    {
        let flag=false;
        if (mouseX>this.x+5 && mouseX<this.x+this.width-10)
        {
            for (let i=0; i<this.optCurrent.length;i ++)
            {
                if (mouseY > this.y + 50+27+40*i && mouseY < this.y + 50+27+40*(i+1))
                {
                    this.selectPosition=i;
                    flag=true;
                }
            }
        }
        if (flag == false)
        {
           this.selectPosition=null; 
        }
        //for (let i=0; i<this.optCurrent.length;i ++)
        {
            if (this.selectPosition != null)
            {
                if (mouseLeftPress==true && this.beingUpgrade==true &&
                    this.countPlus > 0
                ) 
                {
                   this.optCurrent[this.selectPosition].level++; 
                   this.countPlus--;
                   socket.emit('upgradePlayer',this.optCurrent[this.selectPosition].key); 
                   this.beingUpgrade=false;
                }
            }
        }
        if (mouseLeftPress == false)
        {
            this.beingUpgrade = true;
        }
    }
    
    //this.optUp();
}