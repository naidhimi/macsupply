import db from "./src/db";

async function checkBOM() {
  try {
    console.log("=== BOM TABLE STRUCTURE ===\n");
    
    // Get table structure
    const [structure] = await db.query(`
      SELECT 
        COLUMN_NAME,
        DATA_TYPE,
        IS_NULLABLE,
        COLUMN_KEY
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = 'macsupply' AND TABLE_NAME = 'bomorc'
      ORDER BY ORDINAL_POSITION
    `);

    console.log("Columns:");
    (structure as any[]).forEach((col) => {
      console.log(`  - ${col.COLUMN_NAME} (${col.DATA_TYPE}) ${col.COLUMN_KEY === "PRI" ? "PK" : ""}`);
    });

    // Get data
    const [data] = await db.query(`SELECT * FROM bomorc LIMIT 20`);
    console.log(`\nTotal Rows: ${(data as any[]).length}`);
    console.log("\nSample Data:");
    console.log(JSON.stringify(data, null, 2));

    process.exit(0);
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

checkBOM();
