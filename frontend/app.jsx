import React, { useState, useEffect } from 'react';

export default function App() {
  const [countries, setCountries] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [view, setView] = useState('gallery'); // Toggle: 'gallery' or 'table'

  useEffect(() => {
    fetch('http://localhost:5000/countries')
      .then(res => res.json())
      .then(data => setCountries(data))
      .catch(err => console.error("Error fetching data:", err));
  }, []);

  const fetchDetails = async (name) => {
    const res = await fetch(`http://localhost:5000/countries/name/${encodeURIComponent(name)}`);
    const data = await res.json();
    setSelectedCountry(data);
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Country Flags Explorer</h1>
      
      {/* Navigation Buttons */}
      <div style={{ marginBottom: '20px' }}>
        <button onClick={() => setView('gallery')} style={{ marginRight: '10px' }}>View 1: Gallery</button>
        <button onClick={() => setView('table')}>View 2: Table</button>
      </div>

      {/* View 1: Gallery Layout */}
      {view === 'gallery' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '15px' }}>
          {countries.map(c => (
            <div key={c.name} onClick={() => fetchDetails(c.name)} style={{ border: '1px solid #ccc', padding: '10px', cursor: 'pointer', textAlign: 'center' }}>
              <img src={c.flag} alt={c.name} style={{ width: '100%', height: '80px', objectFit: 'cover' }} />
              <p style={{ fontWeight: 'bold', margin: '5px 0 0 0' }}>{c.name}</p>
            </div>
          ))}
        </div>
      )}

      {/* View 2: Table Layout */}
      {view === 'table' && (
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#f2f2f2' }}>
              <th style={{ padding: '10px', border: '1px solid #ddd' }}>Flag</th>
              <th style={{ padding: '10px', border: '1px solid #ddd' }}>Country Name</th>
            </tr>
          </thead>
          <tbody>
            {countries.map(c => (
              <tr key={c.name} onClick={() => fetchDetails(c.name)} style={{ cursor: 'pointer' }}>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}><img src={c.flag} alt={c.name} style={{ width: '50px' }} /></td>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{c.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Modal Detail Popover */}
      {selectedCountry && (
        <div style={{ position: 'fixed', top: '20%', left: '30%', width: '40%', background: 'white', border: '2px solid black', padding: '20px', zIndex: 100 }}>
          <h2>{selectedCountry.name} Details</h2>
          <img src={selectedCountry.flag} alt={selectedCountry.name} style={{ width: '200px' }} />
          <p><strong>Capital:</strong> {selectedCountry.capital}</p>
          <p><strong>Population:</strong> {selectedCountry.population?.toLocaleString()}</p>
          <button onClick={() => setSelectedCountry(null)}>Close</button>
        </div>
      )}
    </div>
  );
}
