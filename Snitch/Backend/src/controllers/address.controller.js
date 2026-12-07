import addressModel from "../models/address.model.js";

/**
 * @desc Fetch all saved addresses for the authenticated user.
 * @route GET /api/addresses
 * @access Private
 */
export async function getUserAddresses(req, res) {
  try {
    const addresses = await addressModel
      .find({ user: req.user._id })
      .sort({ isDefault: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Addresses fetched successfully",
      addresses,
    });
  } catch (err) {
    console.error("Get User Addresses Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch addresses",
    });
  }
}

/**
 * @desc Add a saved address, making it the default when it is the user's first.
 * @route POST /api/addresses
 * @access Private
 */
export async function addAddress(req, res) {
  try {
    const existingCount = await addressModel.countDocuments({
      user: req.user._id,
    });

    const isDefault = existingCount === 0 ? true : Boolean(req.body.isDefault);

    const address = await addressModel.create({
      ...req.body,
      user: req.user._id,
      isDefault,
    });

    return res.status(201).json({
      success: true,
      message: "Address added successfully",
      address,
    });
  } catch (err) {
    console.error("Add Address Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to add address",
    });
  }
}

/**
 * @desc Update the supplied fields on an address owned by the authenticated user.
 * @route PATCH /api/addresses/:addressId
 * @access Private
 */
export async function updateAddress(req, res) {
  const { addressId } = req.params;

  try {
    const address = await addressModel.findOne({
      _id: addressId,
      user: req.user._id,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    const allowedFields = [
      "fullName",
      "phone",
      "alternatePhone",
      "addressLine1",
      "addressLine2",
      "landmark",
      "city",
      "district",
      "state",
      "pincode",
      "addressType",
      "isDefault",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        address[field] = req.body[field];
      }
    }

    await address.save();

    return res.status(200).json({
      success: true,
      message: "Address updated successfully",
      address,
    });
  } catch (err) {
    console.error("Update Address Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to update address",
    });
  }
}

/**
 * @desc Mark an address owned by the authenticated user as the default address.
 * @route PATCH /api/addresses/:addressId/default
 * @access Private
 */
export async function setDefaultAddress(req, res) {
  const { addressId } = req.params;

  try {
    const address = await addressModel.findOne({
      _id: addressId,
      user: req.user._id,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    address.isDefault = true;
    await address.save();

    return res.status(200).json({
      success: true,
      message: "Default address updated",
      address,
    });
  } catch (err) {
    console.error("Set Default Address Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to update default address",
    });
  }
}

/**
 * @desc Delete an owned address and select a replacement if the default was deleted.
 * @route DELETE /api/addresses/:addressId
 * @access Private
 */
export async function deleteAddress(req, res) {
  const { addressId } = req.params;

  try {
    const deleted = await addressModel.findOneAndDelete({
      _id: addressId,
      user: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    if (deleted.isDefault) {
      const nextAddress = await addressModel
        .findOne({ user: req.user._id })
        .sort({ createdAt: -1 });

      if (nextAddress) {
        nextAddress.isDefault = true;
        await nextAddress.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: "Address deleted successfully",
    });
  } catch (err) {
    console.error("Delete Address Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to delete address",
    });
  }
}
