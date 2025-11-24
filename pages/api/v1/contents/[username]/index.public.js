import { createRouter } from 'next-connect';

import authorization from 'models/authorization.js';
import cacheControl from 'models/cache-control';
import content from 'models/content.js';
import controller from 'models/controller.js';
import removeMarkdown from 'models/remove-markdown.js';
import user from 'models/user.js';
import validator from 'models/validator.js';

export default createRouter()
  .use(controller.injectRequestMetadata)
  .use(controller.logRequest)
  .use(cacheControl.swrMaxAge(10))
  .get(getValidationHandler, getHandler)
  .post(postValidationHandler, postHandler)
  .handler(controller.handlerOptions);

function postValidationHandler(request, response, next) {
  const cleanValues = validator(request.body, {
    title: 'required',
    body: 'required',
  });

  request.body = cleanValues;

  if (cleanValues.title.length < 3) {
    return response.status(400).json({
      message: 'O título deve ter no mínimo 3 caracteres.',
    });
  }

  if (cleanValues.title.length > 80) {
    return response.status(400).json({
      message: 'O título deve ter no máximo 80 caracteres.',
    });
  }

  if (!request.body.body || request.body.body.trim().length < 1) {
    return response.status(400).json({
      error: 'O body deve ter pelo menos 1 caractere',
    });
  }

  return next();
}
async function postHandler(request, response) {
  const { title, body } = request.body;
  const username = request.query.username;

  const ownerUser = await user.findByUsername(username);

  if (!ownerUser) {
    return response.status(404).json({ message: 'Usuário não encontrado.' });
  }

  const newContent = await content.create({
    owner_id: ownerUser.id,
    owner_username: ownerUser.username,
    title,
    body,
    status: 'published',
  });

  return response.status(201).json(newContent);
}

function getValidationHandler(request, response, next) {
  const cleanValues = validator(request.query, {
    username: 'required',
    page: 'optional',
    per_page: 'optional',
    strategy: 'optional',
    with_root: 'optional',
    with_children: 'optional',
  });

  request.query = cleanValues;

  return next();
}

async function getHandler(request, response) {
  const userTryingToGet = user.createAnonymous();

  const results = await content.findWithStrategy({
    strategy: request.query.strategy,
    where: {
      parent_id: request.query.with_children === false ? null : undefined,
      owner_username: request.query.username,
      status: 'published',
      $not_null: request.query.with_root === false ? ['parent_id'] : undefined,
    },
    page: request.query.page,
    per_page: request.query.per_page,
  });
  const contentListFound = results.rows;

  const secureOutputValues = authorization.filterOutput(userTryingToGet, 'read:content:list', contentListFound);

  for (const content of secureOutputValues) {
    if (content.parent_id) {
      content.body = removeMarkdown(content.body, { maxLength: 255 });
    } else {
      delete content.body;
    }
  }

  controller.injectPaginationHeaders(
    results.pagination,
    `/api/v1/contents/${request.query.username}`,
    request,
    response,
  );

  return response.status(200).json(secureOutputValues);
}
