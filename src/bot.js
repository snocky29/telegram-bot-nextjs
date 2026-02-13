import 'dotenv/config';
import OpenAI from 'openai';
import { Telegraf } from 'telegraf';

const telegramToken = process.env.TELEGRAM_BOT_TOKEN;
const openaiApiKey = process.env.OPENAI_API_KEY;
const model = process.env.OPENAI_MODEL ?? 'gpt-4o-mini';

if (!telegramToken) {
  throw new Error('Missing TELEGRAM_BOT_TOKEN in environment variables.');
}

if (!openaiApiKey) {
  throw new Error('Missing OPENAI_API_KEY in environment variables.');
}

const bot = new Telegraf(telegramToken);
const openai = new OpenAI({ apiKey: openaiApiKey });

const groupHelpText = [
  '📌 *Panduan Group (Group Help)*',
  '',
  'Perintah bot yang tersedia:',
  '• `/help` atau `/grouphelp` → Menampilkan panduan grup',
  '• `/ai <pertanyaan>` → Tanya AI langsung dari Telegram',
  '',
  'Tips penggunaan AI di grup:',
  '1. Gunakan pertanyaan yang jelas dan spesifik.',
  '2. Hindari membagikan data pribadi/sensitif.',
  '3. Untuk respons lebih panjang, tambahkan konteks lengkap.',
  '',
  'Contoh:',
  '`/ai Buatkan ringkasan meeting 5 poin`'
].join('\n');

async function askAI(prompt) {
  const completion = await openai.chat.completions.create({
    model,
    messages: [
      {
        role: 'system',
        content:
          'Kamu adalah asisten Telegram yang ramah, singkat, dan membantu admin grup mengelola komunitas.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    temperature: 0.7,
  });

  return completion.choices[0]?.message?.content?.trim() || 'Maaf, AI tidak memberikan respons.';
}

bot.start(async (ctx) => {
  await ctx.reply(
    [
      'Halo! 👋 Saya siap jadi *AI Bot* dan *Group Help Bot* untuk grup Telegram kamu.',
      '',
      'Ketik `/grouphelp` untuk melihat panduan.',
      'Ketik `/ai pertanyaanmu` untuk bertanya ke AI.',
    ].join('\n'),
    { parse_mode: 'Markdown' },
  );
});

bot.command(['help', 'grouphelp'], async (ctx) => {
  await ctx.reply(groupHelpText, { parse_mode: 'Markdown' });
});

bot.command('ai', async (ctx) => {
  const prompt = ctx.message.text.replace(/^\/ai(@\w+)?\s*/i, '').trim();

  if (!prompt) {
    await ctx.reply('Gunakan format: `/ai pertanyaanmu`', { parse_mode: 'Markdown' });
    return;
  }

  await ctx.reply('⏳ Sedang berpikir...');

  try {
    const answer = await askAI(prompt);
    await ctx.reply(answer);
  } catch (error) {
    console.error('AI error:', error);
    await ctx.reply('Maaf, terjadi kesalahan saat menghubungi AI. Coba lagi nanti.');
  }
});

bot.on('text', async (ctx, next) => {
  const chatType = ctx.chat?.type;
  const text = ctx.message?.text ?? '';

  if (!['group', 'supergroup'].includes(chatType)) {
    return next();
  }

  const me = await bot.telegram.getMe();
  const mentioned = text.includes(`@${me.username}`);

  if (!mentioned) {
    return next();
  }

  const cleanedPrompt = text.replace(`@${me.username}`, '').trim();

  if (!cleanedPrompt) {
    await ctx.reply('Hai! Sebutkan pertanyaan setelah mention saya ya 😊');
    return;
  }

  await ctx.reply('🧠 Oke, saya bantu jawab...');

  try {
    const answer = await askAI(cleanedPrompt);
    await ctx.reply(answer, {
      reply_to_message_id: ctx.message.message_id,
    });
  } catch (error) {
    console.error('Mention AI error:', error);
    await ctx.reply('Maaf, saya gagal memproses pertanyaan kamu.');
  }
});

bot.catch((error) => {
  console.error('Telegram bot error:', error);
});

bot
  .launch()
  .then(() => {
    console.log('✅ Bot berjalan. Tekan Ctrl+C untuk berhenti.');
  })
  .catch((error) => {
    console.error('Gagal menjalankan bot:', error);
    process.exit(1);
  });

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
