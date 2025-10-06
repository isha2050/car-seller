const { default: slugify } = require('slugify');
const brandModel = require('../models/carBrand');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { google } = require('googleapis');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});



const upload = multer({ storage });

// const KEYFILEPATH = path.join(__dirname, 'cred.json');
// const SCOPES = ['https://www.googleapis.com/auth/drive'];

// const auth = new google.auth.GoogleAuth({
//     keyFile: KEYFILEPATH,
//     scopes: SCOPES,
// });

// const drive = google.drive({ version: 'v3', auth });

// const FOLDER_ID = "1QPzzSYvS6vm1rjLoi7vy51HuW8OrIL0t"; 

// const uploadFileToGoogleDrive = async (filePath, fileName) => {
//     const fileMetadata = {
//         name: fileName,
//         parents: [FOLDER_ID], 
//     };
//     const media = {
//         mimeType: 'image/jpeg', 
//         body: fs.createReadStream(filePath),
//     };
//     const response = await drive.files.create({
//         resource: fileMetadata,
//         media: media,
//         fields: 'webViewLink',
//     });
//     return response.data;
// };








const createBrand = async (req, res) => {
    try {
        const { name } = req.body;
        // const brandPictures = req.file.path;
        const brandPictures = req.file.filename;

    //    console.log(name);
    //    return;

        if (!name) {
            return res.send({ message: 'Brand Name is Required' });
        }
        if (!brandPictures) {
            return res.send({ message: 'Brand Image is Required' });
        }

        if (!name || !brandPictures) {
            return res.send({ message: 'Please fill all the fields' });
        }
        
        const existCategory = await brandModel.findOne({ name });

        if (existCategory) {
            return res.status(200).send({
                success: true,
                message: 'Name is Already Exist',
            });
        }

        // const driveResponse = await uploadFileToGoogleDrive(brandPictures, req.file.filename);


        // fs.unlinkSync(brandPictures);

        const brand = new brandModel({ name, brandPictures, slug: slugify(name) });
        await brand.save();
        res.status(201).send({
            success: true,
            message: 'Brand Created Successfully',
            brand,
        });
    }catch (err) {
    console.error("🔥 FULL ERROR in createBrand:", err);  // ✅ print detailed error in terminal

    res.status(500).send({
        success: false,
        message: 'Error in creating Brand',
        err,
    });
}
};








const updateBrand = async (req, res) => {
    try {
        const { name } = req.body;
        const { id } = req.params;

        if (!name || typeof name !== 'string') {
            return res.status(400).send({
                success: false,
                message: 'Brand name is required and must be a string',
            });
        }

        // Find the brand first
        const brand = await brandModel.findById(id);
        if (!brand) {
            return res.status(404).send({
                success: false,
                message: 'Brand not found',
            });
        }

        // Update name and slug
        brand.name = name;
        brand.slug = slugify(name);

        // ✅ Check if a new image is uploaded
        if (req.file) {
            brand.brandPictures = req.file.filename;
        }

        await brand.save();

        res.status(200).send({
            success: true,
            message: 'Brand updated successfully',
            brand,
        });

    } catch (error) {
        console.error("🔥 FULL ERROR in updateBrand:", error);
        res.status(500).send({
            success: false,
            message: 'Error in Updating Brand',
            error: error.message,
        });
    }
};






const getDriveFileId = (url) => {
    const regex = /\/d\/([a-zA-Z0-9_-]+)\//;
    const match = url.match(regex);
    return match ? match[1] : null;
};




const getBrand = async (req, res) => {
    try {
        // ✅ Get all brands from DB
        const brands = await brandModel.find({}).populate('carInvoleInThisBrand');

        // console.log(brands);

        res.status(200).send({  
            success: true,
            totalBrand: brands.length,
            message: "All Brands",
            brands
        });
    } catch (err) {   
        res.status(500).send({
            success: false,
            message: "Error in Getting Brand",
            err
        });
    }
};





// const getBrandById = async (req, res) => {
//     try {
//         const brand = await brandModel.findOne({ slug: req.params.slug }).populate('carInvoleInThisBrand');

//         if (!brand) {
//             return res.status(404).send({
//                 success: false,
//                 message: "Brand not found"
//             });
//         }

//         const convertDriveUrl = (url) => {
//             const fileId = getDriveFileId(url);
//             return fileId ? `https://lh3.googleusercontent.com/d/${fileId}=w1000?authuser=0` : url;
//         };

//         brand.brandPictures = convertDriveUrl(brand.brandPictures);

//         brand.carInvoleInThisBrand.forEach(car => {
//             car.productPictures = car.productPictures.map(picture => convertDriveUrl(picture));
//         });

//         res.status(200).send({
//             success: true,
//             message: "Brand By this Id",
//             brand
//         });
//     } catch (err) {
//         res.status(500).send({
//             success: false,
//             message: "Error in Finding Brand Id",
//             err
//         });
//     }
// };



const getBrandById = async (req, res) => {
    try {
        const brand = await brandModel
            .findOne({ slug: req.params.slug })
            .populate('carInvoleInThisBrand');

        if (!brand) {
            return res.status(404).send({
                success: false,
                message: "Brand not found"
            });
        }

        // No URL conversion, just return DB data as it is
        res.status(200).send({
            success: true,
            message: "Brand By this Id",
            brand
        });
    } catch (err) {
        res.status(500).send({
            success: false,
            message: "Error in Finding Brand Id",
            err
        });
    }
};






const deleteBrand = async (req,res) => {
    try{
        const {id} = req.params
        try{
            for(const x of carModel_.brandPictures){
                fs.unlink(path.join(__dirname, '../uploads/',x), (err)=> {
                    if(err){
                        throw err;
                    }
                })                
            }
        }catch(e){
            console.log("Delte: " +e)
        }
        await brandModel.findByIdAndDelete(id)
        res.status(200).send({
            success:true,
            message:"Brand Deleted Successfully"
        })
    }catch(err){
        res.status(500).send({
            success:false,
            message:"Error in Deleting Brand",
            err
        })
    }
}

module.exports = {getBrand,getBrandById,createBrand,upload,updateBrand,deleteBrand}