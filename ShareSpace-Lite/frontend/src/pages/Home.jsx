import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Search, Filter, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import StarDisplay from '../components/StarDisplay';

const categories = ['All', 'Books', 'Electronics', 'Furniture', 'Clothing', 'Study Materials', 'Sports Equipment', 'Others'];

const Home = () => {
  const [items, setItems] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchItems = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (keyword) queryParams.append('keyword', keyword);
        if (category !== 'All') queryParams.append('category', category);

        const { data } = await axios.get(`/items?${queryParams.toString()}`);
        setItems(data);
      } catch (error) {
        console.error('Error fetching items', error);
      }
      setLoading(false);
    };

    const delayDebounceFn = setTimeout(() => {
      fetchItems();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [keyword, category]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="relative w-full md:w-96 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-pink-500 transition-colors" />
          <input
            type="text"
            placeholder="Search items..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-pink-500 focus:ring-2 focus:ring-pink-200 outline-none transition-all placeholder:text-gray-400"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 hide-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-xl whitespace-nowrap text-sm font-medium transition-all duration-200 ${
                category === cat
                  ? 'bg-gray-900 text-white shadow-md shadow-gray-200'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="bg-white rounded-2xl h-80 animate-pulse border border-gray-100" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Filter className="h-10 w-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No items found</h3>
          <p className="text-gray-500">Try adjusting your search criteria</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map((item) => (
            <Link
              to={`/item/${item._id}`}
              key={item._id}
              className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100 group flex flex-col"
            >
              <div className="relative h-56 overflow-hidden bg-gray-100">
                <img
                  src={`https://sharespace-backend-7cny.onrender.com${item.image}`}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/400?text=No+Image';
                  }}
                />
                {item.isAuction && item.status !== 'Sold' && (
                  <div className="absolute top-3 right-3 bg-gradient-to-r from-orange-400 to-pink-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    Auction
                  </div>
                )}
                {item.status === 'Sold' && (
                  <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 flex items-center justify-center">
                    <div className="bg-green-500 text-white font-black text-xl px-6 py-2 rounded-xl shadow-lg transform -rotate-12 border-4 border-white">
                      SOLD
                    </div>
                  </div>
                )}
                {item.itemNumber && (
                  <div className="absolute top-3 left-3 bg-gray-900/80 backdrop-blur-sm text-white px-2 py-1 rounded-lg text-xs font-bold font-mono shadow-sm z-20">
                    {item.itemNumber}
                  </div>
                )}
                <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-lg text-xs font-semibold text-gray-700 uppercase tracking-wider shadow-sm z-20">
                  {item.category}
                </div>
              </div>
              <div className="p-5 flex flex-col flex-grow">
                <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1 group-hover:text-pink-600 transition-colors">
                  {item.title}
                </h3>
                <p className="text-gray-500 text-sm mb-3 line-clamp-2 leading-relaxed flex-grow">
                  {item.description}
                </p>
                <div className="mb-4">
                  <StarDisplay rating={item.sellerId?.averageRating || 0} numRatings={item.sellerId?.numRatings || 0} size="sm" />
                </div>
                <div className="flex items-end justify-between mt-auto">
                  <div>
                    <p className="text-xs text-gray-400 mb-0.5">Price</p>
                    <p className="text-xl font-black tracking-tight text-gray-900">
                      ₹{item.price}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-gray-400 font-medium">
                      {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
