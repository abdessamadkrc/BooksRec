const Book = require("../models/books");
const Review = require("../models/review");
const User = require("../models/users");
const ExpressError = require("../utils/ExpressErrors");
const { deleteCommentAndReplies } = require("./comments");

module.exports.getAllBooks = async (req, res) => {
  const { q, page = 1, limit = 25 } = req.query;

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.max(1, parseInt(limit));
  const skip = (pageNum - 1) * limitNum;

  const query = {};

  if (q) {
    const searchWords = q.split(" ");
    const regex = new RegExp(searchWords.join("|"), "i");

    query.$or = [
      { Book_Title: { $regex: regex } },
      { Book_Author: { $regex: regex } },
      { genre: { $regex: regex } }, // updated to use $regex for arrays
    ];
  }

  const total = await Book.countDocuments(query);
  const books = await Book.find(query)
    .skip(skip)
    .limit(limitNum);

  res.json({
    books,
    pagination: {
      totalItems: total,
      currentPage: pageNum,
      totalPages: Math.ceil(total / limitNum),
      perPage: limitNum,
    },
  });
};


module.exports.getBook = async (req, res) => {
  const { id } = req.params;
  const book = await Book.findById(id);
  if (!book) throw new ExpressError(404, "Book not found");
  res.json({ book });
};

module.exports.getBookByTitle = async (req, res) => {
  const { title } = req.params;
  const book = await Book.findOne({ Book_Title: title });
  if (!book) throw new ExpressError(404, "Book not found");
  res.json({ book });
};


module.exports.createBook = async (req, res) => {
  if (req.role !== "admin") {
    throw new ExpressError(401, "You are not Authorized to Add Book");
  }

  const body = { ...req.body };

  // if uploading an image, set all three sizes
  if (req.file) {
    let url = req.file.path;
    if (url.startsWith("public")) {
      url = `http://localhost:8000/${url}`;
    }
    body.Image_URL_S = url;
    body.Image_URL_M = url;
    body.Image_URL_L = url;
  }

  const book = new Book(body);
  await book.save();

  res.json({
    book,
    message: `New Book: ${book.Book_Title} Added`,
  });
};

module.exports.deleteBook = async (req, res) => {
  if (req.role !== "admin") {
    throw new ExpressError(401, "You are not Authorized to Delete a Book");
  }
  const { id } = req.params;

  const book = await Book.findByIdAndDelete(id);
  if (!book) throw new ExpressError(404, "Book not found");

  // remove from users' favorites
  await User.updateMany(
    { favoriteBooks: id },
    { $pull: { favoriteBooks: id } }
  );

  // delete reviews & nested comments
  const reviews = await Review.find({ bookId: book._id });
  for (let rev of reviews) {
    await Review.findByIdAndDelete(rev._id);
    for (let commentId of rev.comments) {
      await deleteCommentAndReplies(commentId);
    }
  }

  res.json({
    book,
    message: `Book Deleted: ${book.Book_Title}`,
  });
};

module.exports.updateBook = async (req, res) => {
  if (req.role !== "admin") {
    throw new ExpressError(401, "You are not Authorized to Update a Book");
  }
  const { id } = req.params;
  const updates = { ...req.body };

  // preserve or replace images
  if (req.file) {
    let url = req.file.path;
    if (url.startsWith("public")) {
      url = `http://localhost:8000/${url}`;
    }
    updates.Image_URL_S = url;
    updates.Image_URL_M = url;
    updates.Image_URL_L = url;
  }

  const previous = await Book.findById(id);
  if (!previous) throw new ExpressError(404, "Book not found");

  const current = await Book.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  });

  res.json({
    previous,
    current,
    message: `Book Updated: ${current.Book_Title}`,
  });
};
