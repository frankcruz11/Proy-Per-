const express = require('express');

const mysql=require("mysql2");
const app = express()

app.use("/css", express.static(__dirname + "/css"));
app.use("/img", express.static(__dirname + "/img"));
app.use("/js", express.static(__dirname + "/js"));
app.use("/galeria", express.static(__dirname + "/galeria"));

app.set("view engine", "ejs");
app.set("views", __dirname + "/views");

app.use(express.json());
app.use(express.urlencoded({extended:false}))

let conexion = mysql.createPool({
    host: process.env.MYSQLHOST,
    port: process.env.MYSQLPORT,
    database: process.env.MYSQLDATABASE,
    user: process.env.MYSQLUSER,
    password: process.env.MYSQLPASSWORD,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true
});

conexion.getConnection(function(error, connection){
    if(error){
        console.error(error.message);
        return;
    }
    console.log("Base de datos conectada");
    connection.release();
});

// MOSTRAR PAGINA PRINCIPAL
app.get('/', function(req, res){
    res.sendFile(__dirname + '/index.html')
})

app.get('/index.html', function(req, res){
    res.sendFile(__dirname + '/index.html')
})

app.get('/nosotros.html', function(req, res){
    res.sendFile(__dirname + '/nosotros.html')
})

app.get('/galeria.html', function(req, res){
    res.sendFile(__dirname + '/galeria.html')
})

app.get('/contactos.html', function(req, res){
    res.sendFile(__dirname + '/contactos.html')
})

app.get('/login.html', function(req, res){
    res.sendFile(__dirname + '/login.html')
})

app.get('/pagina.html', function(req, res){
    res.sendFile(__dirname + '/pagina.html')
})

//  LISTAR
app.get('/usuarios', function(req, res){

    conexion.query("SELECT * FROM datos", function(error, resultados){

         if(error){
            throw error;
        }else{
            res.render("usuarios", {
                usuarios: resultados
            });
        }
 
    });

});

// CREATE REGISTRAR CONTACTOS
app.post('/validar', function(req, res){

    const datos=req.body;
    console.log(datos);

    let nombres=datos.nombres;
    let direction=datos.direction;
    let correo=datos.correo;
    let comentario=datos.comentario;

    let registrar = `
        INSERT INTO datos(nombres, direction, correo, comentario)
        VALUES ('"+nombres+"','"+direction+"','"+correo+"','"comentario"')
    `;

    conexion.query(registrar, function(error){
    if (error) {
        throw error;
    }else{
        //console.log("Datos almacenados correctamente");
        res.send(`
            <script>
                alert("Datos enviados correctamente");
                window.location.href="/";
            </script>
            `);
    }
});

});

// CREATE REGISTRAR
app.post("/valores", function(req, res) {

    const {nombres, direction, correo, comentario}=req.body;

    const sql = `
        INSERT INTO datos
        (nombres, direction, correo, comentario)
        VALUES (?, ?, ?, ?)
    `;

    conexion.query(
        sql,
        [nombres, direction, correo, comentario],
        function(error){

            if(error){
                console.error(error);
                return res.status(500).send("Error al registrar");
            }

            res.redirect("/usuarios");

        }
    );

})

// MOSTRAR DATOS PARA EDITAR
app.get("/editar/:id", function(req, res){

    const id=req.params.id;

    const sql="SELECT * FROM datos WHERE id=?";

    conexion.query(sql, [id], function(error, resultados){

        if(error){
            console.error(error);
            return res.status(500).send("Error al buscar");
        }

        if(resultados.length===0){
            return res.status(404).send("Usuario no encontrado");
        }

        res.render("editar", {
            usuario: resultados[0]
        });

    });

});

// UPDATE ACTUALIZAR
app.post("/actualizar/:id", function(req, res){

    const id=req.params.id;

    const {nombres, direction, correo, comentario}=req.body;

    const sql=`
        UPDATE datos SET
        nombres=?,
        direction=?,
        correo=?,
        comentario=?
        WHERE id=?
    `;

    conexion.query(
        sql,
        [nombres, direction, correo, comentario, id],
        function(error){

            if(error){
                console.error(error);
                return res.status(500).send("Error al actualizar");
            }

            res.redirect("/usuarios");

        }
    );

});

// DELETE ELIMINAR
app.post("/eliminar/:id", function(req, res){

    const id=req.params.id;

    const sql="DELETE FROM datos WHERE id=?";

    conexion.query(sql, [id], function(error){

        if(error){
            console.error(error);
            return res.status(500).send("Error al eliminar");
        }

        res.redirect("/usuarios");

    });

});

// LOGIN ACADEMIA
app.post("/login", function(req, res){

    const {usuario, password}=req.body;

    const sql=`
        SELECT * FROM academia
        WHERE usuario=? AND password=?
    `;

    conexion.query(
        sql,
        [usuario, password],
        function(error, resultados){

            if(error){
                console.error(error);
                return res.status(500).send("Error de conexion");
            }

            if(resultados.length===1){

                res.redirect("/pagina.html");

            }else{

                res.send(`
                    <script>
                        alert("Usuario o contraseña incorrectos");
                        window.location.href="/login.html";
                    </script>
                `);

            }

        }
    );

});

// INICIAR SERVIDOR
app.listen(process.env.PORT || 3000, () => {
    console.log("Servidor creado en localhost");
})
