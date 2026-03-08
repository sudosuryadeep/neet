'use strict';

require('dotenv').config();

const config = {
  server: {
    port: parseInt(process.env.PORT) || 5000,
    env: process.env.NODE_ENV || 'development',
  },

  auth: {
    apiKey: process.env.AIONIX_API_KEY || 'aionix_secret_key_change_this',
  },

  apis: {
    chat: {
      base: process.env.CHAT_API_BASE || 'https://gptxnexu.vercel.app',
      models: {
        1: 'Llama 3.3 70B Pro',
        2: 'DeepAI Pro Max',
        3: 'DeepSeek V3 Ultra',
        4: 'Gemma 3B Turbo',
        5: 'Mistral 3.2 Pro',
        6: 'Claude 3.5 Sonnet',
        7: 'GPT-4o Mini',
        8: 'Creative AI Max',
      },
    },
    image: {
      primary:  process.env.IMAGE_API_PRIMARY  || 'https://nexeoimage.vercel.app',
      fallback: process.env.IMAGE_API_FALLBACK || 'https://imagexnexu.vercel.app',
    },
    numinfo: {
      base: process.env.NUMINFO_API || 'https://nmdllpezcocquamhgpmb.supabase.co/functions/v1/lookup',
    },
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max:      parseInt(process.env.RATE_LIMIT_MAX) || 100,
  },
};

// Validate required config
const required = ['AIONIX_API_KEY'];
required.forEach(key => {
  if (!process.env[key]) {
    console.warn(`[Config] Warning: ${key} is not set in .env`);
  }
});

module.exports = config;