const app = require('./app');
async function start() {
  await app.listen({ port: 3000 });
  console.log('http://localhost:3000');
}
start();
