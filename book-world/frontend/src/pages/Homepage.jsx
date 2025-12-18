import { LayoutGrid, Loader2, PlusCircle, Table } from "lucide-react";
import { lazy, useEffect,useState } from "react";
import { useNavigate } from "react-router-dom";
import { DataTable } from "@/components/DataTable";
import { bookColumns } from "@/components/bookColumns";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
const BookCard = lazy(() => import("@/components/BookCard"));
import useBooks from "@/hooks/useBooks";
import { useRecoilValue, useSetRecoilState } from "recoil";
import { userRoleAtom } from "@/atoms/userData";
import { pageTitleAtom } from "@/atoms/meta";
import CustomPagination from "@/components/ui/customPagination";
import axios from "axios";
import RecommendedBooks from "@/components/recommendedBooks";

const Homepage = () => {
  const role = useRecoilValue(userRoleAtom);
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const { books, pagination, isLoading } = useBooks(null, page, limit);
  const setPageTitle = useSetRecoilState(pageTitleAtom);
  useEffect(() => setPageTitle("The Book World"), []);

  useEffect(() => {
  const token = localStorage.getItem("token");
  if (!token) return;

  axios
    .get(`${import.meta.env.VITE_BACKEND_URL}/users/favourites`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    .then((response) => {
      const favBooks = response.data.books;
      const titles = favBooks.map((book) => book.Book_Title);
      localStorage.setItem("books_favorites_titles", JSON.stringify(titles));

      // Send titles array to /recommend endpoint
      return axios.post(
        `${import.meta.env.VITE_RECOMMENDATION_URL}/recommend`,
        { titles }
      );
    })
    .then((recommendResponse) => {
      console.log("Recommendations:", recommendResponse.data.recommendations);
      const recommendedBook = recommendResponse.data.recommendations.map((book) => book.title);
      localStorage.setItem("recommendedBooks_titles", JSON.stringify(recommendedBook));
    })
    .catch((error) => {
      toast.error(error.response?.data?.message || "Failed to fetch favorites or recommendations");
    });
}, []);


  return (
    <main className="grid flex-1 items-start p-2 sm:px-4 md:gap-8">
      <Tabs defaultValue="block">
        <div className="flex items-center px-2 pt-2">
          <TabsList>
            <TabsTrigger default value="block" className="flex gap-2">
              <LayoutGrid size={20} />{" "}
              <h3 className="not-hidden sm:block">Block</h3>
            </TabsTrigger>
            <TabsTrigger value="table" className="flex gap-2">
              <Table size={20} /> <h3 className="not-hidden sm:block">Table</h3>
            </TabsTrigger>
          </TabsList>
          {role === "admin" && (
            <div className="ml-auto flex items-center gap-2">
              <Button
                variant="outline"
                className="h-10 gap-2"
                onClick={() => {
                  navigate("add");
                }}>
                <PlusCircle size={20} />
                Add Book
              </Button>
            </div>
          )}
        </div>
        <div>
          <RecommendedBooks/>
        </div>

        <TabsContent value="block">
          {isLoading ? (
            <div className="w-full grid items-center">
              <Loader2 className="mx-auto  h-10 w-10 animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap">
              {books?.map((book, index) => (
                <BookCard key={index} book={book} />
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="table" className="grid">
          <DataTable
            searchBy="title"
            columns={bookColumns}
            limit={limit}
            data={books}></DataTable>
        </TabsContent>
      </Tabs>
      <CustomPagination
        currentPage={pagination?.currentPage || 1}
        totalPages={pagination?.totalPages || 1}
        perPage={limit}
        onPageChange={(newPage) => setPage(newPage)}
        onPageSizeChange={(newSize) => {
          setLimit(newSize);
          setPage(1);
        }}
    />
    </main>
  );
};

export default Homepage;
