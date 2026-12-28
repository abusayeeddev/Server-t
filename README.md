# Server কোড (Class 6 – 12)

## চালানো
1. `.env.example` কপি করে `.env` বানাও, নিজের মান বসাও
2. `npm install`
3. `npm start`

## ফাইল কোন ক্লাসে কী
| ফাইল | ক্লাস |
|---|---|
| index.js | 6 (server, database), 7–9 (route), 10–12 (route, multer) |
| models/userModel.js | 6, 7 (otp, verify), 10 (role) |
| controllers/authController.js | 6 registration, 7 mail/OTP/JWT, 8 verify, 9 bcrypt/forgot/reset/resend, 10 accessToken |
| middleware/adminMiddleware.js | 10 |
| models/categoryModel.js, todoModel.js | 10 |
| controllers/categoryController.js | 10 |
| controllers/todoController.js | 10 create, 11 alltodo/delete/update/low, 12 search/bulk |

## ভিডিওতে স্ক্রিনে পুরো আসেনি (কোডে comment আছে)
- middleware এ token নেওয়ার লাইন
- login এর উত্তরে accessToken এর নাম
- forgot এ user না পেলে বার্তা
- resend এ নতুন otp save
- allLowTodo এর ভেতর
- multer এর শেষ রূপ
- bulk upload এর schema (অসম্পূর্ণ)
- categoryController

PORT=5000
MONGODB_URL ="mongodb+srv://abusayeed:abusayeed@cluster0.o1cnjgd.mongodb.net/todoServer"
JWT_SECRET="abcd"
MAIL_USER="abusayeedwebdev@gmail.com"
MAIL_PASS="jffn feof hohx sjjn"
