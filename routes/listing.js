const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { ListingSchema } = require("../schema.js");
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");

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
router.get("/new", (req, res) => {
  res.render("listings/new");
})

//Show Route
router.get("/:id", wrapAsync(async (req,res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id).populate("reviews");
  res.render("listings/show", { listing });
}));

//Create Route 
router.post("/", 
  validateListing,
  wrapAsync(async (req,res,next) => {
    const newlisting = new Listing(req.body.listing);
    await newlisting.save();
    res.redirect("listings/");
})
);

//Edit Route
router.get("/:id/edit", wrapAsync(async (req,res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  res.render("listings/edit", { listing });
}));

//Update Route
router.put("/:id",
  validateListing,
  wrapAsync(async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  res.redirect(`/listings/${id}`);
}));

//Delete Route
router.delete("/:id", wrapAsync(async (req,res) => {
  let { id } = req.params;
  let deletedlisting = await Listing.findByIdAndDelete(id);
  res.redirect("/listings");
}));

module.exports = router;
