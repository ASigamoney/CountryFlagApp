import React, { useState, useEffect } from 'react';

export default function App() {
  const [countries, setCountries] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [activeView, setActiveView] = useState('gallery'); // Toggle parameter: 'gallery' or 'table'
  const [loading, setLoading] = useState(true);

  // Fetch initial list from your Node backend API on component mount
  useEffect(() => {
    fetch('http://localhost:5000/countries')
      .then((res) => {
        if (!res.ok) throw new Error("Backend server error");
        return res.json();
      })
      .then((data) => {
        setCountries(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Data integration error:", err);
        setLoading(false);
      });
  }, []);

  // Fetch full details dynamically from backend when a country card/row is clicked
  const handleCountrySelect = async (countryName) => {
    try {
      const res = await fetch(`http://localhost:5000/countries/name/${encodeURIComponent(countryName)}`);
      const details = await res.json();
      setSelectedCountry(details);
    } catch (err) {
      console.error("Error fetching detailed country payload:", err);
    }
  };

  if (loading) {
    return <div style={{ padding: '20px', textAlign: 'center' }}>Loading API Flag Matrix Data...</div>;
  }

  return (
    <div style={{ padding: '30px', fontFamily: 'Segoe UI, sans-serif', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ color: '#333' }}>Country Flags Explorer</h1>
      
      {/* Navigation View Controls */}
      <div style={{ marginBottom: '25px', display: 'flex', gap: '10px' }}>
        <button 
          onClick={() => setActiveView('gallery')} 
          style={{ padding: '10px 20px', cursor: 'pointer', background: activeView === 'gallery' ? '#007bff' : '#ccc', color: 'white', border: 'none', borderRadius: '4px' }}>
          View 1: Grid Gallery
        </button>
        <button 
          onClick={() => setActiveView('table')} 
          style={{ padding: '10px 20px', cursor: 'pointer', background: activeView === 'table' ? '#007bff' : '#ccc', color: 'white', border: 'none', borderRadius: '4px' }}>
          View 2: Detailed Table
        </button>
      </div>

      {/* VIEW 1: GALLERY VIEW LAYOUT */}
      {activeView === 'gallery' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '20px' }}>
          {countries.map((c) => (
            <div 
              key={c.name} 
              onClick={() => handleCountrySelect(c.name)} 
              style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px', cursor: 'pointer', textAlign: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', background: '#fff' }}>
              <img src={c.flag} alt={`${c.name} flag`} style={{ width: '100%', height: '100px', objectFit: 'contain', borderRadius: '4px' }} />
              <h3 style={{ margin: '10px 0 0 0', fontSize: '16px', color: '#555' }}>{c.name}</h3>
            </div>
          ))}
        </div>
      )}

      {/* VIEW 2: DETAILED TABLE VIEW LAYOUT */}
      {activeView === 'table' && (
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
              <th style={{ padding: '12px', textAlign: 'left' }}>Flag Reference</th>
              <th style={{ padding: '12px', textAlign: 'left' }}>Official Name</th>
            </tr>
          </thead>
          <tbody>
            {countries.map((c) => (
              <tr 
                key={c.name} 
                onClick={() => handleCountrySelect(c.name)} 
                style={{ borderBottom: '1px solid #dee2e6', cursor: 'pointer', transition: 'background 0.2s' }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f1f3f5'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                <td style={{ padding: '12px' }}>
                  <img src={c.flag} alt={c.name} style={{ width: '60px', height: '40px', objectFit: 'contain', borderRadius: '2px' }} />
                </td>
                <td style={{ padding: '12px', fontWeight: '500', color: '#333' }}>{c.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* DETAILED DRILLDOWN DRAWER MODAL */}
      {selectedCountry && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#fff', padding: '30px', borderRadius: '12px', maxWidth: '450px', width: '90%', textAlign: 'center', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}>
            <h2 style={{ marginTop: 0 }}>{selectedCountry.name} Details</h2>
            <img src={selectedCountry.flag} alt={selectedCountry.name} style={{ width: '80%', maxHeight: '180px', objectFit: 'contain', margin: '15px 0', border: '1px solid #eee' }} />
            <div style={{ textAlign: 'left', margin: '20px 0', padding: '10px 20px', backgroundColor: '#f8f9fa', borderRadius: '6px' }}>
              <p><strong>Capital City:</strong> {selectedCountry.capital}</p>
              <p><strong>Total Population:</strong> {selectedCountry.population?.toLocaleString()}</p>
            </div>
            <button 
              onClick={() => setSelectedCountry(null)} 
              style={{ padding: '10px 25px', cursor: 'pointer', backgroundColor: '#dc3545', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold' }}>
              Close View
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
