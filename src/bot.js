const { Telegraf } = require('telegraf');
const config = require('./config');
const { containsFamilyInsult } = require('./filters');
const { addWarning } = require('./moderation');

if (!config.BOT_TOKEN) {
  throw new Error('BOT_TOKEN не указан в настройках хостинга');
}

const bot = new Telegraf(config.BOT_TOKEN);

async function isAdmin(ctx, userId) {
  try {
    const member = await ctx.telegram.getChatMember(
      ctx.chat.id,
      userId
    );
    return ['creator', 'administrator'].includes(member.status);
  } catch {
    return false;
  }
}

bot.start(ctx => {
  ctx.reply(
    'Привет! Я ZAYN MODERATOR.\n\n' +
    'Добавь меня в группу и выдай права администратора.\n' +
    'Я помогаю следить за соблюдением правил.'
  );
});

bot.command('rules', ctx => {
  ctx.reply(
    '📜 Правила группы:\n' +
    '1. Не оскорблять родственников.\n' +
    '2. Не отправлять запрещённый контент 18+.\n' +
    '3. Соблюдать уважение к участникам.'
  );
});

bot.on('message', async ctx => {
  if (!ctx.chat || ctx.chat.type === 'private') return;

  const user = ctx.from;
  if (!user || user.is_bot) return;

  if (await isAdmin(ctx, user.id)) return;

  const text = ctx.message.text || ctx.message.caption || '';

  if (containsFamilyInsult(text)) {
    try {
      await ctx.deleteMessage();
    } catch (error) {
      console.error('Не удалось удалить сообщение:', error.message);
    }

    const count = addWarning(ctx.chat.id, user.id);

    await ctx.reply(
      `⚠️ ${user.first_name}, сообщение нарушает правила.\n` +
      `Предупреждение: ${count}/3`
    );

    if (count >= 3) {
      try {
        await ctx.telegram.restrictChatMember(
          ctx.chat.id,
          user.id,
          {
            permissions: {
              can_send_messages: false
            },
            until_date: Math.floor(Date.now() / 1000) + 600
          }
        );

        await ctx.reply('🔇 Пользователь временно ограничен на 10 минут.');
      } catch (error) {
        console.error('Ошибка ограничения:', error.message);
      }
    }
  }

  const hasMedia = Boolean(
    ctx.message.photo ||
    ctx.message.video ||
    ctx.message.animation ||
    ctx.message.document
  );

  if (hasMedia) {
    await ctx.reply(
      '🔎 Медиа отправлено на проверку администраторам.'
    );
  }
});

bot.launch()
  .then(() => console.log('ZAYN MODERATOR запущен'))
  .catch(error => console.error('Ошибка запуска:', error));

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
