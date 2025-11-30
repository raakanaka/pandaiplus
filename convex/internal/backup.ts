import { internalAction, internalQuery } from "../_generated/server";
import { internal } from "../_generated/api";
import { r2 } from "../common/storage";

/**
 * List of all tables to backup
 * Excludes auth tables managed by @convex-dev/auth
 */
const TABLES_TO_BACKUP = [
  "users",
  "organization",
  "organizer",
  "organizationInvitation",
  "organizationPlan",
  "organizationUsage",
  "test",
  "testSection",
  "question",
  "questionLibrary",
  "whistlist",
  "testAttempt",
  "testAttemptAnswer",
  "testParticipant",
  "testParticipantGroup",
  "userGroup",
  "userGroupMember",
  "questionGrade",
  "testSession",
  "aiThreads",
  "aiThreadMessages",
  "passwordResetTokens",
] as const;

/**
 * Export all documents from all tables
 * Separated query to be called from action
 */
export const exportAllTables = internalQuery({
  args: {},
  handler: async (ctx): Promise<Record<string, unknown[]>> => {
    const results: Record<string, unknown[]> = {};

    for (const tableName of TABLES_TO_BACKUP) {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const documents = await (ctx.db as any).query(tableName).collect();
        results[tableName] = documents;
      } catch (error) {
        console.error(`Failed to export table ${tableName}:`, error);
        results[tableName] = [];
      }
    }

    return results;
  },
});

interface BackupResult {
  success: boolean;
  filename: string;
  timestamp: string;
  totalDocuments: number;
  tableStats: Record<string, number>;
}

/**
 * Run the backup process
 * 1. Export all tables
 * 2. Create JSON backup
 * 3. Upload to R2
 */
export const runBackup = internalAction({
  args: {},
  handler: async (ctx): Promise<BackupResult> => {
    console.log("Starting database backup...");

    // Step 1: Export all tables
    const data = await ctx.runQuery(internal.internal.backup.exportAllTables);

    // Step 2: Create backup metadata
    const tableStats: Record<string, number> = {};
    let totalDocuments = 0;

    for (const [table, docs] of Object.entries(data)) {
      const count = Array.isArray(docs) ? docs.length : 0;
      tableStats[table] = count;
      totalDocuments += count;
    }

    const backup = {
      timestamp: new Date().toISOString(),
      tables: TABLES_TO_BACKUP as unknown as string[],
      data,
      meta: {
        totalDocuments,
        tableStats,
      },
    };

    // Step 3: Convert to JSON
    const jsonContent = JSON.stringify(backup, null, 2);
    const blob = new Blob([jsonContent], { type: "application/json" });

    // Step 4: Generate filename with timestamp
    const now = new Date();
    const dateStr = now.toISOString().split("T")[0]; // YYYY-MM-DD
    const timeStr = now.toISOString().split("T")[1].split(".")[0].replace(/:/g, "-"); // HH-MM-SS
    const filename = `backup/${dateStr}/backup-${dateStr}-${timeStr}.json`;

    // Step 5: Get presigned upload URL and upload
    const { url } = await r2.generateUploadUrl(filename);

    const uploadResponse = await fetch(url, {
      method: "PUT",
      body: blob,
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!uploadResponse.ok) {
      throw new Error(
        `Failed to upload backup: ${uploadResponse.status} ${uploadResponse.statusText}`
      );
    }

    console.log(`Backup completed successfully: ${filename}`);
    console.log(`Total documents backed up: ${totalDocuments}`);
    console.log("Table stats:", tableStats);

    return {
      success: true,
      filename,
      timestamp: backup.timestamp,
      totalDocuments,
      tableStats,
    };
  },
});
