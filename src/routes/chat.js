'use strict';

const express = require('express');
const router  = express.Router();
const config  = require('../config');
const fetcher = require('../utils/fetcher');
const { success, error } = require('../utils/response');

/**
 * GET /api/chat/models
 * Returns all available AI models
 */
router.get('/models', (req, res) => {
  return success(res, {
    models: Object.entries(config.apis.chat.models).map(([id, name]) => ({
      id: parseInt(id),
      name,
    })),
  });
});

/**
 * POST /api/chat
 * Body: { prompt: string, model: number (1-8) }
 * Send a message to an AI model
 */
router.post('/', async (req, res, next) => {
  try {
    const { prompt, model = 1 } = req.body;

    // Validation
    if (!prompt || typeof prompt !== 'string') {
      return error(res, 'prompt is required and must be a string.', 400);
    }
    if (prompt.trim().length === 0) {
      return error(res, 'prompt cannot be empty.', 400);
    }
    if (prompt.length > 5000) {
      return error(res, 'prompt is too long. Max 5000 characters.', 400);
    }

    const modelId = parseInt(model);
    if (isNaN(modelId) || modelId < 1 || modelId > 8) {
      return error(res, 'model must be a number between 1 and 8.', 400);
    }

    const modelName = config.apis.chat.models[modelId];
    const url = `${config.apis.chat.base}/mode=${modelId}/?txt=${encodeURIComponent(prompt.trim())}`;

    console.log(`[Chat] Model: ${modelId} (${modelName}) | Prompt: ${prompt.substring(0, 50)}...`);

    const data = await fetcher.get(url, { timeout: 20000 });

    return success(res, {
      response:   data.response   || data.text || data.message || String(data),
      model:      modelName,
      model_id:   modelId,
      words:      data.words      || null,
      characters: data.characters || null,
      timestamp:  data.timestamp  || new Date().toISOString(),
    });

  } catch (err) {
    next(err);
  }
});

module.exports = router;