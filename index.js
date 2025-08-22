require("dotenv").config();

const TelegramApi = require("node-telegram-bot-api");

const { gameOptions, againOptions } = require("./options");

const token = process.env.BOT_TOKEN;

const bot = new TelegramApi(token, { polling: true });

const chats = {};

const startGame = async (chatId) => {
	await bot.sendMessage(
		chatId,
		"Сейчас я загадаю цифру от 0 до 9, а ты должен ее отгадать."
	);
	const randomNumber = Math.floor(Math.random() * 10);
	chats[chatId] = randomNumber;
	await bot.sendMessage(chatId, "Отгадывай.", gameOptions);
};

const start = async () => {
	bot.setMyCommands([
		{ command: "/start", description: "Начальное приветствие" },
		{ command: "/info", description: "Получить информацию о пользователе" },
		{ command: "/game", description: "Игра угадай цифру" },
	]);

	bot.on("message", async (msg) => {
		const text = msg.text;
		const chatId = msg.chat.id;

		if (text === "/start") {
			await bot.sendSticker(
				chatId,
				"https://tlgrm.eu/_/stickers/02e/ad8/02ead85f-d5b2-40ec-a039-cabb3eb61dc7/8.jpg"
			);
			return bot.sendMessage(chatId, `Добро пожаловать в этот прекрасный чат!`);
		}
		if (text === "/info") {
			return bot.sendMessage(
				chatId,
				`Тебя зовут ${msg.from.first_name} ${msg.from.last_name}`
			);
		}
		if (text === "/game") {
			return startGame(chatId);
		}
		return bot.sendMessage(chatId, "Я тебя не понимаю. Попробуй еще раз.");
	});

	bot.on("callback_query", (msg) => {
		const data = msg.data;
		const chatId = msg.message.chat.id;

		console.log(chatId);

		if (data === "/again") {
			return startGame(chatId);
		}

		data == chats[chatId]
			? bot.sendMessage(
					chatId,
					`Поздравляю, ты отгадал цифру ${chats[chatId]}!`,
					againOptions
			  )
			: bot.sendMessage(
					chatId,
					`К сожалению, ты не угадал. Бот загадал цифру ${chats[chatId]}.`,
					againOptions
			  );
	});
};

start();
