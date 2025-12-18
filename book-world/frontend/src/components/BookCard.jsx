import { Link } from "react-router-dom";
import { Badge } from "./ui/badge";
import { Suspense } from "react";

const BookCard = ({ book }) => {
  const {
    _id,
    Book_Title,
    Book_Author,
    Image_URL_L,
    genre = [],
  } = book;

  const image = (Image_URL_L || "").replace("/upload", "/upload/h_400");

  return (
    <Link
      to={`/books/${_id}`}
      className="w-full sm:w-1/3 md:w-1/4 lg:w-1/6 xl:w-1/6 fixed-height overflow-hidden"
    >
      <div className="relative m-2 group rounded-lg aspect-w-3 aspect-h-4">
        <Suspense fallback={<>Loading...</>}>
          <img
            src={image}
            alt={`Cover of ${Book_Title}`}
            className="w-full h-full object-cover object-center transition-transform duration-500 rounded-lg shadow-md group-hover:scale-105"
          />
        </Suspense>
        <div className="absolute flex flex-col inset-0 justify-end opacity-0 group-hover:opacity-100 duration-500">
          <div className="absolute group-hover:scale-105 transition-all duration-500 inset-0 rounded-lg bg-gradient-to-t from-gray-900 via-gray-900/10"></div>
          <h3
            className="z-10 mx-2 text-lg leading-[1.2] line-clamp-2 font-bold text-white"
            title={Book_Title}
          >
            {Book_Title}
          </h3>
          <div className="z-10 mx-2 overflow-hidden text-sm text-gray-300">
            {Book_Author}
          </div>

          {genre.length > 0 && (
            <div className="z-10 mx-2 mt-2 flex flex-wrap gap-2 text-white">
              {genre.slice(0, 3).map((g, index) => (
                <Badge
                  className="bg-zinc-50 text-zinc-900 hover:bg-zinc-50/80"
                  key={index}
                >
                  {g}
                </Badge>
              ))}
              {genre.length > 3 && (
                <span className="text-gray-400 text-xs">
                  +{genre.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default BookCard;
