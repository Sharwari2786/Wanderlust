const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { ListingSchema } = require("../schema.js");
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");
const {isLoggedIn} = require("../middleware.js");

const validateListing = (req, res, next) => {
  let {error} = ListingSchema.validate(req.body);
  if(error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
}

//Index Route
router.get("/", wrapAsync(async (req,res) => {
  const allListings = await Listing.find({});
  res.render("listings/index", {allListings});
}));

//new Route
router.get("/new", isLoggedIn, (req, res) => {
  res.render("listings/new");
})

//Show Route
router.get("/:id", wrapAsync(async (req,res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id).populate("reviews").populate("owner");
  if(!listing) {
    req.flash("error", "Listing you requested does not exist");
    return res.redirect("/listings");
  }
  console.log(listing);
  res.render("listings/show", { listing });
}));

//Create Route 
router.post("/", isLoggedIn,
  validateListing,
  wrapAsync(async (req,res,next) => {
    const newlisting = new Listing(req.body.listing);
    newlisting.owner = req.user._id;
    await newlisting.save();
    req.flash("success", "New listing created successfully");
    res.redirect("listings/");
})
);

//Edit Route
router.get("/:id/edit",isLoggedIn, wrapAsync(async (req,res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if(!listing) {
    req.flash("error", "Listing you requested for editing does not exist");
    return res.redirect("/listings");
  }
  res.render("listings/edit", { listing });
}));

//Update Route
router.put("/:id", isLoggedIn,
  validateListing,
  wrapAsync(async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  req.flash("success", "Listing updated successfully");
  res.redirect(`/listings/${id}`);
}));

//Delete Route
router.delete("/:id", isLoggedIn, wrapAsync(async (req,res) => {
  let { id } = req.params;
  let deletedlisting = await Listing.findByIdAndDelete(id);
  console.log(deletedlisting);
  req.flash("success", "Listing deleted successfully");
  res.redirect("/listings");
}));

module.exports = router;
