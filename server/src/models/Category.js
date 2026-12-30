import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
      maxlength: [30, "Category name cannot exceed 30 characters"],
    },
    nameLower: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    monthlyBudget: {
      type: Number,
      required: [true, "Monthly budget is required"],
      min: [1, "Monthly budget must be greater than 0"],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.nameLower;
        return ret;
      },
    },
  }
);

// Prevent duplicate category names per user (case-insensitive)
categorySchema.index({ user: 1, nameLower: 1 }, { unique: true });

categorySchema.pre("validate", function (next) {
  if (this.name) {
    this.name = this.name.trim();
    this.nameLower = this.name.toLowerCase();
  }
  next();
});

export const Category = mongoose.model("Category", categorySchema);
