const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name is required"],
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    unique: [true, "Email must be unique"],
  },
  password: {
    type: String,
    required: [true, "Password is required"],
    select: false,
  },
});

// userSchema.pre("save", function (next) {});
// userSchema.post("save", function (next) {});

const userModel = mongoose.model("users", userSchema);

module.exports = userModel;
