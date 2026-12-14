import createApp from './app.js';
import { config } from './config.js';
import { logger } from './logger.js';
import { prisma } from './db.js';

const app = createApp();

const server = app.listen(config.PORT, () => {
    logger.info({ port: config.PORT, env: config.NODE_ENV }, 'Server listening');
});

const shutdown = (signal: string) => {
    logger.info({ signal }, 'Shutting down');

    // Force exit if connections don't drain in time
    const timer = setTimeout(() => {
        logger.error('Shutdown timed out, forcing exit');
        process.exit(1);
    }, 10_000);
    timer.unref();

    server.close(async (err) => {
        if (err) {
            logger.error({ err }, 'Error while closing server');
            process.exit(1);
        }
        logger.info('Server closed');
        try {
            await prisma.$disconnect();
            process.exit(0);
        } catch (err) {
            logger.error({ err }, 'Error while disconnecting Prisma');
            process.exit(1);
        }
    });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));