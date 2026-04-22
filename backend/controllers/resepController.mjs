// backend/controllers/resepController.mjs
import { getDb } from '../database/db.mjs';

// GET /resepUMKM (Poin 10: Endpoint RESTful API)
export const getAllResep = async (req, res) => {
  try {
    const db = await getDb();
    const resep = await db.all('SELECT * FROM resep');
    
    // Parse JSON string dari database menjadi array JavaScript
    const parsedResep = resep.map(r => ({
      ...r,
      bahan: JSON.parse(r.bahan),
      langkah: JSON.parse(r.langkah)
    }));
    
    res.json({ success: true, data: parsedResep });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /resepUMKM (Poin 10)
export const createResep = async (req, res) => {
  try {
    const db = await getDb();
    const { nama, kategori, tingkat_kesulitan, waktu_masak, porsi, bahan, langkah } = req.body;

    const result = await db.run(
      'INSERT INTO resep (nama, kategori, tingkat_kesulitan, waktu_masak, porsi, bahan, langkah) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [nama, kategori, tingkat_kesulitan, waktu_masak, porsi, JSON.stringify(bahan), JSON.stringify(langkah)]
    );

    res.status(201).json({
      success: true,
      message: 'Resep berhasil ditambahkan!',
      id: result.lastID
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};