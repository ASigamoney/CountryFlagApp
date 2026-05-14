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

const axios = require('axios');

// 1. CHOOSE THE RIGHT EXTENSION (.yml) AND DECLARE VARIABLE FIRST
const specPath = path.join(__dirname, 'swagger.yml');
const swaggerDocument = YAML.load(fs.readFileSync(specPath, 'utf8'));

// 2. NOW USE THE DECLARED VARIABLE
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// 3. ENFORCE CONTRACT MIDDLEWARE
app.use(
  OpenApiValidator.middleware({
    apiSpec: specPath,
    validateRequests: true,
    validateResponses: true,
  })
);

// 4. API ROUTE
const axios = require('axios');

// Route 1: List all countries (Names and Flags only)
app.get('/countries', async (req, res, next) => {
  try {
    const response = await axios.get('https://restcountries.com');
    const countries = response.data.map(c => ({
      name: c.name.common,
      flag: c.flags.svg || c.flags.png
    }));
    res.json(countries);
  } catch (error) {
    next(error);
  }
});

// Route 2: Get specific country details
app.get('/countries/name/:name', async (req, res, next) => {
  try {
    const { name } = req.params;
    const response = await axios.get(`https://restcountries.com{encodeURIComponent(name)}?fullText=true`);
    const country = response.data[0];
    
    res.json({
      name: country.name.common,
      population: country.population,
      capital: country.capital ? country.capital[0] : 'N/A',
      flag: country.flags.svg || country.flags.png
    });
  } catch (error) {
    res.status(404).json({ error: `Country '${name}' not found.` });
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
