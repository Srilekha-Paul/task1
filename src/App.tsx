import { useEffect, useMemo, useState } from "react";

interface Product {
  id: number;
  title: string;
  price: number;
  category: string;
  rating: number;
  thumbnail: string;
}

const PER_PAGE = 8;

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("");

  const [page, setPage] = useState(1);

  const [dark, setDark] = useState(false);

  useEffect(() => {
    fetch("https://dummyjson.com/products?limit=100")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch");
        return res.json();
      })
      .then((data) => {
        setProducts(data.products);
      })
      .catch(() => {
        setError("Something went wrong!");
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  const categories = useMemo(
    () => ["All", ...new Set(products.map((p) => p.category))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    let data = [...products];

    if (debouncedSearch) {
      data = data.filter((item) =>
        item.title.toLowerCase().includes(debouncedSearch.toLowerCase())
      );
    }

    if (category !== "All") {
      data = data.filter((item) => item.category === category);
    }

    if (sort === "low") {
      data.sort((a, b) => a.price - b.price);
    }

    if (sort === "high") {
      data.sort((a, b) => b.price - a.price);
    }

    return data;
  }, [products, debouncedSearch, category, sort]);

  const totalPages = Math.ceil(filteredProducts.length / PER_PAGE);

  const paginatedProducts = filteredProducts.slice(
    (page - 1) * PER_PAGE,
    page * PER_PAGE
  );

  if (loading)
    return (
      <div className="flex h-screen items-center justify-center text-2xl font-bold">
        Loading...
      </div>
    );

  if (error)
    return (
      <div className="flex h-screen items-center justify-center text-red-500 text-xl">
        {error}
      </div>
    );

  return (
    <div className={dark ? "dark bg-gray-900 text-white min-h-screen" : "bg-gray-100 min-h-screen"}>
      <div className="max-w-7xl mx-auto p-6">

        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
          <h1 className="text-3xl font-bold">
            Product Dashboard
          </h1>

          <button
            onClick={() => setDark(!dark)}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            {dark ? "☀ Light" : "🌙 Dark"}
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mb-8">

          <input
            type="text"
            placeholder="Search..."
            className="border rounded p-2 text-black"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="border rounded p-2 text-black"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
          >
            {categories.map((cat) => (
              <option key={cat}>{cat}</option>
            ))}
          </select>

          <select
            className="border rounded p-2 text-black"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="">Sort Price</option>
            <option value="low">Low → High</option>
            <option value="high">High → Low</option>
          </select>

        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">

          {paginatedProducts.map((product) => (

            <div
              key={product.id}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
            >

              <img
                src={product.thumbnail}
                alt={product.title}
                className="w-full h-48 object-cover"
              />

              <div className="p-4">

                <h2 className="font-bold line-clamp-2">
                  {product.title}
                </h2>

                <p className="text-blue-600 font-semibold mt-2">
                  ${product.price}
                </p>

                <p className="text-gray-500 dark:text-gray-300 capitalize">
                  {product.category}
                </p>

                <p className="mt-2">
                  ⭐ {product.rating}
                </p>

              </div>

            </div>

          ))}

        </div>

        <div className="flex justify-center items-center gap-5 mt-10">

          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="bg-blue-600 text-white px-4 py-2 rounded disabled:bg-gray-400"
          >
            Previous
          </button>

          <span className="font-semibold">
            {page} / {totalPages}
          </span>

          <button
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
            className="bg-blue-600 text-white px-4 py-2 rounded disabled:bg-gray-400"
          >
            Next
          </button>

        </div>

      </div>
    </div>
  );
}
