import pkg from 'pg';
const { Client } = pkg;

const client = new Client({
  connectionString: 'postgres://postgres:postgres@127.0.0.1:51214/template1?sslmode=disable'
});

async function run() {
  try {
    await client.connect();
    console.log('Connected to pg successfully!');
    const res = await client.query('SELECT NOW()');
    console.log('Query result:', res.rows);
    await client.end();
  } catch (e) {
    console.error('Error connecting:', e);
  }
}

run();
