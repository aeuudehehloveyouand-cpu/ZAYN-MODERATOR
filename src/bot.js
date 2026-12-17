
const { Telegraf } = require('telegraf');
const config = require('./config');
const { checkMessage } = require('./filters');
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
    'Привет! Я NOVA MODERATOR.\n\n' +
    'Добавь меня в группу и выдай права администратора.\n' +
    'Я автоматически слежу за соблюдением правил.'
  );
});

bot.command('rules', ctx => {
  ctx.reply(
    '📜 Правила группы:\n\n' +
    '1. Запрещены оскорбления родственников.\n' +
    '2. Запрещён мат и оскорбления.\n' +
    '3. Запрещены неприемлемые изображения и видео.\n' +
    '4. Уважайте участников группы.\n\n' +
    'Наказания: предупреждение → мут 10 минут → мут 1 час → бан.'
  );
});

bot.on('message', async ctx => {
  if (!ctx.chat || !['group', 'supergroup'].includes(ctx.chat.type)) return;

  const user = ctx.from;
  if (!user || user.is_bot) return;

  if (await isAdmin(ctx, user.id)) return;

  const message = ctx.message;
  const text = message.text || message.caption || '';

  const result = checkMessage(text);

  if (result.violation) {
    try {
      await ctx.deleteMessage();
    } catch (error) {
      console.error('Не удалось удалить сообщение:', error.message);
      return;
    }

    const penalty = addWarning(user.id);

    if (penalty.action === 'warn') {
      await ctx.reply(
        `⚠️ ${user.first_name}, нарушение: ${result.reason}.\n` +
        'Это первое предупреждение.'
      );
    }

    if (penalty.action === 'mute') {
      try {
        await ctx.telegram.restrictChatMember(
          ctx.chat.id,
          user.id,
          {
            permissions: { can_send_messages: false },
            until_date: Math.floor(Date.now() / 1000) + penalty.seconds
          }
        );

        await ctx.reply(
          `🔇 ${user.first_name}: ${penalty.message}`
        );
      } catch (error) {
        console.error('Ошибка мута:', error.message);
      }
    }

    if (penalty.action === 'ban') {
      try {
        await ctx.telegram.banChatMember(ctx.chat.id, user.id);
        await ctx.reply(
          `⛔ ${user.first_name}: ${penalty.message}`
        );
      } catch (error) {
        console.error('Ошибка бана:', error.message);
      }
    }

    return;
  }

  const hasMedia = Boolean(
    message.photo ||
    message.video ||
    message.animation ||
    message.document
  );

  if (hasMedia) {
    await ctx.reply(
      '🔎 Медиа отправлено администраторам на проверку.'
    );
  }
});

bot.launch()
  .then(() => console.log('NOVA MODERATOR запущен'))
  .catch(error => console.error('Ошибка запуска:', error));

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
