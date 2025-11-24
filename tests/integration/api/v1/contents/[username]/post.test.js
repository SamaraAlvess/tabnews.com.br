import { beforeAll, expect, test } from 'vitest';

import orchestrator from 'tests/orchestrator.js';

beforeAll(async () => {
  await orchestrator.waitForAllServices();
});

test('não deve permitir título com menos de 3 caracteres', async () => {
  const username = 'Samara';

  const response = await fetch(`${orchestrator.webserverUrl}/api/v1/contents/${username}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'oi',
      body: 'conteúdo de teste',
    }),
  });

  expect(response.status).toBe(400);
});

test('não deve permitir título com mais de 80 caracteres', async () => {
  const username = 'samara';

  const response = await fetch(`${orchestrator.webserverUrl}/api/v1/contents/${username}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'a'.repeat(81),
      body: 'conteúdo de teste',
    }),
  });

  expect(response.status).toBe(400);
});

test('não deve permitir body vazio', async () => {
  const username = 'samara';

  const response = await fetch(`${orchestrator.webserverUrl}/api/v1/contents/${username}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Titulo válido',
      body: '',
    }),
  });

  expect(response.status).toBe(400);
});
