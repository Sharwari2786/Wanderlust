const Listing = require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding'); // for map actual coordinates
const mapToken = process.env.MAP_TOKEN;// for map actual coordinates
const geocodingClient = mbxGeocoding({ accessToken: mapToken });// for map actual coordinates

module.exports.index = async (req,res) => {
  const allListings = await Listing.find({});
  res.render("listings/index", {allListings});
};

module.exports.renderNewform = (req, res) => {
  res.render("listings/new");
};

module.exports.showlisting = async (req,res) => {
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
};

module.exports.createlisting = async (req,res,next) => {
  let response = await geocodingClient
    .forwardGeocode({
      query: req.body.listing.location,
      limit: 1,
    })
    .send();
  
    let url = req.file.path;
    let filename = req.file.filename;
    const newlisting = new Listing(req.body.listing);
    newlisting.owner = req.user._id;
    newlisting.image = {url, filename};
    newlisting.geometry = response.body.features[0].geometry;
    let savedListing = await newlisting.save();
    console.log(savedListing);
    req.flash("success", "New listing created successfully");
    res.redirect("listings/");
};

module.exports.renderEditForm = async (req,res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if(!listing) {
    req.flash("error", "Listing you requested for editing does not exist");
    return res.redirect("/listings");
  }
  let originalImageUrl = listing.image.url;
  originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_120,h_100,c_fill");
  
  res.render("listings/edit", { listing, originalImageUrl});
};

module.exports.updateListing = async (req, res) => {
  let { id } = req.params;

  let listing = await Listing.findByIdAndUpdate(
    id,
    { ...req.body.listing },
    { new: true }
  );

  if (req.file) {
    let url = req.file.path;
    let filename = req.file.filename;

    listing.image = { url, filename };
    await listing.save();
  }

  req.flash("success", "Listing updated successfully");
  res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req,res) => {
  let { id } = req.params;
  let deletedlisting = await Listing.findByIdAndDelete(id);
  console.log(deletedlisting);
  req.flash("success", "Listing deleted successfully");
  res.redirect("/listings");
};