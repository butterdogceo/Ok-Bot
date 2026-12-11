import 'dotenv/config';
import { Client, GatewayIntentBits, MessageFlags, Partials, SlashCommandBuilder } from 'discord.js';
import fs from 'fs';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [
    Partials.Channel
  ]
});

const CHANNEL_ID = process.env.CHANNEL_ID;
const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const ADMIN_USER_ID = process.env.ADMIN_USER_ID;
const STATS_FILE_NAME = 'stats.json';
const FAIL_RESPONSES = [
  "Bro is NOT ok 😭🥶🤬",
  "Bro stop being not ok 😤🤬",
  "That is NOT ok bro 😡🤬",
  "What the not ok bruh 😤🤬",
  "Just say OK bro 😭 it is NOT that hard 🥀🥀",
  "Bro this guy is NOT ok 😠",
  "OOOOOOH NOT OK BRO 😡🤬",
  "BRO WHY ARE YOU NOT OK 😤🤬",
  "Do you even KNOW what OK means bro? 😡🤬",
  "If you are not ok bro I am not ok 😤🤬",
  "STOP BEING NOT OK BRO 😡🤬",
  "^^ guy above is a FUCKING fatass and NOT ok"
];
const REPEAT_RESPONSES = [
  "Bro stop spamming ok and let someone else do it next 😤🤬",
  "Dude let someone else be ok next time 😡🤬",
  "Ok we get it bro you are ok 😤🤬",
  "Bro give someone else a chance to be ok 😠🤬",
  "LET SOMEONE ELSE BE OK BRO 😡🤬",
  "STOP BEING SO OK BRO 🤬😡😠🤬😡",
  "BRO YOU ARE MAKING EVERYONE ELSE NOT OK 😡",
  "BRO THIS IS A SAFE SPACE FOR NOT OK PEOPLE TOO 😤🤬",
  "BRO YOU ARE LITERALLY THE REASON SOME PEOPLE ARE NOT OK 😡🤬",
  "BRO THIS IS GETTING OUT OF HAND 😡🤬",
  "BRO YOU ARE THE PROBLEM 😤🤬",
  "BRO JUST STOP BEING OK FOR A SECOND 😡🤬",
  "BRO THIS IS A COMMUNITY NOT A SOLO OK CLUB 😤🤬",
  "BRO LET SOMEONE ELSE HAVE THE SPOTLIGHT 😡🤬",
  "BRO YOU ARE RUINING THE VIBE 😤🤬",
  "BRO THIS IS GETTING ANNOYING 😡🤬",
  "BRO YOU ARE LITERALLY THE OK POLICE 😤🤬",
  "BRO JUST CHILL WITH THE OKAYNESS 😡🤬",
  "i am not gonna be ok if you keep doing this"
];
const MENTION_RESPONSES = [
  "Why the FUCK did you ping me",
  "Sotp pinging me",
  "Ping me again if you're fat and racist",
  "Shut the FUCK up bro",
  "I did NOT ask to be here",
  "Ping me again and I'll make you NOT ok",
  "Do NOT ping me",
  "Ping me and I'll make sure to shut myself down rn",
  "stfu fatass"
];
const RESET_PING_COMMAND = 'reset_channel_ping';
const SET_LONGEST_STREAK_COMMAND = 'set_longest_streak';
const SET_CURRENT_STREAK_COMMAND = 'set_current_streak';
const GET_STATS_COMMAND = 'get_stats';

if (!CHANNEL_ID || !DISCORD_TOKEN) {
  console.error('Missing DISCORD_TOKEN or CHANNEL_ID in environment variables.');
  process.exit(1);
}

function isMatch(text) {
  // Lowercase, trim whitespace, and trim punctuation from the start and end of the string
  const cleaned = text.toLowerCase().trim().replace(/^[\s.,!?;:()]+|[\s.,!?;:()]+$/g, '');
  return /^(?=.)(o(h)? )?((o|oh)+( )?(k)+( )?((a|e)( )?(y)+|kay|(k)?i(e)?)?|(k)+|👌|🆗|ol(l)?( )?kor(r)?ect|oak k(ay)?|o(h( )?)?ke)(\s|$)/i.test(cleaned);
}

function saveStats() {
  const data = {
    longest_streak: longestStreak,
    current_streak: currentStreak
  };
  fs.writeFileSync(STATS_FILE_NAME, JSON.stringify(data, null, 2));
}

let currentStreak = 0;
let longestStreak = 0;
let lastSenderId = null;
let lastMentionChannel = 0;
const resetPingCommand = new SlashCommandBuilder()
  .setName(RESET_PING_COMMAND)
  .setDescription('Reset the last mention channel value');
const setCurrentStreakCommand = new SlashCommandBuilder()
  .setName(SET_CURRENT_STREAK_COMMAND)
  .setDescription('Sets the current streak')
  .addIntegerOption((option) =>
      option.setMinValue(0)
      .setMaxValue(999)
      .setName('new_streak')
      .setDescription('The new value')
      .setRequired(true)
  );
