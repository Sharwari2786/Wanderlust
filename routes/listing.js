const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
const {isLoggedIn, isOwner, validateListing} = require("../middleware.js");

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
  const listing = await Listing.findById(id)
  .populate({ 
    path: "reviews",
    populate: {
      path: "author",
    },
  })
  .populate("owner");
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
router.get("/:id/edit",
  isLoggedIn,
  isOwner, 
  wrapAsync(async (req,res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if(!listing) {
    req.flash("error", "Listing you requested for editing does not exist");
    return res.redirect("/listings");
  }
  res.render("listings/edit", { listing });
}));

//Update Route
router.put("/:id", 
  isLoggedIn,
  isOwner,
  validateListing,
  wrapAsync(async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  req.flash("success", "Listing updated successfully");
  res.redirect(`/listings/${id}`);
}));

//Delete Route
router.delete("/:id",
   isLoggedIn,
   isOwner, 
   wrapAsync(async (req,res) => {
  let { id } = req.params;
  let deletedlisting = await Listing.findByIdAndDelete(id);
  console.log(deletedlisting);
  req.flash("success", "Listing deleted successfully");
  res.redirect("/listings");
}));

module.exports = router;
