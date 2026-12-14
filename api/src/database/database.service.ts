import { Global, Injectable, Module, OnModuleDestroy } from '@nestjs/common';
import type Database from 'better-sqlite3';
import { loadConfig } from '../config';
import { openDatabase } from './schema';

/** Conexión única a SQLite compartida por toda la API. */
@Injectable()
export class DatabaseService implements OnModuleDestroy {
  readonly db: Database.Database = openDatabase(loadConfig().databasePath);

  onModuleDestroy() {
    this.db.close();
  }
}

@Global()
@Module({
  providers: [DatabaseService],
  exports: [DatabaseService],
})
export class DatabaseModule {}
