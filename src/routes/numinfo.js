'use strict';

const express = require('express');
const router  = express.Router();
const config  = require('../config');
const fetcher = require('../utils/fetcher');
const { success, error } = require('../utils/response');

// In-memory rate limit per number (5 per day)
const callLog = {};
const DAILY_LIMIT = 5;

function checkRateLimit(number) {
  const today = new Date().toDateString();
  const key   = `${number}_${today}`;
  callLog[key] = (callLog[key] || 0) + 1;
  if (callLog[key] > DAILY_LIMIT) {
    throw new Error(`Daily limit reached for this number (${DAILY_LIMIT} lookups/day)`);
  }
  return DAILY_LIMIT - callLog[key]; // remaining
}

/**
 * POST /api/numinfo
 * Body: { number: string }
 * Get basic info for a mobile number
 */
router.post('/', async (req, res, next) => {
  try {
    const { number } = req.body;

    // Validation
    if (!number) {
      return error(res, 'number is required.', 400);
    }

    const cleaned = String(number).replace(/\D/g, '');
    if (cleaned.length < 10) {
      return error(res, 'Invalid number. Must be at least 10 digits.', 400);
    }

    // Rate limit check
    let remaining;
    try {
      remaining = checkRateLimit(cleaned);
    } catch (limitErr) {
      return error(res, limitErr.message, 429);
    }

    const url  = `${config.apis.numinfo.base}?number=${cleaned}`;
    console.log(`[NumInfo] Looking up: ${cleaned.slice(0, 5)}XXXXX`);

    const data = await fetcher.get(url, { timeout: 15000 });

    if (!data.result || !data.result.length) {
      return error(res, 'No information found for this number.', 404);
    }

    const info = data.result[0];

    return success(res, {
      mobile:    info.mobile  || cleaned,
      name:      info.name    || null,
      fname:     info.fname   || null,
      circle:    info.circle  || null,
      address:   info.address || null,
      alt:       info.alt     || null,
      remaining_lookups: remaining,
    });

  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/numinfo/:number
 * URL param version — same functionality
 */
router.get('/:number', async (req, res, next) => {
  req.body = { number: req.params.number };
  next();
}, async (req, res, next) => {
  try {
    const cleaned = String(req.params.number).replace(/\D/g, '');
    if (cleaned.length < 10) {
      return error(res, 'Invalid number. Must be at least 10 digits.', 400);
    }

    let remaining;
    try { remaining = checkRateLimit(cleaned); }
    catch (limitErr) { return error(res, limitErr.message, 429); }

    const url  = `${config.apis.numinfo.base}?number=${cleaned}`;
    const data = await fetcher.get(url, { timeout: 15000 });

    if (!data.result || !data.result.length) {
      return error(res, 'No information found for this number.', 404);
    }

    const info = data.result[0];
    return success(res, {
      mobile:  info.mobile  || cleaned,
      name:    info.name    || null,
      fname:   info.fname   || null,
      circle:  info.circle  || null,
      address: info.address || null,
      alt:     info.alt     || null,
      remaining_lookups: remaining,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;