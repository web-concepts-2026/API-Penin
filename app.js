const path = require('path');
const fastify = require('fastify');
const fastifyStatic = require('@fastify/static');
const { signToken, verifyToken } = require('./jwt');
const app = fastify();
app.register(fastifyStatic, { root: path.join(__dirname, 'public') });

function getNow() {
  return Math.floor(Date.now() / 1000);
}

app.post('/auth', async (request, reply) => {
  const user = request.body;

  if (!user || user.login !== process.env.AUTH_LOGIN || user.password !== process.env.AUTH_PASSWORD) {
    return reply.code(401).send({ error: 'Wrong login or password' });
  }

  const now = getNow();
  const payload = {
    login: user.login,
    iat: now,
    exp: now + 15 * 60,
  };
  const token = signToken(payload, process.env.JWT_SECRET);

  return { token: token };
});

async function checkToken(request, reply) {
  const header = request.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return reply.code(401).send({ error: 'No token' });
  }
  const token = header.replace('Bearer ', '');
  const payload = verifyToken(token, process.env.JWT_SECRET, getNow());

  if (payload === null) {
    return reply.code(401).send({ error: 'Bad token' });
  }
}

async function getProducts(request, reply) {
  const params = new URLSearchParams(request.query);
  const url = `${process.env.API_URL}/api/products?${params}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      return reply.code(502).send({ error: 'External API error' });
    }
    const result = await response.json();
    return result;
  } catch (error) {
    return reply.code(502).send({ error: 'External API is unavailable' });
  }
}

async function apiRoutes(api) {
  api.addHook('onRequest', checkToken);
  api.get('/products', getProducts);
}

app.register(apiRoutes, { prefix: '/api' });

module.exports = app;
