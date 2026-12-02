const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// TASK 6 - Setup endpoint to register a new user
// test with
// curl.exe --% -X POST http://localhost:5000/register -H "Content-Type: application/json" -d "{\"username\":\"user2\",\"password\":\"pwd2\"}"
public_users.post("/register", (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    // Check if both username and password are provided
    if (username && password) {
        // Check if the user does not already exist
        if (!isValid(username)) {
            // Add the new user to the users array
            users.push({"username": username, "password": password});
            return res.status(200).json({message: "User successfully registered. Now you can login"});
        } else {
            return res.status(404).json({message: "User already exists!"});
        }
    }
    // Return error if username or password is missing
    return res.status(404).json({message: "Unable to register user."});
});



// TASK 1 - Get the book list available in the shop
// TASK 10 - Add Promise with callback
//test with >curl.exe http://localhost:5000/
public_users.get('/',function (req, res) {
  Promise.resolve(books)
    .then(function (bookList) {
      res.send(JSON.stringify(bookList, null, 4));
    })
    .catch(function (error) {
      console.error("Unable to retrieve the book list:", error);
      res.status(500).json({ message: "Unable to retrieve the book list" });
    });
});

// TASK 2 -  Get book details based on ISBN
// TASK 11 - Add Promise with callback
// Note: Books database assigns a default isbn number (1, 2, 3, ...)
//test with >curl.exe http://localhost:5000/isbn/4
public_users.get('/isbn/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  Promise.resolve(books)
    .then(function (bookList) {
      const book = bookList[isbn];
      if (!book) {
        return res.status(404).json({ message: "Book not found" });
      }
      return res.send(book);
    })
    .catch(function (error) {
      console.error("Unable to retrieve book details:", error);
      return res.status(500).json({ message: "Unable to retrieve book details" });
    });
 });
  
// TASK 3 - Get book details based on author
// TASK 12 - Add Promise with callback
//test with >curl.exe http://localhost:5000/author/Jane%20Austen
public_users.get('/author/:author',function (req, res) {
  const author = req.params.author;
  Promise.resolve(books)
    .then(function (bookList) {
      const matches = Object.entries(bookList)
        .filter(([, book]) => book.author.toLowerCase() === author.toLowerCase())
        .map(([isbn, book]) => ({ isbn, ...book }));
      return res.send(matches);
    })
    .catch(function (error) {
      console.error("Unable to retrieve books by author:", error);
      return res.status(500).json({ message: "Unable to retrieve books by author" });
    });
});

// TASK 4 - Get all books based on title
// TASK 13 - Add Promise with callback
//test with >curl.exe http://localhost:5000/title/The%20Divine%20Comedy
public_users.get('/title/:title',function (req, res) {
  const title = req.params.title;
  Promise.resolve(books)
    .then(function (bookList) {
      const matches = Object.entries(bookList)
        .filter(([, book]) => book.title.toLowerCase() === title.toLowerCase())
        .map(([isbn, book]) => ({ isbn, ...book }));
      return res.send(matches);
    })
    .catch(function (error) {
      console.error("Unable to retrieve books by title:", error);
      return res.status(500).json({ message: "Unable to retrieve books by title" });
    });
});

// TASK 5 - Get book reviews for specified isbn
//test with >curl.exe http://localhost:5000/review/4
public_users.get('/review/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];

  if (!book) {
    return res.status(404).send('Book not found');
  }
  else { //found book, send back reviews
    res.send(book.reviews);
  }
});

module.exports.general = public_users;