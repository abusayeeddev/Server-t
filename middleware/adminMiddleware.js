// Class 10
const jwt = require('jsonwebtoken')

let adminMiddleware = (req, res, next) => {
    let token = req.headers.authorization   // ভিডিওতে এই লাইন স্ক্রিনে পুরো আসেনি

    if (!token) {
        return res.status(400).json({
            success: false,
            message: "Invalid Token"
        })
    }

    let decoded = jwt.verify(token, process.env.JWT_SECRET)

    if (decoded.role != "admin") {
        return res.status(400).json({
            success: false,
            message: "You are not authorize"
        })
    }

    next()
}

module.exports = adminMiddleware
