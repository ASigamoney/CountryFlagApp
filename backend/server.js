const express = require('express');
const cors = require('cors');
const path = require('path');
const YAML = require('js-yaml');
const fs = require('fs');
const swaggerUi = require('swagger-ui-express');
const OpenApiValidator = require('express-openapi-validator');

const app = express();
app.use(cors());
app.use(express.json());

const specPath = path.join(__dirname, 'swagger.yml');
const swaggerDocument = YAML.load(fs.readFileSync(specPath, 'utf8'));

/*app.get('/', (req, res) => {
  res.json({ 
    message: "Countries API is live!", 
    documentation: "http://localhost:5000/api-docs" 
  });
});*/

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// 3. ENFORCE CONTRACT MIDDLEWARE
app.use(
  OpenApiValidator.middleware({
    apiSpec: specPath,
    validateRequests: true,
    validateResponses: true,
  })
);

// 1. API ROUTE
const axios = require('axios');

app.get('/countries', async (req, res, next) => {
  try {
    // FIX: Appended '?fields=name,flags' to fulfill the API criteria
    const response = await axios.get('https://restcountries.com');
    
    // Map keys to match the layout your frontend UI is looking for
    const countries = response.data.map(c => ({
      name: c.name.common,
      flag: c.flags.svg || c.flags.png
    }));
    
    res.json(countries);
  } catch (error) {
    console.error("External API request failed:", error.message);
    res.status(500).json({ error: "Failed fetching raw data from upstream provider." });
  }
});

// ROUTE 2: Corrected single country details search lookup
app.get('/countries/name/:name', async (req, res, next) => {
  try {
    const { name } = req.params;
    const response = await axios.get(`https://restcountries.com{encodeURIComponent(name)}?fullText=true`);
    
    const country = response.data[0]; 
    
    res.json({
      name: country.name.common,
      population: country.population,
      capital: country.capital ? country.capital[0] : 'N/A', // Capital is returned as an array
      flag: country.flags.svg || country.flags.png
    });
  } catch (error) {
    res.status(404).json({ error: `Country named '${req.params.name}' could not be resolved.` });
  }
});

// 5. ERROR HANDLER
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({
    error: err.message,
    details: err.errors,
  });
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Backend live on http://localhost:${PORT}/api-docs`));

module.exports = app;
