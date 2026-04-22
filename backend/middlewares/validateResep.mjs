// backend/middlewares/validateResep.js
// Middleware untuk memvalidasi minimal 1 bahan dan 1 langkah

export const validateResep = (req, res, next) => {
  const { bahan, langkah } = req.body;

  // Cek apakah bahan ada dan merupakan array dengan minimal 1 item
  if (!bahan || !Array.isArray(bahan) || bahan.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Validasi Gagal: Minimal harus ada 1 bahan.'
    });
  }

  // Cek apakah langkah ada dan merupakan array dengan minimal 1 item
  if (!langkah || !Array.isArray(langkah) || langkah.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Validasi Gagal: Minimal harus ada 1 langkah.'
    });
  }

  // Jika lolos validasi, lanjut ke controller
  next();
};