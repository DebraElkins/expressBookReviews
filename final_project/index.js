// load modules for main Express app with JWT session tokens
const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session')
const customer_routes = require('./router/auth_users.js').authenticated;
const genl_routes = require('./router/general.js').general;

// create Express Web App instance
const app = express();

// config Express Middleware to parse incoming requests with a JSON body 
app.use(express.json());

// config Express Web App to use session JSON Web Tokens
// Creates middleware to intercept HTTP requests 
// and ensure that the session is valid before processing the request.
app.use("/customer",session({secret:"fingerprint_customer",resave: true, saveUninitialized: true}))

// Setup Express Middleware to authenticate requests to "/customer/auth/*" endpoint
// This implements session-based JWT tokens verification and endpoint access only for authorized users

app.use("/customer/auth", function auth(req,res,next){
    // Check if user is logged in and has valid access token
    if (req.session.authorization) {
        let token = req.session.authorization['accessToken'];

        // Verify JWT token
        jwt.verify(token, "access", (err, user) => {
            if (!err) {
                req.user = user;
                next(); // Proceed to the next middleware
            } 
            else {
                return res.status(403).json({ message: "User not authenticated" });
            }
        });
    } 
    else {
        return res.status(403).json({ message: "User not logged in" });
    }
});

// config app to use routes in router files
app.use("/customer", customer_routes);
app.use("/", genl_routes);

// setup and start Express Server on port 5000
const PORT = 5000;
app.listen(PORT,()=>console.log(`Server is running on port ${PORT}`));