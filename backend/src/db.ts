import mysql from "mysql2/promise";

const db = mysql.createPool({
  host: "localhost",
  port: 3306,
  user: "root",
  password: "Fahimi123.",
  database: "macsupply",
  waitForConnections: true,
  connectionLimit: 10,
});

export default db;