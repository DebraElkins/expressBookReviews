const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

// Define function to check if a user with the given username is valid, returns boolean
const isValid = (username) => {
    // Filter the users array for any user with the same username
    let userswithsamename = users.filter((user) => {
        return user.username === username;
    });
    // Return true if any user with the same username is found, otherwise false
    if (userswithsamename.length > 0) { return true; } 
    //else no users with username found
    else { return false; }
}


// Define function to check if the user with the given username and password exists
// and the user has been authenticated, returns boolean
const authenticatedUser = (username, password) => {
    // Filter the users array for any user with the same username and password
    let validusers = users.filter((user) => {
        return (user.username === username && user.password === password);
    });
    // Return true if any valid user is found, otherwise false
    if (validusers.length > 0) { return true; } 
    else { return false; }
}


//TASK 7 - only registered users can login
//test with
//curl.exe --% -X POST http://localhost:5000/customer/login -H "Content-Type: application/json" -d "{\"username\":\"user2\",\"password\":\"pwd2\"}"    
regd_users.post("/login", (req,res) => {
    const username = req.body.username;
    const password = req.body.password;

    // Check if username or password is missing
    if (!username || !password) {
        return res.status(404).json({ message: "Error logging in" });
    }

    // Authenticate user for session
    if (authenticatedUser(username, password)) {
        // If successful login with username and password
        // Generate JWT access token for 1-hour (60 sec x 60 min) session
        let accessToken = jwt.sign({
            data: password
        }, 'access', { expiresIn: 60 * 60 });

        // Store access token and username in session
        req.session.authorization = {
            accessToken, username
        }
        return res.status(200).send("User successfully logged in");
    } 
    else {
        // If unsuccessful login with username and password, report error
        return res.status(208).json({ message: "Invalid Login. Check username and password" });
    }
});


// TASK 8 Add or update a book review
// Note: Books database assigns a default isbn number (1, 2, 3, ...)
// test by logging in first, PUT a review for book isbn 1, then use GET to confirm review added for book isbn 1
//curl.exe --% -c cookies.txt -X POST http://localhost:5000/customer/login -H "Content-Type: application/json" -d "{\"username\":\"user2\",\"password\":\"pwd2\"}"
//curl.exe --% -b cookies.txt -X PUT http://localhost:5000/customer/auth/review/1?review=not+a+good+book
//curl.exe http://localhost:5000/review/1

regd_users.put("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const book = books[isbn];

    if (!book) {
        return res.status(404).send('Book with ISBN ' + isbn + ' not found');
    }

    const review = req.query.review;
    if (!review) {
        return res.status(400).json({ message: "Review text is required" });
    }

    const username = req.session.authorization.username;
    book.reviews[username] = review;
    return res.send(`The review for the book with ISBN ${isbn} has been added/updated.`);
});


// TASK 9 - Delete a book review
// test by logging in first, PUT a review for book isbn 1, 
//then delete the review for book isbn 1
// then use GET to confirm review deleted for book isbn 1
//curl.exe --% -c cookies.txt -X POST http://localhost:5000/customer/login -H "Content-Type: application/json" -d "{\"username\":\"user2\",\"password\":\"pwd2\"}"
//curl.exe --% -b cookies.txt -X PUT http://localhost:5000/customer/auth/review/1?review=not+a+good+book
//curl.exe http://localhost:5000/review/1
//curl.exe --% -b cookies.txt -X DELETE http://localhost:5000/customer/auth/review/1
regd_users.delete("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const book = books[isbn];

    if (!book) {
        return res.status(404).send('Book with ISBN ' + isbn + ' not found');
    }

    const username = req.session.authorization.username;
    if (!book.reviews || !book.reviews[username]) {
        return res.status(404).send('Review for this user was not found');
    }

    delete book.reviews[username];
    return res.send(`Deleted review for book with ISBN ${isbn}.`);
});


module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;