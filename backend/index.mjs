// backend/index.mjs
import express from 'express';
import cors from 'cors';
import resepRoutes from './routes/resepRoutes.mjs';  // ← Tambahkan .mjs

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.use('/api', resepRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Server backend berjalan di http://localhost:${PORT}`);
  console.log(`📡 Endpoint GET  -> http://localhost:${PORT}/api/resepUMKM`);
  console.log(`📡 Endpoint POST -> http://localhost:${PORT}/api/resepUMKM`);
});