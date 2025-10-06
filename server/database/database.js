const mongoose = require('mongoose')

const connection = async () => {
    try{
        // await mongoose.connect(process.env.MONGO)
        await mongoose.connect("mongodb://127.0.0.1:27017/car-seller"); 

        console.log('Car Connected to MongoDB');
    }catch(err){
        console.log('Connection Failed',err);
    }
}

module.exports = connection   