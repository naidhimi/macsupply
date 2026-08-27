import express from "express";
import cors from "cors";
import db from "./db";

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    message: "MacSupply Backend Running",
  });
});

app.get("/api/test-db", async (_req, res) => {
  try {
    const [rows] = await db.query("SELECT 1 AS connected");

    res.json({
      success: true,
      message: "MySQL berhasil terhubung",
      data: rows,
    });
  } catch (error) {
    console.error("Database error:", error);

    res.status(500).json({
      success: false,
      message: "MySQL gagal terhubung",
    });
  }
});

/**
 * GET /api/machines
 * Mengambil data mesin dari tabel mastermcn dengan stock dari txnmtl
 * Transform ke format yang sesuai dengan frontend
 */
app.get("/api/machines", async (_req, res) => {
  try {
    // Query data mesin dari mastermcn
    const [machines] = await db.query(`
      SELECT 
        recid as id,
        process as groupCode,
        type,
        mcn as code,
        mcnside as sideInfo
      FROM mastermcn
      ORDER BY recid
    `);

    // Untuk setiap machine, query BOM dari bomorc table
    const transformedMachines = await Promise.all(
      (machines as any[]).map(async (machine) => {
        // Query BOM untuk machine ini dari bomorc
        // BOM berisi material requirements untuk setiap machine
        const [bomData] = await db.query(`
          SELECT 
            child as name,
            qty as current,
            qty * 1.5 as max,
            COALESCE(uom, 'kg') as unit
          FROM bomorc
          WHERE parent = ?
          ORDER BY seq
        `, [machine.code]);

        // Generate SKU
        const mcnNumber = parseInt(machine.code.substring(3)) || 1;
        
        const processLetterMap: { [key: string]: string } = {
          "RTB": "B",
          "RTC": "C",
          "RTA": "A",
          "RTE": "E",
          "RTL": "L",
          "RBG": "G",
          "RBF": "F",
          "RSC": "C",
        };
        
        const letterCode = processLetterMap[machine.groupCode] || "X";
        
        const sizeMap: { [key: number]: string } = {
          1: "300",
          2: "310",
          3: "320",
          4: "300",
          5: "310",
          6: "320",
        };
        
        const size = sizeMap[mcnNumber] || "300";
        const sku = `R${letterCode}${size}`;

        // Transform BOM data
        const inBuilding = (bomData as any[])
          .filter(item => item.current > 0)
          .map((item) => ({
            name: item.name,
            current: Math.round(item.current),
            max: Math.round(item.max),
            unit: item.unit || "kg",
          }));

        return {
          id: machine.id.toString(),
          code: machine.code,
          name: `${machine.type} ${machine.sideInfo || ""}`.trim(),
          type: machine.type || "Unknown Type",
          status: "running",
          groupCode: machine.groupCode,
          sku: sku,
          priority: "REGULAR",
          inBuilding: inBuilding,
          inStorage: [], // Bisa diisi dari tabel lain jika diperlukan
        };
      })
    );

    res.json({
      success: true,
      data: transformedMachines,
      count: transformedMachines.length,
    });
  } catch (error) {
    console.error("Error mengambil data mesin:", error);

    res.status(500).json({
      success: false,
      message: "Gagal mengambil data mesin",
    });
  }
});

/**
 * GET /api/materials
 * Mengambil data material dari tabel master_matl
 */
app.get("/api/materials", async (_req, res) => {
  try {
    const [materials] = await db.query(`
      SELECT 
        id,
        item_code,
        process
      FROM master_matl
    `);

    res.json({
      success: true,
      data: materials,
      count: (materials as any[]).length,
    });
  } catch (error) {
    console.error("Error mengambil data material:", error);

    res.status(500).json({
      success: false,
      message: "Gagal mengambil data material",
    });
  }
});

/**
 * GET /api/transactions
 * Mengambil data transaksi material dari tabel txnmtl
 */
app.get("/api/transactions", async (_req, res) => {
  try {
    const [transactions] = await db.query(`
      SELECT 
        recid,
        txnkey,
        parent,
        text,
        qty,
        mcn,
        txndate,
        status
      FROM txnmtl
      ORDER BY txndate DESC
      LIMIT 100
    `);

    res.json({
      success: true,
      data: transactions,
      count: (transactions as any[]).length,
    });
  } catch (error) {
    console.error("Error mengambil data transaksi:", error);

    res.status(500).json({
      success: false,
      message: "Gagal mengambil data transaksi",
    });
  }
});

