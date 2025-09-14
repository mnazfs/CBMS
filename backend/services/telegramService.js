const TelegramBot = require('node-telegram-bot-api');
require('dotenv').config();

class TelegramService {
    constructor() {
        this.token = process.env.TELEGRAM_BOT_TOKEN;
        this.connectionStatus = 'disconnected';
        this.chatId = process.env.TELEGRAM_CHAT_ID || null; // Read from .env
        
        // Create bot instance
        this.bot = new TelegramBot(this.token, { polling: true });
        
        // Setup event handlers
        this.setupEventHandlers();
        
        // Initialize the connection
        this.initialize();
    }

    setupEventHandlers() {
        // Handle when bot is added to a group
        this.bot.on('message', (msg) => {
            // If this is a group message
            if (msg.chat.type === 'group' || msg.chat.type === 'supergroup') {
                // Save the chat ID
                this.chatId = msg.chat.id;
                console.log('✅ Bot added to group:', msg.chat.title);
                console.log('✅ Chat ID saved:', this.chatId);
                
                // Send confirmation message
                this.bot.sendMessage(this.chatId, 
                    '🚌 CBMS Bot is now connected to this group!\n' +
                    'You will receive notifications here about:\n' +
                    '- Bus allocations\n' +
                    '- Student absences\n' +
                    '- System updates\n' +
                    '- Other important announcements'
                );

                // Optionally, save the chat ID to .env (requires fs module)
                this.saveChatIdToEnv(this.chatId);
            }
        });

        this.bot.on('polling_error', (error) => {
            console.error('Telegram polling error:', error);
            this.connectionStatus = 'error';
        });
    }

    async initialize() {
        try {
            console.log('Initializing Telegram bot...');
            const me = await this.bot.getMe();
            console.log('✅ Bot connected successfully as:', me.username);
            this.connectionStatus = 'connected';
            
            if (this.chatId) {
                await this.bot.sendMessage(this.chatId, '🚌 CBMS Bot is online!');
            } else {
                console.log('\n=========================');
                console.log('📱 Telegram Bot Setup Instructions:');
                console.log('1. Open Telegram');
                console.log('2. Create a new group for notifications');
                console.log('3. Add this bot (@' + me.username + ') to the group');
                console.log('4. Send any message in the group');
                console.log('=========================\n');
            }
        } catch (error) {
            console.error('Failed to initialize Telegram bot:', error);
            this.connectionStatus = 'error';
        }
    }

    getConnectionInfo() {
        return {
            status: this.connectionStatus,
            chatId: this.chatId ? 'Configured' : 'Not Configured',
            instructions: !this.chatId ? {
                step1: 'Create a new group in Telegram',
                step2: 'Add the bot to the group',
                step3: 'Send any message in the group'
            } : null
        };
    }

    async sendMessage(message) {
        try {
            if (!this.chatId) {
                console.log('❌ No chat ID configured yet. Please add bot to a group.');
                return false;
            }

            await this.bot.sendMessage(this.chatId, message);
            console.log('✅ Telegram message sent successfully');
            return true;
        } catch (error) {
            console.error('❌ Error sending Telegram message:', error);
            return false;
        }
    }

    // Optional: Save chat ID to .env file (requires fs module)
    saveChatIdToEnv(chatId) {
        const fs = require('fs');
        const envFilePath = '.env';
        const envContent = fs.readFileSync(envFilePath, 'utf8');
        const newEnvContent = envContent.replace(/TELEGRAM_CHAT_ID=.*/, `TELEGRAM_CHAT_ID=${chatId}`);
        fs.writeFileSync(envFilePath, newEnvContent);
        console.log('✅ Chat ID saved to .env file');
    }
}

// Create a singleton instance
const telegramService = new TelegramService();

module.exports = telegramService;