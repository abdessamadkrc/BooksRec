import axios from "axios";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";

const useBooks = (genre, page = 1, limit = 25) => {
  const [books, setBooks] = useState([]);
  const [pagination, setPagination] = useState(null); // ← New state for pagination info
  const [isLoading, setIsLoading] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    let searchQuery = genre || queryParams.get("q") || "";

    setIsLoading(true);
    axios
      .get(`${import.meta.env.VITE_BACKEND_URL}/books`, {
        params: {
          q: searchQuery,
          page,
          limit,
        },
      })
      .then((response) => {
        setBooks(response.data.books);
        setPagination(response.data.pagination); // ← Save pagination info
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || "Failed to fetch books");
      })
      .finally(() => setIsLoading(false));
  }, [location.search, genre, page, limit]);

  return { books, pagination, isLoading };
};


export default useBooks;