/**
 * GET /api/monitor
 * Mengambil data monitoring
 */
app.get("/api/monitor", async (_req, res) => {
  try {
    const [monitor] = await db.query(`
      SELECT 
        recid,
        bc_entried,
        bld_date,
        bld_mcn01,
        bld_mcn02,
        cur_mcn,
        status,
        lastUpdate
      FROM monitor
      ORDER BY lastUpdate DESC
      LIMIT 50
    `);

    res.json({
      success: true,
      data: monitor,
      count: (monitor as any[]).length,
    });
  } catch (error) {
    console.error("Error mengambil data monitor:", error);

    res.status(500).json({
      success: false,
      message: "Gagal mengambil data monitor",
    });
  }
});

/**
 * GET /api/categories
 * Mengambil daftar kategori mesin berdasarkan process group
 * Dynamically dari database, bukan hardcoded
 */
app.get("/api/categories", async (_req, res) => {
  try {
    // Query distinct process groups dari mastermcn
    const [groups] = await db.query(`
      SELECT DISTINCT 
        process as groupCode,
        COUNT(*) as count
      FROM mastermcn
      GROUP BY process
      ORDER BY process
    `);

    // Map process groups ke categories dengan readable names
    const categoryMap: { [key: string]: { name: string; icon?: string } } = {
      "RTB": { name: "Building", icon: "🏭" },
      "RTC": { name: "Curing", icon: "🔥" },
      "RTA": { name: "Material 1", icon: "📦" },
      "RTE": { name: "Material 1", icon: "📦" },
      "RTL": { name: "Material 1", icon: "📦" },
      "RBG": { name: "Material 2", icon: "📊" },
      "RBF": { name: "Material 2", icon: "📊" },
      "RSC": { name: "Material 2", icon: "📊" },
    };

    // Group by category name untuk merge related processes
    const categories: { [key: string]: string[] } = {};
    
    (groups as any[]).forEach((group) => {
      const categoryInfo = categoryMap[group.groupCode] || { name: group.groupCode };
      const categoryName = categoryInfo.name;
      
      if (!categories[categoryName]) {
        categories[categoryName] = [];
      }
      categories[categoryName].push(group.groupCode);
    });

    // Transform ke response format
    const response = Object.entries(categories).map(([name, groupCodes], index) => ({
      id: name.toLowerCase().replace(/\s+/g, ""),
      name: name,
      groupCodes: groupCodes,
      icon: categoryMap[groupCodes[0]]?.icon || "📦",
    }));

    res.json({
      success: true,
      data: response,
      count: response.length,
    });
  } catch (error) {
    console.error("Error mengambil categories:", error);

    res.status(500).json({
      success: false,
      message: "Gagal mengambil categories",
    });
  }
});

/**
 * GET /api/machine/:id
 * Mengambil detail mesin berdasarkan ID
 */
app.get("/api/machine/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Get mesin detail
    const [machine] = await db.query(`
      SELECT 
        recid as id,
        process as groupCode,
        type,
        mcn as code,
        mcnside as sideInfo
      FROM mastermcn
      WHERE recid = ?
    `, [id]);

    if ((machine as any[]).length === 0) {
      return res.status(404).json({
        success: false,
        message: "Mesin tidak ditemukan",
      });
    }

    const machineData = (machine as any[])[0];

    // Get transactions untuk mesin ini
    const [txn] = await db.query(`
      SELECT 
        text,
        qty,
        txndate,
        status
      FROM txnmtl
      WHERE mcn = ?
      ORDER BY txndate DESC
      LIMIT 20
    `, [machineData.code]);

    res.json({
      success: true,
      data: {
        ...machineData,
        transactions: txn,
      },
    });
  } catch (error) {
    console.error("Error mengambil detail mesin:", error);

    res.status(500).json({
      success: false,
      message: "Gagal mengambil detail mesin",
    });
  }
});

app.listen(PORT, () => {
  console.log(`MacSupply Backend running at http://localhost:${PORT}`);
});