const dns = require('node:dns')
dns.setServers(['8.8.8.8', '1.1.1.1'])

require('dotenv').config()
const express = require("express")
const mongoose = require('mongoose')
const cors = require("cors")
const multer = require('multer')   // Class 10

const {
    registrationController, otpVerifyController, loginController,
    forgotPasswordController, resetPasswordController, resendOtp
} = require('./controllers/authController')

const {
    createTodoController, getAllTodo, deleteTodo, updateTodo,
    allLowTodo, searchController, bulkuploadController
} = require('./controllers/todoController')

const { createCategoryController } = require('./controllers/categoryController')
const adminMiddleware = require('./middleware/adminMiddleware')

const app = express()
let port = process.env.PORT || 5000
app.use(express.json())
app.use(cors())

// Class 10: ছবি রাখার জায়গা ('uploads' folder আগে বানাও)
// ভিডিওতে multer এর উদাহরণ কোড থেকে শুরু, শেষ রূপ স্ক্রিনে পুরো আসেনি
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads')
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname)
    }
})
const upload = multer({ storage: storage })

app.use('/uploads', express.static('uploads'))   // ছবি browser এ দেখার জন্য

mongoose.connect(process.env.MONGODB_URL).then(() => {
    console.log("Database Connected")
})

// ---- Auth (Class 6 – 9) ----
app.post('/registration', registrationController)
app.post('/otp/verify', otpVerifyController)
app.post('/login', loginController)
app.post('/forgot/password/:email', forgotPasswordController)
app.post('/reset/password/:token', resetPasswordController)
app.post('/resend/otp', resendOtp)

// ---- Todo (Class 10) ----
app.post("/create/todo", adminMiddleware, upload.single("photo"), createTodoController)
app.post("/create/category", adminMiddleware, createCategoryController)

// ---- Todo (Class 11) ----
app.get("/alltodo", getAllTodo)
app.delete("/delete/:id", deleteTodo)
app.post("/update/:id", upload.single("photo"), updateTodo)
app.get("/alllowtodo", allLowTodo)

// ---- Class 12 ----
app.post("/search", searchController)
app.post("/bulk/upload", upload.single("file"), bulkuploadController)

app.listen(port, () => {
    console.log("Server is running")
})
