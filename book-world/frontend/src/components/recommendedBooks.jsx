import { useEffect, useState } from "react";
import axios from "axios";
import { TabsContent } from "@radix-ui/react-tabs";
import { Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import BookCard from "./BookCard";

function RecommendedBooks() {
  const [booksInfo, setBooksInfo] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [startIndex, setStartIndex] = useState(0);
  const token = localStorage.getItem("token");

  const visibleCount = 5;

  useEffect(() => {
    const recommendedTitles = JSON.parse(localStorage.getItem("recommendedBooks_titles")) || [];
    if (!recommendedTitles.length || !token) return;

    setIsLoading(true);

    Promise.all(
      recommendedTitles.map((title) =>
        axios
          .get(`${import.meta.env.VITE_BACKEND_URL}/books/title/${encodeURIComponent(title)}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          })
          .then((res) => res.data.book)
          .catch(() => null)
      )
    )
      .then((books) => {
        setBooksInfo(books.filter(Boolean));
        setStartIndex(0);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [token]);

  const prevSlide = () => {
    setStartIndex((prev) =>
      prev === 0 ? Math.max(0, booksInfo.length - visibleCount) : prev - 1
    );
  };

  const nextSlide = () => {
    setStartIndex((prev) =>
      prev + visibleCount >= booksInfo.length ? 0 : prev + 1
    );
  };

  // Get the visible slice of books
  const visibleBooks = booksInfo.slice(startIndex, startIndex + visibleCount);

  // If at the end, and less than visibleCount left, append from start (loop)
  if (visibleBooks.length < visibleCount && booksInfo.length > 0) {
    visibleBooks.push(
      ...booksInfo.slice(0, visibleCount - visibleBooks.length)
    );
  }

  return (
    <TabsContent value="block" className="relative p-4">
      <h2 className="text-2xl font-semibold mb-4 text-center">Recommendations</h2>

      {isLoading ? (
        <div className="w-full grid items-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin" />
        </div>
      ) : booksInfo.length > 0 ? (
        <div className="relative max-w-full mx-auto flex items-center justify-center space-x-2">
          {/* Left arrow */}
          <button
            onClick={prevSlide}
            aria-label="Previous"
            className="p-2 rounded-full bg-white bg-opacity-80 shadow hover:bg-opacity-100 transition"
          >
            <ChevronLeft size={28} />
          </button>

          {/* Visible books */}
          <div className="flex space-x-4 overflow-hidden">
            {visibleBooks.map((book, index) => (
              <div key={book._id || book.ISBN || index} className="min-w-[300px]">
                <BookCard book={book} />
              </div>
            ))}
          </div>

          {/* Right arrow */}
          <button
            onClick={nextSlide}
            aria-label="Next"
            className="p-2 rounded-full bg-white bg-opacity-80 shadow hover:bg-opacity-100 transition"
          >
            <ChevronRight size={28} />
          </button>
        </div>
      ) : (
        <p className="text-center w-full">No recommendations available.</p>
      )}
    </TabsContent>
  );
}

export default RecommendedBooks;
