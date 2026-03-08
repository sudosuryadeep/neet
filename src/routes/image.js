'use strict';

const express = require('express');
const router  = express.Router();
const config  = require('../config');
const fetcher = require('../utils/fetcher');
const { success, error } = require('../utils/response');

/**
 * POST /api/image
 * Body: { prompt: string }
 * Generate an image from text
 */
router.post('/', async (req, res, next) => {
  try {
    const { prompt } = req.body;

    // Validation
    if (!prompt || typeof prompt !== 'string') {
      return error(res, 'prompt is required and must be a string.', 400);
    }
    if (prompt.trim().length === 0) {
      return error(res, 'prompt cannot be empty.', 400);
    }
    if (prompt.length > 1000) {
      return error(res, 'prompt is too long. Max 1000 characters.', 400);
    }

    const encoded = encodeURIComponent(prompt.trim());
    console.log(`[Image] Prompt: ${prompt.substring(0, 50)}...`);

    // Try Primary API first
    try {
      const primaryUrl = `${config.apis.image.primary}/apiv1/image?text=${encoded}`;
      const data = await fetcher.get(primaryUrl, { timeout: 20000 });

      if (data?.url) {
        console.log(`[Image] Primary API success`);
        return success(res, {
          url:    data.url,
          prompt: prompt.trim(),
          source: 'primary',
        });
      }
    } catch (primaryErr) {
      console.warn(`[Image] Primary API failed: ${primaryErr.message} — trying fallback...`);
    }

    // Fallback API
    const fallbackUrl = `${config.apis.image.fallback}/?prompt=${encoded}`;
    const data2 = await fetcher.get(fallbackUrl, { timeout: 25000 });

    // Fallback may return nested result
    let result = data2;
    if (typeof data2.result === 'string') {
      try { result = JSON.parse(data2.result); } catch(e) {}
    } else if (data2.result) {
      result = data2.result;
    }

    const imageUrl = result?.data?.url || result?.url || result?.image_url;
    if (!imageUrl) throw new Error('Image generation failed — no URL returned from both APIs');

    console.log(`[Image] Fallback API success`);
    return success(res, {
      url:      imageUrl,
      filename: result?.data?.filename || null,
      size:     result?.data?.size     || null,
      expired:  result?.data?.expired  || null,
      prompt:   prompt.trim(),
      source:   'fallback',
    });

  } catch (err) {
    next(err);
  }
});

module.exports = router;