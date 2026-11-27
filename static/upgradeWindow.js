var upgradeWindow = function (params) 
{
    this.visible = false;
    this.x = 100;
    this.y = 100;
    this.width=350;
    this.height= 300;
    this.optCurrent=null;
    this.image = null;
    this.starNameImage="star";
    this.init = function ()
    {
        this.image=new Image();
        this.image.src="/static/img/"+this.starNameImage+".png"; 
    }
    this.init();
    this.optUp = function(options){
        
        // this.maxHP = options.maxHP;
        // this.delayAttack = options.delayAttack;
        // this.accuracy = options.accuracy;
        // this.damage = options.damage;
        // this.speed = options.speed;
        // this.levels = options.levels;
        this.optCurrent = [
            {name: 'Броня',value: 100,level:1},
            {name: 'Урон',value: 100,level:1},
            {name: 'Скорострельность',value: 100,level:1},
            {name: 'Точность',value: 100,level:1},
            {name: 'Скорость',value: 100,level:1},
        ]
        console.log(this.optCurrent)
    }
    this.draw = function(context)
    {
        context.fillStyle='black'
        context.fillRect(this.x, this.y, this.width, this.height);
        context.font = "30px Arial"
        context.fillStyle = 'white';
        context.fillText('Прокачай себя',this.x+68, this.y+25)

        context.font = "16px Arial"
        context.fillStyle = 'red';

        for (let i=0; i<5;i++)
        {
            context.strokeStyle="white";
            context.strokeRect(this.x+5, this.y+50+27+40*i, this.width-10, 35)
            context.fillText(this.optCurrent[i].name,
                    this.x+10, this.y+50+50+40*i) ;
            for (let j=0;j<7;j++)
            {
                context.drawImage(this.image, this.x+170+25*j, this.y+50+35+40*i);
            }
        }

    }
    
    //optUp();
}