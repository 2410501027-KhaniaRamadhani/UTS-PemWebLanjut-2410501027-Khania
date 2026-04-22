// src/App.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaChevronDown, FaChevronUp, FaPlus, FaTimes } from 'react-icons/fa';
import './index.css';

function App() {
  // === STATE MANAGEMENT (Poin 8: State untuk filter & pagination) ===
  const [allResep, setAllResep] = useState([]);
  const [filteredResep, setFilteredResep] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6);

  const [filterKategori, setFilterKategori] = useState('Semua');
  const [filterKesulitan, setFilterKesulitan] = useState('Semua');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    nama: '', kategori: '', tingkat_kesulitan: '', waktu_masak: '', porsi: ''
  });
  const [bahanList, setBahanList] = useState(['']);
  const [langkahList, setLangkahList] = useState(['']);

  const [feedback, setFeedback] = useState({ show: false, type: '', message: '' });
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    fetchResep();
  }, []);

  const fetchResep = async () => {
    try {
      const response = await axios.get('http://localhost:3000/api/resepUMKM');
      if (response.data.success) {
        setAllResep(response.data.data);
      }
    } catch (error) {
      showFeedback('error', 'Gagal mengambil data resep. Pastikan backend berjalan di port 3000');
    }
  };

  useEffect(() => {
    let result = [...allResep];
    if (filterKategori !== 'Semua') {
      result = result.filter(r => r.kategori === filterKategori);
    }
    if (filterKesulitan !== 'Semua') {
      result = result.filter(r => r.tingkat_kesulitan === filterKesulitan);
    }
    setFilteredResep(result);
    setCurrentPage(1);
  }, [allResep, filterKategori, filterKesulitan]);

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentItems = filteredResep.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredResep.length / itemsPerPage);

  const toggleAccordion = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleBahanChange = (index, value) => {
    const newList = [...bahanList];
    newList[index] = value;
    setBahanList(newList);
  };

  const addBahanField = () => setBahanList([...bahanList, '']);
  const removeBahanField = (index) => {
    if (bahanList.length > 1) {
      setBahanList(bahanList.filter((_, i) => i !== index));
    }
  };

  const handleLangkahChange = (index, value) => {
    const newList = [...langkahList];
    newList[index] = value;
    setLangkahList(newList);
  };

  const addLangkahField = () => setLangkahList([...langkahList, '']);
  const removeLangkahField = (index) => {
    if (langkahList.length > 1) {
      setLangkahList(langkahList.filter((_, i) => i !== index));
    }
  };

  const showFeedback = (type, message) => {
    setFeedback({ show: true, type, message });
    setTimeout(() => setFeedback({ show: false, type: '', message: '' }), 3000);
  };

  const handleSubmitConfirmation = () => {
    const validBahan = bahanList.filter(b => b.trim() !== '');
    const validLangkah = langkahList.filter(l => l.trim() !== '');

    if (validBahan.length === 0) {
      showFeedback('error', 'Minimal harus ada 1 bahan yang diisi!');
      return;
    }
    if (validLangkah.length === 0) {
      showFeedback('error', 'Minimal harus ada 1 langkah yang diisi!');
      return;
    }

    if (window.confirm('Apakah data resep sudah benar? Resep akan disimpan.')) {
      submitForm(validBahan, validLangkah);
    }
  };

  const submitForm = async (bahan, langkah) => {
    try {
      const payload = {
        ...formData,
        waktu_masak: parseInt(formData.waktu_masak) || 0,
        porsi: parseInt(formData.porsi) || 0,
        bahan,
        langkah
      };

      const response = await axios.post('http://localhost:3000/api/resepUMKM', payload);
      if (response.data.success) {
        showFeedback('success', response.data.message);
        setIsModalOpen(false);
        resetForm();
        fetchResep();
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Gagal menambah resep.';
      showFeedback('error', msg);
    }
  };

  const resetForm = () => {
    setFormData({ nama: '', kategori: '', tingkat_kesulitan: '', waktu_masak: '', porsi: '' });
    setBahanList(['']);
    setLangkahList(['']);
  };

  return (
    <div className="container">
      {feedback.show && (
        <div style={{
          position: 'fixed', top: 20, right: 20, padding: '15px 25px',
          backgroundColor: feedback.type === 'success' ? '#4caf50' : '#f44336',
          color: 'white', borderRadius: '8px', zIndex: 2000
        }}>
          {feedback.message}
        </div>
      )}

      <header>
        <h1>🍲 Resep Makanan Nusantara</h1>
        <button className="btn" onClick={() => setIsModalOpen(true)}>
          <FaPlus /> Tambah Resep
        </button>
      </header>

      <div className="filter-bar">
        <select value={filterKategori} onChange={(e) => setFilterKategori(e.target.value)}>
          <option value="Semua">Semua Kategori</option>
          <option value="Daging">Daging</option>
          <option value="Sup">Sup</option>
          <option value="Sayur">Sayur</option>
          <option value="Kue">Kue</option>
        </select>
        <select value={filterKesulitan} onChange={(e) => setFilterKesulitan(e.target.value)}>
          <option value="Semua">Semua Tingkat Kesulitan</option>
          <option value="Mudah">Mudah</option>
          <option value="Sedang">Sedang</option>
          <option value="Sulit">Sulit</option>
        </select>
      </div>

      <div className="resep-grid">
        {currentItems.map((resep) => (
          <div key={resep.id} className="resep-card">
            <div className="resep-header">
              <h3>{resep.nama}</h3>
              <span className="resep-kategori">{resep.kategori}</span>
            </div>
            <p>Tingkat: {resep.tingkat_kesulitan} | ⏱️ {resep.waktu_masak} mnt | 🍽️ {resep.porsi} porsi</p>

            <div className="accordion-item">
              <div className="accordion-title" onClick={() => toggleAccordion(resep.id)}>
                <span>📝 Langkah-langkah</span>
                {expandedId === resep.id ? <FaChevronUp /> : <FaChevronDown />}
              </div>
              <div className={`accordion-content ${expandedId === resep.id ? 'show' : ''}`}>
                <ol style={{ marginTop: '10px' }}>
                  {resep.langkah.map((step, idx) => <li key={idx}>{step}</li>)}
                </ol>
              </div>
            </div>

            <div style={{ marginTop: '15px' }}>
              <strong>Bahan:</strong>
              <ul>
                {resep.bahan.slice(0, 3).map((b, idx) => <li key={idx}>{b}</li>)}
                {resep.bahan.length > 3 && <li>...dan lainnya</li>}
              </ul>
            </div>
          </div>
        ))}
        {currentItems.length === 0 && <p>Tidak ada resep yang sesuai filter.</p>}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
            Sebelumnya
          </button>
          <span>Halaman {currentPage} dari {totalPages}</span>
          <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
            Berikutnya
          </button>
        </div>
      )}

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2>Tambah Resep Baru</h2>
              <FaTimes style={{ cursor: 'pointer' }} onClick={() => setIsModalOpen(false)} />
            </div>

            <div className="form-group">
              <label>Nama Resep</label>
              <input type="text" value={formData.nama} onChange={e => setFormData({...formData, nama: e.target.value})} />
            </div>

            <div className="form-group">
              <label>Kategori</label>
              <select value={formData.kategori} onChange={e => setFormData({...formData, kategori: e.target.value})}>
                <option value="">Pilih Kategori</option>
                <option value="Daging">Daging</option>
                <option value="Sup">Sup</option>
                <option value="Sayur">Sayur</option>
                <option value="Kue">Kue</option>
              </select>
            </div>

            <div className="form-group">
              <label>Tingkat Kesulitan</label>
              <select value={formData.tingkat_kesulitan} onChange={e => setFormData({...formData, tingkat_kesulitan: e.target.value})}>
                <option value="">Pilih Kesulitan</option>
                <option value="Mudah">Mudah</option>
                <option value="Sedang">Sedang</option>
                <option value="Sulit">Sulit</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div className="form-group">
                <label>Waktu Masak (menit)</label>
                <input type="number" value={formData.waktu_masak} onChange={e => setFormData({...formData, waktu_masak: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Porsi</label>
                <input type="number" value={formData.porsi} onChange={e => setFormData({...formData, porsi: e.target.value})} />
              </div>
            </div>

            <div className="form-group">
              <label>Bahan-bahan</label>
              {bahanList.map((bahan, idx) => (
                <div key={idx} className="dynamic-field">
                  <input value={bahan} onChange={(e) => handleBahanChange(idx, e.target.value)} placeholder={`Bahan ${idx+1}`} />
                  <button type="button" className="btn-secondary" style={{padding: '5px 10px'}} onClick={() => removeBahanField(idx)}>-</button>
                </div>
              ))}
              <button type="button" className="btn-secondary" style={{marginTop: '5px'}} onClick={addBahanField}>+ Tambah Bahan</button>
            </div>

            <div className="form-group">
              <label>Langkah-langkah</label>
              {langkahList.map((langkah, idx) => (
                <div key={idx} className="dynamic-field">
                  <input value={langkah} onChange={(e) => handleLangkahChange(idx, e.target.value)} placeholder={`Langkah ${idx+1}`} />
                  <button type="button" className="btn-secondary" style={{padding: '5px 10px'}} onClick={() => removeLangkahField(idx)}>-</button>
                </div>
              ))}
              <button type="button" className="btn-secondary" style={{marginTop: '5px'}} onClick={addLangkahField}>+ Tambah Langkah</button>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button className="btn" onClick={handleSubmitConfirmation}>Simpan Resep</button>
              <button className="btn-secondary" onClick={() => setIsModalOpen(false)}>Batal</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;