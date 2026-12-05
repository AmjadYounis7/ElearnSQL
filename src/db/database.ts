import 'dotenv/config'
import pg from 'pg'

const databaseUrl = process.env.DATABASE_URL

if (!databaseUrl) {
  throw new Error('Add DATABASE_URL to your .env file')
}

export const pool = new pg.Pool({
  connectionString: databaseUrl,
})