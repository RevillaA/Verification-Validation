const request = require('supertest');
const app = require('../src/app');
const { users } = require('../src/controllers/user.controller');

//Funciones globalres de Jest 
describe('Users API', () => {
    // Limpiar array antes de cada test        
    beforeEach(() => {
        users.length = 0;
    });

    //Prueba que GET devuelva una lista vacia inicialmente
    test('Get /api/users shuld return an empty list initially', async () => {
        //obtener una respuesta de la API
        const res = await request(app).get('/users');
        expect(res.statusCode).toBe(200);
        expect(res.body).toEqual([]);
    });

    //Prueba que POST crea un nuevo usuario correctamente
    test('POST /api/users should create a new user', async() => {
        // Para crear un usuario
        const newUser = {name: 'Antonio', email: 'aarevilla@espe.edu.ec'};
        //Hacer la solicitud POST
        const res = await request(app).post('/users').send(newUser);
        expect(res.statusCode).toBe(201);
        //Verificar que la respuesta contenga el usuario creado
        expect(res.body).toHaveProperty('id');
        //Verificar que el nombre sea correcto
        expect(res.body.name).toBe('Antonio');
    });  
    
    //Pruebas que el EndPoint rechace las peticiones incompletas
    test('POST /api/users should fail if data is incomplete', async() =>{
        //Hacer la solicitud POST incompleto
        const res = await request(app).post('/users').send({name: 'Antonio'});
        expect(res.statusCode).toBe(400);
        expect(res.body).toHaveProperty('message', 'Name and email are required');
    });
    
    // Prueba de ruta inválida (manejador de 404)
    test('GET invalid route should return 404', async () => {
        // Realiza una solicitud GET a una ruta que no está definida en la API
        const res = await request(app).get('/api/invalid');

        // Verifica que el código de estado de la respuesta sea 404 (No encontrado)
        expect(res.statusCode).toBe(404);

        // Verifica que la respuesta tenga la propiedad 'message' con el valor 'Route not found'
        expect(res.body).toHaveProperty('message', 'Route not found');
    });

    // Prueba de flujo completo (end-to-end simulado)
    test('POST multiple users then GET should return all created users', async () => {
        // Definir el primer usuario a crear
        const user1 = { name: 'Ana', email: 'ana@test.com' };
        // Definir el segundo usuario a crear
        const user2 = { name: 'Luis', email: 'luis@test.com' };

        // Enviar solicitud POST para crear el primer usuario
        const res1 = await request(app).post('/users').send(user1);
        // Enviar solicitud POST para crear el segundo usuario
        const res2 = await request(app).post('/users').send(user2);

        // Enviar solicitud GET para obtener la lista completa de usuarios
        const res = await request(app).get('/users');

        // Verificar que la respuesta GET tenga código 200 (OK)
        expect(res.statusCode).toBe(200);
        // Verificar que la lista contenga exactamente 2 usuarios
        expect(res.body.length).toBe(2);

        // Verificar que el primer usuario tenga un ID generado y los datos correctos
        expect(res.body[0]).toHaveProperty('id');
        expect(res.body[0].name).toBe('Ana');
        expect(res.body[0].email).toBe('ana@test.com');

        // Verificar que el segundo usuario tenga un ID generado y los datos correctos
        expect(res.body[1]).toHaveProperty('id');
        expect(res.body[1].name).toBe('Luis');
        expect(res.body[1].email).toBe('luis@test.com');
    });

});