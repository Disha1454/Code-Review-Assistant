import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true,
  },
  review: {
    summary: { type: String },
    issues: { type: [String] },
    recommendations: { type: [String] },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Review = mongoose.model("Review", reviewSchema);

export default Review;
