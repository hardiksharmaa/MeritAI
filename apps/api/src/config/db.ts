import { drizzle, Pool } from '@meritai/db';
import * as schema from '@meritai/db/schema';

import { env } from './env.js';

const pool = new Pool({ connectionString: env.DATABASE_URL });

export const db = drizzle(pool, { schema });
