// backend/database/db.mjs
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Buka koneksi database
export async function getDb() {
  const db = await open({
    filename: join(__dirname, 'resep.db'), // File database akan muncul di folder database
    driver: sqlite3.Database
  });

  // Buat tabel jika belum ada (untuk pertama kali jalan)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS resep (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nama TEXT NOT NULL,
      kategori TEXT NOT NULL,
      tingkat_kesulitan TEXT NOT NULL,
      waktu_masak INTEGER,
      porsi INTEGER,
      bahan TEXT NOT NULL,  -- Disimpan sebagai JSON string
      langkah TEXT NOT NULL -- Disimpan sebagai JSON string
    )
  `);

  // Isi data dummy untuk percobaan (Poin 1: Tampilan Resep)
  const count = await db.get('SELECT COUNT(*) as total FROM resep');
  if (count.total === 0) {
    const dummyData = [
      ['Rendang', 'Daging', 'Sulit', 180, 6, JSON.stringify(['1 kg Daging Sapi', '2 liter Santan', 'Bumbu Halus']), JSON.stringify(['Haluskan bumbu', 'Tumis bumbu', 'Masukkan daging dan santan', 'Masak hingga kering'])],
      ['Soto Ayam', 'Sup', 'Mudah', 45, 4, JSON.stringify(['1 ekor Ayam', '2 liter Air', 'Bumbu Soto']), JSON.stringify(['Rebus ayam', 'Tumis bumbu', 'Campurkan', 'Sajikan dengan pelengkap'])],
      ['Gudeg', 'Sayur', 'Sedang', 240, 8, JSON.stringify(['1 kg Nangka Muda', 'Santan', 'Telur']), JSON.stringify(['Rebus nangka', 'Masak dengan santan', 'Masak hingga empuk'])],
    ];

    const stmt = await db.prepare('INSERT INTO resep (nama, kategori, tingkat_kesulitan, waktu_masak, porsi, bahan, langkah) VALUES (?, ?, ?, ?, ?, ?, ?)');
    for (const row of dummyData) {
      await stmt.run(row);
    }
    await stmt.finalize();
  }

  return db;
}