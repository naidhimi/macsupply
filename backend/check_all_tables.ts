import db from "./src/db";

async function checkAllTables() {
  const tables = [
    "bomorc",
    "master_matl",
    "mastermcn",
    "mcstop",
    "monitor",
    "schppc",
    "txnmtl",
  ];

  console.log("\n========== 📊 DATABASE TABLES STATUS ==========\n");

  const results: any[] = [];

  for (const table of tables) {
    try {
      // Get row count
      const [countResult] = await db.query(
        `SELECT COUNT(*) as cnt FROM ${table}`
      );
      const rowCount = (countResult as any)[0].cnt;

      // Get columns
      const [columns] = await db.query(`
        SELECT COLUMN_NAME, DATA_TYPE 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = 'macsupply' AND TABLE_NAME = ?
        ORDER BY ORDINAL_POSITION
      `, [table]);

      const colCount = (columns as any[]).length;
      const cols = (columns as any[])
        .map((c) => `${c.COLUMN_NAME} (${c.DATA_TYPE})`)
        .join(", ");

      results.push({
        table,
        rows: rowCount,
        columns: colCount,
        columnList: cols,
        hasData: rowCount > 0,
      });

      console.log(`✅ ${table.toUpperCase()}`);
      console.log(`   Rows: ${rowCount} ${rowCount > 0 ? "✅" : "⚠️ Empty"}`);
      console.log(`   Columns: ${colCount}`);
      if (rowCount > 0) {
        console.log(`   Fields: ${cols.substring(0, 100)}${cols.length > 100 ? "..." : ""}`);
      }
      console.log();
    } catch (error: any) {
      console.log(
        `❌ ${table.toUpperCase()} - Error: ${error.message}\n`
      );
    }
  }

  // Summary
  console.log("\n========== 📈 SUMMARY ==========\n");
  const tablesWithData = results.filter((r) => r.hasData);
  const emptyTables = results.filter((r) => !r.hasData);

  console.log(`Total Tables: ${results.length}`);
  console.log(`Tables with Data: ${tablesWithData.length}`);
  console.log(`Empty Tables: ${emptyTables.length}\n`);

  console.log("Tables with Data:");
  tablesWithData.forEach((r) => {
    console.log(`  ✅ ${r.table}: ${r.rows} rows`);
  });

  console.log("\nEmpty Tables:");
  emptyTables.forEach((r) => {
    console.log(`  ⚠️ ${r.table}: 0 rows`);
  });

  console.log("\n========================================\n");

  process.exit(0);
}

checkAllTables().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
