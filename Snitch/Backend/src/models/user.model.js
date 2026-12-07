import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    contact: {
      type: String,
      required: function () {
        return !this.googleId;
      },
      trim: true,
    },
    password: {
      type: String,
      required: function () {
        return !this.googleId;
      },
      select: false,
    },
    role: {
      type: String,
      enum: ["Seller", "Buyer"],
      default: "Buyer",
    },
    googleId: {
      type: String,
    },
  },
  { timestamps: true },
);

userSchema.index(
  { contact: 1 },
  {
    unique: true,
    partialFilterExpression: {
      contact: { $type: "string", $gt: "" },
    },
  },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) return;

  const hash = await bcrypt.hash(this.password, 12);
  this.password = hash;
});

userSchema.methods.comparePassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

const userModel = mongoose.model("user", userSchema);

export default userModel;
