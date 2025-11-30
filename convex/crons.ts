import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

/**
 * Database backup every 12 hours
 * Exports all tables to JSON and uploads to R2 storage
 * Backups are stored in: backup/{date}/backup-{date}-{time}.json
 */
crons.interval(
  "database-backup",
  { hours: 12 },
  internal.internal.backup.runBackup
);

export default crons;
