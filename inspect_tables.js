import mysql from "mysql2/promise";

async function inspectTables() {
  const db = mysql.createPool({
    host: "localhost",
    port: 3306,
    user: "root",
    password: "Fahimi123.",
    database: "macsupply",
  });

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
      const [rows] = await db.query(`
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

      console.log(`\n\n=== TABLE: ${table} ===`);
      console.log(JSON.stringify(rows, null, 2));

      // Get sample data
      const [sampleData] = await db.query(`SELECT * FROM ${table} LIMIT 3`);
      console.log(`\nSample Data from ${table}:`);
      console.log(JSON.stringify(sampleData, null, 2));
    } catch (error) {
      console.error(`Error for table ${table}:`, error);
    }
  }

  await db.end();
}

inspectTables().catch(console.error);
