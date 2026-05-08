import mongoose from "mongoose";
const product = new mongoose.Schema({
  title: String,
  price: String,
  img: {
    type: String,
    default:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300",
  },
  category: String,
  description: String,
});

export default mongoose.model("Product", product);
