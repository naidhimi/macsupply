import db from "./src/db";

async function inspectTables() {
  const tables = [
    "bomorc",
    "master_matl",
    "mastermcn",
    "mcstop",
    "monitor",
    "schppc",
    "txnmtl",
  ];

  for (const table of tables) {
    try {
      console.log(`\n\n========== TABLE: ${table.toUpperCase()} ==========`);
      
      // Get structure
      const [structure] = await db.query(`
        SELECT 
          COLUMN_NAME,
          DATA_TYPE,
          IS_NULLABLE,
          COLUMN_KEY,
          EXTRA
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = 'macsupply' AND TABLE_NAME = ?
        ORDER BY ORDINAL_POSITION
      `, [table]);

      console.log("\nCOLUMNS:");
      (structure as any[]).forEach((col) => {
        console.log(
          `  - ${col.COLUMN_NAME} (${col.DATA_TYPE}) ${col.COLUMN_KEY === "PRI" ? "PK" : ""} ${col.IS_NULLABLE === "NO" ? "NOT NULL" : ""}`
        );
      });

      // Get row count
      const [count] = await db.query(`SELECT COUNT(*) as cnt FROM ${table}`);
      console.log(`\nTotal Rows: ${(count as any)[0].cnt}`);

      // Get sample data
      const [sampleData] = await db.query(`SELECT * FROM ${table} LIMIT 2`);
      console.log(`\nSample Data:`);
      console.log(JSON.stringify(sampleData, null, 2));
    } catch (error) {
      console.error(`Error for table ${table}:`, error);
    }
  }

  process.exit(0);
}

inspectTables().catch(console.error);
