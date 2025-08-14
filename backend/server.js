const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const authRoutes = require('./auth');
const path = require('path')

const app = express();
app.use(cors({origin: '*'}));
app.use(bodyParser.json());


app.use('/api', authRoutes);


app.use(express.static(path.join(__dirname, '../frontend')));


const PORT = 3000;
app.listen(PORT, () => {
  console.log(`AgroClimate backend running at http://localhost:${PORT}`);
});