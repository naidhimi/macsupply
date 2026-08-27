import db from "./backend/src/db";

async function checkTables() {
  const tables = [
    "bomorc",
    "master_matl", 
    "mastermcn",
    "mcstop",
    "monitor",
    "schppc",
    "txnmtl",
  ];

  console.log("\n========== DATABASE TABLES STATUS ==========\n");

  for (const table of tables) {
    try {
      const [count] = await db.query(`SELECT COUNT(*) as cnt FROM ${table}`);
      const rowCount = (count as any)[0].cnt;
      
      const [cols] = await db.query(`
        SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = 'macsupply' AND TABLE_NAME = ?
      `, [table]);
      
      const columnCount = (cols as any[]).length;
      
      console.log(`📊 ${table.toUpperCase()}`);
      console.log(`   - Rows: ${rowCount}`);
      console.log(`   - Columns: ${columnCount}`);
      console.log(`   - Status: ${rowCount > 0 ? "✅ Ada data" : "⚠️ Kosong"}\n`);
    } catch (error) {
      console.log(`❌ ${table}: Error\n`);
    }
  }

  process.exit(0);
}

checkTables().catch(console.error);
