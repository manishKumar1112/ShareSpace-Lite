import { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Upload, Tag, IndianRupee, Type, AlignLeft, Calendar } from 'lucide-react';

const categories = ['Books', 'Electronics', 'Furniture', 'Clothing', 'Study Materials', 'Sports Equipment', 'Others'];

const CreateListing = () => {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: categories[0],
    price: '',
    isAuction: false,
    auctionEndsAt: '',
  });
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    let imagePath = '';

    if (image) {
      const uploadData = new FormData();
      uploadData.append('image', image);
      try {
        const { data } = await axios.post('/upload', uploadData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        imagePath = data;
      } catch (err) {
        console.error('Image upload failed', err);
        setLoading(false);
        return;
      }
    }

    try {
      const { data } = await axios.post('/items', { ...formData, image: imagePath });
      navigate(`/item/${data._id}`);
    } catch (err) {
      console.error('Failed to create listing', err);
    }
    setLoading(false);
  };

  if (!token) {
    navigate('/login');
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-3xl shadow-sm border border-gray-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-3xl font-black mb-8 text-gray-900 border-b border-gray-100 pb-6">Sell an Item</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Item Title</label>
          <div className="relative">
            <Type className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              required
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:border-pink-500 focus:ring-2 focus:ring-pink-200 outline-none transition-all"
              placeholder="E.g., MacBook Pro 2021"
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
          <div className="relative">
            <AlignLeft className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <textarea
              required
              rows="4"
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:border-pink-500 focus:ring-2 focus:ring-pink-200 outline-none transition-all resize-none"
              placeholder="Describe your item's condition and details..."
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Category</label>
            <div className="relative">
              <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <select
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:border-pink-500 focus:ring-2 focus:ring-pink-200 outline-none transition-all appearance-none bg-white"
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Price (₹)</label>
            <div className="relative">
              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="number"
                required
                min="0"
                step="0.01"
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:border-pink-500 focus:ring-2 focus:ring-pink-200 outline-none transition-all"
                placeholder="0.00"
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
          <label className="flex items-center gap-3 cursor-pointer mb-4">
            <input
              type="checkbox"
              className="w-5 h-5 rounded border-gray-300 text-pink-500 focus:ring-pink-500 transition-all cursor-pointer accent-pink-500"
              onChange={(e) => setFormData({ ...formData, isAuction: e.target.checked })}
            />
            <span className="font-bold text-gray-900">List as an Auction</span>
          </label>
          
          {formData.isAuction && (
            <div className="mt-4 animate-in fade-in duration-300">
              <label className="block text-sm font-bold text-gray-700 mb-2">Auction End Date & Time</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="datetime-local"
                  required={formData.isAuction}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:border-pink-500 focus:ring-2 focus:ring-pink-200 outline-none transition-all"
                  onChange={(e) => setFormData({ ...formData, auctionEndsAt: e.target.value })}
                />
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Item Image</label>
          <div className="relative border-2 border-dashed border-gray-300 rounded-2xl p-8 hover:border-pink-500 hover:bg-pink-50 transition-all group cursor-pointer text-center">
            <input
              type="file"
              accept="image/*"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onChange={(e) => setImage(e.target.files[0])}
            />
            <Upload className="mx-auto h-10 w-10 text-gray-400 group-hover:text-pink-500 transition-colors mb-2" />
            <p className="text-gray-500 font-medium">
              {image ? image.name : 'Click or drag image to upload'}
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-pink-200 disabled:opacity-70 text-lg"
        >
          {loading ? 'Publishing Listing...' : 'Publish Listing'}
        </button>
      </form>
    </div>
  );
};

export default CreateListing;
