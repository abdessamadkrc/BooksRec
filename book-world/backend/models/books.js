const mongoose = require("mongoose");

const DEFAULT_IMAGE_URL = "https://res.cloudinary.com/dibsgcq9a/image/upload/v1716750907/book-world/sfx9lfhbj3pkxy0esxkk.jpg";

const bookSchema = new mongoose.Schema({
  ISBN: {
    type: Number,
    required: true,
    unique: true,
  },
  Book_Title: {
    type: String,
    required: true,
    minlength: 1,
  },
  Book_Author: {
    type: String,
    required: true,
    minlength: 3,
  },
  Year_Of_Publication: {
    type: Number,
  },
  Publisher: {
    type: String,
    default: "Unknown",
  },
  Image_URL_S: {
    type: String,
  },
  Image_URL_M: {
    type: String,
  },
  Image_URL_L: {
    type: String,
  },
  genre: {
    type: [String],
    required: true,
  },
});

const Book = mongoose.model("Book", bookSchema);

module.exports = Book;