const setLongestStreakCommand = new SlashCommandBuilder()
  .setName(SET_LONGEST_STREAK_COMMAND)
  .setDescription('Sets the longest streak')
  .addIntegerOption((option) =>
      option.setMinValue(0)
      .setMaxValue(999)
      .setName('new_streak')
      .setDescription('The new value')
      .setRequired(true)
  );
const getStatsCommand = new SlashCommandBuilder()
  .setName(GET_STATS_COMMAND)
  .setDescription('Returns the current and longest streak');

async function onMessageCreate(message) {
  // Ignore messages from ourselves
  if (message.author == client.user) return;

  if (message.channel.id == CHANNEL_ID) {
    if (isMatch(message.content)) {
      if (message.author.id !== lastSenderId) {
        lastSenderId = message.author.id;
        currentStreak++;
        saveStats();

        try {
          await message.react('🆗');
        } catch (error) {
          console.error('Failed to add reaction:', error);
        }
      } else {
        const response = REPEAT_RESPONSES[Math.floor(Math.random() * REPEAT_RESPONSES.length)];
        await message.channel.send(response);
      }
    } else {
      if (currentStreak > longestStreak) {
        longestStreak = currentStreak;
      }

      if (currentStreak > 0) {
        const response = FAIL_RESPONSES[Math.floor(Math.random() * FAIL_RESPONSES.length)];
        await message.channel.send(
          `${response}\nStopped being OK at: ${currentStreak}\nLongest OK streak: ${longestStreak}`
        );
      }

      currentStreak = 0;
      lastSenderId = null;
      saveStats();
    }

    if (message.mentions.has(client.user)) {
      if (lastMentionChannel === message.channel.id) return; // Prevent spam in the same channel
      lastMentionChannel = message.channel.id;
      await message.channel.send(
        MENTION_RESPONSES[Math.floor(Math.random() * MENTION_RESPONSES.length)]
      );
    }
  }
}

async function onInteractionCreate(interaction) {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.member.id !== ADMIN_USER_ID) {
    return await interaction.reply({ content: 'Yo bro U can NOT run this command', flags: MessageFlags.Ephemeral });
  }

  switch (interaction.commandName) {
    case RESET_PING_COMMAND: {
      lastMentionChannel = null;
      await interaction.reply({ content: 'Successfully reset mention channel value', flags: MessageFlags.Ephemeral });
      break;
    }
    case SET_CURRENT_STREAK_COMMAND: {
      const newStreak = interaction.options.getInteger('new_streak', true);
      if (!newStreak || !Number.isInteger(newStreak)) {
        await interaction.reply({ content: 'Missing or invalid new_streak', flags: MessageFlags.Ephemeral });
        break;
      }
      currentStreak = newStreak;
      saveStats();
      await interaction.reply({ content: 'Success', flags: MessageFlags.Ephemeral });
      break;
    }
    case SET_LONGEST_STREAK_COMMAND: {
      const newStreak = interaction.options.getInteger('new_streak', true);
      if (!newStreak || !Number.isInteger(newStreak)) {
        await interaction.reply({ content: 'Missing or invalid new_streak', flags: MessageFlags.Ephemeral });
        break;
      }
      longestStreak = newStreak;
      saveStats();
      await interaction.reply({ content: 'Success', flags: MessageFlags.Ephemeral });
      break;
    }
    case GET_STATS_COMMAND: {
      await interaction.reply({ 
        content: `Current Streak: ${currentStreak}\nLongest Streak: ${longestStreak}`,
        flags: MessageFlags.Ephemeral
      });
      break;
    }
    default:
      await interaction.reply({ content: 'Unknown command' , flags: MessageFlags.Ephemeral });
  }
}

client.on('messageCreate', onMessageCreate);
client.on('interactionCreate', onInteractionCreate);
client.once('clientReady', async () => {
  if (fs.existsSync(STATS_FILE_NAME)) {
    try {
      const data = JSON.parse(fs.readFileSync(STATS_FILE_NAME, 'utf-8'));
      longestStreak = data.longest_streak ?? 0;
      currentStreak = data.current_streak ?? 0;
    } catch (err) {
      console.error('Failed to read stats.json, resetting stats:', err);
      saveStats(); // reinitialize file
    }
  } else {
    saveStats(); // create default file if missing
  }

  try {
    await client.application.commands.set([resetPingCommand, setCurrentStreakCommand, setLongestStreakCommand, getStatsCommand]);
  } catch (err) {
    console.error('Error registering slash command:', err);
  }

  console.log(`Successfully logged in as ${client.user.tag}`);
});

client.login(DISCORD_TOKEN);

process.on('SIGINT', async () => {
  console.log('Shutting down gracefully...');
  await client.destroy();
  process.exit(0);
});