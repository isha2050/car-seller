
const dotenv = require('dotenv')
const express = require('express');
const connection  = require('./database/database');
const userRoutes = require('./routes/userRoutes')
const brandRoutes = require('./routes/brandRoutes')
const carRoutes = require('./routes/carRoutes')
const cors = require('cors')
const app = express();

dotenv.config()


app.use(cors());  // ✅ allow requests from React
app.use('/uploads', express.static('uploads'));  // ✅ serve images

app.use(express.json())

connection();


app.use('/api/user',userRoutes);
app.use('/api/brand',brandRoutes);
app.use('/api/car',carRoutes);

app.listen(process.env.PORT,() => {
    console.log('Car Running on port 5000');
})


