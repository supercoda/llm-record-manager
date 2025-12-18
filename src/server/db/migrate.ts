import { migrate } from 'drizzle-orm/libsql/migrator';
import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';

const runMigrations = async () => {
    const client = createClient({
        url: process.env.DATABASE_URL || 'file:local.db',
    });

    const db = drizzle(client);

    console.log('Running migrations...');
    await migrate(db, { migrationsFolder: './migrations' });
    console.log('Migrations completed!');

    process.exit(0);
};

runMigrations().catch((err) => {
    console.error('Migration failed!', err);
    process.exit(1);
});
