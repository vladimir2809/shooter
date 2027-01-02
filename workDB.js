const { Pool } = require('pg');
require('dotenv').config(); // Загружает переменные из файла .env

// Используем Pool (пул соединений) — это гораздо эффективнее для веб-приложений,
// чем создание нового подключения на каждый запрос пользователя.
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // Настройки безопасности для продакшена (SSL)
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// pool.query('SELECT * FROM users',function(err, data){
//     console.log (data)
// })
function regNewUser(login, password, ticket, data)
{
    login=login.trim();
    password=password.trim();
    ticket=ticket.trim();

    login = login.replace(/<\/?[^>]+(>|$)/g, "");
    password = password.replace(/<\/?[^>]+(>|$)/g, "");
    ticket=ticket.replace(/<\/?[^>]+(>|$)/g, "");

    data=JSON.stringify(data);

    let query=`insert into users(login, password, ticket, data, datetime) 
                values ($1, $2, $3, $4, NOW())`;
    
    const values = [login, password, ticket, data];

    pool.query(query, values, function(err, res){
        if(!err)
        {
            console.log('newUser '+ res);
        }
        else
        {
            console.log(err);
        }
    })
}

module.exports ={pool, regNewUser};